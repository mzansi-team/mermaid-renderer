import { SAMPLE_DIAGRAM } from '$lib/sample';

const STORAGE_KEY = 'mermaid-viewer:code';
const PERSIST_DELAY_MS = 500;

function readStored(): string {
	if (typeof localStorage === 'undefined') return SAMPLE_DIAGRAM;
	const stored = localStorage.getItem(STORAGE_KEY);
	return stored !== null ? stored : SAMPLE_DIAGRAM;
}

function writeStored(value: string): void {
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(STORAGE_KEY, value);
	}
}

function createCodeState() {
	let value = $state(readStored());

	let persistTimer: ReturnType<typeof setTimeout> | undefined;
	let pendingValue: string | null = null;

	function flushPersist(): void {
		if (persistTimer !== undefined) {
			clearTimeout(persistTimer);
			persistTimer = undefined;
		}
		if (pendingValue !== null) {
			writeStored(pendingValue);
			pendingValue = null;
		}
	}

	function schedulePersist(next: string): void {
		pendingValue = next;
		if (persistTimer !== undefined) clearTimeout(persistTimer);
		persistTimer = setTimeout(flushPersist, PERSIST_DELAY_MS);
	}

	if (typeof window !== 'undefined') {
		window.addEventListener('pagehide', flushPersist);
	}

	return {
		get value() {
			return value;
		},
		set value(next: string) {
			value = next;
			schedulePersist(next);
		},
		reset() {
			value = SAMPLE_DIAGRAM;
			flushPersist();
			writeStored(SAMPLE_DIAGRAM);
		}
	};
}

export const codeState = createCodeState();
