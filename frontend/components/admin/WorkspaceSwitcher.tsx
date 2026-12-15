'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, ExternalLink, Globe } from 'lucide-react';

export type WorkspaceRow = { id: number; key: string; name: string; websiteUrl?: string };

/** Top-bar switch between the websites (workspaces) this user may manage. Each one has its own jobs, applications,
 *  enquiries, banners, branding and content. A dot shows a workspace with unread notifications. */
export default function WorkspaceSwitcher({ spaces, ws, unreadByWs, onSwitch }: { spaces: WorkspaceRow[]; ws: number; unreadByWs: Record<string, number>; onSwitch: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', off); window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); window.removeEventListener('keydown', esc); };
  }, [open]);
  const cur = spaces.find((w) => w.id === ws) || spaces[0];
  const othersUnread = spaces.some((w) => w.id !== ws && unreadByWs[w.id]);
  const single = spaces.length < 2;

  return (
    <div ref={ref} className="relative">
      <button type="button" disabled={single} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        title={single ? 'Your workspace' : 'Switch workspace'}
        className="group relative flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-[13px] font-medium text-slate-700 shadow-[0_1px_1px_rgba(15,23,42,.04)] transition hover:border-slate-300 disabled:cursor-default">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">{cur?.name?.[0] || 'W'}</span>
        <span className="max-w-[160px] truncate">{cur?.name}</span>
        {!single && <ChevronsUpDown size={14} className="text-slate-400" />}
        {othersUnread && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" title="New notifications in another workspace" />}
      </button>
      {open && (
        <div role="listbox" className="modal-pop absolute left-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_50px_-18px_rgba(15,23,42,.35)] ring-1 ring-slate-900/[0.06]">
          <div className="px-3 pb-1.5 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">Workspaces</div>
          {spaces.map((w) => {
            const on = w.id === ws, n = unreadByWs[w.id] || 0;
            return (
              <button key={w.id} type="button" role="option" aria-selected={on} onClick={() => { setOpen(false); onSwitch(w.id); }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${on ? 'bg-slate-50' : 'hover:bg-slate-50'}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[13px] font-semibold ${on ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}`}>{w.name[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-slate-900">{w.name}</span>
                  <span className="flex items-center gap-1 truncate text-[11.5px] text-slate-400"><Globe size={11} />{w.websiteUrl ? w.websiteUrl.replace(/^https?:\/\//, '') : w.key}</span>
                </span>
                {n > 0 && <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{n}</span>}
                {on && <Check size={15} className="text-slate-900" />}
              </button>
            );
          })}
          {cur?.websiteUrl && <a href={cur.websiteUrl} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-2 border-t border-slate-100 px-3 pb-1.5 pt-2.5 text-xs font-medium text-slate-500 hover:text-slate-900"><ExternalLink size={13} /> Open {cur.name}</a>}
        </div>
      )}
    </div>
  );
}
