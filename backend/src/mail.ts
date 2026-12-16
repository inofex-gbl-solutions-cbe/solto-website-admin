// Branded HTML email templates (staff + website visitors). Table layout + inline styles so they render in Gmail / Outlook.
import { sbEnabled, sbPublicUrl } from './supabase';

// Solto palette: brand red, deep plum (the login page's gradient end) and the navy of the admin backdrop.
const BRAND = '#D8261B';
const PLUM = '#4A2146';
const NAVY = '#121530';
const INK = '#14162B';
const MUTED = '#6B6880';
const LINE = '#E7E4EF';
const SOFT = '#F7F6FB';
const GREEN = '#16A34A';

const esc = (v: any) =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Admin panel address used in email links: the first FRONTEND_URL entry (it may list several, comma-separated), trailing slash removed. */
export const storeUrl = () => (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');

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
  green: ['#DCFCE7', GREEN], blue: ['#FDECEA', BRAND], amber: ['#FEF3C7', '#D97706'], red: ['#FEE2E2', '#DC2626'], grey: ['#F3F4F6', '#4B5563'],
};

/** The outer frame every email shares: navy header with the logo, a red-to-plum accent stripe, a white card
 * (optional icon, eyebrow label, heading, content, button) and a footer with the company contacts. */
export function layout(s: SiteInfo, o: { preheader?: string; eyebrow?: string; heading: string; body: string; cta?: { label: string; url: string }; hero?: Hero; note?: string }) {
  const name = esc(s.companyName || 'Solto');
  const logoUrl = absUrl(s.logo);
  // logo on a white tile so a logo with a white background still looks intentional on the navy band
  const brand = logoUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:14px;padding:8px 14px"><img src="${esc(logoUrl)}" alt="${name}" height="64" style="display:block;height:64px;width:auto;max-width:200px;border:0"></td></tr></table>`
    : `<div style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:.2px;text-align:center">${name}</div>`;
  const hero = o.hero
    ? `<tr><td align="center" style="padding-bottom:16px"><div style="width:64px;height:64px;line-height:64px;border-radius:32px;background:${TONES[o.hero.tone][0]};color:${TONES[o.hero.tone][1]};font-size:28px;font-weight:700;text-align:center">${o.hero.symbol}</div></td></tr>`
    : '';
  const align = o.hero ? 'center' : 'left';
  const eyebrow = o.eyebrow
    ? `<tr><td align="${align}" style="font-size:11.5px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${BRAND};padding-bottom:8px">${esc(o.eyebrow)}</td></tr>`
    : '';
  const cta = o.cta?.url
    ? `<tr><td align="${align}" style="padding:26px 0 2px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${BRAND}" style="border-radius:12px;background:${BRAND};background-image:linear-gradient(90deg,${BRAND},#A02A3C 55%,${PLUM});box-shadow:0 8px 20px -8px rgba(216,38,27,.6)"><a href="${esc(o.cta.url)}" style="display:inline-block;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 32px;border-radius:12px">${esc(o.cta.label)} &rarr;</a></td></tr></table></td></tr>`
    : '';
  const note = o.note ? `<tr><td style="padding-top:22px"><div style="border-top:1px solid ${LINE};padding-top:16px;font-size:12.5px;line-height:1.6;color:${MUTED};text-align:${align}">${o.note}</div></td></tr>` : '';
  const contact = [
    s.phone && `<a href="tel:${esc(String(s.phone).replace(/\s+/g, ''))}" style="color:#C9C6DA;text-decoration:none">${esc(s.phone)}</a>`,
    s.email && `<a href="mailto:${esc(s.email)}" style="color:#C9C6DA;text-decoration:none">${esc(s.email)}</a>`,
  ].filter(Boolean).join(' &nbsp;&middot;&nbsp; ');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(o.heading)}</title></head>
<body style="margin:0;padding:0;background:#ECEAF3;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${INK}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader || o.heading)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ECEAF3" style="background:#ECEAF3;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:22px;overflow:hidden;box-shadow:0 18px 40px -12px rgba(18,21,48,.28)">
  <tr><td bgcolor="${NAVY}" style="background:${NAVY};background-image:linear-gradient(135deg,#0B0D1F 0%,${NAVY} 45%,#1D1730 75%,#2A1B26 100%);padding:28px 24px 26px">${brand}</td></tr>
  <tr><td height="4" bgcolor="${BRAND}" style="height:4px;line-height:4px;font-size:0;background:${BRAND};background-image:linear-gradient(90deg,${BRAND},${PLUM})">&nbsp;</td></tr>
  <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:34px 32px 32px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${hero}${eyebrow}
      <tr><td align="${align}" style="font-size:23px;line-height:1.3;font-weight:800;padding-bottom:14px;color:${INK};letter-spacing:-.3px">${esc(o.heading)}</td></tr>
      <tr><td style="font-size:14.5px;line-height:1.7;color:#3B3950">${o.body}</td></tr>
      ${cta}${note}
    </table>
  </td></tr>
  <tr><td bgcolor="${NAVY}" style="background:${NAVY};padding:22px 24px;font-size:12px;line-height:1.8;color:#9A97B0;text-align:center">
    <div style="font-size:13px;font-weight:700;color:#ffffff;padding-bottom:2px">${name}</div>
    ${contact ? `<div>${contact}</div>` : ''}
    ${s.address ? `<div>${esc(s.address)}</div>` : ''}
    <div style="padding-top:8px;color:#76738E">Questions? Just reply to this email.</div>
  </td></tr>
</table></td></tr></table></body></html>`;
}

/** Label / value rows in a soft rounded box (enquiry details, applicant details). Empty values are skipped. */
export function detailsTable(rows: [string, any][]) {
  const r = rows.filter(([, v]) => v != null && String(v).trim() !== '');
  if (!r.length) return '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SOFT};border:1px solid ${LINE};border-radius:14px;margin:6px 0 4px">
    ${r.map(([k, v], i) => `<tr><td style="padding:11px 16px;font-size:12.5px;color:${MUTED};width:38%;vertical-align:top;${i ? `border-top:1px solid ${LINE};` : ''}">${esc(k)}</td><td style="padding:11px 16px;font-size:14px;font-weight:600;color:${INK};vertical-align:top;word-break:break-word;${i ? `border-top:1px solid ${LINE};` : ''}">${esc(v)}</td></tr>`).join('')}
  </table>`;
}

/** A visitor's own words (message, cover note) as a quoted block with a red edge; line breaks kept. */
export function quoteBlock(label: string, text?: string | null) {
  if (!text || !String(text).trim()) return '';
  return `<div style="margin:18px 0 0"><div style="font-size:11.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${MUTED};padding-bottom:8px">${esc(label)}</div>
    <div style="border-left:3px solid ${BRAND};background:${SOFT};border-radius:0 12px 12px 0;padding:14px 16px;font-size:14px;line-height:1.65;color:#3B3950;white-space:pre-wrap">${esc(text).replace(/\n/g, '<br>')}</div></div>`;
}

/** Numbered "what happens next" steps. */
function nextSteps(steps: string[]) {
  return `<div style="margin:22px 0 0"><div style="font-size:11.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${MUTED};padding-bottom:10px">What happens next</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps.map((t, i) => `<tr><td width="34" style="vertical-align:top;padding:0 0 12px"><div style="width:24px;height:24px;line-height:24px;border-radius:12px;background:#FDECEA;color:${BRAND};font-size:12px;font-weight:800;text-align:center">${i + 1}</div></td><td style="vertical-align:top;padding:2px 0 12px;font-size:14px;line-height:1.55;color:#3B3950">${t}</td></tr>`).join('')}</table></div>`;
}

const first = (n?: string) => esc(String(n || '').trim().split(/\s+/)[0] || 'there');

export function otpMail(s: SiteInfo, code: string, reset = false) {
  return {
    subject: reset ? `${code} is your password reset code` : `${code} is your login code`,
    html: layout(s, {
      preheader: reset ? `Your password reset code is ${code}` : `Your one-time login code is ${code}`,
      eyebrow: reset ? 'Password reset' : 'Secure sign-in',
      heading: reset ? 'Reset your password' : 'Your login code',
      hero: { tone: 'blue', symbol: reset ? '🔑' : '🔐' },
      body: `<p style="margin:0 0 16px;text-align:center">${reset ? 'Enter this code on the login page to choose a new password.' : 'Use this code to sign in.'} It expires in 10 minutes.</p>
        <div style="font-size:36px;font-weight:800;letter-spacing:14px;color:${INK};background:${SOFT};border:1px dashed #CFC9DE;border-radius:16px;padding:20px 0 20px 14px;text-align:center;font-family:SFMono-Regular,Consolas,Menlo,monospace">${esc(code)}</div>`,
      note: "Didn't ask for this? You can safely ignore this email. Never share this code with anyone, including our staff.",
    }),
  };
}

export function resetMail(s: SiteInfo, link: string) {
  return {
    subject: 'Reset your password',
    html: layout(s, {
      eyebrow: 'Password reset',
      heading: 'Reset your password',
      hero: { tone: 'blue', symbol: '🔑' },
      body: `<p style="margin:0;text-align:center">Tap the button below to choose a new password. The link works only once.</p>`,
      note: 'If you did not ask to reset your password, ignore this email: your current password keeps working.',
      cta: { label: 'Set a new password', url: link },
    }),
  };
}

/** Staff alert (new enquiry, new application...): summary line, optional detail rows and quoted message, "Open in admin". */
export function alertMail(s: SiteInfo, o: { title: string; body: string; eyebrow?: string; rows?: [string, any][]; quote?: { label: string; text?: string | null }; link?: string }) {
  return layout(s, {
    eyebrow: o.eyebrow || 'New notification',
    heading: o.title,
    body: `<p style="margin:0 0 ${o.rows?.length ? 14 : 0}px">${esc(o.body).replace(/\n/g, '<br>')}</p>${o.rows ? detailsTable(o.rows) : ''}${o.quote ? quoteBlock(o.quote.label, o.quote.text) : ''}`,
    cta: o.link ? { label: 'Open in admin', url: o.link } : undefined,
    note: 'You get this email because this alert is switched on in Admin &rsaquo; Notifications.',
  });
}

/** Receipt sent to a website visitor after an enquiry form. */
export function enquiryReceiptMail(s: SiteInfo, o: { name: string; kind: string; ref: number; rows: [string, any][]; message?: string }) {
  const company = esc(s.companyName || 'our team');
  return {
    subject: `We received your ${o.kind} (ref #${o.ref})`,
    html: layout(s, {
      preheader: `Thanks ${String(o.name || '').split(' ')[0]}, our team will reply shortly.`,
      eyebrow: `Reference #${o.ref}`,
      heading: 'Thanks, we got your message',
      hero: { tone: 'green', symbol: '✓' },
      body: `<p style="margin:0 0 16px;text-align:center">Hi ${first(o.name)}, thank you for contacting ${company}. Your ${esc(o.kind)} has reached our team, and we usually reply within one working day.</p>
        ${detailsTable(o.rows)}${quoteBlock('Your message', o.message)}
        ${nextSteps(['Our team reviews your request.', 'A specialist replies by email or phone with answers or a quotation.', 'Need to add something? Just reply to this email.'])}`,
    }),
  };
}

/** Receipt sent to a job applicant. */
export function applicationReceiptMail(s: SiteInfo, o: { name: string; jobTitle: string }) {
  const company = esc(s.companyName || 'us');
  return {
    subject: `We received your application for ${o.jobTitle}`,
    html: layout(s, {
      preheader: `Thanks for applying for ${o.jobTitle}.`,
      eyebrow: 'Application received',
      heading: `Thanks for applying, ${first(o.name)}`,
      hero: { tone: 'green', symbol: '✓' },
      body: `<p style="margin:0 0 16px;text-align:center">Your application for <b style="color:${INK}">${esc(o.jobTitle)}</b> has reached our HR team at ${company}.</p>
        ${nextSteps(['HR reviews your resume and details.', 'If your profile matches, we contact you to schedule an interview.', 'You hear back from us either way.'])}`,
    }),
  };
}

/** Sent to the job's HR email with the resume attached. */
export function hrApplicationMail(s: SiteInfo, o: { jobTitle: string; name: string; email: string; phone: string; rows: [string, any][]; coverNote?: string; link?: string; attachments: number }) {
  return {
    subject: `New application: ${o.jobTitle}`,
    html: layout(s, {
      preheader: `${o.name} applied for ${o.jobTitle}.`,
      eyebrow: 'New job application',
      heading: o.jobTitle,
      body: `<p style="margin:0 0 14px"><b style="color:${INK}">${esc(o.name)}</b> applied for this role.${o.attachments ? ` The resume${o.attachments > 1 ? ' and portfolio are' : ' is'} attached to this email.` : ''}</p>
        ${detailsTable([['Name', o.name], ['Email', o.email], ['Mobile', o.phone], ...o.rows])}${quoteBlock('Cover note', o.coverNote)}`,
      cta: o.link ? { label: 'Open in admin', url: o.link } : undefined,
    }),
  };
}
