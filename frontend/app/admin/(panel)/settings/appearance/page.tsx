'use client';
import { useEffect, useState } from 'react';
import { Check, Monitor, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { adminApi, getWs } from '@/lib/api';
import { PageHeader } from '@/components/admin/kit';
import { Mark, wsLabel, type WorkspaceRow } from '@/components/admin/WorkspaceSwitcher';
import { ACCENTS, DEFAULT_APPEARANCE, readAppearance, saveAppearance, type Appearance, type Mode } from '@/lib/appearance';

const MODES: { key: Mode; label: string; icon: any }[] = [
  { key: 'light', label: 'Light', icon: Sun },
  { key: 'dark', label: 'Dark', icon: Moon },
  { key: 'system', label: 'System', icon: Monitor },
];

const ActivePill = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11.5px] font-medium text-brand-dark"><Check size={12} strokeWidth={2.5} /> Active</span>
);

/** Appearance of this workspace's admin. Each workspace (website) keeps its own mode and accent colour. */
export default function AppearanceSettings() {
  const ws = getWs();
  const [a, setA] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [w, setW] = useState<WorkspaceRow>();
  useEffect(() => { setA(readAppearance(ws)); }, [ws]);
  useEffect(() => { adminApi<{ items: WorkspaceRow[] }>('/admin/workspaces/mine').then((m) => setW(m.items.find((x) => x.id === ws))).catch(() => {}); }, [ws]);
  const set = (patch: Partial<Appearance>) => { const next = { ...a, ...patch }; setA(next); saveAppearance(ws, next); };
  const isDefault = a.mode === DEFAULT_APPEARANCE.mode && a.accent === DEFAULT_APPEARANCE.accent;

  const ring = (on: boolean) => 'outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ' + (on
    ? 'border-brand shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-brand)_16%,transparent)]'
    : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_6px_18px_-14px_rgba(15,23,42,.35)]');

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Appearance" sub="Set the mode and accent colour of this workspace's admin. Saved to this device; changes apply live.">
        {!isDefault && <button className="btn-outline btn-sm" onClick={() => set(DEFAULT_APPEARANCE)}><RotateCcw size={13} /> Reset to default</button>}
      </PageHeader>

      {w && (
        <div className="card mb-7 flex items-center gap-3 px-4 py-3">
          <Mark w={w} size="md" />
          <div className="min-w-0 flex-1 text-sm">
            <span className="font-semibold text-slate-900">{wsLabel(w)}</span>
            <span className="text-slate-500"> has its own appearance. Switch workspace to style the other admin.</span>
          </div>
        </div>
      )}

      <h3 className="mb-3 flex items-center gap-2 text-[14px] font-semibold text-slate-900"><Sun size={16} className="text-slate-500" /> Mode</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {MODES.map((m) => {
          const on = a.mode === m.key;
          return (
            <button key={m.key} type="button" aria-pressed={on} onClick={() => set({ mode: m.key })}
              className={`flex items-center gap-3.5 rounded-2xl border bg-white p-4 text-left transition ${ring(on)}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700"><m.icon size={19} strokeWidth={1.8} /></span>
              <span className="flex-1 text-[14px] font-medium text-slate-900">{m.label}</span>
              {on && <ActivePill />}
            </button>
          );
        })}
      </div>

      <h3 className="mb-3 mt-9 flex items-center gap-2 text-[14px] font-semibold text-slate-900"><Palette size={16} className="text-slate-500" /> Accent colour</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACCENTS.map((c) => {
          const on = a.accent === c.key;
          return (
            <button key={c.key} type="button" aria-pressed={on} onClick={() => set({ accent: c.key })}
              className={`flex flex-col rounded-2xl border bg-white p-4 text-left transition ${ring(on)}`} style={on ? { borderColor: c.color } : undefined}>
              <div className="flex items-start justify-between">
                <span className="h-10 w-10 rounded-full shadow-[inset_0_-2px_0_rgba(0,0,0,.12)]" style={{ background: c.color }} />
                {on && <ActivePill />}
              </div>
              <div className="mt-3 text-[14.5px] font-semibold text-slate-900">{c.name}</div>
              <p className="mt-1 min-h-[34px] text-[12.5px] leading-snug text-slate-500">{c.desc}</p>
              <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <span className="w-[86%]" style={{ background: c.color }} />
                <span className="w-[5%]" style={{ background: c.dark }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
