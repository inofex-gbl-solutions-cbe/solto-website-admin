'use client';

const CSS = `
@keyframes ld-spin { to { transform: rotate(360deg); } }
@keyframes ld-spin-rev { to { transform: rotate(-360deg); } }
@keyframes ld-pop { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes ld-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ld-dot { 0%, 80%, 100% { opacity: .2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
@keyframes ld-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }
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
export default function Loader({ label = 'Loading', inline, logo, bare, panel }: { label?: string; inline?: boolean; logo?: string; bare?: boolean; panel?: boolean }) {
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
    return (
      <div className="ld fixed inset-0 z-[90] grid place-items-center bg-white/40 backdrop-blur-md" style={{ animation: 'ld-fade .2s ease-out' }} role="status" aria-live="polite">
        <style>{CSS}</style>
        <div className="flex flex-col items-center gap-4" style={{ animation: 'ld-pop .35s cubic-bezier(.2,.9,.3,1.2)' }}>
          <Mark size={104} logo={logo} />
          <div className="flex items-center text-sm font-semibold text-ink">{label}<Dots /></div>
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
