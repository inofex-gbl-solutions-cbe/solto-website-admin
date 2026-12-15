// Bright three-note notification chime made with the Web Audio API (no sound file to load).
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
  const evs = ['pointerdown', 'touchend', 'click', 'keydown'] as const;
  const go = () => {
    const c = getCtx();
    if (!c) return;
    c.resume().catch(() => {});
    wake(c);
    if (c.state === 'running') evs.forEach((e) => window.removeEventListener(e, go));
  };
  // kept until the browser really lets audio run (some only count click / touchend as a gesture)
  evs.forEach((e) => window.addEventListener(e, go, { passive: true }));
  return () => evs.forEach((e) => window.removeEventListener(e, go));
}

/** iPhone / Safari only start Web Audio after a sound is started inside the gesture: play one silent sample. */
function wake(c: AudioContext) {
  try { const b = c.createBuffer(1, 1, 22050); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch { /* ignore */ }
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
  if (!c) return;
  // a suspended context is asked to resume; the notes are scheduled anyway and sound as soon as it runs
  if (c.state !== 'running') c.resume().catch(() => {});
  const now = c.currentTime + 0.02;
  const out = c.createGain();
  out.gain.value = 0.28;
  out.connect(c.destination);
  // Bright phone-style "ting-ting-ting": three quick rising notes (B5, E6, G#6), each a glassy tone made of the
  // fundamental plus a soft high partial, with a fast attack and a short ring. Original sound, generated here.
  ([[987.8, 0], [1318.5, 0.085], [1661.2, 0.17]] as const).forEach(([freq, at], i) => {
    const ring = i === 2 ? 0.7 : 0.32;
    ([[1, 1], [3.01, 0.22], [4.2, 0.08]] as const).forEach(([mult, level]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0, now + at);
      g.gain.linearRampToValueAtTime(level, now + at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + at + ring / (mult > 1 ? 2.5 : 1));
      o.connect(g).connect(out);
      o.start(now + at);
      o.stop(now + at + ring + 0.05);
    });
  });
}

/** "Play test sound": wakes the audio context first (the click itself is the user gesture), then plays even when muted. */
export async function testChime() {
  const c = getCtx();
  if (!c) return false;
  wake(c); // inside the click, before any await
  try { await c.resume(); } catch { return false; }
  playChime(true);
  return c.state === 'running';
}

// ---- Desktop alerts: a system popup for new notifications while this tab is hidden ----
const DESK = 'admin-desktop-alerts';
export const desktopSupported = () => typeof window !== 'undefined' && 'Notification' in window;
export function desktopEnabled() {
  if (!desktopSupported() || Notification.permission !== 'granted') return false;
  try { return localStorage.getItem(DESK) === 'on'; } catch { return false; }
}
/** Turns desktop alerts on (asks the browser's permission when needed) or off. Returns the resulting state. */
export async function setDesktopEnabled(on: boolean) {
  if (!desktopSupported()) return false;
  if (on && Notification.permission !== 'granted') { if ((await Notification.requestPermission()) !== 'granted') return false; }
  try { localStorage.setItem(DESK, on ? 'on' : 'off'); } catch { /* private mode */ }
  return on;
}
export function desktopAlert(title: string, body?: string, onClick?: () => void) {
  if (!desktopEnabled() || !document.hidden) return;
  try {
    const n = new Notification(title, { body: body?.slice(0, 180), tag: `admin-${title}` });
    n.onclick = () => { window.focus(); onClick?.(); n.close(); };
  } catch { /* some browsers only allow this from a service worker */ }
}
