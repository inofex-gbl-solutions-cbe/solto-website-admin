import { Controller, Get, Header, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { DataSource } from 'typeorm';
import type { Response } from 'express';

const STARTED = new Date();

/** GET /api/health - for uptime monitors and load balancers. 200 when the API and database are up, 503 when the database is down. */
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private db: DataSource) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async check(@Res({ passthrough: true }) res: Response) {
    const t = Date.now();
    let database: { status: 'up' | 'down'; latencyMs?: number };
    try {
      await this.db.query('SELECT 1');
      database = { status: 'up', latencyMs: Date.now() - t };
    } catch (e: any) {
      console.error('Health check: database unreachable -', e?.message || e); // logged only, never sent to the public
      database = { status: 'down' };
    }
    const ok = database.status === 'up';
    res.status(ok ? 200 : 503);
    return {
      status: ok ? 'ok' : 'error',
      time: new Date().toISOString(),
      startedAt: STARTED.toISOString(),
      uptimeSec: Math.round(process.uptime()),
      version: process.env.npm_package_version || '1.0.0',
      checks: { database },
    };
  }
}
