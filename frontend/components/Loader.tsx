'use client';

const CSS = `
@keyframes ld-spin { to { transform: rotate(360deg); } }
@keyframes ld-spin-rev { to { transform: rotate(-360deg); } }
@keyframes ld-pop { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes ld-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ld-dot { 0%, 80%, 100% { opacity: .2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
@keyframes ld-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }
@keyframes ld-breathe { 0%, 100% { transform: scale(1); opacity: .55; } 50% { transform: scale(1.12); opacity: .95; } }
@keyframes ld-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .ld * { animation-duration: 3s !important; } }
`;

/** Spinning hex-nut mark: an outer ring turns one way, the nut the other. */
function Mark({ size = 56, logo }: { size?: number; logo?: string }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 56 56" className="absolute inset-0" style={{ animation: 'ld-spin 1.1s linear infinite' }}>
        <circle cx="28" cy="28" r="25" fill="none" stroke="#e4e4e7" strokeWidth="3" />
        <path d="M28 3a25 25 0 0125 25" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {logo
        ? <img src={logo} alt="" className="relative rounded-full bg-white object-contain p-2" style={{ width: size * 0.74, height: size * 0.74 }} />
        : <svg viewBox="0 0 24 24" className="relative" style={{ width: size * 0.46, height: size * 0.46, animation: 'ld-spin-rev 2.4s linear infinite' }}>
            <path d="M12 2l8.700 5v10L12 22l-8.700-5V7z" fill="#111" /><circle cx="12" cy="12" r="3.600" fill="#fff" />
          </svg>}
    </div>
  );
}

const Dots = () => (
  <span className="ml-0.5 inline-flex gap-0.5">{[0, 1, 2].map((i) => <i key={i} className="inline-block h-1 w-1 rounded-full bg-current" style={{ animation: `ld-dot 1.2s ${i * 0.15}s infinite` }} />)}</span>
);

/**
 * Loading indicator. Default: full-screen dimmed overlay with a popping card (used while the admin signs in / loads).
 * inline: a compact spinner row for tables and panels.
 */
export default function Loader({ label = 'Loading', inline, logo, bare, panel, name, accent = '#d8261b' }: { label?: string; inline?: boolean; logo?: string; bare?: boolean; panel?: boolean; name?: string; accent?: string }) {
  if (panel) {
    // light blur laid over the page area only, so the admin menu stays visible and usable
    return (
      <div className="ld absolute inset-0 z-20 grid place-items-center bg-white/55 backdrop-blur-sm" style={{ animation: 'ld-fade .2s ease-out' }} role="status" aria-live="polite">
        <style>{CSS}</style>
        <div className="flex flex-col items-center gap-3">
          <Mark size={84} logo={logo} />
          <div className="flex items-center text-sm font-semibold text-ink">{label}<Dots /></div>
        </div>
      </div>
    );
  }
  if (bare) {
    // Full-screen splash while the admin opens: the workspace's logo on a soft colour mesh in its accent colour.
    const mix = (p: number) => `color-mix(in oklab, ${accent} ${p}%, transparent)`;
    return (
      <div className="ld fixed inset-0 z-[90] grid place-items-center overflow-hidden bg-[#f7f7f8]" style={{ animation: 'ld-fade .2s ease-out' }} role="status" aria-live="polite">
        <style>{CSS}</style>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(700px 480px at 100% 0%, ${mix(16)}, transparent 70%), radial-gradient(640px 520px at 0% 10%, rgb(56 189 248 / .12), transparent 70%), radial-gradient(680px 520px at 10% 100%, rgb(167 139 250 / .13), transparent 70%), radial-gradient(600px 480px at 95% 95%, rgb(251 191 36 / .11), transparent 70%)` }} />
        <div className="relative flex flex-col items-center" style={{ animation: 'ld-pop .45s cubic-bezier(.2,.9,.3,1.15)' }}>
          <div className="relative grid h-36 w-36 place-items-center" style={{ animation: 'ld-float 3s ease-in-out infinite' }}>
            {/* soft glow + a thin spinning arc in the accent colour */}
            <span aria-hidden className="absolute inset-0 rounded-[36px] blur-2xl" style={{ background: mix(28), animation: 'ld-breathe 2.4s ease-in-out infinite' }} />
            <svg viewBox="0 0 144 144" aria-hidden className="absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]" style={{ animation: 'ld-spin 1.6s linear infinite' }}>
              <rect x="4" y="4" width="136" height="136" rx="40" fill="none" stroke={mix(14)} strokeWidth="2.5" />
              <rect x="4" y="4" width="136" height="136" rx="40" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="70 470" />
            </svg>
            <span className="relative grid h-full w-full place-items-center rounded-[32px] border border-white/80 bg-white/90 shadow-[0_20px_50px_-20px_rgba(15,23,42,.35)] backdrop-blur">
              {logo
                ? <img src={logo} alt="" className="max-h-[62%] max-w-[72%] object-contain" />
                : <span className="text-4xl font-bold" style={{ color: accent }}>{(name || 'A').trim()[0]?.toUpperCase()}</span>}
            </span>
          </div>
          {name && <div className="mt-8 max-w-[80vw] truncate text-center text-[17px] font-semibold tracking-tight text-slate-900">{name}</div>}
          <div className={`${name ? 'mt-1' : 'mt-8'} flex items-center text-[13px] text-slate-500`}>{label}<Dots /></div>
          <div className="mt-5 h-1 w-44 overflow-hidden rounded-full" style={{ background: mix(14) }}>
            <div className="h-full w-1/3 rounded-full" style={{ background: accent, animation: 'ld-bar 1.3s ease-in-out infinite' }} />
          </div>
        </div>
      </div>
    );
  }
  if (inline) {
    return (
      <div className="ld flex items-center justify-center gap-3 p-10 text-sm text-muted" role="status" aria-live="polite">
        <style>{CSS}</style><Mark size={30} /><span className="flex items-center">{label}<Dots /></span>
      </div>
    );
  }
  return (
    <div className="ld fixed inset-0 z-[90] grid place-items-center bg-white/70 backdrop-blur-sm" style={{ animation: 'ld-fade .25s ease-out' }} role="status" aria-live="polite">
      <style>{CSS}</style>
      <div className="relative w-72 overflow-hidden rounded-2xl border border-line bg-white px-8 py-9 text-center shadow-2xl" style={{ animation: 'ld-pop .35s cubic-bezier(.2,.9,.3,1.2)' }}>
        <div className="mb-5 flex justify-center"><Mark size={64} /></div>
        <div className="flex items-center justify-center text-sm font-semibold text-ink">{label}<Dots /></div>
        <div className="mt-1 text-xs text-muted">Please wait a moment</div>
        <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-neutral-100"><div className="h-full w-1/3 bg-black" style={{ animation: 'ld-bar 1.3s ease-in-out infinite' }} /></div>
      </div>
    </div>
  );
}
