'use client';
import { upload } from './api';

const LIMIT = 5 * 1024 * 1024; // the server's image limit

/**
 * Shrinks a photo in the browser before upload (longest side 2560 px, WebP or JPEG at ~85%), so large camera or
 * AI-generated images (often 8-15 MB PNGs) fit the 5 MB limit and load fast. GIFs and files under `minBytes` are left alone.
 */
export async function shrinkImage(file: File, minBytes = 900 * 1024): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size < minBytes) return file;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const toBlob = (type: string, q: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));
  let type = 'image/webp';
  let blob = await toBlob(type, 0.85);
  if (!blob || blob.type !== type) { type = 'image/jpeg'; blob = await toBlob(type, 0.85); }
  for (let q = 0.75; blob && blob.size > LIMIT * 0.96 && q >= 0.45; q -= 0.15) blob = await toBlob(type, q);
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + (type === 'image/webp' ? '.webp' : '.jpg'), { type });
}

/** Upload an image, compressing it first when needed. */
export async function uploadImage(file: File, minBytes?: number): Promise<string> {
  const f = await shrinkImage(file, minBytes);
  if (f.size > LIMIT) throw new Error(`${file.name} is larger than 5 MB even after compressing. Please use a smaller image.`);
  return upload(f);
}
