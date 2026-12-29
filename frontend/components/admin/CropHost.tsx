'use client';
import { useEffect, useRef, useState } from 'react';
import { Crop, Minus, Plus, X } from 'lucide-react';
import type { CropOpts } from '@/lib/crop';

type Pending = { file: File; opts: CropOpts; resolve: (f: File | null) => void };
type View = { zoom: number; x: number; y: number }; // x, y: picture centre relative to the frame centre, in screen px
const MAX_ZOOM = 4;
const START: View = { zoom: 1, x: 0, y: 0 };
const SHAPES: [string, number | undefined][] = [['Original', undefined], ['Square', 1], ['4:3', 4 / 3], ['16:9', 16 / 9], ['3:4', 3 / 4]];

/** Renders the pop-up for askCrop(). Mounted once in the admin Shell. */
export default function CropHost() {
  const [p, setP] = useState<Pending | null>(null);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setP((e as CustomEvent).detail); };
    window.addEventListener('admin-crop', on);
    return () => window.removeEventListener('admin-crop', on);
  }, []);
  if (!p) return null;
  return <CropDialog file={p.file} opts={p.opts} onDone={(f) => { p.resolve(f); setP(null); }} />;
}

function CropDialog({ file, opts, onDone }: { file: File; opts: CropOpts; onDone: (f: File | null) => void }) {
  const [src, setSrc] = useState('');
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [shape, setShape] = useState<number | undefined>(opts.round ? 1 : opts.aspect);
  const [view, setView] = useState<View>(START);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [room, setRoom] = useState({ w: 440, h: 320 });
  const image = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => { const u = URL.createObjectURL(file); setSrc(u); return () => URL.revokeObjectURL(u); }, [file]);
  useEffect(() => {
    const fit = () => setRoom({ w: Math.min(440, window.innerWidth - 80), h: Math.max(160, Math.min(320, window.innerHeight - 340)) });
    fit(); window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  // capture phase, so Esc closes only this pop-up and not the form behind it
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); if (!busy) onDone(null); } };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [busy, onDone]);

  const ratio = shape ?? (nat ? nat.w / nat.h : 1);
  const W = Math.min(room.w, room.h * ratio), H = W / ratio;
  const base = nat ? Math.max(W / nat.w, H / nat.h) : 1; // zoom 1 = the picture just fills the frame
  const clamp = (v: View): View => {
    if (!nat) return v;
    const mx = Math.max(0, (nat.w * base * v.zoom - W) / 2), my = Math.max(0, (nat.h * base * v.zoom - H) / 2);
    return { zoom: v.zoom, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
  };
  const cur = clamp(view);
  const moveBy = (dx: number, dy: number) => setView((v) => { const c = clamp(v); return clamp({ ...c, x: c.x + dx, y: c.y + dy }); });
  const zoomTo = (next: (z: number) => number) => setView((v) => {
    const c = clamp(v), zoom = Math.min(MAX_ZOOM, Math.max(1, next(c.zoom))), k = zoom / c.zoom;
    return clamp({ zoom, x: c.x * k, y: c.y * k });
  });

  // React's onWheel is passive and cannot stop the page scrolling, so the listener is added by hand
  const wheel = useRef(zoomTo);
  useEffect(() => { wheel.current = zoomTo; });
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const on = (e: WheelEvent) => { e.preventDefault(); wheel.current((z) => z * Math.exp(-e.deltaY * 0.0015)); };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, []);

  function onKey(e: React.KeyboardEvent) {
    const d = ({ ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] } as Record<string, [number, number]>)[e.key];
    if (d) { e.preventDefault(); moveBy(d[0], d[1]); }
  }

  async function apply() {
    if (!nat || !image.current) return;
    if (!opts.round && cur.zoom === 1 && Math.abs(ratio - nat.w / nat.h) < 0.001) return onDone(file); // whole picture: keep the original quality
    setBusy(true); setErr('');
    try {
      const s = base * cur.zoom, sw = W / s, sh = H / s;
      const sx = nat.w / 2 - (W / 2 + cur.x) / s, sy = nat.h / 2 - (H / 2 + cur.y) / s;
      const k = Math.min(1, (opts.maxSide || 2560) / Math.max(sw, sh));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
      const g = c.getContext('2d')!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(image.current, sx, sy, sw, sh, 0, 0, c.width, c.height);
      // same format as the source, so transparent PNG logos stay transparent
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, file.type === 'image/jpg' ? 'image/jpeg' : file.type, 0.92));
      if (!blob) throw new Error();
      const ext = blob.type === 'image/png' ? '.png' : blob.type === 'image/webp' ? '.webp' : '.jpg';
      onDone(new File([blob], file.name.replace(/\.[^.]+$/, '') + ext, { type: blob.type }));
    } catch { setErr('Could not crop this image. Please try another one.'); setBusy(false); }
  }

  const title = opts.title || 'Adjust image';
  return (
    <div className="modal-fade fixed inset-0 z-[105] grid place-items-center overflow-auto bg-slate-900/40 p-4 backdrop-blur-[3px]">
      <div role="dialog" aria-modal="true" aria-label={title} className="modal-pop w-full max-w-[504px] overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Crop size={18} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-muted">Drag to move · zoom with the slider or mouse wheel</p>
          </div>
          <button type="button" disabled={busy} onClick={() => onDone(null)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"><X size={17} /></button>
        </div>
        <div className="flex flex-col items-center gap-4 p-5">
          {!opts.round && (
            <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Shape">
              {SHAPES.map(([label, a]) => (
                <button key={label} type="button" aria-pressed={shape === a} onClick={() => { setShape(a); setView(START); }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${shape === a ? 'border-brand bg-brand text-white' : 'border-line text-slate-600 hover:border-brand hover:text-brand'}`}>{label}</button>
              ))}
            </div>
          )}
          <div ref={stage} tabIndex={0} role="group" aria-label="Picture position: drag, or use the arrow keys" onKeyDown={onKey}
            onPointerDown={(e) => { if (drag.current) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }}
            onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; moveBy(e.clientX - d.x, e.clientY - d.y); drag.current = { id: d.id, x: e.clientX, y: e.clientY }; }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
            style={{ width: W, height: H, touchAction: 'none', background: 'repeating-conic-gradient(#e5e7eb 0 25%, #fff 0 50%) 0 0 / 16px 16px' }}
            className="relative cursor-grab select-none overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 active:cursor-grabbing">
            {src && <img ref={image} src={src} alt="" draggable={false}
              onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              onError={() => setErr('This image could not be opened. Please choose another one.')}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
              style={nat ? { width: nat.w * base * cur.zoom, height: nat.h * base * cur.zoom, transform: `translate(calc(-50% + ${cur.x}px), calc(-50% + ${cur.y}px))` } : { opacity: 0 }} />}
            {opts.round && <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-white" style={{ boxShadow: '0 0 0 999px rgb(0 0 0 / .45)' }} />}
          </div>
          <div className="flex w-full max-w-xs items-center gap-3">
            <button type="button" aria-label="Zoom out" onClick={() => zoomTo((z) => z - 0.2)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><Minus size={16} /></button>
            <input type="range" aria-label="Zoom" min={1} max={MAX_ZOOM} step={0.01} value={cur.zoom} onChange={(e) => { const z = +e.target.value; zoomTo(() => z); }} className="min-w-0 flex-1 cursor-pointer" style={{ accentColor: 'var(--color-brand)' }} />
            <button type="button" aria-label="Zoom in" onClick={() => zoomTo((z) => z + 0.2)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><Plus size={16} /></button>
          </div>
          {err && <div className="w-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5">
          <button type="button" className="btn-outline" disabled={busy} onClick={() => onDone(null)}>Cancel</button>
          <button type="button" className="btn-primary" disabled={busy || !nat} onClick={apply}>{busy ? 'Saving…' : opts.round ? 'Set profile picture' : 'Use image'}</button>
        </div>
      </div>
    </div>
  );
}
