import {
  BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post, Put, Query, Res, UploadedFile,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, ILike, In, IsNull, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { diskStorage } from 'multer';
import {
  ActivityLog, DeviceToken, Enquiry, Workspace, JobApplication, JobOpening, MessageLog, Notification, NotificationSetting, Role, SiteBanner, User,
} from './entities';
import { ACTIONS, AdminGuard, can, CurrentUser, MODULES, Perm, Ws, WsAllowed, activeWorkspaces, clearWorkspaceCache, pageArgs, HERO_MODES, heroModeOf } from './common';
import { toCsv } from './admin.crud';
import { PRIVATE_BUCKET, PUBLIC_BUCKET, sbDownload, sbEnabled, sbUpload } from './supabase';
import { ActivityService, NotifyService, SettingsService, STORAGE } from './services';
import { resetMail, storeUrl } from './mail';

// ============ Dashboard ============
/** createdAt filter from ?from=YYYY-MM-DD&to=YYYY-MM-DD (either side optional). */
function dateRange(q: any): any {
  if (!q.from && !q.to) return {};
  const f = new Date((q.from || '2000-01-01') + 'T00:00:00'), t = new Date((q.to || '2999-12-31') + 'T23:59:59');
  return isNaN(+f) || isNaN(+t) ? {} : { createdAt: Between(f, t) };
}
@Controller('admin/dashboard')
@UseGuards(AdminGuard)
export class DashboardController {
  constructor(
    @InjectRepository(Enquiry) private enquiries: Repository<Enquiry>,
    @InjectRepository(JobApplication) private apps: Repository<JobApplication>,
    @InjectRepository(JobOpening) private jobs: Repository<JobOpening>,
    @InjectRepository(SiteBanner) private banners: Repository<SiteBanner>,
    private ds: DataSource,
  ) {}

  /** Menu count badges: how many enquiries and job applications in this workspace are NEW and not yet opened by an admin.
   *  Each count is sent only to users who may view that module (others get null). */
  @Get('badges')
  async badges(@Ws() ws: number, @CurrentUser() u: User) {
    const [enquiries, applications] = await Promise.all([
      can(u, 'enquiries', 'view') ? this.enquiries.count({ where: { workspaceId: ws, status: 'NEW', readAt: IsNull() } }) : null,
      can(u, 'careers', 'view') ? this.apps.count({ where: { workspaceId: ws, status: 'NEW', readAt: IsNull() } }) : null,
    ]);
    return { enquiries, applications };
  }

  /** Company-website overview for ?from=YYYY-MM-DD&to=YYYY-MM-DD (default: this year). */
  @Get() @Perm('dashboard', 'view')
  async get(@Ws() ws: number, @Query('from') from?: string, @Query('to') to?: string) {
    const year = new Date().getFullYear();
    const f = from ? new Date(from + 'T00:00:00') : new Date(`${year}-01-01T00:00:00`);
    const t = to ? new Date(to + 'T23:59:59') : new Date();
    const span = t.getTime() - f.getTime();
    const pf = new Date(f.getTime() - span), pt = new Date(f.getTime() - 1);
    const delta = (c: number, p: number) => (p ? Math.round(((c - p) / p) * 1000) / 10 : null);
    const inRange = (a: Date, b: Date) => ({ workspaceId: ws, createdAt: Between(a, b) });
    const W = { workspaceId: ws };

    const enq = await this.enquiries.count({ where: inRange(f, t) }), enqPrev = await this.enquiries.count({ where: inRange(pf, pt) });
    const app = await this.apps.count({ where: inRange(f, t) }), appPrev = await this.apps.count({ where: inRange(pf, pt) });
    const schema = process.env.DB_SCHEMA || 'solto';
    const monthly = (table: string) => this.ds.query(
      `SELECT to_char(date_trunc('month', "createdAt"),'YYYY-MM') AS m, COUNT(*)::int AS n FROM "${schema}".${table} WHERE "workspaceId" = $3 AND "createdAt" BETWEEN $1 AND $2 GROUP BY 1 ORDER BY 1`, [f, t, ws]);
    const [enqSeries, appSeries] = await Promise.all([monthly('enquiries'), monthly('job_applications')]);
    const series: Record<string, { m: string; enquiries: number; applications: number }> = {};
    for (const r of enqSeries) (series[r.m] ||= { m: r.m, enquiries: 0, applications: 0 }).enquiries = r.n;
    for (const r of appSeries) (series[r.m] ||= { m: r.m, enquiries: 0, applications: 0 }).applications = r.n;

    const openJobs = await this.jobs.count({ where: { ...W, status: 'PUBLISHED' } });
    const byJob = await this.ds.query(
      `SELECT j.id, j.title, COUNT(a.id)::int AS n FROM "${schema}".job_openings j LEFT JOIN "${schema}".job_applications a ON a."jobId" = j.id AND a."createdAt" BETWEEN $1 AND $2
       WHERE j."workspaceId" = $3 GROUP BY j.id ORDER BY n DESC, j.id DESC LIMIT 5`, [f, t, ws]);
    return {
      range: { from: f, to: t },
      cards: {
        enquiries: { value: enq, delta: delta(enq, enqPrev) },
        applications: { value: app, delta: delta(app, appPrev) },
        openJobs: { value: openJobs },
        banners: { value: await this.banners.count({ where: { ...W, active: true } }) },
      },
      series: Object.values(series).sort((a, b) => a.m.localeCompare(b.m)),
      leads: {
        newEnquiries: await this.enquiries.count({ where: { ...W, status: 'NEW' } }),
        newApplications: await this.apps.count({ where: { ...W, status: 'NEW' } }),
      },
      recentEnquiries: await this.enquiries.find({ where: W, order: { id: 'DESC' }, take: 6 }),
      recentApplications: await this.apps.find({ where: W, order: { id: 'DESC' }, take: 6 }),
      topJobs: byJob,
      // status breakdowns for the period (pipeline charts)
      enquiryStatus: await this.ds.query(`SELECT status, COUNT(*)::int AS n FROM "${schema}".enquiries WHERE "workspaceId" = $3 AND "createdAt" BETWEEN $1 AND $2 GROUP BY 1`, [f, t, ws]),
      applicationStatus: await this.ds.query(`SELECT status, COUNT(*)::int AS n FROM "${schema}".job_applications WHERE "workspaceId" = $3 AND "createdAt" BETWEEN $1 AND $2 GROUP BY 1`, [f, t, ws]),
    };
  }
}

// ============ Users & roles ============
/** Workspace access from a form: a list of ids (empty = all workspaces). */
const wsList = (v: any): number[] => (Array.isArray(v) ? [...new Set(v.map(Number).filter((n: number) => Number.isInteger(n) && n > 0))] as number[] : []);

// ============ Workspaces (one per website) ============
@Controller('admin/workspaces')
@UseGuards(AdminGuard)
export class WorkspacesController {
  constructor(@InjectRepository(Workspace) private repo: Repository<Workspace>, private activity: ActivityService, private settings: SettingsService) {}

  /** The workspaces the signed-in user can switch between (any admin may ask), each with the company name and icon
   *  saved in its Website branding, so the switcher shows the brand names. */
  @Get('mine')
  async mine(@WsAllowed() allowed: number[], @Ws() ws: number) {
    const rows = await activeWorkspaces(this.repo);
    const items = await Promise.all(rows.filter((w) => allowed.includes(w.id)).map(async (w) => {
      const b: any = await this.settings.get('website', w.id).catch(() => ({}));
      const a: any = await this.settings.get('admin', w.id).catch(() => ({}));
      return { ...w, brandName: (b?.companyName || '').trim(), brandLogo: b?.logo || '', brandFavicon: b?.favicon || '', brandIcon: b?.favicon || b?.logo || '',
        adminName: (a?.companyName || '').trim(), adminLogo: a?.logo || '', adminFavicon: a?.favicon || '' };
    }));
    return { current: ws, items };
  }

  /** Every workspace with its admin and website branding (name, logo, favicon), for the Workspaces page. */
  @Get() @Perm('workspaces', 'view')
  async list() {
    const rows = await this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
    return Promise.all(rows.map(async (w) => {
      const pick = (s: any) => ({ companyName: s?.companyName || '', logo: s?.logo || '', favicon: s?.favicon || '' });
      return { ...w, admin: pick(await this.settings.get('admin', w.id).catch(() => ({}))), website: pick(await this.settings.get('website', w.id).catch(() => ({}))) };
    }));
  }
  /** Saves the admin / website branding sent with a workspace (only name, logo and favicon). */
  private async saveBranding(id: number, b: any) {
    const pick = (s: any) => Object.fromEntries(['companyName', 'logo', 'favicon'].filter((k) => s && s[k] !== undefined).map((k) => [k, String(s[k] ?? '').trim()]));
    if (b.admin) await this.settings.patch('admin', pick(b.admin), id);
    if (b.website) await this.settings.patch('website', pick(b.website), id);
  }

  @Post() @Perm('workspaces', 'create')
  async create(@Body() b: any, @CurrentUser() u: User) {
    const key = String(b.key || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!key || !b.name) throw new BadRequestException('Name and key are required');
    if (await this.repo.findOne({ where: { key } })) throw new BadRequestException('That key is already used');
    const w = await this.repo.save(this.repo.create({ key, name: String(b.name).trim(), websiteUrl: b.websiteUrl || null, sortOrder: +b.sortOrder || 1, active: b.active !== false }));
    await this.saveBranding(w.id, b);
    clearWorkspaceCache(); this.activity.log(u, 'create', 'workspaces', w.id);
    return w;
  }

  @Put(':id') @Perm('workspaces', 'edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() b: any, @CurrentUser() u: User) {
    const w = await this.repo.findOne({ where: { id } });
    if (!w) throw new NotFoundException();
    if (b.name) w.name = String(b.name).trim();
    if (b.websiteUrl !== undefined) w.websiteUrl = b.websiteUrl || null;
    if (b.sortOrder !== undefined) w.sortOrder = +b.sortOrder || 1;
    if (b.active !== undefined) {
      if (!b.active && (await this.repo.count({ where: { active: true } })) <= 1) throw new BadRequestException('Keep at least one workspace active');
      w.active = !!b.active;
    }
    await this.repo.save(w);
    await this.saveBranding(id, b);
    clearWorkspaceCache(); this.activity.log(u, 'update', 'workspaces', id);
    return w;
  }
}
@Controller('admin/users')
@UseGuards(AdminGuard)
export class UsersController {
  constructor(
    @InjectRepository(User) private users: Repository<User>, @InjectRepository(Role) private roles: Repository<Role>,
    private notify: NotifyService, private activity: ActivityService, private siteSettings: SettingsService,
  ) {}

  @Get('google-settings') @Perm('users', 'view')
  async googleSettings() { return this.siteSettings.get('admin_google'); }

  @Put('google-settings') @Perm('users', 'edit')
  async setGoogleSettings(@Body() b: { enabled?: boolean; existingOnly?: boolean; defaultRoleId?: number | null }, @CurrentUser() me: User) {
    const cur: any = await this.siteSettings.get('admin_google');
    const next = { enabled: b.enabled ?? cur.enabled, existingOnly: b.existingOnly ?? cur.existingOnly, defaultRoleId: b.defaultRoleId !== undefined ? b.defaultRoleId : cur.defaultRoleId };
    if (next.enabled && !next.existingOnly) {
      const role = next.defaultRoleId ? await this.roles.findOne({ where: { id: +next.defaultRoleId } }) : null;
      if (!role) throw new BadRequestException('Choose the role that new Google users will get');
      if (role.isSuper) throw new BadRequestException('New Google users cannot be given the Super Admin role');
    }
    const saved = await this.siteSettings.set('admin_google', next);
    this.activity.log(me, 'update', 'users', 0);
    return saved;
  }

  @Get() @Perm('users', 'view')
  async list(@Query('q') q?: string) {
    return this.users.find({ where: q ? [{ name: ILike(`%${q}%`) }, { email: ILike(`%${q}%`) }] : {}, order: { id: 'ASC' } });
  }

  @Post() @Perm('users', 'create')
  async create(@Body() b: any, @CurrentUser() me: User) {
    if (!b.name || !b.email || !b.roleId) throw new BadRequestException('Name, email and role are required');
    const email = String(b.email).toLowerCase();
    if (await this.users.findOne({ where: { email } })) throw new BadRequestException('Email already in use');
    const role = await this.roles.findOne({ where: { id: +b.roleId } });
    if (!role) throw new BadRequestException('Invalid role');
    const password = String(b.password || '');
    if (password.length < 8) throw new BadRequestException('Set a password of at least 8 characters for the new user');
    // The admin creates the account directly and shares the password themselves; no invitation email is sent.
    const u = await this.users.save(this.users.create({
      name: b.name, email, mobile: b.mobile, role, active: b.active !== false, passwordHash: await bcrypt.hash(password, 10),
      workspaceIds: wsList(b.workspaceIds),
    }));
    this.activity.log(me, 'create', 'users', u.id);
    return { user: u };
  }

  @Put(':id') @Perm('users', 'edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() b: any, @CurrentUser() me: User) {
    const u = await this.users.findOne({ where: { id } });
    if (!u) throw new NotFoundException();
    if (b.roleId) { const r = await this.roles.findOne({ where: { id: +b.roleId } }); if (!r) throw new BadRequestException('Invalid role'); u.role = r; }
    if (b.name != null) u.name = b.name;
    if (b.mobile !== undefined) u.mobile = b.mobile;
    if (b.workspaceIds !== undefined) u.workspaceIds = wsList(b.workspaceIds);
    if (b.active !== undefined) {
      if (id === me.id && !b.active) throw new BadRequestException('You cannot deactivate yourself');
      u.active = !!b.active;
      if (!u.active) u.tokenVersion++;
    }
    await this.users.save(u);
    this.activity.log(me, 'update', 'users', id);
    return u;
  }

  @Post(':id/reset-password') @Perm('users', 'edit')
  async reset(@Param('id', ParseIntPipe) id: number) {
    const u = await this.users.findOne({ where: { id } });
    if (!u) throw new NotFoundException();
    const token = crypto.randomBytes(24).toString('hex');
    await this.users.update(id, { resetToken: crypto.createHash('sha256').update(token).digest('hex') });
    const link = `${storeUrl()}/admin/reset-password?token=${token}&email=${encodeURIComponent(u.email)}`;
    this.notify.template(u.email, (s) => resetMail(s, link));
    return { ok: true, ...(!this.notify.emailConfigured ? { link } : {}) };
  }

  @Post(':id/logout') @Perm('users', 'edit')
  async forceLogout(@Param('id', ParseIntPipe) id: number) {
    const u = await this.users.findOne({ where: { id } });
    if (!u) throw new NotFoundException();
    await this.users.update(id, { tokenVersion: u.tokenVersion + 1 });
    return { ok: true };
  }

  @Delete(':id') @Perm('users', 'delete')
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() me: User) {
    if (id === me.id) throw new BadRequestException('You cannot delete yourself');
    await this.users.delete(id);
    return { ok: true };
  }
}

@Controller('admin/roles')
@UseGuards(AdminGuard)
export class RolesController {
  constructor(@InjectRepository(Role) private roles: Repository<Role>, @InjectRepository(User) private users: Repository<User>) {}
  @Get('meta') @Perm('roles', 'view') meta() { return { modules: MODULES, actions: ACTIONS }; }
  @Get() @Perm('roles', 'view') list() { return this.roles.find({ order: { id: 'ASC' } }); }
  private perms(p: any) {
    const out: Record<string, string[]> = {};
    for (const m of MODULES) if (Array.isArray(p?.[m])) out[m] = p[m].filter((a: string) => (ACTIONS as readonly string[]).includes(a));
    return out;
  }
  @Post() @Perm('roles', 'create')
  create(@Body() b: any) { return this.roles.save(this.roles.create({ name: b.name, description: b.description || '', permissions: this.perms(b.permissions) })); }
  @Put(':id') @Perm('roles', 'edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() b: any) {
    const r = await this.roles.findOne({ where: { id } });
    if (!r) throw new NotFoundException();
    if (r.isSuper) throw new BadRequestException('The Super Admin role cannot be edited');
    r.name = b.name ?? r.name; r.description = b.description ?? r.description; r.permissions = this.perms(b.permissions);
    return this.roles.save(r);
  }
  @Delete(':id') @Perm('roles', 'delete')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const r = await this.roles.findOne({ where: { id } });
    if (!r) throw new NotFoundException();
    if (r.isSuper) throw new BadRequestException('The Super Admin role cannot be deleted');
    if (await this.users.count({ where: { role: { id } } })) throw new BadRequestException('Role is assigned to users');
    await this.roles.delete(id);
    return { ok: true };
  }
}

// ============ Leads: applications, enquiries ============
@Controller('admin')
@UseGuards(AdminGuard)
export class LeadsController {
  constructor(
    @InjectRepository(JobApplication) private apps: Repository<JobApplication>, @InjectRepository(Enquiry) private enq: Repository<Enquiry>,
  ) {}
  @Get('applications') @Perm('careers', 'view')
  async listApps(@Query() q: any, @Ws() ws: number) {
    const { page, size, skip, take } = pageArgs(q);
    const [items, total] = await this.apps.findAndCount({ where: { workspaceId: ws, ...(q.status ? { status: q.status } : {}), ...(q.jobId ? { job: { id: +q.jobId } } : {}), ...dateRange(q) }, order: { id: 'DESC' }, skip, take });
    return { items, total, page, size };
  }
  @Put('applications/:id') @Perm('careers', 'edit')
  async setApp(@Param('id', ParseIntPipe) id: number, @Body() b: { status: string }, @Ws() ws: number) { await this.apps.update({ id, workspaceId: ws }, { status: b.status, readAt: () => 'COALESCE("readAt", now())' }); return { ok: true }; }
  /** Opening an application marks it read (drops it from the menu badge). Only the first open sets the time. */
  @Post('applications/:id/read') @Perm('careers', 'view')
  async readApp(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) { await this.apps.update({ id, workspaceId: ws, readAt: IsNull() }, { readAt: new Date() }); return { ok: true }; }
  @Get('applications/export') @Perm('careers', 'export')
  async exportApps(@Res() res: any, @Ws() ws: number) {
    const rows = (await this.apps.find({ where: { workspaceId: ws }, order: { id: 'DESC' } })).map((a) => ({ job: a.job?.title, name: a.fullName, email: a.email, phone: a.phone, experience: a.totalExperience, currentCtc: a.currentCtc, expectedCtc: a.expectedCtc, noticePeriod: a.noticePeriod, portfolioLink: a.portfolioLink, status: a.status, applied: a.createdAt.toISOString() }));
    res.setHeader('Content-Type', 'text/csv'); res.setHeader('Content-Disposition', 'attachment; filename=applications.csv'); res.send(toCsv(rows));
  }
  /** One application: a notification opens it directly. Declared after /export so 'export' is not taken for an id. */
  @Get('applications/:id') @Perm('careers', 'view')
  async oneApp(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) {
    const a = await this.apps.findOne({ where: { id, workspaceId: ws } });
    if (!a) throw new NotFoundException('Application not found');
    return a;
  }
  @Get('applications/:id/resume') @Perm('careers', 'view')
  async resume(@Param('id', ParseIntPipe) id: number, @Res() res: any, @Ws() ws: number) {
    const a = await this.apps.findOne({ where: { id, workspaceId: ws } });
    if (!a) throw new NotFoundException();
    return this.sendPrivateFile(a.resumePath, res, 'Resume file not found');
  }
  @Get('applications/:id/portfolio') @Perm('careers', 'view')
  async portfolio(@Param('id', ParseIntPipe) id: number, @Res() res: any, @Ws() ws: number) {
    const a = await this.apps.findOne({ where: { id, workspaceId: ws } });
    if (!a?.portfolioPath) throw new NotFoundException('No portfolio uploaded');
    return this.sendPrivateFile(a.portfolioPath, res, 'Portfolio file not found');
  }
  private async sendPrivateFile(rel: string, res: any, notFound: string) {
    const local = path.join(STORAGE, rel);
    if (fs.existsSync(local)) return res.download(local);
    const buf = sbEnabled() ? await sbDownload(PRIVATE_BUCKET(), rel.split('\\').join('/')) : null;
    if (!buf) throw new NotFoundException(notFound);
    res.attachment(path.basename(rel)); res.send(buf);
  }

  @Get('enquiries') @Perm('enquiries', 'view')
  async listEnq(@Query() q: any, @Ws() ws: number) {
    const { page, size, skip, take } = pageArgs(q);
    const [items, total] = await this.enq.findAndCount({ where: { workspaceId: ws, ...(q.status ? { status: q.status } : {}), ...(q.type ? { type: q.type } : {}), ...dateRange(q) }, order: { id: 'DESC' }, skip, take });
    return { items, total, page, size };
  }
  @Put('enquiries/:id') @Perm('enquiries', 'edit')
  async setEnq(@Param('id', ParseIntPipe) id: number, @Body() b: { status: string }, @Ws() ws: number) { await this.enq.update({ id, workspaceId: ws }, { status: b.status, readAt: () => 'COALESCE("readAt", now())' }); return { ok: true }; }
  /** Opening an enquiry marks it read (drops it from the menu badge). Only the first open sets the time. */
  @Post('enquiries/:id/read') @Perm('enquiries', 'view')
  async readEnq(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) { await this.enq.update({ id, workspaceId: ws, readAt: IsNull() }, { readAt: new Date() }); return { ok: true }; }
  @Delete('enquiries/:id') @Perm('enquiries', 'delete')
  async delEnq(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) { await this.enq.delete({ id, workspaceId: ws }); return { ok: true }; }
  @Get('enquiries/export') @Perm('enquiries', 'export')
  async exportEnq(@Res() res: any, @Ws() ws: number) {
    const rows = (await this.enq.find({ where: { workspaceId: ws }, order: { id: 'DESC' } })).map((e) => ({ type: e.type, name: e.name, email: e.email, phone: e.phone, company: e.company, city: e.city, product: e.product, quantity: e.quantity, subject: e.subject, message: e.message, status: e.status, date: e.createdAt.toISOString() }));
    res.setHeader('Content-Type', 'text/csv'); res.setHeader('Content-Disposition', 'attachment; filename=enquiries.csv'); res.send(toCsv(rows));
  }
  /** One enquiry: a notification opens it directly. Declared after /export so 'export' is not taken for an id. */
  @Get('enquiries/:id') @Perm('enquiries', 'view')
  async oneEnq(@Param('id', ParseIntPipe) id: number, @Ws() ws: number) {
    const e = await this.enq.findOne({ where: { id, workspaceId: ws } });
    if (!e) throw new NotFoundException('Enquiry not found');
    return e;
  }
}

// ============ Settings, notifications, activity, uploads ============
@Controller('admin')
@UseGuards(AdminGuard)
export class SystemController {
  constructor(
    private settings: SettingsService, private notify: NotifyService,
    @InjectRepository(Notification) private notes: Repository<Notification>,
    @InjectRepository(NotificationSetting) private nsettings: Repository<NotificationSetting>,
    @InjectRepository(MessageLog) private msgs: Repository<MessageLog>,
    @InjectRepository(ActivityLog) private logs: Repository<ActivityLog>,
    @InjectRepository(DeviceToken) private devices: Repository<DeviceToken>,
  ) {}

  /** Admin app registers its FCM token after login (and whenever Firebase rotates it). */
  @Post('devices')
  async registerDevice(@Body() b: { token?: string; platform?: string }, @CurrentUser() me: User) {
    const token = String(b?.token || '').trim();
    if (!token || token.length > 4096) throw new BadRequestException('Device token required');
    const row = (await this.devices.findOne({ where: { token } })) || this.devices.create({ token });
    row.user = me;
    row.platform = ['android', 'ios', 'web'].includes(String(b?.platform)) ? String(b.platform) : 'android';
    await this.devices.save(row);
    return { ok: true };
  }
  /** Called on logout so the device stops getting this admin's alerts. */
  @Post('devices/remove')
  async removeDevice(@Body() b: { token?: string }, @CurrentUser() me: User) {
    if (b?.token) await this.devices.delete({ token: String(b.token), user: { id: me.id } });
    return { ok: true };
  }
  /** Sends a test push to the signed-in admin's own devices. */
  @Post('devices/test')
  async testPush(@CurrentUser() me: User) {
    const sent = await this.notify.push('Test notification', 'Push notifications are working on this device.', { event: 'test', link: '/admin/notifications' }, [me.id]);
    if (!sent) throw new BadRequestException('No push was delivered. Make sure you are logged in on the app with notifications allowed, and check Message logs.');
    return { ok: true, sent };
  }

  @Get('settings') @Perm('settings', 'view') getSettings(@Ws() ws: number) { return this.settings.all(ws); }
  /** Corporate website company profile (hero, about, vision, mission, values, quality, map): edited by website content managers. */
  @Get('company-profile') @Perm('content', 'view') getProfile(@Ws() ws: number) { return this.settings.get('website_profile', ws); }
  @Put('company-profile') @Perm('content', 'edit') putProfile(@Body() b: any, @Ws() ws: number) { return this.settings.set('website_profile', b, ws); }
  @Put('settings/:key') @Perm('settings', 'edit')
  putSettings(@Param('key') key: string, @Body() b: any, @Ws() ws: number) {
    if (!['admin', 'website', 'website_profile'].includes(key)) throw new BadRequestException('Unknown settings group');
    return this.settings.set(key, b, ws);
  }

  /** The bell. ?scope=all lists every workspace the user can open (each item carries its workspaceId), otherwise just the
   *  current one. unreadByWs gives the unread count per workspace so the switcher can show which website has news. */
  @Get('notifications') @Perm('notifications', 'view')
  async listNotes(@Query('scope') scope: string, @Ws() ws: number, @WsAllowed() allowed: number[]) {
    const ids = scope === 'all' ? allowed : [ws];
    const rows: { workspaceId: number; n: number }[] = await this.notes.createQueryBuilder('n')
      .select('n.workspaceId', 'workspaceId').addSelect('COUNT(*)::int', 'n')
      .where('n.read = false AND n.workspaceId IN (:...ids)', { ids: allowed }).groupBy('n.workspaceId').getRawMany();
    const unreadByWs = Object.fromEntries(rows.map((r) => [r.workspaceId, r.n]));
    return {
      items: await this.notes.find({ where: { workspaceId: In(ids) }, order: { id: 'DESC' }, take: 50 }),
      unread: ids.reduce((a, id) => a + (unreadByWs[id] || 0), 0),
      unreadByWs,
    };
  }
  @Post('notifications/read') @Perm('notifications', 'view')
  async readAll(@Body() b: any, @Ws() ws: number, @WsAllowed() allowed: number[]) {
    // { ids: [..] } marks just those (e.g. the one tapped); no ids marks everything read (in this workspace, or all with scope 'all').
    const ids = Array.isArray(b?.ids) ? b.ids.map(Number).filter(Boolean) : null;
    if (ids?.length) await this.notes.update({ id: In(ids), workspaceId: In(allowed) }, { read: true });
    else await this.notes.update({ read: false, workspaceId: In(b?.scope === 'all' ? allowed : [ws]) }, { read: true });
    return { ok: true };
  }
  /** Deletes the selected notifications ({ ids: [..] }) or, with { all: true }, every notification shown (current workspace, or all with scope 'all'). */
  @Post('notifications/delete') @Perm('notifications', 'view')
  async deleteNotes(@Body() b: any, @Ws() ws: number, @WsAllowed() allowed: number[]) {
    const ids = Array.isArray(b?.ids) ? b.ids.map(Number).filter(Boolean) : [];
    if (b?.all === true) await this.notes.delete({ workspaceId: In(b?.scope === 'all' ? allowed : [ws]) });
    else if (ids.length) await this.notes.delete({ id: In(ids), workspaceId: In(allowed) });
    else throw new BadRequestException('Choose notifications to delete');
    return { ok: true };
  }
  @Get('notification-settings') @Perm('notifications', 'view')
  async nset() {
    const events = ['enquiry_new', 'application_new'];
    for (const e of events) await this.notify.settingFor(e);
    return this.nsettings.find({ where: { event: In(events) }, order: { id: 'ASC' } });
  }
  @Put('notification-settings/:event') @Perm('notifications', 'edit')
  async setN(@Param('event') event: string, @Body() b: any) {
    const s = await this.notify.settingFor(event);
    Object.assign(s, { inApp: !!b.inApp, email: !!b.email, whatsapp: !!b.whatsapp, push: b.push === undefined ? s.push : !!b.push, emails: b.emails || [], whatsappNumbers: b.whatsappNumbers || [] });
    return this.nsettings.save(s);
  }
  @Get('message-logs') @Perm('notifications', 'view') messageLogs() { return this.msgs.find({ order: { id: 'DESC' }, take: 100 }); }

  @Get('activity') @Perm('users', 'view')
  async activity(@Query() q: any) {
    const { page, size, skip, take } = pageArgs(q, 50);
    const [items, total] = await this.logs.findAndCount({ where: dateRange(q), order: { id: 'DESC' }, skip, take });
    return { items, total, page, size };
  }

  @Post('upload') @Perm('dashboard', 'view')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 20 * 1024 * 1024 },
    storage: diskStorage({
      destination: path.join(STORAGE, 'uploads'),
      filename: (_r, f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(f.originalname).toLowerCase()}`),
    }),
    fileFilter: (_r, f, cb) => cb(null, /^(image\/(png|jpe?g|webp|gif|x-icon|vnd\.microsoft\.icon)|application\/pdf)$/.test(f.mimetype)),
  }))
  async upload(@UploadedFile() f: Express.Multer.File) {
    if (!f) throw new BadRequestException('Only images (png/jpg/webp/gif) or PDF up to 20 MB are allowed');
    if (sbEnabled()) {
      // keep the file in Supabase Storage (it survives redeploys); /files/uploads/<name> redirects to it
      try { await sbUpload(PUBLIC_BUCKET(), f.filename, f.path, f.mimetype); fs.unlink(f.path, () => {}); }
      catch (e: any) { throw new BadRequestException(`Could not store the file: ${e.message}`); }
    }
    return { url: `/files/uploads/${f.filename}` };
  }

  /** Video for the website banners (MP4 / WebM / MOV, up to 50 MB). Stored like images: public bucket when Supabase is on. */
  @Post('upload-video') @Perm('banners', 'create')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 50 * 1024 * 1024 },
    storage: diskStorage({
      destination: path.join(STORAGE, 'uploads'),
      filename: (_r, f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(f.originalname).toLowerCase() || '.mp4'}`),
    }),
    fileFilter: (_r, f, cb) => cb(null, /^video\/(mp4|webm|quicktime)$/.test(f.mimetype)),
  }))
  async uploadVideo(@UploadedFile() f: Express.Multer.File) {
    if (!f) throw new BadRequestException('Only MP4, WebM or MOV videos up to 50 MB are allowed');
    if (sbEnabled()) {
      try { await sbUpload(PUBLIC_BUCKET(), f.filename, f.path, f.mimetype); fs.unlink(f.path, () => {}); }
      catch (e: any) { throw new BadRequestException(`Could not store the video: ${e.message}`); }
    }
    return { url: `/files/uploads/${f.filename}` };
  }
}

// ============ Website (eng-website) banners: save display order ============
// List / add / edit / toggle / delete come from the generic crud('site-banners') controller.
@Controller('admin/site-banners')
@UseGuards(AdminGuard)
export class SiteBannerOrderController {
  constructor(@InjectRepository(SiteBanner) private repo: Repository<SiteBanner>, private activity: ActivityService, private settings: SettingsService) {}

  /** Home page hero: { mode, video, mobileVideo, poster, cinematicImage, cinematicWord }. mode is 'video' (the default video),
   *  'banners' (the uploaded banners) or 'cinematic' (a cut-out photo in front of a giant word). useDefaultVideo is kept in step
   *  for older websites. Any field left out of the body keeps its saved value. */
  @Get('hero-mode') @Perm('banners', 'view')
  async heroMode(@Ws() ws: number) { const h: any = await this.settings.get('website_hero', ws); return { ...h, mode: heroModeOf(h) }; }
  @Put('hero-mode') @Perm('banners', 'publish')
  async setHeroMode(@Body() b: any, @CurrentUser() u: User, @Ws() ws: number) {
    const cur: any = await this.settings.get('website_hero', ws);
    const str = (k: string) => (b && typeof b[k] === 'string' ? b[k].trim().slice(0, 1000) : cur?.[k] || '');
    let mode = heroModeOf(cur);
    if (b && HERO_MODES.includes(b.mode)) mode = b.mode;
    else if (b && 'useDefaultVideo' in b) mode = b.useDefaultVideo ? 'video' : 'banners';
    const saved: any = await this.settings.set('website_hero', {
      mode, useDefaultVideo: mode === 'video',
      video: str('video'), mobileVideo: str('mobileVideo'), poster: str('poster'),
      cinematicImage: str('cinematicImage'), cinematicWord: str('cinematicWord').slice(0, 16),
    }, ws);
    this.activity.log(u, 'update', 'site-banners', 0, saved);
    return saved;
  }

  /** Body { ids: [3, 1, 2] }: the banners in their new order (first shows first). */
  @Post('reorder') @Perm('banners', 'edit')
  async reorder(@Body() b: { ids: number[] }, @CurrentUser() u: User, @Ws() ws: number) {
    const ids = Array.isArray(b?.ids) ? b.ids.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
    if (!ids.length) throw new BadRequestException('Send the banner ids in their new order');
    await this.repo.manager.transaction(async (m) => {
      for (let i = 0; i < ids.length; i++) await m.update(SiteBanner, { id: ids[i], workspaceId: ws }, { sortOrder: i + 1 });
    });
    this.activity.log(u, 'reorder', 'site-banners', 0);
    return this.repo.find({ where: { workspaceId: ws }, order: { sortOrder: 'ASC', id: 'ASC' } });
  }
}
