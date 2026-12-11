import { plural } from '#lib/i18n/plural.js';
import type { upload as en } from '../en/upload.js';
export const upload: typeof en = {
	garminUnits: 'Welche Einheiten verwendet dein Garmin-Konto?',
	garminUnitsHint:
		'Garmin-Dateien geben das nicht an. Wähle daher die Einheiten, in denen dein Konto Entfernungen anzeigt.',
	metric: 'Metrisch',
	imperial: 'Imperial',
	otherFile: 'Eine andere Datei hochladen',
	drop: 'Ziehe deine Garmin-CSV oder dein Strava-Archiv (.zip) hierher',
	browse: 'oder klicke zum Auswählen',
	saved: 'Dein Jahr schon gespeichert? Ziehe die .json-Datei hierher',
	privacy: 'Deine Daten verlassen diesen Browser nie',
	retry: 'Klicke, um es erneut zu versuchen',
	analyzing: 'Aktivitäten werden analysiert...',
	invalidExtension:
		'Bitte lade eine CSV-Datei, einen Strava-Export als .zip oder eine gespeicherte .json-Datei hoch.',
	zipUnreadable:
		'Diese .zip-Datei ließ sich nicht öffnen. Lade dein Strava-Archiv erneut herunter, oder entpacke es und lade dessen activities.csv hoch.',
	zipUnsupportedBrowser:
		'Dieser Browser kann keine .zip-Dateien öffnen. Aktualisiere deinen Browser, oder entpacke das Strava-Archiv und lade dessen activities.csv hoch.',
	zipMissingActivities:
		'Diese .zip-Datei enthält keine activities.csv. Lade die .zip-Datei deines Strava-Kontoexports hoch, oder die Aktivitäten-CSV von Garmin Connect.',
	unrecognised:
		'Diese Datei wurde nicht erkannt. Lade die Aktivitäten-CSV von Garmin Connect oder activities.csv aus deinem Strava-Export auf Englisch, Spanisch, Deutsch, Französisch, Italienisch, Niederländisch oder Portugiesisch hoch.',
	stravaUnsupportedLanguage:
		'Dieser Strava-Export ist in einer Sprache, die wir noch nicht lesen können. Stelle Strava auf Englisch, Spanisch, Deutsch, Französisch, Italienisch, Niederländisch oder Portugiesisch um, fordere ein neues Archiv an und lade dessen activities.csv hoch.',
	stravaWrongCsv:
		'Diese Datei stammt aus deinem Strava-Archiv, enthält aber keine Aktivitäten. Lade activities.csv aus demselben Archiv hoch, oder die ganze .zip-Datei.',
	unknown: 'Datei konnte nicht verarbeitet werden.',
	'invalid-date': 'das Datum ist ungültig',
	'malformed-quotes': 'die Anführungszeichen stimmen nicht überein',
	'missing-column': 'Aktivitätstyp oder Datum fehlt',
	singleRow: (row: number, reason: string) =>
		`Zeile ${row} konnte nicht gelesen werden: ${reason}.`,
	multipleRows: (count: string, row: number, reason: string) =>
		`${count} Zeilen konnten nicht gelesen werden, z. B. Zeile ${row}: ${reason}.`,
	noActivities: (year: number) => `Keine Aktivitäten aus ${year} in der Datei gefunden.`,
	years: (range: string, year: number) =>
		`Diese Datei enthält Aktivitäten von ${range}, keine aus ${year}.`,
	exportAgain: (year: number) =>
		`Exportiere deine Aktivitäten erneut, damit ${year} enthalten ist.`,
	range: (first: number, last: number) => `${first} bis ${last}`,
	skipped: (count: number, formatted: string) =>
		plural('de', count, {
			one: `${formatted} nicht lesbare Zeile übersprungen`,
			other: `${formatted} nicht lesbare Zeilen übersprungen`
		}),
	unsupportedVersion: 'Dieses gespeicherte Jahr stammt aus einer anderen Version von ActiveYear.',
	wrongYear: (year: number, expected: number) =>
		`Diese Datei enthält dein Jahr ${year}, nicht ${expected}. Lade deinen Export für ${expected} hoch.`,
	invalidSaved: 'Diese Datei ist kein gespeichertes ActiveYear-Jahr.',
	garminDataExport:
		'Diese Datei stammt aus einem Garmin-Datenexport. Lade stattdessen die Aktivitäten-CSV von Garmin Connect hoch.',
	loading: ['Waden werden aufgewärmt...']
};
