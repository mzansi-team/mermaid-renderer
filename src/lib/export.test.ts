import { describe, it, expect, vi } from 'vitest';
import { svgToBlob, downloadBlob, parseSvgDimensions } from './export';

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
		URL.createObjectURL = createObjectURL;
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

describe('parseSvgDimensions', () => {
	it('reads explicit width and height attributes', () => {
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="201.8"></svg>';
		expect(parseSvgDimensions(svg)).toEqual({ width: 140, height: 201.8 });
	});

	it('falls back to viewBox when width/height are missing', () => {
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"></svg>';
		expect(parseSvgDimensions(svg)).toEqual({ width: 320, height: 240 });
	});

	it('parses comma-separated viewBox values', () => {
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0,0,100,50"></svg>';
		expect(parseSvgDimensions(svg)).toEqual({ width: 100, height: 50 });
	});

	it('prefers width/height over viewBox when both exist', () => {
		const svg =
			'<svg xmlns="http://www.w3.org/2000/svg" width="50" height="60" viewBox="0 0 999 999"></svg>';
		expect(parseSvgDimensions(svg)).toEqual({ width: 50, height: 60 });
	});

	it('returns null when neither dimensions nor viewBox are present', () => {
		const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
		expect(parseSvgDimensions(svg)).toBeNull();
	});

	it('returns null for non-SVG roots', () => {
		const html = '<div>not an svg</div>';
		expect(parseSvgDimensions(html)).toBeNull();
	});

	it('rejects zero or negative dimensions', () => {
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="100"></svg>';
		expect(parseSvgDimensions(svg)).toBeNull();
	});
});
