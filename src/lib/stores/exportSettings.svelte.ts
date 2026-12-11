import type { Theme, SummaryMetric, Unit, BreakdownMetric } from '#lib/types/index.js';
import { summaryMetricWithValue } from '#lib/utils/stats.js';
import { yearData } from './yearData.svelte.js';
import { browser } from '$app/env';
import { THEME_OPTIONS, THEME_STORAGE_KEY } from '#lib/constants/export.js';

function initialTheme(): Theme {
	if (browser) {
		try {
			const stored = localStorage.getItem(THEME_STORAGE_KEY);
			return THEME_OPTIONS.find((option) => option.value === stored)?.value ?? 'neon';
		} catch {
			return 'neon';
		}
	}
	return 'neon';
}

class ExportSettings {
	userName = $state<string>('');
	#displayName = $derived(this.userName.trim());
	#theme = $state<Theme>(initialTheme());
	userPfp = $state<string | null>(null);
	confettiEnabled = $state<boolean>(false);
	unit = $state<Unit>('km');
	breakdownMetric = $state<BreakdownMetric>('count');
	#preferredMetric = $state<SummaryMetric>('distance');

	get summaryMetric() {
		return yearData.stats
			? summaryMetricWithValue(yearData.stats, this.#preferredMetric, this.unit)
			: this.#preferredMetric;
	}

	set summaryMetric(metric: SummaryMetric) {
		this.#preferredMetric = metric;
	}

	get theme() {
		return this.#theme;
	}

	set theme(theme: Theme) {
		this.#theme = theme;
		if (browser) {
			try {
				localStorage.setItem(THEME_STORAGE_KEY, theme);
			} catch {
				// Storage can be unavailable even in a browser.
			}
		}
	}

	get displayName() {
		return this.#displayName;
	}
}

export const exportSettings = new ExportSettings();
