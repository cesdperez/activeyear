import { plural } from '#lib/i18n/plural.js';
import type { upload as en } from '../en/upload.js';
export const upload: typeof en = {
	garminUnits: 'Welke eenheden gebruikt je Garmin-account?',
	garminUnitsHint:
		'Garmin-bestanden vermelden dit niet. Kies daarom de eenheden waarin je account afstanden weergeeft.',
	metric: 'Metrisch',
	imperial: 'Imperiaal',
	otherFile: 'Een ander bestand uploaden',
	drop: 'Sleep je Garmin-CSV of je Strava-archief (.zip) hierheen',
	browse: 'of klik om te bladeren',
	saved: 'Je jaar al opgeslagen? Sleep het .json-bestand hierheen',
	privacy: 'Je gegevens verlaten deze browser nooit',
	retry: 'Klik om opnieuw te proberen',
	analyzing: 'Activiteiten analyseren...',
	invalidExtension: 'Upload een CSV, een Strava-export als .zip of een opgeslagen .json-bestand.',
	zipUnreadable:
		'We konden dit .zip-bestand niet openen. Download je Strava-archief opnieuw, of pak het uit en upload de activities.csv daaruit.',
	zipUnsupportedBrowser:
		'Deze browser kan geen .zip-bestanden openen. Werk je browser bij, of pak het Strava-archief uit en upload de activities.csv daaruit.',
	zipMissingActivities:
		'Dit .zip-bestand bevat geen activities.csv. Upload de .zip van je Strava-accountexport, of de activiteiten-CSV van Garmin Connect.',
	unrecognised:
		'Dit bestand is niet herkend. Upload de activiteiten-CSV van Garmin Connect of activities.csv uit je Strava-export in het Engels, Spaans, Duits, Frans, Italiaans, Nederlands of Portugees.',
	stravaUnsupportedLanguage:
		'Deze Strava-export is in een taal die we nog niet kunnen lezen. Stel Strava in op Engels, Spaans, Duits, Frans, Italiaans, Nederlands of Portugees, vraag een nieuw archief aan en upload de activities.csv daaruit.',
	stravaWrongCsv:
		'Dit bestand komt uit je Strava-archief, maar bevat geen activiteiten. Upload activities.csv uit hetzelfde archief, of de hele .zip.',
	unknown: 'Bestand kon niet worden verwerkt.',
	'invalid-date': 'de datum is ongeldig',
	'malformed-quotes': 'de aanhalingstekens komen niet overeen',
	'missing-column': 'het activiteitstype of de datum ontbreekt',
	singleRow: (row: number, reason: string) => `Rij ${row} kon niet worden gelezen: ${reason}.`,
	multipleRows: (count: string, row: number, reason: string) =>
		`${count} rijen konden niet worden gelezen, bijvoorbeeld rij ${row}: ${reason}.`,
	noActivities: (year: number) => `Geen activiteiten uit ${year} gevonden in het bestand.`,
	years: (range: string, year: number) =>
		`Dit bestand bevat activiteiten van ${range}, geen uit ${year}.`,
	exportAgain: (year: number) => `Exporteer je activiteiten opnieuw zodat ${year} erin staat.`,
	range: (first: number, last: number) => `${first} tot ${last}`,
	skipped: (count: number, formatted: string) =>
		plural('nl', count, {
			one: `${formatted} onleesbare rij overgeslagen`,
			other: `${formatted} onleesbare rijen overgeslagen`
		}),
	unsupportedVersion: 'Dit opgeslagen jaar komt uit een andere versie van ActiveYear.',
	wrongYear: (year: number, expected: number) =>
		`Dit bestand bevat je jaar ${year}, niet ${expected}. Upload je export van ${expected}.`,
	invalidSaved: 'Dit bestand is geen opgeslagen ActiveYear-jaar.',
	garminDataExport:
		'Dit bestand komt uit een Garmin-gegevensexport. Upload in plaats daarvan de activiteiten-CSV van Garmin Connect.',
	loading: ['Kuiten opwarmen...']
};
