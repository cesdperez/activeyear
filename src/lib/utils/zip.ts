export type ZipEntryResult =
	| { type: 'found'; path: string; bytes: Uint8Array }
	| { type: 'missing' }
	| { type: 'unreadable' }
	| { type: 'unsupported' };

interface CentralEntry {
	path: string;
	flags: number;
	method: number;
	crc: number;
	compressedSize: number;
	uncompressedSize: number;
	localOffset: number;
}

const EOCD_SIGNATURE = 0x06054b50;
const ZIP64_LOCATOR_SIGNATURE = 0x07064b50;
const ZIP64_EOCD_SIGNATURE = 0x06064b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;
const EOCD_SIZE = 22;
const ZIP64_LOCATOR_SIZE = 20;
const MAX_COMMENT = 0xffff;
const MAX_32 = 0xffffffff;
const ENCRYPTED_FLAG = 1;

class UnreadableZip extends Error {}
class UnsupportedBrowser extends Error {}

async function view(blob: Blob, start: number, end: number): Promise<DataView> {
	if (start < 0 || end > blob.size || start > end) throw new UnreadableZip();
	return new DataView(await blob.slice(start, end).arrayBuffer());
}

function int64(data: DataView, offset: number): number {
	const value = data.getBigUint64(offset, true);
	if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new UnreadableZip();
	return Number(value);
}

async function directoryBoundsAt(
	zip: Blob,
	endOffset: number
): Promise<{ offset: number; size: number }> {
	const end = await view(zip, endOffset, endOffset + EOCD_SIZE);
	const size = end.getUint32(12, true);
	const offset = end.getUint32(16, true);
	if (size !== MAX_32 && offset !== MAX_32) {
		if (offset + size > endOffset) throw new UnreadableZip();
		return { offset, size };
	}

	const locator = await view(zip, endOffset - ZIP64_LOCATOR_SIZE, endOffset);
	if (locator.getUint32(0, true) !== ZIP64_LOCATOR_SIGNATURE) throw new UnreadableZip();
	const zip64Offset = int64(locator, 8);
	const zip64End = await view(zip, zip64Offset, zip64Offset + 56);
	if (zip64End.getUint32(0, true) !== ZIP64_EOCD_SIGNATURE) throw new UnreadableZip();
	const zip64Bounds = { size: int64(zip64End, 40), offset: int64(zip64End, 48) };
	if (zip64Bounds.offset + zip64Bounds.size > zip64Offset) throw new UnreadableZip();
	return zip64Bounds;
}

// The archive comment may itself hold the end record signature, so a match counts only
// when its comment runs exactly to the end of the file and its directory fits before it.
async function readDirectoryBounds(zip: Blob): Promise<{ offset: number; size: number }> {
	const start = Math.max(0, zip.size - EOCD_SIZE - MAX_COMMENT);
	const tail = await view(zip, start, zip.size);
	for (let i = tail.byteLength - EOCD_SIZE; i >= 0; i--) {
		if (tail.getUint32(i, true) !== EOCD_SIGNATURE) continue;
		if (i + EOCD_SIZE + tail.getUint16(i + 20, true) !== tail.byteLength) continue;
		try {
			return await directoryBoundsAt(zip, start + i);
		} catch (error) {
			if (!(error instanceof UnreadableZip)) throw error;
		}
	}
	throw new UnreadableZip();
}

// The zip64 extra field lists only the values whose 32-bit field is maxed, in this order.
function applyZip64Extra(
	data: DataView,
	start: number,
	length: number,
	sizes: { uncompressed: number; compressed: number; offset: number }
) {
	for (let at = start; at + 4 <= start + length;) {
		const id = data.getUint16(at, true);
		const size = data.getUint16(at + 2, true);
		if (id === 0x0001) {
			let field = at + 4;
			for (const key of ['uncompressed', 'compressed', 'offset'] as const) {
				if (sizes[key] !== MAX_32) continue;
				sizes[key] = int64(data, field);
				field += 8;
			}
		}
		at += 4 + size;
	}
}

function readCentralDirectory(data: DataView): CentralEntry[] {
	const entries: CentralEntry[] = [];
	const decoder = new TextDecoder();
	for (let at = 0; at + 46 <= data.byteLength;) {
		if (data.getUint32(at, true) !== CENTRAL_SIGNATURE) throw new UnreadableZip();
		const nameLength = data.getUint16(at + 28, true);
		const extraLength = data.getUint16(at + 30, true);
		const commentLength = data.getUint16(at + 32, true);
		const nameStart = at + 46;
		const sizes = {
			uncompressed: data.getUint32(at + 24, true),
			compressed: data.getUint32(at + 20, true),
			offset: data.getUint32(at + 42, true)
		};
		applyZip64Extra(data, nameStart + nameLength, extraLength, sizes);
		entries.push({
			path: decoder.decode(new Uint8Array(data.buffer, data.byteOffset + nameStart, nameLength)),
			flags: data.getUint16(at + 8, true),
			method: data.getUint16(at + 10, true),
			crc: data.getUint32(at + 16, true),
			compressedSize: sizes.compressed,
			uncompressedSize: sizes.uncompressed,
			localOffset: sizes.offset
		});
		at = nameStart + nameLength + extraLength + commentLength;
	}
	return entries;
}

function createInflater(): DecompressionStream {
	try {
		return new DecompressionStream('deflate-raw');
	} catch {
		// Safari before 16.4 has no DecompressionStream, or none for deflate-raw.
		throw new UnsupportedBrowser();
	}
}

// Stops at the declared size so a zip bomb cannot exhaust memory.
async function inflate(compressed: Blob, size: number): Promise<Uint8Array> {
	const chunks: Uint8Array[] = [];
	let length = 0;
	const reader = compressed.stream().pipeThrough(createInflater()).getReader();
	for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
		length += chunk.value.length;
		if (length > size) {
			await reader.cancel();
			throw new UnreadableZip();
		}
		chunks.push(chunk.value);
	}
	if (length !== size) throw new UnreadableZip();
	const out = new Uint8Array(size);
	let at = 0;
	for (const chunk of chunks) {
		out.set(chunk, at);
		at += chunk.length;
	}
	return out;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
	return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
	return (crc ^ 0xffffffff) >>> 0;
}

async function readEntryData(zip: Blob, entry: CentralEntry): Promise<Uint8Array> {
	if (entry.flags & ENCRYPTED_FLAG) throw new UnreadableZip();
	const local = await view(zip, entry.localOffset, entry.localOffset + 30);
	if (local.getUint32(0, true) !== LOCAL_SIGNATURE) throw new UnreadableZip();
	// Sizes come from the central directory: the local header may defer them to a data descriptor.
	const dataStart = entry.localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
	if (dataStart + entry.compressedSize > zip.size) throw new UnreadableZip();
	const compressed = zip.slice(dataStart, dataStart + entry.compressedSize);
	let bytes: Uint8Array;
	if (entry.method === 0) {
		if (entry.compressedSize !== entry.uncompressedSize) throw new UnreadableZip();
		bytes = new Uint8Array(await compressed.arrayBuffer());
	} else if (entry.method === 8) {
		bytes = await inflate(compressed, entry.uncompressedSize);
	} else {
		throw new UnreadableZip();
	}
	if (crc32(bytes) !== entry.crc) throw new UnreadableZip();
	return bytes;
}

const depth = (path: string) => path.split(/[/\\]/).length;

/** Reads the least nested file whose path `matches`, slicing only the directory and that entry out of `zip`. */
export async function readZipEntry(
	zip: Blob,
	matches: (path: string) => boolean
): Promise<ZipEntryResult> {
	try {
		const { offset, size } = await readDirectoryBounds(zip);
		const entries = readCentralDirectory(await view(zip, offset, offset + size));
		const [entry] = entries
			.filter((e) => !e.path.endsWith('/') && matches(e.path))
			.sort((a, b) => depth(a.path) - depth(b.path));
		if (!entry) return { type: 'missing' };
		return { type: 'found', path: entry.path, bytes: await readEntryData(zip, entry) };
	} catch (error) {
		return { type: error instanceof UnsupportedBrowser ? 'unsupported' : 'unreadable' };
	}
}
