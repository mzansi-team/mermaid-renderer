<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Editor from '$lib/components/Editor.svelte';
	import Preview from '$lib/components/Preview.svelte';
	import * as Resizable from '$lib/components/ui/resizable';
</script>

<div class="flex h-screen flex-col">
	<Header />

	<Resizable.PaneGroup direction="horizontal" class="flex-1">
		<Resizable.Pane defaultSize={50} minSize={20}>
			<Editor />
		</Resizable.Pane>
		<Resizable.Handle withHandle />
		<Resizable.Pane defaultSize={50} minSize={20}>
			<Preview />
		</Resizable.Pane>
	</Resizable.PaneGroup>
</div>
