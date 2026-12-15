import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminGuard, CurrentUser, Perm, Ws, pageArgs, slug } from './common';
import { ActivityService } from './services';
import { User } from './entities';

const STRIP = ['id', 'createdAt', 'updatedAt'];
export function clean(body: any) {
  const o: any = {};
  for (const [k, v] of Object.entries(body || {})) {
    if (STRIP.includes(k)) continue;
    o[k] = v === '' ? null : v; // '' -> null keeps date/number columns valid
  }
  return o;
}

export function toCsv(rows: any[], cols?: string[]) {
  if (!rows.length) return '';
  const keys = cols || Object.keys(rows[0]);
  const esc = (v: any) => {
    if (v == null) return '';
    let s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // avoid spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
}

interface CrudOpts {
  order?: Record<string, 'ASC' | 'DESC'>;
  search?: string[];
  slugFrom?: string;       // field to derive unique slug from
  upper?: string[];        // fields to uppercase
  relations?: string[];
  noCreate?: boolean;
  noDelete?: boolean;
  filters?: string[];      // query params matched as equality filters (e.g. status)
  scoped?: boolean;        // rows belong to a workspace (website): every call only sees / writes the current workspace's rows
  readers?: string[];      // other modules whose view right may also list/read these rows (e.g. masters used in another module's form)
}

/** Builds a permission-guarded admin controller with list/get/create/update/toggle/delete/export. */
export function crud(path: string, entity: any, module: string, opts: CrudOpts = {}) {
  @Controller(`admin/${path}`)
  @UseGuards(AdminGuard)
  class CrudController {
    constructor(@InjectRepository(entity) public repo: Repository<any>, public activity: ActivityService) {}

    /** Extra where-clause that keeps a scoped list inside the current workspace. */
    private scope(ws: number) { return opts.scoped ? { workspaceId: ws } : {}; }
    private async mine(id: number, ws: number) {
      const r = await this.repo.findOne({ where: { id, ...this.scope(ws) } as any });
      if (!r) throw new NotFoundException();
      return r;
    }

    private async uniqueSlug(data: any, selfId?: number, ws?: number) {
      if (!opts.slugFrom) return;
      const base = slug(data.slug || data[opts.slugFrom] || '');
      if (!base) return;
      let s = base, n = 1;
      while (true) {
        const ex = await this.repo.findOne({ where: { slug: s, ...(ws ? this.scope(ws) : {}) } as any });
        if (!ex || ex.id === selfId) break;
        s = `${base}-${++n}`;
      }
      data.slug = s;
    }
    private prep(data: any) {
      for (const f of opts.upper || []) if (data[f]) data[f] = String(data[f]).trim().toUpperCase();
      return data;
    }

    @Get() @Perm(module, 'view', opts.readers)
    async list(@Query() q: any, @Ws() ws: number) {
      const { page, size, skip, take } = pageArgs(q);
      const base: any = { ...this.scope(ws) };
      for (const f of opts.filters || []) if (q[f] !== undefined && q[f] !== '') base[f] = q[f];
      if ((q.active === 'true' || q.active === 'false') && this.repo.metadata.findColumnWithPropertyName('active')) base.active = q.active === 'true';
      const where: FindOptionsWhere<any>[] = opts.search && q.q
        ? opts.search.map((f) => ({ ...base, [f]: ILike(`%${q.q}%`) }))
        : [base];
      const [items, total] = await this.repo.findAndCount({ where, order: opts.order || { id: 'DESC' }, skip, take, relations: opts.relations as any });
      return { items, total, page, size };
    }

    @Get('export') @Perm(module, 'export')
    async export(@Res() res: any, @Ws() ws: number) {
      const rows = await this.repo.find({ where: this.scope(ws) as any, order: { id: 'ASC' } });
      res.setHeader('Content-Type', 'text/csv'); res.setHeader('Content-Disposition', `attachment; filename=${path}.csv`);
      res.send(toCsv(rows));
    }

    /** Saves a new display order: body { ids } in the wanted order; sortOrder becomes 1, 2, 3… */
    @Post('reorder') @Perm(module, 'edit')
    async reorder(@Body() b: { ids: number[] }, @CurrentUser() u: User, @Ws() ws: number) {
      if (!this.repo.metadata.findColumnWithPropertyName('sortOrder')) throw new BadRequestException('This list has no display order');
      const ids = (Array.isArray(b?.ids) ? b.ids : []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
      await this.repo.manager.transaction(async (m) => {
        for (let i = 0; i < ids.length; i++) await m.update(entity, { id: ids[i], ...this.scope(ws) }, { sortOrder: i + 1 } as any);
      });
      this.activity.log(u, 'reorder', path, 0);
      return { ok: true };
    }

    @Get(':id') @Perm(module, 'view', opts.readers)
    async get(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) {
      return this.mine(id, ws);
    }

    @Post() @Perm(module, 'create')
    async create(@Body() body: any, @CurrentUser() u: User, @Ws() ws: number) {
      if (opts.noCreate) throw new BadRequestException('Not allowed');
      const data = this.prep(clean(body));
      if (opts.scoped) data.workspaceId = ws; else delete data.workspaceId;
      await this.uniqueSlug(data, undefined, ws);
      const saved = await this.repo.save(this.repo.create(data) as any);
      this.activity.log(u, 'create', path, (saved as any).id);
      return saved;
    }

    @Put(':id') @Perm(module, 'edit')
    async update(@Param('id', ParseIntPipe) id: number, @Body() body: any, @CurrentUser() u: User, @Ws() ws: number) {
      const cur = await this.mine(id, ws);
      const data = this.prep(clean(body));
      delete data.workspaceId; // a row never moves to another workspace
      if (opts.slugFrom && (data.slug || data[opts.slugFrom] !== cur[opts.slugFrom])) await this.uniqueSlug(data, id, ws);
      await this.repo.save({ ...cur, ...data, id });
      this.activity.log(u, 'update', path, id);
      return this.repo.findOne({ where: { id } });
    }

    /** Publish / unpublish / activate switches need the separate "publish" permission. */
    @Patch(':id/toggle') @Perm(module, 'publish')
    async toggle(@Param('id', ParseIntPipe) id: number, @Body() b: { field: string; value: any }, @CurrentUser() u: User, @Ws() ws: number) {
      if (!['active', 'visible', 'status', 'featured', 'published', 'caseStudy'].includes(b.field)) throw new BadRequestException('Field not toggleable');
      await this.mine(id, ws);
      await this.repo.update(id, { [b.field]: b.value } as any);
      this.activity.log(u, `toggle:${b.field}=${b.value}`, path, id);
      return this.repo.findOne({ where: { id } });
    }

    @Delete(':id') @Perm(module, 'delete')
    async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() u: User, @Ws() ws: number) {
      if (opts.noDelete) throw new BadRequestException('Not allowed');
      await this.mine(id, ws);
      await this.repo.delete(id);
      this.activity.log(u, 'delete', path, id);
      return { ok: true };
    }
  }
  return CrudController;
}
