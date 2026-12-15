/**
 * One-time (re-runnable) copy of the files in ./storage to Supabase Storage:
 *   storage/uploads/**  ->  PUBLIC bucket  (same relative path, so existing /files/uploads/... links keep working)
 *   storage/resumes/**  ->  PRIVATE bucket ("resumes/<file>")
 * Run after `npm run build`:   node dist/sync-uploads.js
 */
import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();
import * as fs from 'fs';
import * as path from 'path';
import { PRIVATE_BUCKET, PUBLIC_BUCKET, sbEnabled, sbEnsureBuckets, sbUpload } from './supabase';

const walk = (dir: string): string[] => (!fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));

async function copy(root: string, bucket: string, prefix = '') {
  const files = walk(root);
  let ok = 0, failed = 0;
  for (const f of files) {
    const rel = prefix + path.relative(root, f).split(path.sep).join('/');
    try { await sbUpload(bucket, rel, f); ok++; } catch (e: any) { failed++; console.error(`  failed ${rel}: ${e.message}`); }
  }
  console.log(`${bucket}: ${ok} uploaded${failed ? `, ${failed} failed` : ''} (of ${files.length})`);
}

(async () => {
  if (!sbEnabled()) { console.error('Set SUPABASE_URL and SUPABASE_SECRET_KEY first.'); process.exit(1); }
  await sbEnsureBuckets();
  const storage = path.join(process.cwd(), 'storage');
  await copy(path.join(storage, 'uploads'), PUBLIC_BUCKET());
  await copy(path.join(storage, 'resumes'), PRIVATE_BUCKET(), 'resumes/');
})().catch((e) => { console.error(e); process.exit(1); });
