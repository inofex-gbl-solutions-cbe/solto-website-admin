'use client';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * First-login welcome: a full-screen illustrated greeting shown once per user in this browser, then it fades into the
 * dashboard on its own (or straight away with "Get started"). Colours follow the workspace accent (--color-brand).
 */
const key = (id: number | string) => `admin-welcome:${id}`;

export function useFirstLogin(userId?: number | string) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (userId == null) return;
    try { if (!localStorage.getItem(key(userId))) setShow(true); } catch { /* storage unavailable */ }
  }, [userId]);
  const done = () => { try { localStorage.setItem(key(userId!), new Date().toISOString()); } catch { /* storage unavailable */ } setShow(false); };
  return { show, done };
}

export default function WelcomeScreen({ name, company, onDone }: { name?: string; company?: string; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const first = String(name || '').trim().split(/\s+/)[0];
  const close = () => { if (leaving) return; setLeaving(true); window.setTimeout(onDone, 650); };
  useEffect(() => {
    const t = window.setTimeout(close, 5200);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
    window.addEventListener('keydown', onKey);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Welcome"
      className={`welcome-screen fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-white px-6 transition-opacity duration-700 dark:bg-slate-950 ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        <Illustration />
        <h1 className="welcome-rise mt-8 text-3xl font-bold tracking-tight text-brand sm:text-4xl" style={{ animationDelay: '.35s' }}>
          Welcome{company ? <> to {company}</> : ''}{first ? <>, {first}</> : ''}!
        </h1>
        <p className="welcome-rise mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg" style={{ animationDelay: '.5s' }}>
          Your <span className="font-semibold text-brand">website control room</span> for enquiries, careers and content.
        </p>
        <button type="button" onClick={close} className="welcome-rise btn-primary mt-8 px-6" style={{ animationDelay: '.7s' }}>
          Get started <ArrowRight size={16} />
        </button>
        <div className="welcome-rise mt-6 h-1 w-40 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" style={{ animationDelay: '.7s' }} aria-hidden>
          <div className="welcome-progress h-full rounded-full bg-brand" />
        </div>
      </div>
      <style>{CSS}</style>
    </div>
  );
}

/** Original line illustration: monitor with the dashboard, server rack, gears, clouds and a light bulb on a soft blob. */
function Illustration() {
  const line = 'stroke-slate-700 dark:stroke-slate-300';
  return (
    <svg viewBox="0 0 640 400" className="welcome-pop h-auto w-full max-w-[600px]" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* soft backdrop blob */}
      <path className="welcome-blob" d="M120 380 C 70 300, 95 210, 170 175 C 210 155, 215 95, 285 70 C 360 45, 400 120, 455 118 C 540 115, 600 190, 590 280 C 585 330, 570 360, 560 380 Z"
        fill="var(--color-brand)" fillOpacity=".07" />

      {/* clouds */}
      <g className="welcome-cloud" style={{ animationDuration: '9s' }}>
        <path className={line} fill="white" d="M205 108 h58 a18 18 0 0 0 -6 -35 a26 26 0 0 0 -48 -4 a20 20 0 0 0 -4 39 z" />
      </g>
      <g className="welcome-cloud" style={{ animationDuration: '12s', animationDelay: '-4s' }}>
        <path className={line} fill="white" d="M150 160 h34 a11 11 0 0 0 -3 -21 a15 15 0 0 0 -28 -2 a11 11 0 0 0 -3 23 z" />
      </g>
      <g className="welcome-cloud" style={{ animationDuration: '10s', animationDelay: '-2s' }}>
        <path className={line} fill="white" d="M285 62 h30 a10 10 0 0 0 -3 -19 a13 13 0 0 0 -24 -2 a10 10 0 0 0 -3 21 z" />
      </g>

      {/* server rack with blinking lights */}
      <g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect className={line} fill="white" x="118" y={250 + i * 32} width="104" height="26" rx="4" />
            {[0, 1, 2].map((j) => (
              <rect key={j} className="welcome-led" x={186 + j * 10} y={256 + i * 32} width="6" height="14" rx="1"
                fill="var(--color-brand)" style={{ animationDelay: `${(i * 3 + j) * 0.17}s` }} />
            ))}
            <line className={line} x1="130" y1={263 + i * 32} x2="160" y2={263 + i * 32} strokeOpacity=".5" />
          </g>
        ))}
        <path className={line} d="M168 250 v-12 m0 0 l-8 -10 m8 10 l7 -12" />
        <circle cx="168" cy="236" r="3.5" fill="var(--color-brand)" className="welcome-led" />
      </g>

      {/* monitor */}
      <g>
        <rect className={line} fill="white" x="250" y="135" width="250" height="170" rx="6" />
        <rect className={line} fill="#f8fafc" x="264" y="152" width="222" height="138" rx="3" />
        <rect className={line} x="355" y="140" width="40" height="5" rx="2.5" strokeWidth="1.6" />
        <path className={line} fill="white" d="M355 305 v32 h40 v-32 M330 340 h90" />
        {/* dashboard on screen */}
        <rect x="276" y="164" width="44" height="114" rx="3" fill="var(--color-brand)" fillOpacity=".12" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x="283" y={174 + i * 16} width={i === 0 ? 30 : 24} height="5" rx="2.5" fill="var(--color-brand)" fillOpacity={i === 0 ? '.8' : '.35'} />)}
        <rect x="330" y="164" width="146" height="40" rx="3" fill="white" stroke="#e2e8f0" />
        <path className="welcome-draw" d="M338 196 L 362 184 L 384 190 L 408 174 L 432 180 L 468 168" stroke="var(--color-brand)" strokeWidth="2.6" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={330 + i * 50} y="212" width="44" height="66" rx="3" fill="white" stroke="#e2e8f0" />
            <rect className="welcome-bar" x={340 + i * 50} y={278 - [38, 52, 28][i]} width="24" height={[38, 52, 28][i] - 8} rx="2"
              fill="var(--color-brand)" fillOpacity={['.35', '.75', '.5'][i]} style={{ animationDelay: `${0.9 + i * 0.15}s` }} />
          </g>
        ))}
      </g>

      {/* gears */}
      <g className="welcome-gear" style={{ transformOrigin: '540px 205px' }}>
        <Gear cx={540} cy={205} r={26} teeth={10} cls={line} />
      </g>
      <g className="welcome-gear welcome-gear-rev" style={{ transformOrigin: '568px 248px' }}>
        <Gear cx={568} cy={248} r={16} teeth={8} cls={line} accent />
      </g>

      {/* light bulb */}
      <g className="welcome-bulb">
        <path className={line} fill="white" d="M560 120 a20 20 0 1 0 -26 0 c4 4 5 8 5 12 h16 c0 -4 1 -8 5 -12 z" />
        <path className={line} d="M540 138 h14 M541 144 h12" />
        <path d="M547 104 v8 m-6 -2 l6 4 l6 -4" stroke="var(--color-brand)" strokeWidth="1.8" />
        <path className="welcome-rays" d="M575 92 l7 -7 M582 108 h9 M570 80 l3 -9" stroke="var(--color-brand)" strokeWidth="2" />
      </g>

      {/* papers / keyboard on the desk */}
      <g>
        <rect className={line} fill="white" x="430" y="330" width="130" height="14" rx="2" />
        <rect className={line} fill="white" x="440" y="316" width="110" height="14" rx="2" />
        <path d="M452 323 h40" stroke="var(--color-brand)" strokeWidth="2" />
      </g>
      <line className={line} x1="100" y1="381" x2="590" y2="381" strokeOpacity=".35" />
    </svg>
  );
}

function Gear({ cx, cy, r, teeth, cls, accent }: { cx: number; cy: number; r: number; teeth: number; cls: string; accent?: boolean }) {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 ? r : r + 6;
    const a1 = a - Math.PI / teeth / 2, a2 = a + Math.PI / teeth / 2;
    const f = (n: number) => n.toFixed(2);
    pts.push(`${f(cx + rr * Math.cos(a1))},${f(cy + rr * Math.sin(a1))}`, `${f(cx + rr * Math.cos(a2))},${f(cy + rr * Math.sin(a2))}`);
  }
  return (
    <>
      <polygon className={cls} points={pts.join(' ')} fill={accent ? 'var(--color-brand)' : 'white'} fillOpacity={accent ? '.15' : '1'} />
      <circle className={cls} cx={cx} cy={cy} r={r * 0.38} fill="white" />
    </>
  );
}

const CSS = `
.welcome-pop { animation: wPop 1s cubic-bezier(.16,1,.3,1) both; }
.welcome-rise { animation: wRise .9s cubic-bezier(.16,1,.3,1) both; }
.welcome-blob { transform-origin: 50% 60%; animation: wBlob 8s ease-in-out infinite; }
.welcome-cloud { animation-name: wCloud; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.welcome-led { animation: wLed 1.6s steps(2, jump-none) infinite; }
.welcome-gear { animation: wSpin 9s linear infinite; }
.welcome-gear-rev { animation-direction: reverse; animation-duration: 6s; }
.welcome-bulb { animation: wFloat 3.5s ease-in-out infinite; }
.welcome-rays { animation: wRays 1.8s ease-in-out infinite; }
.welcome-draw { stroke-dasharray: 160; stroke-dashoffset: 160; animation: wDraw 1.4s .8s ease-out forwards; }
.welcome-bar { transform-box: fill-box; transform-origin: 50% 100%; animation: wBar .8s cubic-bezier(.16,1,.3,1) both; }
.welcome-progress { animation: wProgress 5.2s linear forwards; }
@keyframes wPop { from { opacity: 0; transform: translateY(24px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes wRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes wBlob { 50% { transform: scale(1.03) rotate(-1deg); } }
@keyframes wCloud { 50% { transform: translateX(14px); } }
@keyframes wLed { 50% { fill-opacity: .25; } }
@keyframes wSpin { to { transform: rotate(360deg); } }
@keyframes wFloat { 50% { transform: translateY(-6px); } }
@keyframes wRays { 50% { opacity: .2; } }
@keyframes wDraw { to { stroke-dashoffset: 0; } }
@keyframes wBar { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes wProgress { from { width: 0; } to { width: 100%; } }
@media (prefers-reduced-motion: reduce) { .welcome-screen * { animation: none !important; stroke-dashoffset: 0 !important; } }
`;
