'use client';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronDown } from 'lucide-react';

/** One date-range box used across the admin: quick presets plus a custom range. Dates are YYYY-MM-DD ('' = open-ended). */
export type RangeKey = 'all' | 'this_month' | 'last_month' | 'last_3_months' | 'last_6_months' | 'last_year' | 'this_year' | 'last_fy' | 'this_fy' | 'custom';
export type DateRange = { key: RangeKey; from: string; to: string };

const LABELS: Record<RangeKey, string> = {
  all: 'All time', this_month: 'This month', last_month: 'Last month', last_3_months: 'Last 3 months', last_6_months: 'Last 6 months',
  last_year: 'Last year', this_year: 'Current year', last_fy: 'Last financial year', this_fy: 'Current financial year', custom: 'Custom range',
};
const ORDER: RangeKey[] = ['this_month', 'last_month', 'last_3_months', 'last_6_months', 'this_year', 'last_year', 'this_fy', 'last_fy'];

const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const nice = (s: string) => (s ? new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '');

/** Dates for a preset, worked out from today. Financial year runs 1 April to 31 March. */
export function presetRange(key: RangeKey): DateRange {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), today = iso(now);
  const monthsBack = (n: number) => { const x = new Date(now); x.setMonth(x.getMonth() - n); x.setDate(x.getDate() + 1); return iso(x); };
  const fy = m >= 3 ? y : y - 1; // start year of the current financial year
  switch (key) {
    case 'this_month': return { key, from: iso(new Date(y, m, 1)), to: today };
    case 'last_month': return { key, from: iso(new Date(y, m - 1, 1)), to: iso(new Date(y, m, 0)) };
    case 'last_3_months': return { key, from: monthsBack(3), to: today };
    case 'last_6_months': return { key, from: monthsBack(6), to: today };
    case 'this_year': return { key, from: `${y}-01-01`, to: today };
    case 'last_year': return { key, from: `${y - 1}-01-01`, to: `${y - 1}-12-31` };
    case 'this_fy': return { key, from: `${fy}-04-01`, to: today };
    case 'last_fy': return { key, from: `${fy - 1}-04-01`, to: `${fy}-03-31` };
    default: return { key: 'all', from: '', to: '' };
  }
}

export default function DateRangeFilter({ value, onChange, allowAll, align = 'right' }: {
  value: DateRange; onChange: (r: DateRange) => void; allowAll?: boolean; align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const [cf, setCf] = useState(value.from || presetRange('this_month').from);
  const [ct, setCt] = useState(value.to || iso(new Date()));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const pick = (k: RangeKey) => { onChange(presetRange(k)); setOpen(false); };
  const applyCustom = () => { if (!cf || !ct || cf > ct) return; onChange({ key: 'custom', from: cf, to: ct }); setOpen(false); };
  const keys = allowAll ? (['all', ...ORDER] as RangeKey[]) : ORDER;
  const span = value.key === 'all' ? '' : `${nice(value.from)} - ${nice(value.to)}`;

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        className="input inline-flex w-auto min-w-[220px] items-center gap-2 text-left">
        <CalendarDays size={15} className="shrink-0 text-neutral-400" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium leading-tight">{LABELS[value.key]}</span>
          {span && <span className="block truncate text-[11px] leading-tight text-muted">{span}</span>}
        </span>
        <ChevronDown size={15} className={`shrink-0 text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={`absolute z-30 mt-1.5 w-[420px] max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white p-3 shadow-xl ${align === 'right' ? 'right-0' : 'left-0'}`} role="listbox">
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Quick ranges</p>
          <div className="grid grid-cols-2 gap-1">
            {keys.map((k) => {
              const on = value.key === k;
              return (
                <button key={k} type="button" role="option" aria-selected={on} onClick={() => pick(k)}
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition ${on ? 'bg-red-50 font-medium text-red-700' : 'text-neutral-700 hover:bg-gray-50'}`}>
                  <span className="truncate">{LABELS[k]}</span>{on && <Check size={14} className="shrink-0" />}
                </button>
              );
            })}
          </div>
          <div className="my-3 h-px bg-line" />
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Custom range</p>
          <div className="flex flex-wrap items-end gap-2 px-1 sm:flex-nowrap">
            <label className="min-w-0 flex-1 text-xs text-muted">From<input type="date" className="input mt-1 !py-1.5 text-sm" value={cf} max={ct || undefined} onChange={(e) => setCf(e.target.value)} /></label>
            <label className="min-w-0 flex-1 text-xs text-muted">To<input type="date" className="input mt-1 !py-1.5 text-sm" value={ct} min={cf || undefined} onChange={(e) => setCt(e.target.value)} /></label>
            <button type="button" disabled={!cf || !ct || cf > ct} onClick={applyCustom} className="btn-primary shrink-0 !py-1.5">Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
