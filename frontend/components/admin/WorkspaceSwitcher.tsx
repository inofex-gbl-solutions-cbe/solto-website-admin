'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Building2, ChevronsUpDown, ExternalLink, Plus } from 'lucide-react';

export type WorkspaceRow = { id: number; key: string; name: string; websiteUrl?: string };

/** Sidebar workspace card (under the logo). Opens a list of the websites this user may manage; the current one has a
 *  green dot, others show their unread notification count. compact = the icon-rail version (just the initial). */
export default function WorkspaceSwitcher({ spaces, ws, unreadByWs, onSwitch, canCreate, compact }: {
  spaces: WorkspaceRow[]; ws: number; unreadByWs: Record<string, number>; onSwitch: (id: number) => void; canCreate?: boolean; compact?: boolean;
}) {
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
  const initial = (cur?.name || 'W').trim()[0]?.toUpperCase();

  return (
    <div ref={ref} className={`relative ${compact ? '' : 'px-3'}`}>
      {compact ? (
        <button type="button" onClick={() => setOpen((o) => !o)} title={`${cur?.name} - switch workspace`} aria-label="Switch workspace"
          className="relative grid h-11 w-11 place-items-center rounded-xl border border-emerald-200 bg-emerald-50 text-[15px] font-semibold text-emerald-700 transition hover:border-emerald-300">
          {initial}
          {othersUnread && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />}
        </button>
      ) : (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
          className={`relative flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(15,23,42,.04)] transition ${open ? 'border-slate-300' : 'border-slate-200 hover:border-slate-300'}`}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-[13px] font-semibold text-emerald-700">{initial}</span>
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-slate-900">{cur?.name}</span>
          <ChevronsUpDown size={15} className="shrink-0 text-slate-400" />
          {othersUnread && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" title="New notifications in another workspace" />}
        </button>
      )}

      {open && (
        <div role="listbox" className={`modal-pop absolute z-50 overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_-18px_rgba(15,23,42,.35)] ring-1 ring-slate-900/[0.07] ${compact ? 'left-[calc(100%+10px)] top-0 w-64' : 'inset-x-3 top-[calc(100%+6px)]'}`}>
          <div className="px-4 pb-1 pt-3 text-[12px] font-medium text-slate-400">Workspaces</div>
          <div className="px-1.5 pb-1.5">
            {spaces.map((w) => {
              const on = w.id === ws, n = unreadByWs[w.id] || 0;
              return (
                <button key={w.id} type="button" role="option" aria-selected={on} onClick={() => { setOpen(false); onSwitch(w.id); }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${on ? 'bg-slate-50' : 'hover:bg-slate-50'}`}>
                  <Building2 size={15} className="shrink-0 text-slate-400" />
                  <span className="min-w-0 flex-1 truncate text-[13.5px] text-slate-800">{w.name}</span>
                  {n > 0 && !on && <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{n}</span>}
                  {on && <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" title="Current workspace" />}
                </button>
              );
            })}
          </div>
          {(cur?.websiteUrl || canCreate) && (
            <div className="border-t border-slate-100 px-1.5 py-1.5">
              {cur?.websiteUrl && <a href={cur.websiteUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"><ExternalLink size={15} className="text-slate-400" /> Open website</a>}
              {canCreate && <Link href="/admin/workspaces?new=1" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"><Plus size={15} className="text-slate-400" /> Create workspace</Link>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
