import { parseActivityCsv } from '#lib/parsers/index.js';
import { isOtherStravaArchiveCsv } from '#lib/parsers/stravaArchive.js';
import type { GarminUnits, ParseError, UploadError, YearFileResult } from '#lib/types/index.js';
import { cutShortFrom } from './cutShort.js';
import { decodeText } from './decodeText.js';
import { parseSavedYear } from './savedYear.js';
import { describeUnusableFile } from './uploadErrors.js';
import { readZipEntry } from './zip.js';

type FailedYearFile = Extract<YearFileResult, { type: 'failed' }>;
export type YearFileText = { type: 'read'; name: string; content: string } | FailedYearFile;

export function hasYearFileExtension(name: string): boolean {
	return /\.(csv|json)$/i.test(name);
}

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];
const STRAVA_ACTIVITIES = 'activities.csv';

const hasZipSignature = (bytes: Uint8Array) => ZIP_SIGNATURE.every((byte, i) => bytes[i] === byte);

function failed(error: UploadError & { type: FailedYearFile['event'] }): FailedYearFile {
	return { type: 'failed', event: error.type, error };
}

const basename = (path: string) => path.split(/[/\\]/).pop() ?? path;

async function readZippedActivities(file: Blob): Promise<YearFileText> {
	const entry = await readZipEntry(
		file,
		(path) => basename(path).toLowerCase() === STRAVA_ACTIVITIES
	);
	if (entry.type === 'missing') return failed({ type: 'zip-missing-activities' });
	if (entry.type === 'unreadable') return failed({ type: 'zip-unreadable' });
	if (entry.type === 'unsupported') return failed({ type: 'zip-unsupported-browser' });
	return { type: 'read', name: basename(entry.path), content: decodeText(entry.bytes) };
}

/** Reads the text of an uploaded year file, taking activities.csv out of a Strava export zip. */
export async function readYearFile(file: File): Promise<YearFileText> {
	if (/\.zip$/i.test(file.name)) return readZippedActivities(file);
	if (!hasYearFileExtension(file.name)) return failed({ type: 'invalid-extension' });
	// Some browsers and tools save a zip under a .csv name.
	if (hasZipSignature(new Uint8Array(await file.slice(0, 4).arrayBuffer())))
		return readZippedActivities(file);
	const bytes = new Uint8Array(await file.arrayBuffer());
	return { type: 'read', name: file.name, content: decodeText(bytes) };
}

function unreadableCsvError(reason: ParseError['reason'], name: string, content: string) {
	if (reason === 'strava-unsupported-language') return { type: reason } as const;
	return {
		type: isOtherStravaArchiveCsv(name, content) ? 'strava-wrong-csv' : 'unrecognised'
	} as const;
}

export function isSavedYearFileName(name: string): boolean {
	return name.toLowerCase().endsWith('.json');
}

export function loadYearFile(
	name: string,
	content: string,
	year: number,
	options?: { garminUnits?: GarminUnits }
): YearFileResult {
	if (!hasYearFileExtension(name)) return failed({ type: 'invalid-extension' });
	if (isSavedYearFileName(name)) {
		const saved = parseSavedYear(content, year);
		if (!saved.ok) return { type: 'failed', event: 'invalid-saved-year', error: saved.error };
		return {
			type: 'loaded',
			activities: saved.activities,
			source: saved.source,
			cutShort: saved.cutShort,
			parseErrors: []
		};
	}
	const result = parseActivityCsv(content, year, options);
	const unreadable = result.errors.find((error) => error.type === 'unsupported-format');
	if (unreadable) {
		return {
			...failed(unreadableCsvError(unreadable.reason, name, content)),
			parseErrors: result.errors
		};
	}
	if (result.activities.length === 0) {
		const error = describeUnusableFile(result, year);
		return { type: 'failed', event: error.type, error, parseErrors: result.errors };
	}
	return {
		type: 'loaded',
		activities: result.activities,
		source: result.source,
		cutShort: cutShortFrom(result, year),
		parseErrors: result.errors
	};
}
