import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readZipEntry } from './zip.js';

interface Entry {
	name: string;
	data: string;
	method?: 0 | 8;
	encrypted?: boolean;
}

const MAX_32 = 0xffffffff;
const isActivities = (path: string) => path.toLowerCase().endsWith('activities.csv');

function bytes(size: number, write: (view: DataView) => void): Uint8Array {
	const out = new Uint8Array(size);
	write(new DataView(out.buffer));
	return out;
}

function makeZip(entries: Entry[], { zip64 = false, comment = '' } = {}): Blob {
	const parts: Uint8Array[] = [];
	const central: Uint8Array[] = [];
	let offset = 0;
	for (const { name, data, method = 8, encrypted = false } of entries) {
		const nameBytes = new TextEncoder().encode(name);
		const raw = new TextEncoder().encode(data);
		const stored = method === 8 ? new Uint8Array(deflateRawSync(raw)) : raw;
		const flags = encrypted ? 1 : 0;
		const local = bytes(30, (v) => {
			v.setUint32(0, 0x04034b50, true);
			v.setUint16(6, flags, true);
			v.setUint16(8, method, true);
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

const text = (result: Awaited<ReturnType<typeof readZipEntry>>) =>
	result.type === 'found' ? new TextDecoder().decode(result.bytes) : result.type;

describe('readZipEntry', () => {
	const archive = [
		{ name: 'profile.csv', data: 'Athlete ID\n1' },
		{ name: 'activities/', data: '', method: 0 as const },
		{ name: 'activities/123.gpx', data: '<gpx/>' },
		{ name: 'export_1/Activities.CSV', data: 'Activity Date,Activity Type\n' }
	];

	it('inflates the matching entry in any folder', async () => {
		const result = await readZipEntry(makeZip(archive), isActivities);
		expect(result).toMatchObject({ type: 'found', path: 'export_1/Activities.CSV' });
		expect(text(result)).toBe('Activity Date,Activity Type\n');
	});

	it('reads a stored entry as is', async () => {
		const zip = makeZip([{ name: 'activities.csv', data: 'stored', method: 0 }]);
		expect(text(await readZipEntry(zip, isActivities))).toBe('stored');
	});

	it('finds the directory past an archive comment', async () => {
		const zip = makeZip(archive, { comment: 'Strava export' });
		expect(text(await readZipEntry(zip, isActivities))).toBe('Activity Date,Activity Type\n');
	});

	it('reads zip64 sizes and offsets', async () => {
		const zip = makeZip(archive, { zip64: true });
		expect(text(await readZipEntry(zip, isActivities))).toBe('Activity Date,Activity Type\n');
	});

	it('reports a missing entry', async () => {
		expect(await readZipEntry(makeZip(archive.slice(0, 3)), isActivities)).toEqual({
			type: 'missing'
		});
	});

	it.each([
		['an encrypted entry', makeZip([{ name: 'activities.csv', data: 'x', encrypted: true }])],
		['a file that is not a zip', new Blob(['PK\u0003\u0004 not really'])],
		['an empty file', new Blob([])]
	])('reports %s as unreadable', async (_, zip) => {
		expect(await readZipEntry(zip, isActivities)).toEqual({ type: 'unreadable' });
	});

	it('reports corrupt compressed data as unreadable', async () => {
		const zip = makeZip([{ name: 'activities.csv', data: 'x'.repeat(100) }]);
		const raw = new Uint8Array(await zip.arrayBuffer());
		raw.fill(0xff, 30 + 'activities.csv'.length, 40 + 'activities.csv'.length);
		expect(await readZipEntry(new Blob([raw]), isActivities)).toEqual({ type: 'unreadable' });
	});
});
