// Server-side fetch (branding for the admin layout).
const API = process.env.API_URL || 'http://localhost:4100/api';
export async function sget<T = any>(path: string): Promise<T | null> {
  try {
    const r = await fetch(API + path, { cache: 'no-store' });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch { return null; }
}
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100';
export const PUBLIC_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4100/api').replace(/\/api\/?$/, '');
export const imgUrl = (u?: string | null) => (!u ? '' : u.startsWith('http') ? u : `${PUBLIC_ORIGIN}${u}`);
export const money = (n: number | string) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
