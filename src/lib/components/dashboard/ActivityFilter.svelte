<script lang="ts">
	import { CaretDown, Check, Funnel } from 'phosphor-svelte';
	import { i18n } from '#lib/i18n/i18n.svelte.js';
	import { exportLock } from '#lib/stores/exportLock.svelte.js';
	import { yearData } from '#lib/stores/yearData.svelte.js';
	import type { ActivityType } from '#lib/types/index.js';

	let open = $state(false);
	let container: HTMLDivElement;
	let trigger: HTMLButtonElement;
	const selected = $derived(yearData.selectedSports);
	const names = $derived(selected.map((type) => i18n.m.common.sports[type]));
	const label = $derived(names.length ? names.join(', ') : i18n.m.dashboard.allActivities);

	function toggle(type: ActivityType) {
		yearData.setSports(
			selected.includes(type) ? selected.filter((item) => item !== type) : [...selected, type]
		);
	}

	function closeOutside(event: Event) {
		if (open && !container.contains(event.target as Node)) open = false;
	}
</script>

<svelte:document
	onpointerdown={closeOutside}
	onfocusin={closeOutside}
	onkeydown={(event) => {
		if (open && event.key === 'Escape') {
			open = false;
			trigger.focus();
		}
	}}
/>

<div bind:this={container} class="relative min-w-0">
	<button
		type="button"
		bind:this={trigger}
		aria-expanded={open}
		aria-label={label}
		title={label}
		class="flex h-11 w-full min-w-11 items-center justify-center rounded-[var(--radius-control)] border px-2 text-xs font-semibold hover:border-[var(--color-accent)] disabled:opacity-50 sm:px-3 {selected.length
			? 'border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]'
			: 'border-[var(--color-border)] text-[var(--color-text-muted)]'}"
		disabled={exportLock.isExporting}
		onclick={() => (open = !open)}
	>
		<span class="hidden items-center gap-1 motion-safe:max-[360px]:flex">
			<Funnel class="h-4 w-4" weight="bold" aria-hidden="true" />
			{#if names.length}{names.length}{/if}
		</span>
		<span class="flex min-w-0 items-center gap-1 motion-safe:max-[360px]:hidden sm:gap-2">
			<span class="truncate">{names[0] ?? label}</span>
			{#if names.length > 1}
				<span>+{names.length - 1}</span>
			{/if}
			<CaretDown class="h-4 w-4 shrink-0" weight="bold" aria-hidden="true" />
		</span>
	</button>
	{#if open}
		<div
			role="group"
			aria-label={i18n.m.dashboard.bySport}
			class="panel fixed top-[68px] left-2 max-h-[calc(100dvh-5rem)] w-60 overflow-y-auto overscroll-contain p-1 shadow-xl sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2"
		>
			{#snippet option(name: string, active: boolean, action: () => void)}
				<button
					type="button"
					class="flex min-h-11 w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-3 text-left text-sm hover:bg-[var(--color-surface-hover)] aria-pressed:text-[var(--color-accent)]"
					aria-pressed={active}
					disabled={exportLock.isExporting}
					onclick={action}
				>
					{name}
					{#if active}<Check class="h-4 w-4" weight="bold" aria-hidden="true" />{/if}
				</button>
			{/snippet}
			{@render option(i18n.m.dashboard.allActivities, !selected.length, () =>
				yearData.setSports([])
			)}
			<hr class="my-1 border-[var(--color-border)]" />
			{#each yearData.availableSports as type (type)}
				{@render option(i18n.m.common.sports[type], selected.includes(type), () => toggle(type))}
			{/each}
		</div>
	{/if}
</div>
