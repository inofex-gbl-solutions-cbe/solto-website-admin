// Soft two-note notification chime made with the Web Audio API (no sound file to load).
// Browsers only allow audio after the user has interacted with the page, so the context is unlocked
// on the first click / key press and reused after that.

const KEY = 'admin-notif-sound';
let ctx: AudioContext | null = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  ctx ||= new AC();
  return ctx;
}

/** Call once on mount: resumes the audio context on the first user gesture. */
export function unlockChime() {
  if (typeof window === 'undefined') return () => {};
  const go = () => { getCtx()?.resume().catch(() => {}); };
  window.addEventListener('pointerdown', go, { once: true });
  window.addEventListener('keydown', go, { once: true });
  return () => { window.removeEventListener('pointerdown', go); window.removeEventListener('keydown', go); };
}

export function chimeEnabled() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setChimeEnabled(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
}

/** Plays the chime (if sound is on and the browser allows it). */
export function playChime(force = false) {
  if (!force && !chimeEnabled()) return;
  const c = getCtx();
  if (!c || c.state !== 'running') return;
  const now = c.currentTime;
  const out = c.createGain();
  out.gain.value = 0.18;
  out.connect(c.destination);
  // two bell-like notes: E6 then A6
  [[1318.5, 0], [1760, 0.13]].forEach(([freq, at]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, now + at);
    g.gain.linearRampToValueAtTime(1, now + at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + at + 0.55);
    o.connect(g).connect(out);
    o.start(now + at);
    o.stop(now + at + 0.6);
  });
}
