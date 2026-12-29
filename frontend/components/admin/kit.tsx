'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Check, Crop, Download, LogOut, Eye, Trash2, ExternalLink, Globe, ArrowUpDown, BadgeCheck, Boxes, Building2, CalendarDays, ChevronLeft, ChevronRight, CreditCard, FolderTree, Hash, ImageIcon, ImagePlus, IndianRupee, KeyRound, Layers, Link2, Lock, Mail, MapPin, MessageSquare, Palette, Pencil, Percent, Phone, Ruler, Search, Shield, Star, ToggleLeft, Truck, Type, User, Weight, X, AlignLeft } from 'lucide-react';
import { adminApi, download, img } from '@/lib/api';
import { askCrop, askCropUrl, canCropUrl } from '@/lib/crop';
import { uploadImage } from '@/lib/image';
import { toast } from '@/lib/toast';
import Loader from '../Loader';
import { useBrand } from './Brand';

/** "Where does this show on the website?" banner with a tiny page wireframe that highlights the section. */
export function WhereShown({ page, section, url, note, slot = 1 }: { page: string; section: string; url: string; note?: string; slot?: 0 | 1 | 2 | 3 }) {
  const bar = 'rounded bg-black/10';
  const hot = 'rounded bg-neutral-800';
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-gray-50 p-3.5 sm:p-4">
      <div className="hidden h-[74px] w-28 shrink-0 flex-col gap-1 rounded-lg border border-line bg-white p-1.5 shadow-sm sm:flex" aria-hidden>
        <div className="flex gap-1"><i className="h-1.5 w-1.5 rounded-full bg-black/20" /><i className="h-1.5 w-8 rounded bg-black/10" /></div>
        <div className={`h-3.5 ${slot === 0 ? hot : bar}`} />
        <div className="grid grid-cols-3 gap-1"><div className={`h-3 ${bar}`} /><div className={`h-3 ${bar}`} /><div className={`h-3 ${bar}`} /></div>
        <div className={`h-3.5 ${slot === 1 ? hot : bar}`} />
        <div className={`h-2 ${slot === 2 ? hot : bar}`} />
        <div className={`mt-auto h-1.5 ${slot === 3 ? hot : bar}`} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-600"><Globe size={13} /> Appears on your website</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-base font-semibold"><span>{page}</span><ChevronRight size={15} className="text-neutral-400" /><span className="text-neutral-600">{section}</span></div>
        {note && <p className="mt-0.5 text-xs leading-relaxed text-muted">{note}</p>}
      </div>
      <a href={url} target="_blank" rel="noreferrer" className="btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"><ExternalLink size={14} /> View on website</a>
    </div>
  );
}

/** Form label with a small icon picked from its text (name, email, price, date ...). Use instead of <label className="label">. */
const LABEL_ICONS: [RegExp, any][] = [
  [/e-?mail/i, Mail], [/phone|mobile|whatsapp|contact no/i, Phone], [/password|passcode/i, Lock], [/otp|token|secret|key\b/i, KeyRound],
  [/\bsku\b|code|\bid\b|awb|number|\bno\b|hsn|gstin/i, Hash], [/categor/i, FolderTree], [/brand/i, BadgeCheck], [/variant|attribute|\btype\b|family|group/i, Layers],
  [/gst|tax|percent|%/i, Percent], [/price|mrp|amount|total|charge|fee|ctc|salary|discount|value|cost|min order|\bmax\b|rupee|₹/i, IndianRupee],
  [/stock|quantity|\bqty\b|threshold|unit|pack|inventory|usage|limit/i, Boxes], [/weight|gram/i, Weight], [/length|size|width|height|thickness|dia|pitch|\bmm\b/i, Ruler],
  [/image|photo|logo|banner|avatar|picture|icon|favicon|resume|file|upload|attachment/i, ImageIcon], [/url|link|website|slug|domain|datasheet/i, Link2],
  [/date|valid|from\b|until|expiry|year|time|period|notice/i, CalendarDays], [/address|city|state|pincode|pin code|location|country|landmark/i, MapPin],
  [/seo|meta|keyword|search/i, Search], [/courier|shipping|delivery|shipment|carrier|pickup/i, Truck], [/message|note|reason|subject|comment|reply|feedback|review|remark/i, MessageSquare],
  [/description|detail|bio|content|about|summary|highlight|body|text|specification|cover/i, AlignLeft], [/role|permission|access/i, Shield],
  [/status|active|visible|enable|publish|featured/i, ToggleLeft], [/sort|order|position|priority|rank/i, ArrowUpDown], [/color|colour|theme/i, Palette],
  [/company|organi[sz]ation|department|designation|job|title|position|experience/i, Building2], [/rating|star/i, Star], [/gateway|payment|razorpay|cod|upi|card/i, CreditCard],
  [/name|first|last|author|client|customer|user|person|member/i, User], [/heading|label|button|tagline|subtitle/i, Type],
];
const textOf = (n: any): string => (n == null || typeof n === 'boolean' ? '' : typeof n === 'string' || typeof n === 'number' ? String(n) : Array.isArray(n) ? n.map(textOf).join(' ') : textOf(n.props?.children));
export function L({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const t = textOf(children);
  const Icon = LABEL_ICONS.find(([re]) => re.test(t))?.[1] || Pencil;
  return <label className={`label flex items-center gap-1.5 ${className}`}><Icon size={13} strokeWidth={2} className="shrink-0 text-neutral-400" aria-hidden /><span>{children}</span></label>;
}


// ---------- admin auth context ----------
export const AdminCtx = createContext<any>(null);
export const useAdmin = () => useContext(AdminCtx);
export function useCan() {
  const { user } = useAdmin();
  return (module: string, action = 'view') => !!user && (user.role?.isSuper || !!user.role?.permissions?.[module]?.includes(action));
}

// ---------- small UI ----------
const PILL: Record<string, string> = {
  green: 'bg-green-100 text-green-700', amber: 'bg-amber-100 text-amber-700', red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-700', gray: 'bg-gray-100 text-gray-600', brand: 'bg-brand-soft text-brand',
};
const STATUS_COLOR: Record<string, string> = {
  PAID: 'green', DELIVERED: 'green', CAPTURED: 'green', PUBLISHED: 'green', ACTIVE: 'green', COD_COLLECTED: 'green', HIRED: 'green', CONFIRMED: 'blue',
  PENDING: 'amber', COD_DUE: 'amber', PROCESSING: 'blue', SHIPPED: 'blue', IN_TRANSIT: 'blue', PICKED_UP: 'blue', PICKUP_PENDING: 'amber', NEW: 'amber', DRAFT: 'gray',
  CANCELLED: 'red', FAILED: 'red', REFUNDED: 'red', RETURN_REQUESTED: 'red', RETURNED: 'red', CLOSED: 'gray', REJECTED: 'red', SHORTLISTED: 'brand', CREATED: 'gray',
  IN: 'green', LOW: 'amber', OUT: 'red',
};
export const Pill = ({ children, tone }: { children: React.ReactNode; tone?: keyof typeof PILL }) => <span className={`pill ${PILL[tone || 'gray']}`}>{children}</span>;
export const Status = ({ s }: { s: string }) => <Pill tone={(STATUS_COLOR[s] as any) || 'gray'}>{String(s).replace(/_/g, ' ')}</Pill>;

/** The admin top bar already shows the section name; the Shell passes it down so a page does not print the same title again. */
export const PageTitleCtx = createContext('');

/** [lead] sits left of the title, e.g. a customer's photo. */
export function PageHeader({ title, sub, children, lead }: { title: string; sub?: string; children?: React.ReactNode; lead?: React.ReactNode }) {
  const bar = useContext(PageTitleCtx);
  const dup = !!bar && bar.trim().toLowerCase() === title.trim().toLowerCase();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">{lead}<div>{!dup && <h2 className="text-[22px] font-semibold tracking-tight text-slate-900">{title}</h2>}{sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}</div></div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function Modal({ title, onClose, children, wide, bare }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean | 'xl' | '2xl'; bare?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="modal-fade fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-[3px]">
      {/* clicking outside does not close it (so a stray click never loses typed work): use ×, the Close / Cancel buttons or Esc */}
      <div className={`modal-pop max-h-[92vh] w-full overflow-auto rounded-2xl bg-white shadow-[0_24px_70px_-20px_rgba(15,23,42,.35)] ring-1 ring-slate-900/[0.06] [scrollbar-width:thin] ${wide === '2xl' ? 'max-w-7xl' : wide === 'xl' ? 'max-w-5xl' : wide ? 'max-w-3xl' : 'max-w-xl'}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line/70 bg-white/90 px-6 py-4 backdrop-blur-md">
          <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"><X size={17} /></button>
        </div>
        {bare ? children : <div className="p-5">{children}</div>}
      </div>
    </div>
  );
}

/** Full-size image preview. Pass overlay to show a banner exactly as visitors see it (heading, sub-heading, button). */
export function Lightbox({ src, onClose, overlay }: { src: string; onClose: () => void; overlay?: { heading?: string; sub?: string; button?: string } }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Image preview">
      <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/20 p-2 text-white hover:bg-white/40" aria-label="Close preview"><X size={20} /></button>
      <div className="relative max-h-[88vh] max-w-6xl overflow-hidden rounded-xl bg-ink">
        <img src={img(src)} alt="" className={`max-h-[88vh] w-full object-contain ${overlay ? 'opacity-70' : ''}`} />
        {overlay && (
          <div className="absolute inset-0 flex flex-col justify-center gap-3 px-6 text-white md:px-12">
            <div className="max-w-2xl text-2xl font-bold leading-tight md:text-5xl">{overlay.heading}</div>
            {overlay.sub && <div className="max-w-xl text-sm text-white/85 md:text-lg">{overlay.sub}</div>}
            {overlay.button && <div className="w-fit rounded-lg bg-brand px-5 py-2.5 text-sm font-medium">{overlay.button}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
      // shrink-0 + fixed size: inside a flex row with long text the switch used to get squeezed into a blob
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-brand' : 'bg-gray-300'}`}>
      <span className={`h-5 w-5 rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}

export function Pager({ page, size, total, onPage }: { page: number; size: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
      <span>Showing {total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} of {total}</span>
      <div className="flex items-center gap-2">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="disabled:opacity-30" aria-label="Prev"><ChevronLeft size={16} /></button>
        <span>{page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => onPage(page + 1)} className="disabled:opacity-30" aria-label="Next"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Search...' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [v, setV] = useState(value);
  const t = useRef<any>(null);
  useEffect(() => setV(value), [value]);
  return (
    <div className="relative">
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input className="input w-64 pl-8" placeholder={placeholder} value={v} onChange={(e) => { setV(e.target.value); clearTimeout(t.current); t.current = setTimeout(() => onChange(e.target.value), 300); }} />
    </div>
  );
}

export function Tabs({ tabs, value, onChange }: { tabs: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-lg bg-gray-100 p-1">
      {tabs.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${value === k ? 'bg-white shadow-sm' : 'text-muted'}`}>{l}</button>
      ))}
    </div>
  );
}

export function Empty({ text = 'Nothing here yet.' }: { text?: string }) { return <div className="p-10 text-center text-sm text-muted">{text}</div>; }
export const Loading = () => { const site = useBrand(); return <Loader panel label="Loading" logo={site.logo ? img(site.logo) : undefined} />; };

export function ErrorNote({ msg }: { msg: string }) { return msg ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{msg}</div> : null; }

/** Generic list loader: paging + search + filter params in one place. */
export function useList<T = any>(path: string, initial: Record<string, any> = {}) {
  const [params, setParams] = useState<Record<string, any>>({ page: 1, ...initial });
  const [data, setData] = useState<{ items: T[]; total: number; page: number; size: number; [k: string]: any } | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null) as any).toString();
    try { setData(await adminApi(`${path}?${qs}`)); setErr(''); } catch (e: any) { setErr(e.message); }
  }, [path, params]);
  useEffect(() => { load(); }, [load]);
  const set = (p: Record<string, any>) => setParams((cur) => ({ ...cur, page: 1, ...p }));
  return { data, err, load, params, set, setPage: (page: number) => setParams((c) => ({ ...c, page })) };
}

/** Image field. One picked image opens the adjust pop-up first; several at once upload as they are and can be adjusted after.
 *  aspect = the shape the pop-up starts with (default: the picture's own). */
export function ImageInput({ value, onChange, label, multiple, overlay, aspect }: { value: any; onChange: (v: any) => void; label: string; multiple?: boolean; aspect?: number; overlay?: { heading?: string; sub?: string; button?: string } }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [zoom, setZoom] = useState<string | null>(null);
  const list: string[] = multiple ? value || [] : value ? [value] : [];
  async function pick(picked: FileList | null) {
    let files = Array.from(picked || []);
    if (!files.length) return;
    setErr('');
    if (files.length === 1) {
      const f = await askCrop(files[0], { aspect });
      if (!f) return;
      files = [f];
    }
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of files) urls.push(await uploadImage(f, 5 * 1024 * 1024)); // only over-size files get compressed
      onChange(multiple ? [...list, ...urls] : urls[0]);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  async function adjust(i: number) {
    setBusy(true); setErr('');
    try {
      const f = await askCropUrl(list[i]);
      if (!f) return;
      const url = await uploadImage(f, 5 * 1024 * 1024);
      onChange(multiple ? list.map((u, k) => (k === i ? url : u)) : url);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      {label ? <L>{label}</L> : null}
      <div className="flex flex-wrap gap-2">
        {list.map((u, i) => (
          <div key={u + i} className="group relative h-20 w-20 overflow-hidden rounded-lg border border-line">
            <img src={img(u)} alt="" onClick={() => setZoom(u)} className="h-full w-full cursor-zoom-in object-cover" />
            <button type="button" onClick={() => onChange(multiple ? list.filter((_, k) => k !== i) : '')} className="absolute right-1 top-1 hidden rounded-full bg-black/60 p-0.5 text-white group-hover:block"><X size={12} /></button>
            {canCropUrl(u) && <button type="button" disabled={busy} onClick={() => adjust(i)} title="Adjust" aria-label="Adjust image" className="absolute bottom-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80 disabled:opacity-50"><Crop size={12} /></button>}
          </div>
        ))}
        {(multiple || !list.length) && (
          <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-lg border border-dashed border-line text-muted hover:border-brand hover:text-brand">
            {busy ? <span className="text-xs">...</span> : <ImagePlus size={20} />}
            <input type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
          </label>
        )}
      </div>
      {err && <div className="mt-1 text-xs text-red-600">{err}</div>}
      {zoom && <Lightbox src={zoom} overlay={overlay} onClose={() => setZoom(null)} />}
    </div>
  );
}

export const DownloadBtn = ({ path, name, children = 'Export CSV' }: { path: string; name: string; children?: React.ReactNode }) => (
  <button className="btn-outline btn-sm" onClick={() => download('admin', path, name).catch((e) => toast('error', e.message))}>{children}</button>
);

export function useConfirm() {
  return (msg: string) => typeof window !== 'undefined' && window.confirm(msg);
}

export function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead className="border-b border-slate-900/[0.06]"><tr>{head.map((h, i) => <th key={i} className="th">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-900/[0.05] [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/70">{children}</tbody>
      </table>
    </div>
  );
}

export function StatCard({ label, value, delta, sub, icon: Icon, tone = 'bg-gray-100 text-ink' }: { label: string; value: string; delta?: number | null; sub?: string; icon?: any; tone?: string }) {
  return (
    <div className="card relative p-4">
      {Icon && <span className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={20} strokeWidth={1.8} /></span>}
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {delta != null ? <div className={`mt-1 text-xs ${delta >= 0 ? 'text-green-600' : 'text-red-600'}`}>{delta >= 0 ? '+' : ''}{delta}% vs last period</div> : <div className="mt-1 text-xs text-muted">{sub || 'No comparison data'}</div>}
    </div>
  );
}

const ROW_TONE: Record<string, string> = {
  view: 'hover:bg-gray-100 hover:text-ink', preview: 'hover:bg-sky-50 hover:text-sky-600', edit: 'hover:bg-blue-50 hover:text-blue-600',
  stock: 'hover:bg-amber-50 hover:text-amber-700', delete: 'hover:bg-red-50 hover:text-red-600',
  approve: 'text-green-600 hover:bg-green-50 hover:text-green-700', reject: 'hover:bg-amber-50 hover:text-amber-700',
  key: 'hover:bg-violet-50 hover:text-violet-600', logout: 'hover:bg-orange-50 hover:text-orange-600',
  download: 'hover:bg-gray-100 hover:text-ink', whatsapp: 'text-[#25D366] hover:bg-green-50',
};
/** WhatsApp glyph (lucide has none). */
export const WhatsAppIcon = ({ size = 16 }: { size?: number; strokeWidth?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.06c-.24.68-1.42 1.31-1.96 1.36-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.74 1.22 1.58 1.97 1.09.97 2.01 1.27 2.29 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" /></svg>
);
const ROW_ICON: Record<string, any> = { view: Eye, preview: ExternalLink, edit: Pencil, stock: Boxes, delete: Trash2, approve: Check, reject: X, key: KeyRound, logout: LogOut, download: Download, whatsapp: WhatsAppIcon };
export type RowKind = 'view' | 'preview' | 'edit' | 'stock' | 'delete' | 'approve' | 'reject' | 'key' | 'logout' | 'download' | 'whatsapp';

/** Quiet icon-only row button: grey at rest, tinted on hover (view grey, edit blue, stock amber, delete red). */
export function RowAction({ kind, label, onClick, href, external }: { kind: RowKind; label: string; onClick?: () => void; href?: string; external?: boolean }) {
  const Icon = ROW_ICON[kind];
  const cls = `grid h-8 w-8 place-items-center rounded-lg text-neutral-400 transition ${ROW_TONE[kind]}`;
  const inner = <Icon size={16} strokeWidth={1.8} />;
  return href
    ? <a href={href} title={label} aria-label={label} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>
    : <button type="button" title={label} aria-label={label} className={cls} onClick={(e) => { e.stopPropagation(); onClick?.(); }}>{inner}</button>;
}

export const RowActions = ({ children }: { children: React.ReactNode }) => <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>{children}</div>;
