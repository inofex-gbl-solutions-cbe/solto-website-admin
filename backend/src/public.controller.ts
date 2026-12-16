import {
  BadRequestException, Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post, Req, UploadedFiles, UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Throttle } from '@nestjs/throttler';
import { MoreThanOrEqual, IsNull, Repository } from 'typeorm';
import { diskStorage } from 'multer';
import * as crypto from 'crypto';
import * as path from 'path';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Workspace, Capability, Certification, Enquiry, Facility, Industry, JobApplication, JobOpening, Leader, Milestone, Offering, Project, SiteBanner, ProductCategory, Download } from './entities';
import { PRIVATE_BUCKET, sbEnabled, sbPublicUrl, sbUpload } from './supabase';
import { NotifyService, SettingsService, STORAGE } from './services';
import { activeWorkspaces, heroModeOf } from './common';
import { applicationReceiptMail, enquiryReceiptMail, hrApplicationMail, storeUrl } from './mail';

const ENQUIRY_TYPES = ['GENERAL', 'PRODUCT', 'BULK', 'DEALER', 'QUOTE'];
const ENQUIRY_LABEL: Record<string, string> = { GENERAL: 'enquiry', PRODUCT: 'product enquiry', BULK: 'bulk order enquiry', DEALER: 'dealer / distributor enquiry', QUOTE: 'quotation request' };

class EnquiryDto {
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @IsEmail() email: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(200) subject?: string;
  @IsString() @MinLength(5) @MaxLength(4000) message: string;
  @IsOptional() @IsIn(ENQUIRY_TYPES) type?: string;
  @IsOptional() @IsString() @MaxLength(160) company?: string;
  @IsOptional() @IsString() @MaxLength(120) city?: string;
  @IsOptional() @IsString() @MaxLength(200) product?: string;
  @IsOptional() @IsString() @MaxLength(80) quantity?: string;
  @IsOptional() @IsString() website?: string; // honeypot
}

// ============ Public company-website API (read-only + forms), used by eng-website ============
@Controller('public')
export class PublicController {
  constructor(
    @InjectRepository(SiteBanner) private siteBanners: Repository<SiteBanner>,
    @InjectRepository(JobOpening) private jobs: Repository<JobOpening>, @InjectRepository(JobApplication) private apps: Repository<JobApplication>,
    @InjectRepository(Enquiry) private enq: Repository<Enquiry>,
    @InjectRepository(Capability) private caps: Repository<Capability>, @InjectRepository(Offering) private offers: Repository<Offering>,
    @InjectRepository(Industry) private inds: Repository<Industry>, @InjectRepository(Project) private projects: Repository<Project>,
    @InjectRepository(Leader) private leaders: Repository<Leader>, @InjectRepository(Certification) private certs: Repository<Certification>,
    @InjectRepository(Facility) private facs: Repository<Facility>, @InjectRepository(Milestone) private miles: Repository<Milestone>,
    @InjectRepository(Workspace) private workspaces: Repository<Workspace>,
    @InjectRepository(ProductCategory) private cats: Repository<ProductCategory>, @InjectRepository(Download) private downloads: Repository<Download>,
    private settings: SettingsService, private notify: NotifyService,
  ) {}

  /** Which website is calling: its workspace key in the X-Site header (or ?site=). No key = workspace 1, so the
   *  original website keeps working unchanged. An unknown or inactive key is refused. */
  private async ws(req: any): Promise<number> {
    const key = String(req.headers?.['x-site'] || req.query?.site || '').trim().toLowerCase();
    if (!key) return 1;
    const w = (await activeWorkspaces(this.workspaces)).find((x) => x.key === key);
    if (!w) throw new NotFoundException('Unknown website');
    return w.id;
  }

  /** Branding for the admin panel (login page, menu, tab). Admin values fall back to the company website's. */
  @Get('settings') async site() {
    const w: any = await this.settings.get('website'), a: any = await this.settings.get('admin');
    const site = { companyName: w.companyName, logo: w.logo, favicon: w.favicon };
    const admin = { companyName: a.companyName || w.companyName, logo: a.logo || w.logo, favicon: a.favicon || w.favicon };
    return { site, admin };
  }

  /** Everything the corporate website shows, in one call: company profile, contact details and every published content list.
   *  Unpublished projects and certifications (not approved for publication) are never sent. */
  @Get('content') async content(@Req() req: any) {
    const ws = await this.ws(req);
    const order = { sortOrder: 'ASC', id: 'ASC' } as any;
    const w: any = await this.settings.get('website', ws);
    const [profile, capabilities, offerings, industries, projects, leaders, certifications, facilities, milestones, productCategories, downloads] = await Promise.all([
      this.settings.get('website_profile', ws),
      this.caps.find({ where: { workspaceId: ws, active: true }, order }), this.offers.find({ where: { workspaceId: ws, active: true }, order }),
      this.inds.find({ where: { workspaceId: ws, active: true }, order }), this.projects.find({ where: { workspaceId: ws, published: true }, order: { sortOrder: 'ASC', id: 'DESC' } }),
      this.leaders.find({ where: { workspaceId: ws, active: true }, order }), this.certs.find({ where: { workspaceId: ws, published: true }, order }),
      this.facs.find({ where: { workspaceId: ws, active: true }, order }), this.miles.find({ where: { workspaceId: ws, active: true }, order }),
      this.cats.find({ where: { workspaceId: ws, active: true }, order }), this.downloads.find({ where: { workspaceId: ws, active: true }, order }),
    ]);
    const fix = (u?: string) => this.absFile(u) || '';
    const pics = <T extends Record<string, any>>(rows: T[], ...keys: string[]) => rows.map((r) => { const o: any = { ...r }; for (const k of keys) o[k] = Array.isArray(o[k]) ? o[k].map(fix) : fix(o[k]); return o; });
    return {
      profile: { ...(profile as any), heroImage: fix((profile as any).heroImage) },
      contact: { email: w.email || '', phone: w.phone || '', whatsapp: w.whatsapp || '', address: w.address || '' },
      capabilities: pics(capabilities, 'image'), offerings: pics(offerings, 'image', 'gallery', 'brochure'),
      productCategories: pics(productCategories, 'image'), downloads: pics(downloads.filter((d) => d.file), 'file', 'cover'), industries: pics(industries, 'image'),
      projects: pics(projects, 'image', 'gallery'), leaders: pics(leaders, 'photo'), certifications: pics(certifications, 'image'),
      facilities: pics(facilities, 'image'), milestones,
    };
  }

  /** Branding for the engineering website (eng-website). Empty values mean "keep the website's built-in default". Links are absolute. */
  @Get('website-settings') async websiteSettings(@Req() req: any) {
    const w = await this.settings.get<any>('website', await this.ws(req));
    const abs = (u?: string) => {
      if (!u || /^https?:\/\//.test(u)) return u || '';
      const rel = u.replace(/^\/files\/uploads\//, '');
      if (rel !== u && sbEnabled()) return sbPublicUrl(rel);
      const base = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '');
      return base ? `${base}${u}` : u;
    };
    return { companyName: w.companyName || '', legalName: w.legalName || '', logo: abs(w.logo), favicon: abs(w.favicon), email: w.email || '', phone: w.phone || '', whatsapp: w.whatsapp || '', address: w.address || '' };
  }

  /** Absolute link for an uploaded file, so any site can load it. */
  private absFile(u?: string | null) {
    if (!u || /^https?:\/\//.test(u)) return u || null;
    const rel = u.replace(/^\/files\/uploads\//, '');
    if (rel !== u && sbEnabled()) return sbPublicUrl(rel);
    const base = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '');
    return base ? `${base}${u}` : u;
  }

  /** The engineering website's default video hero (null links = use the website's built-in video). */
  @Get('site-hero') async siteHero(@Req() req: any) {
    const h: any = await this.settings.get('website_hero', await this.ws(req));
    const mode = heroModeOf(h);
    return {
      mode, useDefaultVideo: mode === 'video', video: this.absFile(h?.video), mobileVideo: this.absFile(h?.mobileVideo), poster: this.absFile(h?.poster),
      cinematicImage: this.absFile(h?.cinematicImage), cinematicWord: h?.cinematicWord || '',
    };
  }

  /** Hero slides for the engineering website, in the order set in the admin. File links are absolute so any site can load them. */
  @Get('site-banners') async siteBannerList(@Req() req: any) {
    const ws = await this.ws(req);
    const abs = (u?: string | null) => this.absFile(u);
    // Default video or cinematic hero chosen in the admin: send no slides, so older websites fall back to their video hero.
    if (heroModeOf(await this.settings.get<any>('website_hero', ws)) !== 'banners') return [];
    const rows = await this.siteBanners.find({ where: { workspaceId: ws, active: true }, order: { sortOrder: 'ASC', id: 'ASC' } });
    return rows.map((r) => ({
      id: r.id, mediaType: r.mediaType === 'video' ? 'video' : 'image', media: abs(r.media), mobileMedia: abs(r.mobileMedia), poster: abs(r.poster),
      heading: r.heading, subHeading: r.subHeading, buttonText: r.buttonText, buttonLink: r.buttonLink,
    }));
  }

  // --- forms
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('enquiries')
  async enquire(@Body() d: EnquiryDto, @Req() req: any) {
    if (d.website) return { ok: true }; // honeypot: bots fill hidden field
    const ws = await this.ws(req);
    const type = d.type || 'GENERAL';
    const e = await this.enq.save(this.enq.create({
      name: d.name, email: d.email, phone: d.phone, subject: d.subject, message: d.message, workspaceId: ws,
      type, company: d.company, city: d.city, product: d.product, quantity: d.quantity,
    }));
    const extra = [d.product && `Product: ${d.product}`, d.quantity && `Qty: ${d.quantity}`, d.company && `Company: ${d.company}`, d.city && `City: ${d.city}`, d.phone && `Phone: ${d.phone}`].filter(Boolean).join(' · ');
    const details: [string, any][] = [['Subject', d.subject], ['Product', d.product], ['Quantity', d.quantity], ['Company', d.company], ['City', d.city]];
    this.notify.event('enquiry_new', `New ${ENQUIRY_LABEL[type]} from ${d.name}`, `${d.subject || 'Enquiry'}: ${d.message.slice(0, 300)} (${d.email})${extra ? `\n${extra}` : ''}`, `/admin/enquiries?open=${e.id}`, ws, {
      summary: `${d.name} sent a ${ENQUIRY_LABEL[type]} from the website.`,
      eyebrow: `New ${ENQUIRY_LABEL[type]}`,
      rows: [['Name', d.name], ['Email', d.email], ['Phone', d.phone], ...details],
      quote: { label: 'Message', text: d.message },
    });
    this.notify.template(d.email, (s) => enquiryReceiptMail(s, { name: d.name, kind: ENQUIRY_LABEL[type], ref: e.id, rows: details, message: d.message }), undefined, ws);
    return { ok: true, id: e.id };
  }

  @Get('jobs')
  async jobsList(@Req() req: any) {
    const ws = await this.ws(req);
    return this.jobs.find({ where: [{ workspaceId: ws, status: 'PUBLISHED', lastDate: IsNull() }, { workspaceId: ws, status: 'PUBLISHED', lastDate: MoreThanOrEqual(new Date().toISOString().slice(0, 10)) }], order: { id: 'DESC' } })
      .then((rows) => rows.map(({ hrEmail, ...j }) => j));
  }
  @Get('jobs/:id')
  async job(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const j = await this.jobs.findOne({ where: { id, status: 'PUBLISHED', workspaceId: await this.ws(req) } });
    if (!j) throw new NotFoundException();
    const { hrEmail, ...rest } = j;
    return rest;
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('jobs/:id/apply')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'resume', maxCount: 1 }, { name: 'portfolio', maxCount: 1 }], {
    limits: { fileSize: 5 * 1024 * 1024 },
    storage: diskStorage({
      destination: path.join(STORAGE, 'resumes'),
      filename: (_r, f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(f.originalname).toLowerCase()}`),
    }),
    fileFilter: (_r, f, cb) => cb(null, /\.(pdf|docx?)$/i.test(f.originalname) && /(pdf|msword|officedocument\.wordprocessingml)/.test(f.mimetype)),
  }))
  async apply(@Param('id', ParseIntPipe) id: number, @Body() b: any, @Req() req: any, @UploadedFiles() files: { resume?: Express.Multer.File[]; portfolio?: Express.Multer.File[] }) {
    const job = await this.jobs.findOne({ where: { id, status: 'PUBLISHED', workspaceId: await this.ws(req) } });
    if (!job) throw new NotFoundException('Job is closed');
    const f = files?.resume?.[0];
    const pf = files?.portfolio?.[0];
    if (!f) throw new BadRequestException('Upload a PDF or DOC resume up to 5 MB');
    // Indian mobile numbers: exactly 10 digits (a +91 / 0 prefix is accepted and dropped)
    const phone = String(b.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (!b.fullName || !/^\S+@\S+\.\S+$/.test(b.email || '')) throw new BadRequestException('Name and a valid email are required');
    if (!/^\d{10}$/.test(phone)) throw new BadRequestException('Enter a valid 10-digit mobile number');
    const clip = (v: any, n: number) => (v == null || v === '' ? undefined : String(v).slice(0, n));
    // resumes are personal data: kept in the PRIVATE bucket (never a public link). The copy to the bucket runs after the reply
    // (the applicant no longer waits for it); until it lands, the admin serves the local copy saved by the upload.
    if (sbEnabled()) {
      const keep = async (file: Express.Multer.File) => {
        for (let attempt = 1; attempt <= 3; attempt++) {
          try { await sbUpload(PRIVATE_BUCKET(), `resumes/${file.filename}`, file.path, file.mimetype); return; }
          catch (e: any) { if (attempt === 3) console.error(`Resume copy to storage failed (${file.filename}):`, e?.message || e); else await new Promise((r) => setTimeout(r, attempt * 2000)); }
        }
      };
      setImmediate(() => { Promise.all([keep(f), ...(pf ? [keep(pf)] : [])]).catch(() => {}); });
    }
    const app = await this.apps.save(this.apps.create({
      job, workspaceId: job.workspaceId, fullName: String(b.fullName).slice(0, 120), email: b.email, phone, coverNote: b.coverNote?.slice(0, 3000), resumePath: path.join('resumes', f.filename),
      totalExperience: clip(b.totalExperience, 60), currentCtc: clip(b.currentCtc, 60), expectedCtc: clip(b.expectedCtc, 60), noticePeriod: clip(b.noticePeriod, 60),
      portfolioLink: clip(b.portfolioLink, 500), portfolioPath: pf ? path.join('resumes', pf.filename) : undefined,
    }));
    const rows: [string, any][] = [['Experience', app.totalExperience], ['Current CTC', app.currentCtc], ['Expected CTC', app.expectedCtc], ['Notice period', app.noticePeriod], ['Portfolio link', app.portfolioLink]];
    this.notify.event('application_new', `New application: ${job.title}`, `${app.fullName} (${app.email}) applied for ${job.title}.`, `/admin/applications?open=${app.id}`, job.workspaceId, {
      summary: `${app.fullName} applied for ${job.title} on the website.`,
      eyebrow: 'New job application',
      rows: [['Role', job.title], ['Name', app.fullName], ['Email', app.email], ['Mobile', app.phone], ...rows],
    });
    if (job.hrEmail) {
      const attachments = [{ filename: f.originalname, path: path.join(STORAGE, app.resumePath) }, ...(pf ? [{ filename: pf.originalname, path: path.join(STORAGE, app.portfolioPath) }] : [])];
      const link = storeUrl() ? `${storeUrl()}/admin/applications?open=${app.id}` : undefined;
      this.notify.template(job.hrEmail, (s) => hrApplicationMail(s, { jobTitle: job.title, name: app.fullName, email: app.email, phone: app.phone, rows, coverNote: app.coverNote, link, attachments: attachments.length }), attachments, job.workspaceId);
    }
    this.notify.template(app.email, (s) => applicationReceiptMail(s, { name: app.fullName, jobTitle: job.title }), undefined, job.workspaceId);
    return { ok: true };
  }
}
