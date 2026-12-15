/** Admin appearance (light / dark / system mode and accent colour), kept separately for each workspace
 *  so every website's admin can look different. Saved in this browser only. */

export type Mode = 'light' | 'dark' | 'system';
export type Accent = { key: string; name: string; desc: string; color: string; dark: string };
export type Appearance = { mode: Mode; accent: string };

export const ACCENTS: Accent[] = [
  { key: 'solto', name: 'SOLTO Red', desc: 'The brand default, taken from the logo. Bold and recognisable.', color: '#d8261b', dark: '#a81d14' },
  { key: 'cement', name: 'Cement Grey', desc: 'The logo\'s second colour. Quiet, neutral and calm.', color: '#5e5e5a', dark: '#42423f' },
  { key: 'ocean', name: 'Ocean Blue', desc: 'Trustworthy and familiar for B2B teams.', color: '#1d6fe0', dark: '#1554ad' },
  { key: 'emerald', name: 'Emerald', desc: 'Fresh and steady. Easy on the eyes all day.', color: '#059669', dark: '#047857' },
  { key: 'teal', name: 'Teal', desc: 'Technical and clean. Suits construction and engineering.', color: '#0d9488', dark: '#0f766e' },
  { key: 'saffron', name: 'Saffron', desc: 'Warm, energetic and site-safety bright.', color: '#d97706', dark: '#b45309' },
  { key: 'violet', name: 'Violet', desc: 'Confident, slightly playful.', color: '#7c3aed', dark: '#5b21b6' },
];

export const DEFAULT_APPEARANCE: Appearance = { mode: 'light', accent: 'solto' };
export const accentOf = (key: string) => ACCENTS.find((a) => a.key === key) || ACCENTS[0];

const key = (ws: number) => `admin-appearance:${ws || 0}`;

export function readAppearance(ws: number): Appearance {
  if (typeof window === 'undefined') return DEFAULT_APPEARANCE;
  try {
    const v = JSON.parse(localStorage.getItem(key(ws)) || 'null');
    if (v && ['light', 'dark', 'system'].includes(v.mode)) return { mode: v.mode, accent: accentOf(v.accent).key };
  } catch { /* storage unavailable or bad JSON */ }
  return DEFAULT_APPEARANCE;
}

export function saveAppearance(ws: number, a: Appearance) {
  try { localStorage.setItem(key(ws), JSON.stringify(a)); } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event('appearance-changed'));
}

/** CSS variables for the accent: brand, brand-dark and a soft tint that works on light and dark surfaces. */
export function accentVars(a: Accent, dark: boolean): Record<string, string> {
  return {
    '--color-brand': a.color,
    '--color-brand-dark': dark ? `color-mix(in oklab, ${a.color} 70%, white)` : a.dark,
    '--color-brand-soft': `color-mix(in oklab, ${a.color} ${dark ? 16 : 9}%, ${dark ? '#141821' : 'white'})`,
  };
}
