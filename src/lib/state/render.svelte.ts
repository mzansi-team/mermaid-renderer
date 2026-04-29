function createRenderState() {
	let svg = $state<string | null>(null);

	return {
		get svg() {
			return svg;
		},
		set(next: string) {
			svg = next;
		},
		clear() {
			svg = null;
		}
	};
}

export const renderState = createRenderState();
