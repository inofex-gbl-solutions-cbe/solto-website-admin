import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import * as nodemailer from 'nodemailer';
import { App as FirebaseApp, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { simpleMail, SiteInfo, storeUrl } from './mail';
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
  website: { companyName: '', legalName: '', logo: '', favicon: '', email: '', phone: '', address: '' },
  // Home page hero on the engineering website: true = always play the built-in video (transparent header), ignoring uploaded banners.
  // video / mobileVideo / poster: uploaded files for that default video; empty = the website's own built-in video.
  website_hero: { useDefaultVideo: false, video: '', mobileVideo: '', poster: '' },
};

@Injectable()
export class SettingsService {
  constructor(@InjectRepository(SiteSetting) private repo: Repository<SiteSetting>) {}
  async get<T = any>(key: string): Promise<T> {
    const row = await this.repo.findOne({ where: { key } });
    const def = DEFAULT_SETTINGS[key];
    return (row ? { ...(def || {}), ...(row.value || {}) } : def) as T;
  }
  async set(key: string, value: any) {
    let row = await this.repo.findOne({ where: { key } });
    if (!row) row = this.repo.create({ key });
    row.value = value;
    await this.repo.save(row);
    return this.get(key);
  }
  async all() {
    const out: any = {};
    for (const k of Object.keys(DEFAULT_SETTINGS)) out[k] = await this.get(k);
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
  async brand(): Promise<SiteInfo> {
    try { return (await this.site.get('website')) || {}; } catch { return {}; }
  }

  /** "Company Name <sender@domain>": the sender must be verified with the SMTP provider. */
  private async from() {
    const addr = process.env.MAIL_FROM || process.env.SMTP_USER || '';
    if (addr.includes('<')) return addr;
    const name = (await this.brand()).companyName;
    return name ? `"${name.replace(/"/g, '')}" <${addr}>` : addr;
  }

  /** Builds a branded email with the company details and sends it. Never throws. */
  async template(to: string, build: (s: SiteInfo) => { subject: string; html: string } | null, attachments?: { filename: string; path: string }[]) {
    try {
      const m = build(await this.brand());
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
  async event(event: string, title: string, body: string, link?: string) {
    try {
      const s = await this.settingFor(event);
      if (s.inApp) await this.notes.save(this.notes.create({ type: event.split('_')[0], title, body, link }));
      const site = await this.brand();
      if (s.email) for (const to of (s.emails?.length ? s.emails : [site.email || process.env.MAIL_FROM]).filter(Boolean) as string[]) this.email(to, title, simpleMail(site, title, `<p style="margin:0">${body}</p>`, link && storeUrl() ? { label: 'Open in admin', url: storeUrl() + link } : undefined));
      if (s.whatsapp) for (const n of s.whatsappNumbers || []) this.whatsapp(n, `${title}\n${body}`);
      if (s.push) this.push(title, body, { event, link: link || '' });
    } catch (e: any) { this.log.error(e.message); }
  }
}
