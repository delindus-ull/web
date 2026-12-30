export function fitWithin(w: number, h: number, max: number): { width: number; height: number } {
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * s), height: Math.round(h * s) };
}

export function decodeImage(file: File): Promise<ImageBitmap> {
  return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('formato');
  });
}

export async function encodeCanvas(canvas: HTMLCanvasElement, quality = 0.82): Promise<Blob> {
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  let blob = await encode('image/webp');
  // Safari cannot encode WebP and silently returns PNG
  if (blob && blob.type !== 'image/webp') blob = await encode('image/jpeg');
  if (!blob) throw new Error('formato');
  return blob;
}

export async function resizeImage(file: File, max: number, quality?: number): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await decodeImage(file);
  const { width, height } = fitWithin(bmp.width, bmp.height, max);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  return { blob: await encodeCanvas(canvas, quality), width, height };
}
