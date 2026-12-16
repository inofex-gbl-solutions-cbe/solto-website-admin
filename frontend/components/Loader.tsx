'use client';

const CSS = `
@keyframes ld-spin { to { transform: rotate(360deg); } }
@keyframes ld-spin-rev { to { transform: rotate(-360deg); } }
@keyframes ld-pop { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes ld-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ld-dot { 0%, 80%, 100% { opacity: .2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
@keyframes ld-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }
@keyframes ld-ripple { 0% { transform: scale(1); opacity: .8; } 100% { transform: scale(1.55); opacity: 0; } }
@keyframes ld-shine { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes ld-sk { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
.ld-sk { background: linear-gradient(90deg, #eef0f3 25%, #f7f8fa 50%, #eef0f3 75%); background-size: 200% 100%; animation: ld-sk 1.4s ease-in-out infinite; }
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

/** Workspace logo in a round white badge; a thin accent arc turns smoothly round it and a soft ring ripples out. */
function BrandMark({ size, logo, name, accent }: { size: number; logo?: string; name?: string; accent: string }) {
  const mix = (p: number) => `color-mix(in oklab, ${accent} ${p}%, transparent)`;
  const ring = size + 14;
  return (
    <div className="relative grid place-items-center" style={{ width: ring, height: ring }}>
      {[0, 1].map((i) => (
        <span key={i} aria-hidden className="absolute inset-0 rounded-full" style={{ border: `1.5px solid ${mix(35)}`, animation: `ld-ripple 2.4s ${i * 1.2}s cubic-bezier(.2,.6,.3,1) infinite`, opacity: 0 }} />
      ))}
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 h-full w-full" style={{ animation: 'ld-spin 1.1s linear infinite' }}>
        <circle cx="50" cy="50" r="48" fill="none" stroke={mix(12)} strokeWidth="2" />
        <circle cx="50" cy="50" r="48" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeDasharray="75 227" />
      </svg>
      <span className="relative grid place-items-center overflow-hidden rounded-full bg-white shadow-[0_10px_30px_-12px_rgba(15,23,42,.28)] ring-1 ring-black/5" style={{ width: size, height: size }}>
        {logo
          ? <img src={logo} alt="" className="max-h-[56%] max-w-[64%] object-contain" />
          : name
            ? <span className="font-semibold" style={{ color: accent, fontSize: size * 0.34 }}>{name.trim()[0]?.toUpperCase()}</span>
            : <svg viewBox="0 0 24 24" aria-hidden style={{ width: size * 0.34, height: size * 0.34 }} fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>}
      </span>
    </div>
  );
}

/** Label with a light sheen moving across it. */
const Shine = ({ text, accent }: { text: string; accent: string }) => (
  <span className="bg-clip-text text-[12.5px] font-medium tracking-wide text-transparent" style={{ backgroundImage: `linear-gradient(90deg, #94a3b8 0%, #94a3b8 38%, ${accent} 50%, #94a3b8 62%, #94a3b8 100%)`, backgroundSize: '200% 100%', animation: 'ld-shine 2s linear infinite' }}>{text}</span>
);

const Dots = () => (
  <span className="ml-0.5 inline-flex gap-0.5">{[0, 1, 2].map((i) => <i key={i} className="inline-block h-1 w-1 rounded-full bg-current" style={{ animation: `ld-dot 1.2s ${i * 0.15}s infinite` }} />)}</span>
);

/**
 * Loading indicator. Default: full-screen dimmed overlay with a popping card (used while the admin signs in / loads).
 * inline: a compact spinner row for tables and panels.
 */
export default function Loader({ label = 'Loading', inline, logo, bare, panel, name, accent = '#d8261b' }: { label?: string; inline?: boolean; logo?: string; bare?: boolean; panel?: boolean; name?: string; accent?: string }) {
  if (panel) {
    // Page / list loading: a thin accent bar across the top of the content area and a light skeleton of rows.
    // No blur, no overlay: whatever is already on screen stays readable. Shows only after a short delay so fast loads never flash.
    const c = accent === '#d8261b' ? 'var(--color-brand, #d8261b)' : accent;
    return (
      <div className="ld" role="status" aria-live="polite" style={{ animation: 'ld-fade .2s .15s both' }}>
        <style>{CSS}</style>
        <span className="sr-only">{label}</span>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] overflow-hidden" style={{ background: `color-mix(in oklab, ${c} 12%, transparent)` }}>
          <div className="h-full w-2/5 rounded-full" style={{ background: c, animation: 'ld-bar 1.1s ease-in-out infinite' }} />
        </div>
        <div aria-hidden className="overflow-hidden rounded-2xl border border-slate-900/[0.06] bg-white">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 border-b border-slate-900/[0.04] px-5 py-4 last:border-0">
              <span className="h-10 w-10 shrink-0 rounded-lg ld-sk" />
              <div className="flex-1 space-y-2">
                <span className="block h-3 rounded-full ld-sk" style={{ width: `${[42, 30, 36, 26, 33][i]}%` }} />
                <span className="block h-2.5 rounded-full ld-sk opacity-70" style={{ width: `${[24, 18, 21, 15, 20][i]}%` }} />
              </div>
              <span className="hidden h-6 w-16 rounded-full ld-sk sm:block" />
            </div>
          ))}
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
          <BrandMark size={104} logo={logo} name={name} accent={accent} />
          {name && <div className="mt-8 max-w-[80vw] truncate text-center text-[16px] font-semibold tracking-tight text-slate-900">{name}</div>}
          <div className={name ? 'mt-1.5' : 'mt-8'}><Shine text={label} accent={accent} /></div>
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
