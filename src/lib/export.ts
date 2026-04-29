export function svgToBlob(svg: string): Blob {
	return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
}

export function downloadBlob(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}

export interface SvgDimensions {
	width: number;
	height: number;
}

const FALLBACK_DIMENSIONS: SvgDimensions = { width: 800, height: 600 };

export function parseSvgDimensions(svgString: string): SvgDimensions | null {
	if (typeof DOMParser === 'undefined') return null;

	const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml');
	const svgEl = doc.documentElement;
	if (!svgEl || svgEl.tagName.toLowerCase() !== 'svg') return null;

	const widthAttr = svgEl.getAttribute('width');
	const heightAttr = svgEl.getAttribute('height');
	if (widthAttr && heightAttr) {
		const w = parseFloat(widthAttr);
		const h = parseFloat(heightAttr);
		if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
			return { width: w, height: h };
		}
	}

	const viewBox = svgEl.getAttribute('viewBox');
	if (viewBox) {
		const parts = viewBox.split(/[\s,]+/).map(parseFloat);
		if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
			return { width: parts[2], height: parts[3] };
		}
	}

	return null;
}

function resolveDimensions(svg: string, img: HTMLImageElement): SvgDimensions {
	const parsed = parseSvgDimensions(svg);
	if (parsed) return parsed;
	if (img.naturalWidth > 0 && img.naturalHeight > 0) {
		return { width: img.naturalWidth, height: img.naturalHeight };
	}
	return FALLBACK_DIMENSIONS;
}

export async function svgToPng(svg: string, background: string): Promise<Blob> {
	const blob = svgToBlob(svg);
	const url = URL.createObjectURL(blob);

	try {
		const img = await loadImage(url);
		const { width, height } = resolveDimensions(svg, img);

		const canvas = document.createElement('canvas');
		canvas.width = width * 2;
		canvas.height = height * 2;

		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Could not acquire 2D canvas context');

		ctx.fillStyle = background;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

		return await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob((b) => {
				if (b) resolve(b);
				else reject(new Error('canvas.toBlob returned null'));
			}, 'image/png');
		});
	} finally {
		URL.revokeObjectURL(url);
	}
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error('Failed to load SVG into Image'));
		img.src = src;
	});
}

export function downloadSvg(svg: string, filename = 'diagram.svg'): void {
	downloadBlob(svgToBlob(svg), filename);
}

export async function downloadPng(
	svg: string,
	background: string,
	filename = 'diagram.png'
): Promise<void> {
	const blob = await svgToPng(svg, background);
	downloadBlob(blob, filename);
}
