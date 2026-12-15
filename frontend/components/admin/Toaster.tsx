'use client';
import { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, Info, Trash2 } from 'lucide-react';
import type { ToastKind } from '@/lib/toast';

type T = { id: number; kind: ToastKind; message: string };
// White card, soft shadow, a small tinted icon chip and a thin accent bar on the left.
const STYLE: Record<ToastKind, { icon: any; chip: string; bar: string }> = {
  success: { icon: CircleCheck, chip: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500' },
  delete: { icon: Trash2, chip: 'bg-rose-50 text-rose-600', bar: 'bg-rose-500' },
  error: { icon: CircleAlert, chip: 'bg-red-50 text-red-600', bar: 'bg-red-500' },
  info: { icon: Info, chip: 'bg-sky-50 text-sky-600', bar: 'bg-sky-500' },
};
const LIFE = 3800;

/** Top-right pop-ups for every add / update / delete in the admin. Mounted once in the Shell. Click one to dismiss it. */
export default function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    let n = 0;
    const on = (e: Event) => {
      const { kind, message } = (e as CustomEvent).detail;
      const id = ++n;
      setItems((cur) => [...cur.slice(-3), { id, kind, message }]);
      setTimeout(() => setItems((cur) => cur.filter((t) => t.id !== id)), LIFE);
    };
    window.addEventListener('admin-toast', on);
    return () => window.removeEventListener('admin-toast', on);
  }, []);
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(400px,calc(100vw-2rem))] flex-col items-end gap-2.5" aria-live="polite">
      <style>{`@keyframes tst-in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`}</style>
      {items.map((t) => {
        const s = STYLE[t.kind]; const Icon = s.icon;
        return (
          <div
            key={t.id}
            role="status"
            title="Dismiss"
            onClick={() => setItems((cur) => cur.filter((x) => x.id !== t.id))}
            className="pointer-events-auto relative flex w-fit max-w-full cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-gray-200/80 bg-white py-2.5 pl-4 pr-5 shadow-[0_10px_30px_-8px_rgba(15,23,42,.18)]"
            style={{ animation: 'tst-in .25s ease-out' }}
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} />
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${s.chip}`}><Icon size={17} strokeWidth={2.2} /></span>
            <div className="min-w-0 text-sm font-medium leading-snug text-gray-800">{t.message}</div>
          </div>
        );
      })}
    </div>
  );
}
