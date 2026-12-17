'use client';

import { browserClient, MEDIA_BUCKET } from './supabase';

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/**
 * Shrinks a photo in the browser before upload (long edge ≤ max, JPEG q≈0.86), so a 12 MB camera
 * file becomes ~500 KB and the public site stays fast. EXIF rotation is applied.
 */
async function prepare(file: File, max: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not encode image'))), 'image/jpeg', 0.86));
}

/** Uploads a photo to Supabase Storage and returns its public URL. */
export async function uploadImage(file: File, folder: 'hero' | 'projects' | 'site', max = 2400): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image`);
  const blob = await prepare(file, max);
  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const sb = browserClient();
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
  if (error) throw new Error(error.message);
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Deletes a previously uploaded photo (ignores bundled /images/… files). Best effort. */
export async function removeImage(url: string | null | undefined) {
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  if (!url || !url.includes(marker)) return;
  const path = decodeURIComponent(url.split(marker)[1].split('?')[0]);
  await browserClient().storage.from(MEDIA_BUCKET).remove([path]);
}

/** Tells the public site to refresh its pages now (instead of within 5 minutes). */
export async function refreshSite() {
  const { data } = await browserClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) return false;
  const res = await fetch('/api/revalidate', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  return res.ok;
}
