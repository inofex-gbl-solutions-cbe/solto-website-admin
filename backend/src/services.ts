import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import * as nodemailer from 'nodemailer';
import { App as FirebaseApp, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { alertMail, SiteInfo, storeUrl } from './mail';
import { ActivityLog, DeviceToken, MessageLog, Notification, NotificationSetting, SiteSetting, User } from './entities';
import { can } from './common';

export const STORAGE = path.join(process.cwd(), 'storage');
for (const d of ['uploads', 'resumes']) fs.mkdirSync(path.join(STORAGE, d), { recursive: true });

export const DEFAULT_SETTINGS: Record<string, any> = {
  // admin Google sign-in: enabled = show/accept it; existingOnly = only people already in Users; otherwise anyone signs in with defaultRoleId
  admin_google: { enabled: true, existingOnly: true, defaultRoleId: null },
  // Admin panel branding: empty fields fall back to the company website's.
  admin: { companyName: '', logo: '', favicon: '' },
  // Company website branding (eng-website) + the contact details used in emails. Empty = the website's own defaults.
  website: { companyName: '', legalName: '', logo: '', favicon: '', email: '', phone: '', whatsapp: '', address: '' },
  // Home page hero on the engineering website: true = always play the built-in video (transparent header), ignoring uploaded banners.
  // video / mobileVideo / poster: uploaded files for that default video; empty = the website's own built-in video.
  website_hero: { mode: '', useDefaultVideo: false, video: '', mobileVideo: '', poster: '', cinematicImage: '', cinematicWord: '' },
  // Corporate website company profile: hero, overview, history, vision, mission, values, key figures, quality and map.
  // values / stats / qualityPoints are lists of lines ("Title | text", "Value | label", "point").
  website_profile: {
    tagline: 'Engineering precision for defence, aerospace and industry',
    heroEyebrow: 'Defence  ·  Aerospace  ·  Industrial',
    heroTitle: 'Precision engineering for missions that cannot fail',
    heroText: 'Solto Innovations and Aviation designs and builds mission-critical components, special purpose machines, jigs & fixtures and automation systems for defence, aerospace and industrial customers.',
    heroImage: '',
    overview: 'Solto Innovations and Aviation Pvt. Ltd. is an engineering and manufacturing company serving defence, aerospace and industrial customers. We bring design, precision manufacturing, automation and quality assurance together under one roof, so programmes move from concept to qualified hardware with a single accountable partner.',
    history: 'Solto was founded by engineers with a shared goal: to give Indian defence and aerospace programmes a dependable, design-led manufacturing partner. From a focused tooling and fixtures practice, the company has grown into a multi-disciplinary engineering house covering design, precision manufacturing, automation and special purpose machines.',
    vision: 'To be a trusted Indian partner for defence and aerospace engineering, recognised for precision, reliability and integrity.',
    mission: 'To deliver engineered solutions and precision hardware that meet the most demanding quality and security standards, on time, through skilled people, disciplined processes and continuous innovation.',
    values: ['Integrity | We keep our word and protect our customers\' information.', 'Precision | Every part, every drawing, every time.', 'Reliability | Hardware and partnerships that hold up in the field.', 'Innovation | Practical engineering that makes programmes better.'],
    stats: ['End-to-end | Design to delivery', 'In-house | Engineering & manufacturing', 'Defence-grade | Quality & documentation', 'Secure | Confidential programme handling'],
    qualityPolicy: 'Quality at Solto is built into every stage, from contract review and design through manufacturing, inspection and delivery. Our processes are documented, measured and continually improved to meet customer, statutory and regulatory requirements.',
    qualityPoints: ['Documented quality management system', 'First article inspection (FAI) and in-process checks', 'Calibrated measuring and test equipment', 'Material and process traceability', 'Configuration and document control', 'Supplier evaluation and control', 'Non-conformance and corrective action', 'Confidential handling of customer data'],
    mapQuery: '',
    linkedin: '',
  },
};

@Injectable()
export class SettingsService {
  constructor(@InjectRepository(SiteSetting) private repo: Repository<SiteSetting>) {}
  /** Settings groups kept separately for each workspace (website); others are shared by the whole admin. */
  static PER_WORKSPACE = ['admin', 'website', 'website_hero', 'website_profile'];
  /** Stored key: workspace 1 keeps the plain key (data saved before workspaces existed), others get "@<id>". */
  private k(key: string, ws?: number) { return ws && ws !== 1 && SettingsService.PER_WORKSPACE.includes(key) ? `${key}@${ws}` : key; }
  async get<T = any>(key: string, ws?: number): Promise<T> {
    const row = await this.repo.findOne({ where: { key: this.k(key, ws) } });
    const def = DEFAULT_SETTINGS[key];
    return (row ? { ...(def || {}), ...(row.value || {}) } : def) as T;
  }
  async set(key: string, value: any, ws?: number) {
    const sk = this.k(key, ws);
    let row = await this.repo.findOne({ where: { key: sk } });
    if (!row) row = this.repo.create({ key: sk });
    row.value = value;
    await this.repo.save(row);
    return this.get(key, ws);
  }
  /** Changes only the given fields of a group. */
  async patch(key: string, patch: any, ws?: number) {
    return this.set(key, { ...((await this.get(key, ws)) || {}), ...patch }, ws);
  }
  async all(ws?: number) {
    const out: any = {};
    for (const k of Object.keys(DEFAULT_SETTINGS)) out[k] = await this.get(k, ws);
    return out;
  }
}

@Injectable()
export class ActivityService {
  constructor(@InjectRepository(ActivityLog) private repo: Repository<ActivityLog>) {}
  log(user: User | null, action: string, entity?: string, entityId?: any, meta?: any, ip?: string) {
    return this.repo.save(this.repo.create({
      userId: user?.id, userName: user?.name, action, entity, entityId: entityId != null ? String(entityId) : undefined, meta, ip,
    })).catch(() => null);
  }
}

/**
 * Firebase Admin app for push, or null when no credentials are set.
 * Reads FIREBASE_SERVICE_ACCOUNT (the JSON itself, for hosts without files), else the file at
 * FIREBASE_SERVICE_ACCOUNT_PATH, else ./firebase-service-account.json.
 */
let firebaseApp: FirebaseApp | null | undefined;
function firebase(log: Logger): FirebaseApp | null {
  if (firebaseApp !== undefined) return firebaseApp;
  firebaseApp = null;
  try {
    let json = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!json) {
      const file = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || 'firebase-service-account.json');
      if (fs.existsSync(file)) json = fs.readFileSync(file, 'utf8');
    }
    if (!json) { log.warn('[push not configured] no Firebase service account'); return null; }
    firebaseApp = getApps()[0] || initializeApp({ credential: cert(JSON.parse(json)) });
  } catch (e: any) { log.error(`Firebase init failed: ${e?.message}`); }
  return firebaseApp;
}

// ---------------- Notifications: in-app + email (SMTP/SES) + WhatsApp Cloud API + push (FCM) ----------------
@Injectable()
export class NotifyService {
  private log = new Logger('Notify');
  private transporter: nodemailer.Transporter | null = null;
  constructor(
    @InjectRepository(Notification) private notes: Repository<Notification>,
    @InjectRepository(NotificationSetting) private settings: Repository<NotificationSetting>,
    @InjectRepository(MessageLog) private logs: Repository<MessageLog>,
    @InjectRepository(DeviceToken) private devices: Repository<DeviceToken>,
    private site: SettingsService,
  ) {
    if (process.env.SMTP_HOST) {
      const port = +(process.env.SMTP_PORT || 587);
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST, port,
        // true only for implicit TLS (port 465); 587 / 2525 upgrade with STARTTLS
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD } : undefined,
      });
    }
  }
  get emailConfigured() { return !!this.transporter; }

  /** Company details used in every email's header and footer (from Settings > Website branding). */
  async brand(ws?: number): Promise<SiteInfo> {
    try { return (await this.site.get('website', ws)) || {}; } catch { return {}; }
  }

  /** "Company Name <sender@domain>": the sender must be verified with the SMTP provider. */
  private async from() {
    const addr = process.env.MAIL_FROM || process.env.SMTP_USER || '';
    if (addr.includes('<')) return addr;
    const name = (await this.brand()).companyName;
    return name ? `"${name.replace(/"/g, '')}" <${addr}>` : addr;
  }

  /** Builds a branded email with the company details and sends it. Never throws. */
  async template(to: string, build: (s: SiteInfo) => { subject: string; html: string } | null, attachments?: { filename: string; path: string }[], ws?: number) {
    try {
      const m = build(await this.brand(ws));
      return m ? await this.email(to, m.subject, m.html, attachments) : false;
    } catch (e: any) {
      this.log.warn(`template mail to ${to} failed: ${e?.message}`);
      return false;
    }
  }

  async email(to: string, subject: string, html: string, attachments?: { filename: string; path: string }[]) {
    const l = await this.logs.save(this.logs.create({ channel: 'EMAIL', recipient: to, subject, body: html.slice(0, 4000), status: 'QUEUED' }));
    if (!this.transporter) {
      l.status = 'LOGGED'; await this.logs.save(l);
      this.log.warn(`[email not configured] to=${to} subject="${subject}"`);
      return false;
    }
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.transporter.sendMail({ from: await this.from(), to, subject, html, attachments });
        l.status = 'SENT'; l.error = null; await this.logs.save(l); return true;
      } catch (e: any) { l.error = String(e.message); }
    }
    l.status = 'FAILED'; await this.logs.save(l); return false;
  }

  async whatsapp(to: string, text: string) {
    const l = await this.logs.save(this.logs.create({ channel: 'WHATSAPP', recipient: to, body: text, status: 'QUEUED' }));
    const token = process.env.WHATSAPP_TOKEN, id = process.env.WHATSAPP_PHONE_ID;
    if (!token || !id) { l.status = 'LOGGED'; await this.logs.save(l); this.log.warn(`[whatsapp not configured] to=${to}`); return false; }
    try {
      // Production use needs an approved template; plain text works within the 24h session window.
      const r = await fetch(`https://graph.facebook.com/v19.0/${id}/messages`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }),
      });
      if (!r.ok) throw new Error(await r.text());
      l.status = 'SENT';
    } catch (e: any) { l.status = 'FAILED'; l.error = String(e.message); }
    await this.logs.save(l);
    return l.status === 'SENT';
  }

  /**
   * Sends a push to the admin app on every device of the given users (default: every active admin
   * allowed to view notifications). data.link is the admin path the app opens on tap. Never throws.
   */
  async push(title: string, body: string, data: Record<string, string> = {}, userIds?: number[]) {
    try {
      const app = firebase(this.log);
      const rows = (await this.devices.find()).filter((d) => d.user?.active
        && (userIds ? userIds.includes(d.user.id) : can(d.user, 'notifications', 'view')));
      if (!rows.length) return 0;
      const l = await this.logs.save(this.logs.create({ channel: 'PUSH', recipient: `${rows.length} device(s)`, subject: title, body, status: 'QUEUED' }));
      if (!app) { l.status = 'LOGGED'; await this.logs.save(l); return 0; }
      let sent = 0; const dead: string[] = []; const errors = new Set<string>();
      for (let i = 0; i < rows.length; i += 500) {
        const batch = rows.slice(i, i + 500).map((r) => r.token);
        const res = await getMessaging(app).sendEachForMulticast({
          fids: batch,
          notification: { title, body: body.slice(0, 500) },
          data,
          android: { priority: 'high', notification: { channelId: 'alerts', sound: 'default', icon: 'ic_stat_notify', color: '#D8261B' } },
          apns: { payload: { aps: { sound: 'default' } } },
        });
        sent += res.successCount;
        res.responses.forEach((r, j) => {
          if (r.success) return;
          const code = r.error?.code || '';
          if (['messaging/installation-id-not-registered', 'messaging/registration-token-not-registered', 'messaging/invalid-registration-token'].includes(code)) dead.push(batch[j]);
          else errors.add(r.error?.message || code);
        });
      }
      if (dead.length) await this.devices.delete({ token: In(dead) });
      l.status = sent ? 'SENT' : 'FAILED';
      l.error = [...errors].join('; ').slice(0, 2000) || (dead.length ? `${dead.length} expired device(s) removed` : null);
      await this.logs.save(l);
      return sent;
    } catch (e: any) { this.log.error(`push failed: ${e?.message}`); return 0; }
  }

  async settingFor(event: string) {
    let s = await this.settings.findOne({ where: { event } });
    if (!s) s = await this.settings.save(this.settings.create({ event }));
    return s;
  }

  /** Fire an admin-side event across the channels configured for it. Never throws. */
  /** ws = the website (workspace) the event came from: the bell entry is tagged with it and e-mails carry that website's branding. */
  /** extra: detail rows and a quoted message for the email version only (bell, WhatsApp and push keep the short body). */
  async event(event: string, title: string, body: string, link?: string, ws = 1, extra?: { summary?: string; eyebrow?: string; rows?: [string, any][]; quote?: { label: string; text?: string | null } }) {
    try {
      const s = await this.settingFor(event);
      if (s.inApp) await this.notes.save(this.notes.create({ type: event.split('_')[0], title, body, link, workspaceId: ws }));
      const site = await this.brand(ws);
      if (s.email) for (const to of (s.emails?.length ? s.emails : [site.email || process.env.MAIL_FROM]).filter(Boolean) as string[]) this.email(to, title, alertMail(site, { title, body: extra?.summary ?? body, eyebrow: extra?.eyebrow, rows: extra?.rows, quote: extra?.quote, link: link && storeUrl() ? storeUrl() + link : undefined }));
      if (s.whatsapp) for (const n of s.whatsappNumbers || []) this.whatsapp(n, `${title}\n${body}`);
      if (s.push) this.push(title, body, { event, link: link || '' });
    } catch (e: any) { this.log.error(e.message); }
  }
}
