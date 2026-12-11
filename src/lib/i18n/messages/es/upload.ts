import { plural } from '#lib/i18n/plural.js';
import type { upload as en } from '../en/upload.js';
export const upload: typeof en = {
	garminUnits: '¿Qué unidades usa tu cuenta de Garmin?',
	garminUnitsHint:
		'Los archivos de Garmin no lo indican, así que elige las unidades en las que tu cuenta muestra las distancias.',
	metric: 'Métrico',
	imperial: 'Imperial',
	otherFile: 'Subir otro archivo',
	drop: 'Arrastra aquí tu CSV de Garmin o tu .zip de Strava',
	browse: 'o haz clic para buscar',
	saved: '¿Ya guardaste tu año? Arrastra el archivo .json',
	privacy: 'Tus datos nunca salen de este navegador',
	retry: 'Haz clic para intentarlo de nuevo',
	analyzing: 'Analizando actividades...',
	invalidExtension:
		'Sube un archivo CSV, un .zip de exportación de Strava o un archivo .json guardado.',
	zipUnreadable:
		'No pudimos abrir este archivo .zip. Descarga de nuevo tu archivo de Strava, o descomprímelo y sube su activities.csv.',
	zipUnsupportedBrowser:
		'Este navegador no puede abrir archivos .zip. Actualiza tu navegador, o descomprime el archivo de Strava y sube su activities.csv.',
	zipMissingActivities:
		'Este .zip no tiene activities.csv. Sube el .zip de la exportación de tu cuenta de Strava, o el CSV de actividades de Garmin Connect.',
	unrecognised:
		'No pudimos reconocer este archivo. Sube el CSV de actividades de Garmin Connect o activities.csv de tu exportación de Strava en inglés, español, alemán, francés, italiano, neerlandés o portugués.',
	stravaUnsupportedLanguage:
		'Esta exportación de Strava está en un idioma que aún no podemos leer. Configura Strava en inglés, español, alemán, francés, italiano, neerlandés o portugués, solicita un nuevo archivo y sube su activities.csv.',
	stravaWrongCsv:
		'Este archivo es de tu exportación de Strava, pero no tiene actividades. Sube activities.csv de la misma exportación, o el .zip completo.',
	unknown: 'No se pudo procesar el archivo.',
	'invalid-date': 'la fecha no es válida',
	'malformed-quotes': 'las comillas no coinciden',
	'missing-column': 'falta el tipo de actividad o la fecha',
	singleRow: (row: number, reason: string) => `No se pudo leer la fila ${row}: ${reason}.`,
	multipleRows: (count: string, row: number, reason: string) =>
		`No se pudieron leer ${count} filas, por ejemplo la fila ${row}: ${reason}.`,
	noActivities: (year: number) => `No se encontraron actividades de ${year} en el archivo.`,
	years: (range: string, year: number) =>
		`Este archivo contiene actividades de ${range}, ninguna de ${year}.`,
	exportAgain: (year: number) => `Vuelve a exportar tus actividades para incluir ${year}.`,
	range: (first: number, last: number) => `${first} a ${last}`,
	skipped: (count: number, formatted: string) =>
		plural('es', count, {
			one: `Se omitió ${formatted} fila que no se pudo leer`,
			other: `Se omitieron ${formatted} filas que no se pudieron leer`
		}),
	unsupportedVersion: 'Este año guardado es de otra versión de ActiveYear.',
	wrongYear: (year: number, expected: number) =>
		`Este archivo contiene tu año ${year}, no ${expected}. Sube tu exportación de ${expected}.`,
	invalidSaved: 'Este archivo no es un año guardado de ActiveYear.',
	garminDataExport:
		'Este archivo es de una exportación de datos de Garmin. Sube en su lugar el CSV de actividades de Garmin Connect.',
	loading: ['Calentando las piernas...']
};
