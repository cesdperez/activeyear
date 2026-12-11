import { crc32, deflateRawSync } from 'node:zlib';

export interface ZipFixtureEntry {
	name: string;
	data: string;
	method?: 0 | 8;
	encrypted?: boolean;
}

const MAX_32 = 0xffffffff;

function bytes(size: number, write: (view: DataView) => void): Uint8Array {
	const out = new Uint8Array(size);
	write(new DataView(out.buffer));
	return out;
}

/** Builds a zip in memory, deflating entries unless `method` is 0. */
export function makeZip(entries: ZipFixtureEntry[], { zip64 = false, comment = '' } = {}): Blob {
	const parts: Uint8Array[] = [];
	const central: Uint8Array[] = [];
	let offset = 0;
	for (const { name, data, method = 8, encrypted = false } of entries) {
		const nameBytes = new TextEncoder().encode(name);
		const raw = new TextEncoder().encode(data);
		const stored = method === 8 ? new Uint8Array(deflateRawSync(raw)) : raw;
		const flags = encrypted ? 1 : 0;
		const checksum = crc32(raw);
		const local = bytes(30, (v) => {
			v.setUint32(0, 0x04034b50, true);
			v.setUint16(6, flags, true);
			v.setUint16(8, method, true);
			v.setUint32(14, checksum, true);
			v.setUint32(18, stored.length, true);
			v.setUint32(22, raw.length, true);
			v.setUint16(26, nameBytes.length, true);
		});
		const extra = zip64
			? bytes(28, (v) => {
					v.setUint16(0, 0x0001, true);
					v.setUint16(2, 24, true);
					v.setBigUint64(4, BigInt(raw.length), true);
					v.setBigUint64(12, BigInt(stored.length), true);
					v.setBigUint64(20, BigInt(offset), true);
				})
			: new Uint8Array();
		central.push(
			bytes(46, (v) => {
				v.setUint32(0, 0x02014b50, true);
				v.setUint16(8, flags, true);
				v.setUint16(10, method, true);
				v.setUint32(16, checksum, true);
				v.setUint32(20, zip64 ? MAX_32 : stored.length, true);
				v.setUint32(24, zip64 ? MAX_32 : raw.length, true);
				v.setUint16(28, nameBytes.length, true);
				v.setUint16(30, extra.length, true);
				v.setUint32(42, zip64 ? MAX_32 : offset, true);
			}),
			nameBytes,
			extra
		);
		parts.push(local, nameBytes, stored);
		offset += local.length + nameBytes.length + stored.length;
	}
	const centralSize = central.reduce((sum, part) => sum + part.length, 0);
	const tail: Uint8Array[] = [];
	if (zip64) {
		tail.push(
			bytes(56, (v) => {
				v.setUint32(0, 0x06064b50, true);
				v.setBigUint64(4, 44n, true);
				v.setBigUint64(24, BigInt(entries.length), true);
				v.setBigUint64(32, BigInt(entries.length), true);
				v.setBigUint64(40, BigInt(centralSize), true);
				v.setBigUint64(48, BigInt(offset), true);
			}),
			bytes(20, (v) => {
				v.setUint32(0, 0x07064b50, true);
				v.setBigUint64(8, BigInt(offset + centralSize), true);
				v.setUint32(16, 1, true);
			})
		);
	}
	const commentBytes = new TextEncoder().encode(comment);
	tail.push(
		bytes(22, (v) => {
			v.setUint32(0, 0x06054b50, true);
			v.setUint16(8, zip64 ? 0xffff : entries.length, true);
			v.setUint16(10, zip64 ? 0xffff : entries.length, true);
			v.setUint32(12, zip64 ? MAX_32 : centralSize, true);
			v.setUint32(16, zip64 ? MAX_32 : offset, true);
			v.setUint16(20, commentBytes.length, true);
		}),
		commentBytes
	);
	return new Blob([...parts, ...central, ...tail] as BlobPart[]);
}
