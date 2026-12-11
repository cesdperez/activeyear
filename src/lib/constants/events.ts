import { THEME_OPTIONS } from '#lib/constants/export.js';

const THEMES = THEME_OPTIONS.map((theme) => theme.value);

export const EVENT_VALUES = {
	upload_success: ['1-10', '11-50', '51-200', '200+'],
	upload_error: [
		'invalid-extension',
		'zip-unreadable',
		'zip-unsupported-browser',
		'zip-missing-activities',
		'unrecognised',
		'strava-unsupported-language',
		'strava-wrong-csv',
		'rows-rejected',
		'no-activities-in-year',
		'invalid-saved-year',
		'read-failed'
	],
	theme_selected: THEMES,
	export: THEMES,
	support_clicked: ['export', 'footer', 'floating'],
	more_stats_opened: [''],
	sports_count: ['1', '2', '3-5', '6+'],
	client_error: ['uncaught', 'unhandled-rejection', 'export-failed', 'export-fonts']
} as const;

// Open tabs of builds from before upload errors named their cause still send these.
export const LEGACY_EVENT_VALUES: Partial<Record<keyof typeof EVENT_VALUES, readonly string[]>> = {
	upload_error: ['unsupported-file-type', 'unsupported-format']
};

export const MAX_EVENT_BODY_LENGTH = 256;
export type EventName = keyof typeof EVENT_VALUES;
export type EventValue<E extends EventName> = (typeof EVENT_VALUES)[E][number];
