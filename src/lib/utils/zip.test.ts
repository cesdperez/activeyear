import { describe, expect, it } from 'vitest';
import { readZipEntry } from './zip.js';
import { makeZip } from './zipFixture.js';

const isActivities = (path: string) => path.toLowerCase().endsWith('activities.csv');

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
