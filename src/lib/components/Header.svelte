<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { codeState } from '$lib/state/code.svelte';
	import { renderState } from '$lib/state/render.svelte';
	import { downloadSvg, downloadPng } from '$lib/export';
	import { themeColorsFor } from '$lib/theme-colors';
	import { mode, toggleMode } from 'mode-watcher';
	import { toast } from 'svelte-sonner';

	function handleReset() {
		codeState.reset();
		toast.success('Reset to sample diagram');
	}

	function handleExportSvg() {
		const svg = renderState.svg;
		if (!svg) return;
		try {
			downloadSvg(svg);
			toast.success('Exported diagram.svg');
		} catch (err) {
			toast.error('SVG export failed', {
				description: err instanceof Error ? err.message : String(err)
			});
		}
	}

	async function handleExportPng() {
		const svg = renderState.svg;
		if (!svg) return;
		const { bg } = themeColorsFor(mode.current === 'dark' ? 'dark' : 'light');
		try {
			await downloadPng(svg, bg);
			toast.success('Exported diagram.png');
		} catch (err) {
			toast.error('PNG export failed', {
				description: err instanceof Error ? err.message : String(err)
			});
		}
	}
</script>

<header class="flex items-center justify-between border-b px-4 py-2">
	<h1 class="text-sm font-semibold tracking-tight">Mermaid Viewer</h1>

	<div class="flex items-center gap-2">
		<Button variant="ghost" size="sm" onclick={handleReset}>Reset</Button>

		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Button {...props} variant="outline" size="sm" disabled={!renderState.svg}>
						Export
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item onclick={handleExportSvg} disabled={!renderState.svg}>Export as SVG</DropdownMenu.Item>
				<DropdownMenu.Item onclick={handleExportPng} disabled={!renderState.svg}>Export as PNG</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>

		<Button variant="ghost" size="sm" onclick={toggleMode} aria-label="Toggle theme">
			{mode.current === 'dark' ? '☀' : '☾'}
		</Button>
	</div>
</header>
