'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Play, Volume2, VolumeX } from 'lucide-react';
import { chimeEnabled, desktopEnabled, desktopSupported, setChimeEnabled, setDesktopEnabled, testChime } from '@/lib/chime';
import { toast } from '@/lib/toast';

/** Top-bar speaker button: mute the new-notification sound, play a test sound, turn desktop alerts on or off. */
export default function SoundMenu() {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [desk, setDesk] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setSound(chimeEnabled()); setDesk(desktopEnabled()); }, [open]);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', off); window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); window.removeEventListener('keydown', esc); };
  }, [open]);

  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] text-slate-700 transition hover:bg-slate-50 hover:text-slate-900';
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Notification sound"
        title={sound ? 'Notification sound on' : 'Notification sound muted'}
        className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-slate-100 ${open ? 'bg-slate-100 text-slate-900' : 'text-slate-600'}`}>
        {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      {open && (
        <div role="menu" className="modal-pop fixed inset-x-3 top-16 z-50 rounded-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-80 border border-slate-200 bg-white p-1.5 shadow-[0_18px_50px_-18px_rgba(15,23,42,.35)]">
          <button type="button" role="menuitem" className={item} onClick={() => { const on = !sound; setSound(on); setChimeEnabled(on); if (on) testChime(); }}>
            {sound ? <VolumeX size={17} className="text-slate-500" /> : <Volume2 size={17} className="text-slate-500" />}{sound ? 'Mute new-notification sound' : 'Unmute new-notification sound'}
          </button>
          <button type="button" role="menuitem" className={item} onClick={async () => { if (!(await testChime())) toast('error', 'This browser blocked the sound. Click the page once and try again.'); }}>
            <Play size={17} className="text-slate-500" />Play test sound
          </button>
          {desktopSupported() && <>
            <div className="mx-2 my-1 h-px bg-slate-100" />
            <button type="button" role="menuitem" className={item} onClick={async () => {
              const on = await setDesktopEnabled(!desk); setDesk(on);
              if (!desk && !on) toast('error', 'Desktop alerts are blocked for this site. Allow notifications in the browser\'s site settings.');
            }}>
              {desk ? <BellOff size={17} className="text-slate-500" /> : <Bell size={17} className="text-slate-500" />}{desk ? 'Turn off desktop alerts' : 'Turn on desktop alerts'}
            </button>
          </>}
          <p className="px-3 pb-2 pt-1 text-[12.5px] leading-relaxed text-slate-500">
            The sound plays while this tab is open, even in the background or behind another app. Desktop alerts add a popup when the tab is not visible. Neither works once the browser is fully closed.
          </p>
        </div>
      )}
    </div>
  );
}
