<script lang="ts">
	import { renderMermaidSVG } from 'beautiful-mermaid';
	import { codeState } from '$lib/state/code.svelte';
	import { renderState } from '$lib/state/render.svelte';
	import { mode } from 'mode-watcher';

	let svg = $state<string | null>(null);
	let error = $state<string | null>(null);

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		const code = codeState.value;
		// read mode.current to register dependency on theme changes
		const _currentMode = mode.current;
		void _currentMode;

		if (debounceTimer) clearTimeout(debounceTimer);

		if (code.trim().length === 0) {
			svg = null;
			error = null;
			renderState.clear();
			return;
		}

		debounceTimer = setTimeout(() => {
			try {
				const rendered = renderMermaidSVG(code, {
					bg: 'var(--background)',
					fg: 'var(--foreground)',
					transparent: true
				});
				svg = rendered;
				error = null;
				renderState.set(rendered);
			} catch (err) {
				svg = null;
				error = err instanceof Error ? err.message : String(err);
				renderState.clear();
			}
		}, 300);

		return () => {
			if (debounceTimer) clearTimeout(debounceTimer);
		};
	});
</script>

<div class="flex h-full w-full items-center justify-center overflow-auto p-6">
	{#if error}
		<div class="max-w-full rounded-md border border-destructive bg-destructive/10 p-4 font-mono text-sm text-destructive whitespace-pre-wrap">
			{error}
		</div>
	{:else if svg}
		<div class="max-w-full [&_svg]:max-w-full [&_svg]:h-auto">
			{@html svg}
		</div>
	{:else}
		<p class="text-sm text-muted-foreground">Start typing on the left to see your diagram.</p>
	{/if}
</div>
