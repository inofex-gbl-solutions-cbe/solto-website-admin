'use client';
import { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, Info, Trash2 } from 'lucide-react';
import type { ToastKind } from '@/lib/toast';

type T = { id: number; kind: ToastKind; message: string };
// Light card with a thin coloured outline and a matching outline icon (no close button, no timer bar).
const STYLE: Record<ToastKind, { icon: any; tone: string }> = {
  success: { icon: CircleCheck, tone: 'border-teal-700 text-teal-700' },
  delete: { icon: Trash2, tone: 'border-rose-600 text-rose-600' },
  error: { icon: CircleAlert, tone: 'border-red-600 text-red-600' },
  info: { icon: Info, tone: 'border-sky-600 text-sky-600' },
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
            className={`pointer-events-auto flex w-fit max-w-full cursor-pointer items-start gap-3 rounded-xl border-[1.5px] bg-white px-4 py-3 shadow-[0_6px_20px_rgba(0,0,0,.08)] ${s.tone}`}
            style={{ animation: 'tst-in .25s ease-out' }}
          >
            <Icon size={20} strokeWidth={2} className="mt-px shrink-0" />
            <div className="min-w-0 text-[15px] leading-snug text-ink">{t.message}</div>
          </div>
        );
      })}
    </div>
  );
}
