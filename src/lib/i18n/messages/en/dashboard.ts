import { plural } from '#lib/i18n/plural.js';

export const dashboard = {
	allActivities: 'All activities',
	backToStart: 'Back to start',
	supportExport: 'Enjoyed your recap? ActiveYear is free and made by one person.',
	cutShort: (date: string) =>
		`Your export starts on ${date}. If your year started earlier, scroll to the bottom of All Activities in Garmin Connect and export again.`,
	supportFooter: 'Enjoying ActiveYear?',
	buyMeAGel: 'Buy me a gel',
	opensKofi: '(opens ko-fi in a new tab)',
	customPicks: 'Your own picks.',
	highlightPresets: 'Highlight presets',
	addActivity: 'Add an activity',
	searchHint: 'Search by title, sport, month or distance',
	searchDone: 'Done',
	pickedCount: (n: number, limit: number) => `${n} of ${limit} picked`,
	searchResultsCapped: (shown: string, total: string) =>
		`Showing ${shown} of ${total}. Add words to narrow it down.`,
	noSearchMatches: 'No activities match',
	noPicks: 'No highlights picked. Pick a preset or search your activities.',
	removeHighlight: (title: string, date: string) => `Remove ${title}, ${date}, from highlights`,
	removedHighlight: (x: string) => `Removed ${x}`,
	addedHighlight: (x: string) => `Added ${x}`,
	highlightLimit: (n: number) => `${n} highlights max. Remove one to add another.`,
	searchResults: (n: number) => `${n} ${plural('en', n, { one: 'result', other: 'results' })}`,
	presets: {
		longest: { label: 'Longest', description: 'Your longest sessions of the year.' },
		farthest: { label: 'Farthest', description: 'The days you went the distance.' },
		climbs: { label: 'Biggest climbs', description: 'Where you gained the most elevation.' },
		'per-sport': {
			label: 'Best of each sport',
			description: 'Your longest session in every sport.'
		},
		'best-month': {
			label: 'Epic month',
			description: 'The month you moved the most, at its best.'
		},
		favorites: {
			label: 'Garmin favorites',
			description: 'The activities you starred in Garmin Connect.'
		}
	},

	totalDistance: 'Total distance',
	elevationGained: 'Elevation gained',
	timeActive: 'Time active',
	caloriesBurned: 'Calories burned',
	personalRecords: 'Personal records',
	bySport: 'By sport',
	whenYouTrain: 'When you train',
	saveMyYear: 'Save my year',
	reopenRecap: 'Reopen this recap later without exporting again',
	distanceUnit: 'Distance unit',
	celebrationConfetti: 'Celebration confetti',
	yourYearSoFar: (year: number) => `Your ${year} so far`,
	yourYear: (year: number) => `Your ${year}`,
	activitySummaryActivities: (n: string, count: number) =>
		`${n} ${plural('en', count, { one: 'activity', other: 'activities' })} across`,
	activitySummaryDays: (n: string, count: number) =>
		`${n} ${plural('en', count, { one: 'active day', other: 'active days' })}`,
	activeDaysLabel: (count: number) =>
		plural('en', count, { one: 'Active day', other: 'Active days' }),
	dayStreak: 'Day streak',
	percentOfYearSoFar: (percent: string) => `${percent} of the year so far`,
	percentOfYear: (percent: string) => `${percent} of the year`,
	longestDistance: 'Longest distance',
	longestDuration: 'Longest duration',
	biggestBurn: 'Biggest burn',
	breakdownMetric: 'Breakdown metric',
	activities: 'Activities',
	time: 'Time',
	highlights: 'Highlights',
	stravaHighlights: "Your longest sessions of the year. Strava exports don't include favorites.",
	noHighlights: 'No highlights yet',
	garminFavoritesHint:
		'Mark activities as favorites in Garmin Connect by tapping the star icon on any activity, then re-export your data to see them here.',
	quarter: (quarter: number) => `Q${quarter}`,
	jumpExport: 'Jump to Export',
	fewerStats: 'Fewer stats',
	moreStats: 'More stats',
	quarters: 'Quarters',
	rest: 'Rest',
	demoData: 'Demo data',
	noData: 'No data',
	noActivities: 'No activities',
	longestBreak: 'Longest break',
	day: 'day',
	days: 'days',
	to: 'to',
	noRestDay: 'No rest day between activities.',
	byWeekday: 'By weekday',
	averageActivity: 'Average per activity',
	activeDays: 'Active days',
	longestStreakDays: 'Longest streak in days',
	totals: 'Totals',
	weekday: 'Day',
	sport: 'Sport',
	distance: 'Distance'
};
