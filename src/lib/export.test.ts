import { describe, it, expect, vi } from 'vitest';
import { svgToBlob, downloadBlob } from './export';

describe('svgToBlob', () => {
	it('wraps an SVG string in a Blob with image/svg+xml type', () => {
		const blob = svgToBlob('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
		expect(blob.type).toBe('image/svg+xml;charset=utf-8');
		expect(blob.size).toBeGreaterThan(0);
	});
});

describe('downloadBlob', () => {
	it('creates an object URL, clicks an anchor, and revokes the URL', () => {
		const createObjectURL = vi.fn(() => 'blob:mock');
		const revokeObjectURL = vi.fn();
		// @ts-expect-error - jsdom stubs
		URL.createObjectURL = createObjectURL;
		// @ts-expect-error - jsdom stubs
		URL.revokeObjectURL = revokeObjectURL;

		const click = vi.fn();
		const anchor = document.createElement('a');
		anchor.click = click;
		const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(anchor);

		downloadBlob(new Blob(['x']), 'test.txt');

		expect(createObjectURL).toHaveBeenCalledOnce();
		expect(click).toHaveBeenCalledOnce();
		expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');
		createElementSpy.mockRestore();
	});
});
