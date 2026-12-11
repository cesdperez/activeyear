import { afterEach, describe, expect, it, vi } from 'vitest';
import { readZipEntry } from './zip.js';
import { makeZip } from './zipFixture.js';

const isActivities = (path: string) => path.toLowerCase().endsWith('activities.csv');

const text = (result: Awaited<ReturnType<typeof readZipEntry>>) =>
	result.type === 'found' ? new TextDecoder().decode(result.bytes) : result.type;

const CENTRAL_SIGNATURE = 0x02014b50;

async function editCentralEntry(zip: Blob, edit: (entry: DataView) => void): Promise<Blob> {
	const raw = new Uint8Array(await zip.arrayBuffer());
	const view = new DataView(raw.buffer);
	for (let at = raw.length - 46; at >= 0; at--) {
		if (view.getUint32(at, true) !== CENTRAL_SIGNATURE) continue;
		edit(new DataView(raw.buffer, at));
		break;
	}
	return new Blob([raw]);
}

const withUncompressedSize = (zip: Blob, size: number) =>
	editCentralEntry(zip, (entry) => entry.setUint32(24, size, true));

const withCrc = (zip: Blob, crc: number) =>
	editCentralEntry(zip, (entry) => entry.setUint32(16, crc, true));

const pastEndOfFile = (zip: Blob) =>
	editCentralEntry(zip, (entry) => {
		entry.setUint32(20, zip.size, true);
		entry.setUint32(24, zip.size, true);
	});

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

	it('picks the least nested entry in a zip with backslash paths', async () => {
		const zip = makeZip([
			{ name: 'export\\nested\\activities.csv', data: 'deep' },
			{ name: 'export\\activities.csv', data: 'shallow' }
		]);
		expect(text(await readZipEntry(zip, isActivities))).toBe('shallow');
	});

	it('skips an end record signature inside the archive comment', async () => {
		const fakeEndRecord = 'PK\u0005\u0006' + 'x'.repeat(16) + '\u0000\u0000';
		const zip = makeZip(archive, { comment: fakeEndRecord });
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

	it.each([
		[
			'a stored entry that runs past the end of the file',
			pastEndOfFile(makeZip([{ name: 'activities.csv', data: 'x'.repeat(100), method: 0 }]))
		],
		[
			'an entry larger than its declared size',
			withUncompressedSize(makeZip([{ name: 'activities.csv', data: 'x'.repeat(100) }]), 10)
		],
		[
			'an entry smaller than its declared size',
			withUncompressedSize(makeZip([{ name: 'activities.csv', data: 'x'.repeat(100) }]), 200)
		],
		[
			'an entry whose checksum does not match',
			withCrc(makeZip([{ name: 'activities.csv', data: 'x'.repeat(100) }]), 0)
		]
	])('reports %s as unreadable', async (_, zip) => {
		expect(await readZipEntry(await zip, isActivities)).toEqual({ type: 'unreadable' });
	});

	describe('without deflate-raw decompression', () => {
		afterEach(() => vi.unstubAllGlobals());

		it('reports a deflated entry as unsupported', async () => {
			vi.stubGlobal(
				'DecompressionStream',
				class {
					constructor(format: string) {
						if (format === 'deflate-raw') throw new TypeError('Unsupported format');
					}
				}
			);
			expect(await readZipEntry(makeZip(archive), isActivities)).toEqual({ type: 'unsupported' });
		});

		it('reports it as unsupported when the browser has no DecompressionStream', async () => {
			vi.stubGlobal('DecompressionStream', undefined);
			expect(await readZipEntry(makeZip(archive), isActivities)).toEqual({ type: 'unsupported' });
		});
	});

	it('reports corrupt compressed data as unreadable', async () => {
		const zip = makeZip([{ name: 'activities.csv', data: 'x'.repeat(100) }]);
		const raw = new Uint8Array(await zip.arrayBuffer());
		raw.fill(0xff, 30 + 'activities.csv'.length, 40 + 'activities.csv'.length);
		expect(await readZipEntry(new Blob([raw]), isActivities)).toEqual({ type: 'unreadable' });
	});
});
