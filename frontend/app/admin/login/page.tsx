'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Brand from '@/components/admin/Brand';
import AuthForm from '@/components/AuthForm';
import ForgotCard from '@/components/admin/ForgotCard';
import { setToken } from '@/lib/api';

// Industry photo pool. 9 tiles are shown at a time and tiles keep swapping to photos that are not on screen.
const POOL = [
  ['p01', 'CNC machining of a precision part'], ['p02', 'Assortment of fasteners in a storage kit'], ['p03', 'Chrome hex bolt and nut'],
  ['p04', 'Anchor bolts with nuts and washers'], ['p05', 'Precision machined mold component'], ['p06', 'Steel dowel pins'],
  ['p07', 'Zinc plated hex bolt close-up'], ['p08', 'Machined mold plate'], ['p09', 'Screws sorted in an organiser'],
  ['p10', 'Zinc plated hex nut'], ['p11', 'Socket head cap screw'], ['p12', 'Fasteners reflected on black glass'], ['p13', 'Tray of assorted screws and bolts'],
].map(([id, alt]) => ({ src: `/login/${id}.jpg`, alt }));

// Three staggered columns; flex = relative tile height. Column 2 sits a little higher, like the reference collage.
const LAYOUT = [
  { cls: '', flex: [1.15, 1.3, 1.2] },
  { cls: '-mt-6 pb-6', flex: [0.95, 1.45, 1.1] },
  { cls: '', flex: [1.25, 1.2, 1.2] },
];

export default function AdminLogin() {
  const router = useRouter();
  const [slots, setSlots] = useState<number[]>([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const [forgot, setForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    POOL.forEach((p) => { const i = new Image(); i.src = p.src; }); // preload so swaps never flash blank
    const t = setInterval(() => {
      setSlots((cur) => {
        const tile = Math.floor(Math.random() * cur.length);
        const free = POOL.map((_, i) => i).filter((i) => !cur.includes(i));
        const next = [...cur];
        next[tile] = free[Math.floor(Math.random() * free.length)];
        return next;
      });
    }, 2200);
    return () => clearInterval(t);
  }, []);

  let n = 0;
  return (
    <div className="grid min-h-[100dvh] place-items-center admin-bg p-3 sm:p-5 lg:h-[100dvh] lg:overflow-hidden">
      <style>{`@keyframes loginFade{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}`}</style>
      <div className="grid w-full max-w-[1020px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#fafbfb] via-white to-[#e6e8ea] p-2.5 shadow-[0_20px_60px_rgba(40,20,18,0.10)] lg:max-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1fr)_1fr]">
        {/* sign-in form */}
        <div className="flex min-h-0 items-center justify-center overflow-y-auto px-4 py-8 sm:px-8 lg:py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* flip card: login on the front, forgot password (email code) on the back */}
          <div className="w-full max-w-[340px] [perspective:1400px]">
            <div className={`grid transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${forgot ? '[transform:rotateY(180deg)]' : ''}`}>
              <div className="[grid-area:1/1] [backface-visibility:hidden]" inert={forgot}>
                <div className="mb-4 flex justify-center text-base font-bold"><Brand size={9} /></div>
                <h1 className="text-center text-2xl font-bold leading-tight">Welcome back</h1>
                <p className="mb-5 mt-1.5 text-center text-[13px] text-muted">Sign in with your work email to continue.<br className="hidden sm:block" /> Access depends on your role.</p>
                <AuthForm simple scope="admin" base="/admin/auth" onForgot={(e) => { setForgotEmail(e); setForgot(true); }}
                  onSuccess={(r, o) => { setToken('admin', r.token, o?.remember !== false); router.replace('/admin'); }} />
              </div>
              <div className="flex items-center [grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]" inert={!forgot}>
                <ForgotCard email={forgotEmail} active={forgot} onBack={() => setForgot(false)}
                  onDone={(r) => { setToken('admin', r.token, localStorage.getItem('admin_remember_email') !== ''); router.replace('/admin'); }} />
              </div>
            </div>
          </div>
        </div>

        {/* shuffling industry photo collage (desktop) */}
        <div className="relative hidden h-[min(560px,calc(100dvh-3.75rem))] overflow-hidden rounded-[20px] bg-gradient-to-b from-[#f4f5f6] via-[#e9ebee] to-[#d5d8dd] lg:block" aria-hidden>
          <div className="grid h-full grid-cols-3 gap-2.5 p-2.5">
            {LAYOUT.map((col, c) => (
              <div key={c} className={`flex h-full flex-col gap-2.5 ${col.cls}`}>
                {col.flex.map((flex, r) => {
                  const tile = n++;
                  const p = POOL[slots[tile]];
                  return (
                    <div key={r} className="relative min-h-0 overflow-hidden rounded-xl bg-[#dfe4ec] shadow-sm" style={{ flex: `${flex} 1 0` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img key={slots[tile]} src={p.src} alt={p.alt} className="absolute inset-0 h-full w-full object-cover" style={{ animation: 'loginFade .9s ease' }} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1f1d]/85 via-[#1f1f1d]/40 to-transparent px-6 pb-5 pt-16 text-white">
            <div className="text-base font-semibold">Precision fasteners. Engineered to hold.</div>
            <div className="mt-0.5 text-xs text-white/80">Bolts, nuts, washers, screws, anchors and custom parts.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
