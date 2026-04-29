<script lang="ts">
	import { Textarea } from '$lib/components/ui/textarea';
	import { codeState } from '$lib/state/code.svelte';
</script>

<Textarea
	bind:value={codeState.value}
	class="h-full w-full resize-none rounded-none border-0 font-mono text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
	placeholder="Type Mermaid syntax here…"
	spellcheck={false}
/>
