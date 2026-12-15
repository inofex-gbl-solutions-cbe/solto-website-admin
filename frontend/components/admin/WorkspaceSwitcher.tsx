'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronsUpDown, ExternalLink, Plus } from 'lucide-react';
import { img } from '@/lib/api';

export type WorkspaceRow = { id: number; key: string; name: string; websiteUrl?: string; brandName?: string; brandLogo?: string; brandFavicon?: string; brandIcon?: string; adminName?: string; adminLogo?: string; adminFavicon?: string };

/** Shown name: the company name from the workspace's Website branding, else the workspace name. */
export const wsLabel = (w?: WorkspaceRow) => (w?.brandName || w?.name || 'Workspace');

/** The workspace's tab icon / logo from Website branding; without one, a neutral dark tile with its initial. */
export function Mark({ w, size }: { w?: WorkspaceRow; size: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-11 w-11 rounded-xl text-[15px]' : size === 'md' ? 'h-8 w-8 rounded-lg text-[13px]' : 'h-6 w-6 rounded-md text-[11px]';
  if (w?.brandIcon) return <span className={`logo-tile grid shrink-0 place-items-center overflow-hidden border border-slate-200 bg-white ${box}`}><img src={img(w.brandIcon)} alt="" className="h-[78%] w-[78%] object-contain" /></span>;
  return <span className={`grid shrink-0 place-items-center bg-slate-900 font-semibold text-white ${box}`}>{wsLabel(w).trim()[0]?.toUpperCase()}</span>;
}

/** Sidebar workspace card (under the logo). Opens a list of the websites this user may manage; the current one has a
 *  dark dot, others show their unread notification count. compact = the icon-rail version (just the initial). */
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

  return (
    <div ref={ref} className={`relative ${compact ? '' : 'px-3'}`}>
      {compact ? (
        <button type="button" onClick={() => setOpen((o) => !o)} title={`${wsLabel(cur)} - switch workspace`} aria-label="Switch workspace"
          className="relative rounded-xl transition hover:opacity-90">
          <Mark w={cur} size="lg" />
          {othersUnread && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />}
        </button>
      ) : (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
          className={`relative flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(15,23,42,.04)] transition ${open ? 'border-slate-300' : 'border-slate-200 hover:border-slate-300'}`}>
          <Mark w={cur} size="md" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold leading-tight text-slate-900">{wsLabel(cur)}</span>
            {cur?.brandName && cur.brandName !== cur.name && <span className="block truncate text-[11.5px] leading-tight text-slate-400">{cur.name}</span>}
          </span>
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
                  <Mark w={w} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] text-slate-800">{wsLabel(w)}</span>
                    {w.brandName && w.brandName !== w.name && <span className="block truncate text-[11px] text-slate-400">{w.name}</span>}
                  </span>
                  {n > 0 && !on && <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{n}</span>}
                  {on && <span className="h-2 w-2 shrink-0 rounded-full bg-slate-900" title="Current workspace" />}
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
