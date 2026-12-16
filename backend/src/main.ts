import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { Client } from 'pg';
import * as path from 'path';

/** Creates the schema (and, for a local server, the database) if missing. */
async function ensureDb() {
  const schema = process.env.DB_SCHEMA || 'solto';
  if (!/^[a-z_][a-z0-9_]*$/i.test(schema)) throw new Error('Invalid DB_SCHEMA');
  if (process.env.DATABASE_URL) {
    // Hosted database (e.g. Neon): the database already exists, only create our schema.
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    await c.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
    await c.end();
    return;
  }
  const base = { host: process.env.DB_HOST, port: +(process.env.DB_PORT || 5432), user: process.env.DB_USER, password: process.env.DB_PASSWORD };
  const name = process.env.DB_NAME || 'solto';
  if (!/^[a-z_][a-z0-9_]*$/i.test(name)) throw new Error('Invalid DB_NAME');
  const admin = new Client({ ...base, database: 'postgres' });
  await admin.connect();
  const ex = await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [name]);
  if (!ex.rowCount) { await admin.query(`CREATE DATABASE "${name}"`); console.log(`Created database ${name}`); }
  await admin.end();
  const c = new Client({ ...base, database: name });
  await c.connect();
  await c.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
  await c.end();
}

async function bootstrap() {
  await ensureDb();
  const { AppModule } = await import('./app.module');
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: false });
  // a trailing slash in FRONTEND_URL would make links like https://site//admin/...
  if (process.env.FRONTEND_URL) process.env.FRONTEND_URL = process.env.FRONTEND_URL.replace(/\/+$/, '');
  app.setGlobalPrefix('api', { exclude: [] });
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  // Browser origins allowed to call the API: the admin panel (FRONTEND_URL) plus any extra sites in CORS_ORIGINS (comma-separated),
  // e.g. the engineering website.
  // Every workspace's "Website link" (admin > Workspaces) is allowed too, so a new website works without touching .env.
  const norm = (o: string) => o.trim().replace(/\/+$/, '').toLowerCase();
  const fixed = new Set([process.env.FRONTEND_URL || 'http://localhost:3100', ...(process.env.CORS_ORIGINS || '').split(','),
    // the two company websites
    'https://solto-innovation-aviation.vercel.app', 'https://construction-solto.vercel.app']
    .flatMap((o) => o.split(',')).map(norm).filter(Boolean));
  const { DataSource } = await import('typeorm');
  const { Workspace } = await import('./entities');
  const { activeWorkspaces } = await import('./common');
  const wsRepo = app.get(DataSource).getRepository(Workspace);
  app.enableCors({
    credentials: true,
    origin: (origin, cb) => {
      if (!origin || fixed.has(norm(origin))) return cb(null, true);
      activeWorkspaces(wsRepo)
        .then((rows) => cb(null, rows.some((w) => { try { return !!w.websiteUrl && new URL(w.websiteUrl).origin.toLowerCase() === norm(origin); } catch { return false; } })))
        .catch(() => cb(null, false));
    },
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Uploaded images/videos are public. Resumes stay private and are served through guarded endpoints.
  app.useStaticAssets(path.join(process.cwd(), 'storage', 'uploads'), { prefix: '/files/uploads' });
  {
    // files not on this server's disk (e.g. after a redeploy) are served from the Supabase public bucket
    const sb = await import('./supabase');
    await sb.sbEnsureBuckets();
    if (sb.sbEnabled()) {
      app.use('/files/uploads', (req: any, res: any, next: any) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const rel = decodeURIComponent((req.path || '').replace(/^\/+/, ''));
        if (!rel || rel.includes('..')) return next();
        res.set('Cache-Control', 'public, max-age=86400');
        res.redirect(302, sb.sbPublicUrl(rel));
      });
    }
  }
  const { seedIfEmpty, ensureMasters, ensureWorkspaces, ensureContent } = await import('./seed');
  await seedIfEmpty(app);
  await ensureMasters(app);
  await ensureWorkspaces(app);
  await ensureContent(app);
  // sample content must never stop the API from starting
  await (await import('./seed-samples')).ensureSampleContent(app).catch((e) => console.error('Sample content skipped:', e?.message || e));
  await (await import('./seed-samples')).ensureSampleDownloads(app).catch((e) => console.error('Sample downloads skipped:', e?.message || e));
  const port = +(process.env.PORT || 4100);
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/api`);
}
bootstrap().catch((e) => { console.error(e); process.exit(1); });
