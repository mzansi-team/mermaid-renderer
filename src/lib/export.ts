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

export async function svgToPng(svg: string, background: string): Promise<Blob> {
	const blob = svgToBlob(svg);
	const url = URL.createObjectURL(blob);

	try {
		const img = await loadImage(url);
		const dpr = window.devicePixelRatio || 1;
		const canvas = document.createElement('canvas');
		canvas.width = img.width * 2 * dpr;
		canvas.height = img.height * 2 * dpr;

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

export async function downloadPng(svg: string, background: string, filename = 'diagram.png'): Promise<void> {
	const blob = await svgToPng(svg, background);
	downloadBlob(blob, filename);
}
