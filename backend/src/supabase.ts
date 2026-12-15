/**
 * Supabase Storage (REST) helpers. Active only when SUPABASE_URL and SUPABASE_SECRET_KEY are set; otherwise every
 * function reports "disabled" and the app keeps using the local ./storage folder.
 *
 *  - PUBLIC bucket  (default "uploads"): product/banner/logo images. Read by anyone with the link; written only here.
 *  - PRIVATE bucket (default "private"): resumes. Never given a public link; the backend streams it to logged-in admins.
 */
import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '@nestjs/common';

const log = new Logger('Supabase');
const url = () => (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const key = () => process.env.SUPABASE_SECRET_KEY || '';
export const PUBLIC_BUCKET = () => process.env.SUPABASE_PUBLIC_BUCKET || 'uploads';
export const PRIVATE_BUCKET = () => process.env.SUPABASE_PRIVATE_BUCKET || 'private';

export const sbEnabled = () => !!(url() && key());

const headers = (extra: Record<string, string> = {}) => ({ Authorization: `Bearer ${key()}`, apikey: key(), ...extra });
const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');

const TYPES: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
export const contentTypeFor = (file: string) => TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';

/** Public link of a file in the public bucket. */
export const sbPublicUrl = (objectPath: string) => `${url()}/storage/v1/object/public/${PUBLIC_BUCKET()}/${enc(objectPath)}`;

/** Creates the two buckets if they don't exist yet (safe to call on every start). */
export async function sbEnsureBuckets() {
  if (!sbEnabled()) return;
  try {
    const r = await fetch(`${url()}/storage/v1/bucket`, { headers: headers() });
    if (!r.ok) throw new Error(`list buckets failed (${r.status}): ${await r.text()}`);
    const have = new Set(((await r.json()) as any[]).map((b) => b.name));
    for (const [name, isPublic] of [[PUBLIC_BUCKET(), true], [PRIVATE_BUCKET(), false]] as [string, boolean][]) {
      if (have.has(name)) continue;
      const c = await fetch(`${url()}/storage/v1/bucket`, { method: 'POST', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify({ id: name, name, public: isPublic }) });
      if (!c.ok) throw new Error(`create bucket ${name} failed (${c.status}): ${await c.text()}`);
      log.log(`Created ${isPublic ? 'public' : 'private'} bucket "${name}"`);
    }
  } catch (e: any) { log.error(`Bucket check failed: ${e.message}`); }
}

/** Uploads a buffer (or a local file) to a bucket, replacing any object with the same path. */
export async function sbUpload(bucket: string, objectPath: string, data: Buffer | string, contentType?: string) {
  const body = typeof data === 'string' ? fs.readFileSync(data) : data;
  const r = await fetch(`${url()}/storage/v1/object/${bucket}/${enc(objectPath)}`, {
    method: 'POST', headers: headers({ 'Content-Type': contentType || contentTypeFor(objectPath), 'x-upsert': 'true', 'cache-control': 'max-age=31536000' }), body: new Uint8Array(body),
  });
  if (!r.ok) throw new Error(`Supabase upload failed (${r.status}): ${await r.text()}`);
}

/** Downloads an object from a bucket (used for the private bucket). Returns null when missing. */
export async function sbDownload(bucket: string, objectPath: string): Promise<Buffer | null> {
  const r = await fetch(`${url()}/storage/v1/object/${bucket}/${enc(objectPath)}`, { headers: headers() });
  if (!r.ok) return null;
  return Buffer.from(await r.arrayBuffer());
}
