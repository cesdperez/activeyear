import { firstLine, readHeaderCells } from './csv.js';

// Files Strava's "Download your account" archive holds next to activities.csv.
const STRAVA_ARCHIVE_FILES = new Set([
	'applications',
	'bikes',
	'blocks',
	'clubs',
	'comments',
	'components',
	'connected_apps',
	'contacts',
	'email_preferences',
	'events',
	'favorites',
	'flags',
	'followers',
	'following',
	'follows',
	'general_preferences',
	'global_challenges',
	'goals',
	'group_challenges',
	'local_legend_segments',
	'logins',
	'media',
	'memberships',
	'messaging',
	'mobile_device_identifiers',
	'orders',
	'partner_opt_outs',
	'posts',
	'privacy_zones',
	'profile',
	'reactions',
	'routes',
	'segments',
	'shoes',
	'social_settings',
	'starred_routes',
	'starred_segments',
	'support_tickets',
	'visibility_settings'
]);

const ARCHIVE_HEADER_SIGNATURES = [['Comment Date', 'Comment']];

// Browsers and file managers add " (1)" when the same file is downloaded twice.
const archiveName = (name: string) =>
	name
		.toLowerCase()
		.replace(/\.csv$/, '')
		.replace(/\s*\(\d+\)$/, '');

const hasSignatureHeader = (content: string) => {
	const headers = new Set(readHeaderCells(firstLine(content)));
	return ARCHIVE_HEADER_SIGNATURES.some((signature) => signature.every((h) => headers.has(h)));
};

/** True when the CSV is a file from a Strava account archive other than activities.csv. */
export function isOtherStravaArchiveCsv(name: string, content: string): boolean {
	if (!/\.csv$/i.test(name)) return false;
	return STRAVA_ARCHIVE_FILES.has(archiveName(name)) || hasSignatureHeader(content);
}
