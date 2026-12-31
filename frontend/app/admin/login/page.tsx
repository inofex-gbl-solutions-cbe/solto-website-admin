'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import ForgotCard from '@/components/admin/ForgotCard';
import { setToken } from '@/lib/api';

// Photo pool covering both businesses: defence & aerospace (d*, plus precision machining p*) and construction products & equipment (k*).
// The first 9 are the opening tiles, mixed so both industries show at once; tiles then keep swapping to photos that are not on screen.
// d* and k* are public-domain / CC0 photos from Wikimedia Commons (no attribution required).
const POOL = [
  ['d01', 'Fighter jet in flight'], ['k01', 'Excavator on a construction site'], ['d02', 'Engineers inspecting a turbine component'],
  ['k02', 'Tower cranes over a building site'], ['d03', 'Sectioned jet engine'], ['k03', 'Tracked excavator'],
  ['p01', 'CNC machining of a precision part'], ['k04', 'Tower crane beside a building under construction'], ['d04', 'Ground crew beside a fighter jet'],
  ['k05', 'Asphalt paver'], ['d05', 'Aircraft engine maintenance'], ['k06', 'Crawler crane on site'], ['d06', 'Turbojet engine on a stand'],
  ['k07', 'Excavator cab'], ['p05', 'Precision machined mold component'], ['k08', 'Aerial view of a construction site'], ['d07', 'Aircraft maintenance technicians'],
  ['k09', 'Heavy crawler crane'],
].map(([id, alt]) => ({ src: `/login/${id}.jpg`, alt }));

// Three staggered columns; flex = relative tile height. Column 2 sits a little higher, like the reference collage.
const LAYOUT = [
  { cls: '', flex: [1.15, 1.3, 1.2] },
  { cls: '-mt-6 pb-6', flex: [0.95, 1.45, 1.1] },
  { cls: '', flex: [1.25, 1.2, 1.2] },
];

// Dark backdrop: navy-to-plum gradient, soft warm and violet glows, big faint rotated rounded panels,
// thin light arcs and lines, and a faint dot grid. Pure CSS/SVG, decorative only.
function LoginBackdrop() {
  const panel = 'absolute rounded-[90px] border border-white/[0.06] bg-gradient-to-br from-white/[0.05] to-white/[0.01] shadow-[0_40px_120px_rgba(0,0,0,0.35)]';
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b0d1f_0%,#121530_40%,#1d1730_70%,#2a1b26_100%)]" />
      {/* glows */}
      <div className="absolute -left-40 bottom-[-20%] h-[70vh] w-[60vw] rounded-full bg-[#3a2a6e]/40 blur-[120px]" />
      <div className="absolute -right-32 top-[30%] h-[60vh] w-[45vw] rounded-full bg-[#7a3420]/30 blur-[130px]" />
      <div className="absolute left-[4%] top-[38%] h-40 w-[26vw] -rotate-[35deg] rounded-full bg-[#c7642a]/25 blur-[70px]" />
      {/* faint dot grid, fading out towards the edges */}
      <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      {/* big rotated rounded panels */}
      <div className={`${panel} left-1/2 top-[-38vh] h-[58vh] w-[46vw] -translate-x-1/2 rotate-[-8deg]`} />
      <div className={`${panel} bottom-[-30vh] left-[-14vw] h-[80vh] w-[44vw] rotate-[38deg]`} />
      <div className={`${panel} bottom-[-42vh] right-[-12vw] h-[70vh] w-[42vw] rotate-[-32deg]`} />
      {/* thin light lines and arcs */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <linearGradient id="lgLine" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#8fb3ff" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path d="M-40 940 C 420 600, 980 420, 1960 230" stroke="url(#lgLine)" strokeWidth="1.4" />
        <path d="M760 -20 L 850 300" stroke="#8fb3ff" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M1020 -20 L 1110 215" stroke="#8fb3ff" strokeOpacity="0.25" strokeWidth="1.2" />
        <path d="M1400 1100 C 1560 860, 1760 720, 1960 640" stroke="#fff" strokeOpacity="0.10" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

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
    <div className="relative isolate grid min-h-[100dvh] place-items-center bg-[#0e1024] p-3 sm:p-5 lg:h-[100dvh] lg:overflow-hidden">
      <style>{`@keyframes loginFade{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}`}</style>
      <LoginBackdrop />
      <div className="grid w-full max-w-[1020px] overflow-hidden rounded-[24px] bg-white p-2.5 shadow-[0_0_0_6px_rgba(143,179,255,0.07),0_0_0_1px_rgba(255,255,255,0.5),0_30px_80px_rgba(5,6,20,0.6),0_0_120px_-20px_rgba(122,52,32,0.35)] lg:max-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1fr)_1fr] lg:grid-rows-[minmax(0,1fr)]">
        {/* sign-in form: scrolls inside the card when the screen is short (centred with m-auto, so the top stays reachable too) */}
        <div className="flex min-h-0 overflow-y-auto px-4 py-8 sm:px-8 lg:py-4 [@media(max-height:720px)]:lg:py-2 [scrollbar-width:thin]">
          {/* flip card: login on the front, forgot password (email code) on the back */}
          <div className="m-auto w-full max-w-[340px] [perspective:1400px]">
            <div className={`grid transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${forgot ? '[transform:rotateY(180deg)]' : ''}`}>
              <div className="[grid-area:1/1] [backface-visibility:hidden]" inert={forgot}>
                {/* transparent logo file (the Settings logo has a white background, which is not needed on the card) */}
                <div className="mb-3 flex justify-center [@media(max-height:720px)]:mb-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/login/solto-logo.png" alt="Solto" className="h-20 [@media(max-height:720px)]:h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(18,21,48,0.12)]" />
                </div>
                <h1 className="text-center text-2xl font-bold leading-tight">Welcome back</h1>
                <p className="mb-5 [@media(max-height:720px)]:mb-3 mt-1.5 text-center text-[13px] text-muted">Sign in with your work email to continue.<br className="hidden sm:block" /> Access depends on your role.</p>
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
        <div className="relative hidden h-[min(560px,calc(100dvh-3.75rem))] overflow-hidden rounded-[20px] bg-[linear-gradient(160deg,#121530_0%,#1d1730_60%,#2a1b26_100%)] lg:block" aria-hidden>
          <div className="grid h-full grid-cols-3 gap-2.5 p-2.5">
            {LAYOUT.map((col, c) => (
              <div key={c} className={`flex h-full flex-col gap-2.5 ${col.cls}`}>
                {col.flex.map((flex, r) => {
                  const tile = n++;
                  const p = POOL[slots[tile]];
                  return (
                    <div key={r} className="relative min-h-0 overflow-hidden rounded-xl bg-[#232646] shadow-[0_6px_18px_rgba(0,0,0,0.35)]" style={{ flex: `${flex} 1 0` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img key={slots[tile]} src={p.src} alt={p.alt} className="absolute inset-0 h-full w-full object-cover" style={{ animation: 'loginFade .9s ease' }} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0d1f]/90 via-[#121530]/50 to-transparent px-6 pb-5 pt-16 text-white">
            <div className="text-base font-semibold">Defence, aerospace and construction. Built to perform.</div>
            <div className="mt-0.5 text-xs text-white/80">Engineering, manufacturing and automation, plus construction products and equipment.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
