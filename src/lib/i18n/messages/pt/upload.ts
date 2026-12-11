import { plural } from '#lib/i18n/plural.js';
import type { upload as en } from '../en/upload.js';
export const upload: typeof en = {
	garminUnits: 'Quais unidades sua conta Garmin usa?',
	garminUnitsHint:
		'Os arquivos Garmin não informam isso, então escolha as unidades em que sua conta mostra as distâncias.',
	metric: 'Métrico',
	imperial: 'Imperial',
	otherFile: 'Enviar outro arquivo',
	drop: 'Arraste seu CSV do Garmin ou seu .zip do Strava aqui',
	browse: 'ou clique para procurar',
	saved: 'Já salvou seu ano? Arraste o arquivo .json',
	privacy: 'Seus dados nunca saem deste navegador',
	retry: 'Clique para tentar novamente',
	analyzing: 'Analisando atividades...',
	invalidExtension:
		'Envie um arquivo CSV, um .zip da exportação do Strava ou um arquivo .json salvo.',
	zipUnreadable:
		'Não conseguimos abrir este arquivo .zip. Baixe novamente o seu arquivo do Strava, ou descompacte-o e envie o activities.csv dele.',
	zipUnsupportedBrowser:
		'Este navegador não consegue abrir arquivos .zip. Atualize o seu navegador, ou descompacte o arquivo do Strava e envie o activities.csv dele.',
	zipMissingActivities:
		'Este .zip não tem activities.csv. Envie o .zip da exportação da sua conta do Strava, ou o CSV de atividades do Garmin Connect.',
	unrecognised:
		'Não foi possível reconhecer este arquivo. Envie o CSV de atividades do Garmin Connect ou activities.csv da exportação do Strava em inglês, espanhol, alemão, francês, italiano, holandês ou português.',
	stravaUnsupportedLanguage:
		'Esta exportação do Strava está em um idioma que ainda não conseguimos ler. Configure o Strava em inglês, espanhol, alemão, francês, italiano, holandês ou português, solicite um novo arquivo e envie o activities.csv dele.',
	stravaWrongCsv:
		'Este arquivo é da sua exportação do Strava, mas não tem atividades. Envie o activities.csv da mesma exportação, ou o .zip inteiro.',
	unknown: 'Não foi possível processar o arquivo.',
	'invalid-date': 'a data é inválida',
	'malformed-quotes': 'as aspas não correspondem',
	'missing-column': 'falta o tipo de atividade ou a data',
	singleRow: (row: number, reason: string) => `Não foi possível ler a linha ${row}: ${reason}.`,
	multipleRows: (count: string, row: number, reason: string) =>
		`Não foi possível ler ${count} linhas, por exemplo a linha ${row}: ${reason}.`,
	noActivities: (year: number) => `Nenhuma atividade de ${year} encontrada no arquivo.`,
	years: (range: string, year: number) =>
		`Este arquivo contém atividades de ${range}, nenhuma de ${year}.`,
	exportAgain: (year: number) => `Exporte suas atividades novamente para incluir ${year}.`,
	range: (first: number, last: number) => `${first} a ${last}`,
	skipped: (count: number, formatted: string) =>
		plural('pt', count, {
			one: `${formatted} linha não pôde ser lida e foi ignorada`,
			other: `${formatted} linhas não puderam ser lidas e foram ignoradas`
		}),
	unsupportedVersion: 'Este ano salvo é de outra versão do ActiveYear.',
	wrongYear: (year: number, expected: number) =>
		`Este arquivo contém seu ano ${year}, não ${expected}. Envie sua exportação de ${expected}.`,
	invalidSaved: 'Este arquivo não é um ano salvo do ActiveYear.',
	garminDataExport:
		'Este arquivo é de uma exportação de dados da Garmin. Envie o CSV de atividades do Garmin Connect.',
	loading: ['Aquecendo as pernas...']
};
