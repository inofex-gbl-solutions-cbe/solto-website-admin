'use client';
import { useEffect, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import type { ConfirmOpts } from '@/lib/confirm';

type Pending = { opts: ConfirmOpts; resolve: (v: boolean) => void };

/** Renders the confirmation pop-up for askConfirm(). Mounted once in the admin Shell. */
export default function ConfirmHost() {
  const [p, setP] = useState<Pending | null>(null);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setP((e as CustomEvent).detail); };
    window.addEventListener('admin-confirm', on);
    return () => window.removeEventListener('admin-confirm', on);
  }, []);
  const close = (v: boolean) => { p?.resolve(v); setP(null); };
  useEffect(() => {
    if (!p) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);
  if (!p) return null;
  const danger = (p.opts.tone ?? 'danger') === 'danger';
  const Icon = danger ? Trash2 : AlertTriangle;
  return (
    <div className="fixed inset-0 z-[110] grid place-items-center bg-black/40 p-4 backdrop-blur-[2px]" onMouseDown={() => close(false)} style={{ animation: 'cf-fade .15s ease-out' }}>
      <style>{`@keyframes cf-fade{from{opacity:0}to{opacity:1}}@keyframes cf-pop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}`}</style>
      <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl" onMouseDown={(e) => e.stopPropagation()} style={{ animation: 'cf-pop .2s cubic-bezier(.2,.9,.3,1.1)' }}>
        <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}><Icon size={26} strokeWidth={1.8} /></span>
        <h3 className="mt-4 text-lg font-semibold">{p.opts.title || (danger ? 'Are you sure?' : 'Please confirm')}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.opts.message}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" autoFocus className="btn-outline justify-center py-2.5" onClick={() => close(false)}>{p.opts.cancelText || 'Cancel'}</button>
          <button type="button" className={`${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-black hover:bg-neutral-800'} inline-flex items-center justify-center rounded-lg py-2.5 text-sm font-semibold text-white transition`} onClick={() => close(true)}>{p.opts.confirmText || (danger ? 'Delete' : 'Confirm')}</button>
        </div>
      </div>
    </div>
  );
}
