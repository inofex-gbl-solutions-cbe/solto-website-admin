// Promise-based "adjust image" pop-up for the admin: move, zoom and crop a picture before it is uploaded.
import { img } from './api';

export type CropOpts = {
  title?: string;
  /** Round profile-photo crop: always square, with a circle guide. */
  round?: boolean;
  /** Shape selected when the pop-up opens (width / height). Default: the picture's own shape. */
  aspect?: number;
  /** Longest side of the result in pixels. */
  maxSide?: number;
};

const TYPES = /^image\/(png|jpe?g|webp)$/;
/** GIFs (animation) and ICO files cannot be cropped without breaking them, so they skip the pop-up. */
export const canCropUrl = (u?: string | null) => !!u && /\.(png|jpe?g|webp)(\?.*)?$/i.test(u);

/** Resolves to the cropped file, the same file object when nothing was changed, or null when cancelled. */
export function askCrop(file: File, opts: CropOpts = {}): Promise<File | null> {
  if (typeof window === 'undefined' || !TYPES.test(file.type)) return Promise.resolve(file);
  return new Promise((resolve) => {
    const ev = new CustomEvent('admin-crop', { detail: { file, opts, resolve }, cancelable: true });
    if (window.dispatchEvent(ev)) resolve(file); // no host mounted: upload as it is
  });
}

/** Adjust a picture that is already uploaded. Null when cancelled or left unchanged. */
export async function askCropUrl(url: string, opts: CropOpts = {}): Promise<File | null> {
  // skip the browser cache: the copy saved by the <img> tag has no cross-origin headers
  const res = await fetch(img(url), { cache: 'reload' }).catch(() => null);
  if (!res?.ok) throw new Error('Could not open this image to adjust it. Please upload it again.');
  const blob = await res.blob();
  if (!TYPES.test(blob.type)) throw new Error('This type of image cannot be adjusted.');
  const file = new File([blob], decodeURIComponent(url.split('?')[0].split('/').pop() || 'image'), { type: blob.type });
  const out = await askCrop(file, opts);
  return out === file ? null : out;
}
