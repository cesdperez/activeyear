import { SvelteMap } from 'svelte/reactivity';
import type { Activity, HighlightPreset } from '#lib/types/index.js';
import { HIGHLIGHTS_LIMIT } from '#lib/constants/export.js';
import { HIGHLIGHT_SEARCH_LIMIT } from '#lib/constants/highlights.js';
import {
	activitySearchText,
	availablePresets,
	presetHighlights,
	searchActivities,
	type SearchResults
} from '#lib/utils/highlights.js';
import { yearData } from './yearData.svelte.js';

class HighlightsStore {
	#customPicks = new SvelteMap<string, { activities: Activity[]; rankedByClimb: boolean }>();
	#scope = $derived(yearData.selectedSports.join(','));
	#preset = $state<HighlightPreset>('longest');
	#highlightPresets = $derived(availablePresets(yearData.activities));
	#activePreset = $derived(
		this.#highlightPresets.includes(this.#preset) ? this.#preset : 'longest'
	);
	#highlights = $derived(
		this.#customPicks.get(this.#scope)?.activities ??
			presetHighlights(yearData.activities, this.#activePreset)
	);
	#searchTexts = $derived(yearData.activities.map((activity) => activitySearchText(activity)));

	get highlights() {
		return this.#highlights;
	}

	get highlightPreset() {
		return this.#customPicks.has(this.#scope) ? 'custom' : this.#activePreset;
	}

	get highlightPresets() {
		return this.#highlightPresets;
	}

	get rankedByClimb() {
		return this.#customPicks.get(this.#scope)?.rankedByClimb ?? this.#activePreset === 'climbs';
	}

	#savePicks(activities: Activity[]) {
		this.#customPicks.set(this.#scope, { activities, rankedByClimb: this.rankedByClimb });
	}

	get canAddHighlight() {
		return this.#highlights.length < HIGHLIGHTS_LIMIT;
	}

	applyHighlightPreset(preset: HighlightPreset) {
		this.#customPicks.delete(this.#scope);
		this.#preset = preset;
	}

	addHighlight(activity: Activity) {
		if (!this.canAddHighlight || this.isHighlight(activity)) return;
		this.#savePicks(
			[...this.#highlights, activity].sort((a, b) => a.date.getTime() - b.date.getTime())
		);
	}

	removeHighlight(activity: Activity) {
		this.#savePicks(this.#highlights.filter((item) => item !== activity));
	}

	isHighlight(activity: Activity): boolean {
		return this.#highlights.includes(activity);
	}

	searchActivities(query: string): SearchResults {
		return searchActivities(yearData.activities, this.#searchTexts, query, HIGHLIGHT_SEARCH_LIMIT);
	}

	reset() {
		this.#customPicks.clear();
		this.#preset = 'longest';
	}
}

export const highlightsStore = new HighlightsStore();
