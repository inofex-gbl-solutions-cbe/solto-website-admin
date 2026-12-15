// Branded HTML email templates (staff + website visitors). Table layout + inline styles so they render in Gmail / Outlook.
import { sbEnabled, sbPublicUrl } from './supabase';

const BRAND = '#1D4ED8';
const INK = '#111827';
const MUTED = '#6B7280';
const LINE = '#E8EBF0';
const GREEN = '#16A34A';

const esc = (v: any) =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Public store address used in email links (FRONTEND_URL, trailing slash removed). */
export const storeUrl = () => (process.env.FRONTEND_URL || '').replace(/\/+$/, '');

/**
 * Full URL for an image an email client can load. Uploads (/files/uploads/...) point straight at the
 * Supabase public bucket (no API redirect, no cold start); otherwise PUBLIC_API_URL is prefixed.
 */
export function absUrl(u?: string | null) {
  if (!u) return '';
  if (/^https?:\/\//.test(u)) return u;
  const m = u.match(/^\/files\/uploads\/(.+)$/);
  if (m && sbEnabled()) return sbPublicUrl(decodeURIComponent(m[1]));
  const api = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '');
  return api ? api + u : '';
}

export interface SiteInfo { companyName?: string; logo?: string; phone?: string; email?: string; address?: string }

type Hero = { tone: 'green' | 'blue' | 'amber' | 'red' | 'grey'; symbol: string };
const TONES: Record<Hero['tone'], [string, string]> = {
  green: ['#DCFCE7', GREEN], blue: ['#DBEAFE', BRAND], amber: ['#FEF3C7', '#D97706'], red: ['#FEE2E2', '#DC2626'], grey: ['#F3F4F6', '#4B5563'],
};

/** The outer frame every email shares: logo + name, optional icon, heading, content, button, footer. */
export function layout(s: SiteInfo, o: { preheader?: string; heading: string; body: string; cta?: { label: string; url: string }; hero?: Hero }) {
  const name = esc(s.companyName || 'Our store');
  const logoUrl = absUrl(s.logo);
  const brand = `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
      ${logoUrl ? `<td style="padding-right:10px;vertical-align:middle"><img src="${esc(logoUrl)}" alt="" width="44" height="44" style="display:block;width:44px;height:44px;border:0;border-radius:10px;background:#fff;object-fit:contain"></td>` : ''}
      <td style="vertical-align:middle;font-size:19px;font-weight:800;color:${INK};letter-spacing:-.2px">${name}</td>
    </tr></table>`;
  const hero = o.hero
    ? `<tr><td align="center" style="padding-bottom:14px"><div style="width:60px;height:60px;line-height:60px;border-radius:30px;background:${TONES[o.hero.tone][0]};color:${TONES[o.hero.tone][1]};font-size:28px;font-weight:700;text-align:center">${o.hero.symbol}</div></td></tr>`
    : '';
  const cta = o.cta?.url
    ? `<tr><td align="center" style="padding:22px 0 2px"><a href="${esc(o.cta.url)}" style="display:inline-block;background:${BRAND};color:#fff;text-decoration:none;font-weight:600;font-size:14.5px;padding:13px 28px;border-radius:12px">${esc(o.cta.label)}</a></td></tr>`
    : '';
  const contact = [
    s.phone && `<a href="tel:${esc(String(s.phone).replace(/\s+/g, ''))}" style="color:${MUTED};text-decoration:none">${esc(s.phone)}</a>`,
    s.email && `<a href="mailto:${esc(s.email)}" style="color:${MUTED};text-decoration:none">${esc(s.email)}</a>`,
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.heading)}</title></head>
<body style="margin:0;padding:0;background:#EEF2F7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${INK}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader || o.heading)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF2F7;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
  <tr><td style="padding:0 4px 18px">${brand}</td></tr>
  <tr><td style="background:#fff;border:1px solid ${LINE};border-radius:20px;padding:32px 28px 30px;box-shadow:0 8px 24px rgba(15,30,70,.06)">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${hero}
      <tr><td align="${o.hero ? 'center' : 'left'}" style="font-size:22px;font-weight:700;padding-bottom:12px;color:${INK};letter-spacing:-.2px">${esc(o.heading)}</td></tr>
      <tr><td style="font-size:14.5px;line-height:1.65;color:#374151">${o.body}</td></tr>
      ${cta}
    </table>
  </td></tr>
  <tr><td style="padding:20px 8px 4px;font-size:12px;line-height:1.7;color:${MUTED};text-align:center">
    Questions? Just reply to this email${contact ? ` or reach us at ${contact}` : ''}.<br>
    <b style="color:#4B5563">${name}</b>${s.address ? ` &nbsp;·&nbsp; ${esc(s.address)}` : ''}
  </td></tr>
</table></td></tr></table></body></html>`;
}

export function otpMail(s: SiteInfo, code: string, reset = false) {
  return {
    subject: reset ? `${code} is your password reset code` : `${code} is your login code`,
    html: layout(s, {
      preheader: reset ? `Your password reset code is ${code}` : `Your one-time login code is ${code}`,
      heading: reset ? 'Reset your password' : 'Your login code',
      hero: { tone: 'blue', symbol: reset ? '🔑' : '🔐' },
      body: `<p style="margin:0 0 16px;text-align:center">${reset ? 'Enter this code on the login page to choose a new password.' : 'Use this code to sign in.'} It expires in 10 minutes.</p>
        <div style="font-size:34px;font-weight:800;letter-spacing:12px;color:${INK};background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:14px;padding:18px 0 18px 12px;text-align:center">${esc(code)}</div>
        <p style="margin:16px 0 0;color:${MUTED};font-size:13px;text-align:center">Didn't ask for this? You can ignore this email. Never share this code with anyone.</p>`,
    }),
  };
}

export function resetMail(s: SiteInfo, link: string) {
  return {
    subject: 'Reset your password',
    html: layout(s, {
      heading: 'Reset your password',
      hero: { tone: 'blue', symbol: '🔑' },
      body: `<p style="margin:0;text-align:center">Tap the button below to choose a new password. The link works only once.</p>
        <p style="margin:12px 0 0;color:${MUTED};font-size:13px;text-align:center">If you did not ask to reset your password, ignore this email.</p>`,
      cta: { label: 'Set a new password', url: link },
    }),
  };
}

/** Wraps a short plain message (enquiry / application receipts, staff alerts) in the branded frame. */
export function simpleMail(s: SiteInfo, heading: string, bodyHtml: string, cta?: { label: string; url: string }) {
  return layout(s, { heading, body: bodyHtml, cta });
}
