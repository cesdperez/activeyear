import { describe, expect, it } from 'vitest';
import { isOtherStravaArchiveCsv } from './stravaArchive.js';

describe('other Strava archive CSVs', () => {
	it.each([
		'clubs.csv',
		'Starred_Routes.CSV',
		'global_challenges.csv',
		'bikes (1).csv',
		'shoes(2).csv'
	])('recognises %s by its name', (name) => {
		expect(isOtherStravaArchiveCsv(name, 'a,b\n1,2')).toBe(true);
	});

	it.each([
		'scores.csv',
		'activities.csv',
		'my profile.csv',
		'clubs.json',
		'profile.csv',
		'orders.csv',
		'contacts.csv',
		'events.csv',
		'routes.csv',
		'goals.csv',
		'media.csv',
		'posts.csv',
		'comments.csv',
		'followers.csv',
		'segments.csv'
	])('does not match %s by its name', (name) => {
		expect(isOtherStravaArchiveCsv(name, 'a,b\n1,2')).toBe(false);
	});

	it('recognises a renamed comments.csv by its header', () => {
		expect(
			isOtherStravaArchiveCsv('export.csv', 'Comment Date,Comment\n2025-01-01,Nice ride')
		).toBe(true);
	});

	it('does not match a header with only one of the comment columns', () => {
		expect(isOtherStravaArchiveCsv('export.csv', 'Comment,Score\nNice,3')).toBe(false);
	});
});
