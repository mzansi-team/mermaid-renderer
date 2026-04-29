import { SAMPLE_DIAGRAM } from '$lib/sample';

const STORAGE_KEY = 'mermaid-viewer:code';

function readStored(): string {
	if (typeof localStorage === 'undefined') return SAMPLE_DIAGRAM;
	const stored = localStorage.getItem(STORAGE_KEY);
	return stored !== null ? stored : SAMPLE_DIAGRAM;
}

function persist(value: string): void {
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(STORAGE_KEY, value);
	}
}

function createCodeState() {
	let value = $state(readStored());

	return {
		get value() {
			return value;
		},
		set value(next: string) {
			value = next;
			persist(next);
		},
		reset() {
			value = SAMPLE_DIAGRAM;
			persist(SAMPLE_DIAGRAM);
		}
	};
}

export const codeState = createCodeState();
