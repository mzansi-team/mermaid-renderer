<script lang="ts">
	import { renderMermaidSVG } from 'beautiful-mermaid';
	import { codeState } from '$lib/state/code.svelte';
	import { renderState } from '$lib/state/render.svelte';
	import { themeColorsFor } from '$lib/theme-colors';
	import { mode } from 'mode-watcher';

	const RENDER_DEBOUNCE_MS = 300;

	let error = $state<string | null>(null);

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	let lastCode: string | undefined;

	function render(code: string, isDark: boolean): void {
		try {
			const colors = themeColorsFor(isDark ? 'dark' : 'light');
			const rendered = renderMermaidSVG(code, {
				bg: colors.bg,
				fg: colors.fg,
				transparent: true
			});
			error = null;
			renderState.set(rendered);
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
			renderState.clear();
		}
	}

	$effect(() => {
		const code = codeState.value;
		const isDark = mode.current === 'dark';

		if (debounceTimer !== undefined) clearTimeout(debounceTimer);

		if (code.trim().length === 0) {
			error = null;
			renderState.clear();
			lastCode = code;
			return;
		}

		const isFirstRun = lastCode === undefined;
		const codeChanged = !isFirstRun && code !== lastCode;
		lastCode = code;

		if (codeChanged) {
			// User is editing — debounce.
			debounceTimer = setTimeout(() => render(code, isDark), RENDER_DEBOUNCE_MS);
		} else {
			// First paint or theme-only change — render synchronously so the diagram tracks the UI.
			render(code, isDark);
		}

		return () => {
			if (debounceTimer !== undefined) clearTimeout(debounceTimer);
		};
	});
</script>

<div class="flex h-full w-full items-center justify-center overflow-auto p-6">
	{#if error}
		<div
			class="max-w-full rounded-md border border-destructive bg-destructive/10 p-4 font-mono text-sm text-destructive whitespace-pre-wrap"
		>
			{error}
		</div>
	{:else if renderState.svg}
		<div class="max-w-full [&_svg]:max-w-full [&_svg]:h-auto">
			{@html renderState.svg}
		</div>
	{:else}
		<p class="text-sm text-muted-foreground">Start typing on the left to see your diagram.</p>
	{/if}
</div>
