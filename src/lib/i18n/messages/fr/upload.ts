import { plural } from '#lib/i18n/plural.js';
import type { upload as en } from '../en/upload.js';
export const upload: typeof en = {
	garminUnits: 'Quelles unités votre compte Garmin utilise-t-il ?',
	garminUnitsHint:
		'Les fichiers Garmin ne le précisent pas. Choisissez donc les unités dans lesquelles votre compte affiche les distances.',
	metric: 'Métrique',
	imperial: 'Impérial',
	otherFile: 'Importer un autre fichier',
	drop: 'Déposez votre CSV Garmin ou votre .zip Strava ici',
	browse: 'ou cliquez pour parcourir',
	saved: 'Année déjà enregistrée ? Déposez le fichier .json',
	privacy: 'Vos données ne quittent jamais ce navigateur',
	retry: 'Cliquez pour réessayer',
	analyzing: 'Analyse des activités...',
	invalidExtension:
		'Veuillez importer un fichier CSV, un export Strava en .zip ou un fichier .json enregistré.',
	zipUnreadable:
		'Impossible d’ouvrir ce fichier .zip. Téléchargez à nouveau votre archive Strava, ou décompressez-la et importez son fichier activities.csv.',
	zipUnsupportedBrowser:
		'Ce navigateur ne peut pas ouvrir les fichiers .zip. Mettez à jour votre navigateur, ou décompressez l’archive Strava et importez son fichier activities.csv.',
	zipMissingActivities:
		'Ce .zip ne contient pas de fichier activities.csv. Importez le .zip de l’export de votre compte Strava, ou le CSV des activités Garmin Connect.',
	unrecognised:
		'Nous n’avons pas reconnu ce fichier. Importez le CSV des activités Garmin Connect ou activities.csv de votre export Strava en anglais, espagnol, allemand, français, italien, néerlandais ou portugais.',
	stravaUnsupportedLanguage:
		'Cet export Strava est dans une langue que nous ne savons pas encore lire. Réglez Strava en anglais, espagnol, allemand, français, italien, néerlandais ou portugais, demandez une nouvelle archive et importez son fichier activities.csv.',
	stravaWrongCsv:
		'Ce fichier vient de votre archive Strava, mais ne contient aucune activité. Importez activities.csv de la même archive, ou le .zip entier.',
	unknown: 'Impossible de traiter le fichier.',
	'invalid-date': 'la date est invalide',
	'malformed-quotes': 'les guillemets ne correspondent pas',
	'missing-column': 'le type d’activité ou la date manque',
	singleRow: (row: number, reason: string) => `La ligne ${row} n’a pas pu être lue : ${reason}.`,
	multipleRows: (count: string, row: number, reason: string) =>
		`${count} lignes n’ont pas pu être lues, par exemple la ligne ${row} : ${reason}.`,
	noActivities: (year: number) => `Aucune activité de ${year} trouvée dans le fichier.`,
	years: (range: string, year: number) =>
		`Ce fichier contient des activités de ${range}, aucune de ${year}.`,
	exportAgain: (year: number) => `Exportez à nouveau vos activités pour inclure ${year}.`,
	range: (first: number, last: number) => `${first} à ${last}`,
	skipped: (count: number, formatted: string) =>
		plural('fr', count, {
			one: `${formatted} ligne illisible ignorée`,
			other: `${formatted} lignes illisibles ignorées`
		}),
	unsupportedVersion: 'Cette année enregistrée provient d’une autre version d’ActiveYear.',
	wrongYear: (year: number, expected: number) =>
		`Ce fichier contient votre année ${year}, pas ${expected}. Importez votre export de ${expected}.`,
	invalidSaved: 'Ce fichier n’est pas une année enregistrée ActiveYear.',
	garminDataExport:
		'Ce fichier provient d’un export de données Garmin. Importez plutôt le CSV des activités Garmin Connect.',
	loading: ['Échauffement des mollets...']
};
