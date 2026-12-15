'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Mark, wsLabel, type WorkspaceRow } from './WorkspaceSwitcher';
import { Bell, Boxes, Layers, Briefcase, ChevronRight, MessageSquare, Settings, ShoppingBag, Star, Volume2, VolumeX, X } from 'lucide-react';
import { chimeEnabled, playChime, setChimeEnabled } from '@/lib/chime';

type Note = { id: number; type?: string; title: string; body?: string; link?: string; read?: boolean; createdAt?: string; workspaceId?: number };

const KIND: Record<string, { icon: any; tone: string }> = {
  order: { icon: ShoppingBag, tone: 'bg-blue-50 text-blue-600' },
  enquiry: { icon: MessageSquare, tone: 'bg-violet-50 text-violet-600' },
  application: { icon: Briefcase, tone: 'bg-amber-50 text-amber-600' },
  stock: { icon: Boxes, tone: 'bg-red-50 text-red-600' },
  review: { icon: Star, tone: 'bg-yellow-50 text-yellow-600' },
  system: { icon: Bell, tone: 'bg-gray-100 text-neutral-600' },
};
const kindOf = (n: Note) => KIND[n.type || ''] || (/order/i.test(n.title) ? KIND.order : /enquiry/i.test(n.title) ? KIND.enquiry : /application/i.test(n.title) ? KIND.application : /stock/i.test(n.title) ? KIND.stock : /review/i.test(n.title) ? KIND.review : KIND.system);

function ago(iso?: string) {
  if (!iso) return '';
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}
/** Company name without the legal ending, so it fits the website tabs ("Solto Innovations and Aviation Pvt. Ltd." -> "Solto Innovations and Aviation"). */
const shortName = (n: string) => n.replace(/[,\s]+(pvt\.?|private)?\s*(ltd\.?|limited|llp|inc\.?)\s*$/i, '').trim() || n;
const dayKey = (iso?: string) => {
  if (!iso) return 'Earlier';
  const d = new Date(iso), t = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, t)) return 'Today';
  const y = new Date(t); y.setDate(t.getDate() - 1);
  return same(d, y) ? 'Yesterday' : 'Earlier';
};

/** Full-height panel on the right that lists every notification. Opened from the bell in the top bar. */
export default function NotificationDrawer({ open, onClose, items, unreadAtOpen, spaces, ws, allWs, onAllWs, unreadByWs, onOpen }: {
  open: boolean; onClose: () => void; items: Note[]; unreadAtOpen: number;
  /** Workspaces: allWs = also list the other workspaces' notifications; opening one of those switches to its workspace. */
  spaces: WorkspaceRow[]; ws: number; allWs: boolean; onAllWs: (on: boolean) => void; unreadByWs: Record<string, number>; onOpen: (n: Note) => void;
}) {
  const multi = spaces.length > 1;
  const wsName = (id?: number) => { const w = spaces.find((x) => x.id === (id || 1)); return w ? wsLabel(w) : ''; };
  const totalUnread = spaces.reduce((a, w) => a + (unreadByWs[w.id] || 0), 0);
  // Site filter: 'all' = every website, or one website's id. Other websites need the all-workspaces list from the server.
  const [site, setSite] = useState<'all' | number>(allWs ? 'all' : ws);
  useEffect(() => { if (open) setSite(allWs ? 'all' : ws); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open, ws]);
  const pick = (v: 'all' | number) => { setSite(v); onAllWs(v !== ws); };
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [sound, setSound] = useState(true);
  useEffect(() => setSound(chimeEnabled()), []);
  const toggleSound = () => { const on = !sound; setSound(on); setChimeEnabled(on); if (on) playChime(true); };
  // keep the "new" highlight for what was unread when the panel opened, even though the server marks them read right away
  const [newIds, setNewIds] = useState<Set<number>>(new Set());
  useEffect(() => { if (open) setNewIds(new Set(items.filter((n) => !n.read).map((n) => n.id))); setTab('all'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  const shown = useMemo(() => {
    const bySite = site === 'all' ? items : items.filter((n) => (n.workspaceId || 1) === site);
    return tab === 'unread' ? bySite.filter((n) => newIds.has(n.id) || !n.read) : bySite;
  }, [items, tab, newIds, site]);
  const groups = useMemo(() => {
    const g: Record<string, Note[]> = {};
    for (const n of shown) (g[dayKey(n.createdAt)] ||= []).push(n);
    return ['Today', 'Yesterday', 'Earlier'].filter((k) => g[k]).map((k) => [k, g[k]] as const);
  }, [shown]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Notifications">
      <style>{`@keyframes nd-fade{from{opacity:0}to{opacity:1}}@keyframes nd-slide{from{transform:translateX(100%)}to{transform:none}}`}</style>
      <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" onClick={onClose} style={{ animation: 'nd-fade .2s ease-out' }} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col overflow-hidden bg-[#F6F7F9] shadow-2xl sm:inset-y-3 sm:right-3 sm:rounded-3xl sm:border sm:border-white/70" style={{ animation: 'nd-slide .28s cubic-bezier(.2,.8,.2,1)' }}>
        <div className="flex items-start justify-between gap-3 bg-white px-5 pb-3 pt-5">
          <div>
            <h2 className="text-lg font-semibold">Notifications</h2>
            <p className="text-xs text-muted">{unreadAtOpen > 0 ? `${unreadAtOpen} new since you last looked` : 'You are all caught up'}</p>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={toggleSound} aria-pressed={sound} title={sound ? 'Sound on: a chime plays for new notifications' : 'Sound off'} aria-label={sound ? 'Turn notification sound off' : 'Turn notification sound on'} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-gray-100 hover:text-black">{sound ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
            <button type="button" aria-label="Close notifications" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-gray-100 hover:text-black"><X size={18} /></button>
          </div>
        </div>

        {multi && (
          <div className="bg-white px-5 pb-3">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Website">
              {([['all', null] as const, ...spaces.map((w) => [w.id, w] as const)]).map(([id, w]) => {
                const on = site === id;
                const n = w ? unreadByWs[w.id] || 0 : totalUnread;
                return (
                  <button key={String(id)} type="button" role="tab" aria-selected={on} onClick={() => pick(id)} title={w ? wsLabel(w) : 'All websites'}
                    className={`flex min-w-0 items-center justify-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${w ? 'flex-1' : 'shrink-0'} ${on ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]' : 'text-slate-500 hover:text-slate-800'}`}>
                    {w ? <Mark w={w} size="sm" /> : <Layers size={15} className="shrink-0" />}
                    <span className="truncate">{w ? shortName(wsLabel(w)) : 'All'}</span>
                    {n > 0 && <span className="shrink-0 rounded-full bg-red-500 px-1.5 text-[10px] font-bold leading-[18px] text-white">{n}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-1 border-b border-line bg-white px-5">
          {([['all', 'All'], ['unread', 'New']] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition ${tab === k ? 'border-black text-ink' : 'border-transparent text-neutral-500 hover:text-ink'}`}>
              {l}{k === 'unread' && newIds.size > 0 && <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{newIds.size}</span>}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {groups.length === 0 && (
            <div className="grid h-full place-items-center p-10 text-center">
              <div><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-neutral-400"><Bell size={24} /></span><div className="mt-3 text-sm font-semibold">{tab === 'unread' ? 'Nothing new' : 'No notifications yet'}</div><p className="mt-1 text-xs text-muted">New enquiries and job applications show up here.</p></div>
            </div>
          )}
          {groups.map(([label, list]) => (
            <div key={label}>
              <div className="sticky top-0 z-10 bg-[#F6F7F9]/95 px-2 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 backdrop-blur">{label}</div>
              <div className="space-y-2">
              {list.map((n) => {
                const { icon: Icon, tone } = kindOf(n);
                const fresh = newIds.has(n.id) || !n.read;
                return (
                  <button type="button" key={n.id} onClick={() => onOpen(n)} className={`group flex w-full text-left items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-[0_1px_2px_rgba(15,30,70,.04)] transition hover:-translate-y-px hover:shadow-[0_6px_18px_rgba(15,30,70,.08)] ${fresh ? 'border-sky-100 bg-sky-50/70' : 'border-line bg-white'}`}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={18} strokeWidth={1.8} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2"><div className={`text-sm leading-snug ${fresh ? 'font-semibold' : 'font-medium'}`}>{n.title}</div>{fresh && <i className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />}</div>
                      {n.body && <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{n.body}</p>}
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-neutral-400">{ago(n.createdAt)}
                        {multi && site === 'all' && <span className="inline-flex max-w-[160px] items-center truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600">{shortName(wsName(n.workspaceId))}</span>}
                      </div>
                    </div>
                    <ChevronRight size={16} className="mt-2 shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-neutral-500" />
                  </button>
                );
              })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-line bg-white px-5 py-3.5">
          <Link href="/admin/notifications" onClick={onClose} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-black"><Settings size={15} /> Notification settings and message log</Link>
        </div>
      </aside>
    </div>
  );
}
