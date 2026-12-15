'use client';
// Browser-side API client. Tokens live in localStorage (separate keys for shop and admin sessions).
export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4100/api';
export const ORIGIN = API.replace(/\/api\/?$/, '');

export const img = (u?: string | null) => (!u ? '' : u.startsWith('http') ? u : `${ORIGIN}${u}`);
export const rs = (n: number | string) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const rs0 = (n: number | string) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
export const dt = (d?: string | Date | null) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');

export type Scope = 'shop' | 'admin';
const KEY: Record<Scope, string> = { shop: 'shop_token', admin: 'admin_token' };
export const getToken = (s: Scope) => (typeof window === 'undefined' ? null : localStorage.getItem(KEY[s]) || sessionStorage.getItem(KEY[s]));
/** remember = false keeps the sign-in only until the browser is closed (sessionStorage). */
export const setToken = (s: Scope, t: string | null, remember = true) => {
  localStorage.removeItem(KEY[s]); sessionStorage.removeItem(KEY[s]);
  if (t) (remember ? localStorage : sessionStorage).setItem(KEY[s], t);
};

import { announce } from './toast';

/** The workspace (website) the admin is working on; every admin request carries it as X-Workspace. */
const WS_KEY = 'admin_ws';
export const getWs = () => { if (typeof window === 'undefined') return 0; try { return Number(localStorage.getItem(WS_KEY)) || 0; } catch { return 0; } };
export const setWs = (id: number) => { try { localStorage.setItem(WS_KEY, String(id)); } catch { /* storage unavailable */ } };
const wsHeader = (scope: Scope): Record<string, string> => (scope === 'admin' && getWs() ? { 'X-Workspace': String(getWs()) } : {});

export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s; } }

export async function api<T = any>(scope: Scope, path: string, opts: { method?: string; body?: any; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = { ...wsHeader(scope) };
  const t = getToken(scope);
  if (t) headers.Authorization = `Bearer ${t}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  const method = opts.method || (opts.body !== undefined || opts.form ? 'POST' : 'GET');
  const res = await fetch(API + path, { method, headers, body: opts.form || (opts.body !== undefined ? JSON.stringify(opts.body) : undefined) });
  if (res.status === 401 && t && typeof window !== 'undefined') {
    setToken(scope, null);
    window.dispatchEvent(new Event(`${scope}-logout`));
  }
  if (!res.ok) {
    let msg = res.statusText;
    if (res.status === 429) msg = 'Too many requests. Please wait a minute and try again.';
    else try { const j = await res.json(); msg = Array.isArray(j.message) ? j.message.join(', ') : j.message || msg; } catch {}
    if (scope === 'admin' && res.status !== 401) announce(method, path, false, msg);
    throw new ApiError(msg, res.status);
  }
  if (scope === 'admin') announce(method, path, true);
  const ct = res.headers.get('content-type') || '';
  return (ct.includes('json') ? res.json() : res.text()) as any;
}
export const shopApi = <T = any>(p: string, o?: any) => api<T>('shop', p, o);
export const adminApi = <T = any>(p: string, o?: any) => api<T>('admin', p, o);

/** Download a protected file (invoice / csv / resume) with the auth header, then save it. */
/** Authenticated GET returning the raw file as a Blob (for in-page previews of private files). */
export async function fetchBlob(scope: Scope, path: string): Promise<Blob> {
  const res = await fetch(API + path, { headers: { ...wsHeader(scope), Authorization: `Bearer ${getToken(scope)}` } });
  if (!res.ok) throw new Error(res.status === 404 ? 'File not found' : 'Could not load the file');
  return res.blob();
}

/** Authenticated POST that returns a file (used to export a chosen set of rows), then saves it. */
export async function downloadPost(scope: Scope, path: string, body: any, filename: string) {
  const res = await fetch(API + path, { method: 'POST', headers: { ...wsHeader(scope), 'Content-Type': 'application/json', Authorization: `Bearer ${getToken(scope)}` }, body: JSON.stringify(body) });
  if (!res.ok) { let m = 'Export failed'; try { m = (await res.json()).message || m; } catch {} throw new Error(Array.isArray(m) ? m.join(', ') : m); }
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function download(scope: Scope, path: string, filename: string) {
  const res = await fetch(API + path, { headers: { ...wsHeader(scope), Authorization: `Bearer ${getToken(scope)}` } });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function upload(file: File): Promise<string> {
  const f = new FormData(); f.append('file', file);
  const r = await adminApi<{ url: string }>('/admin/upload', { form: f });
  return r.url;
}

/** The photo a product card shows: a combo's uploaded banner if it has one, otherwise its first product image. */
export const cover = (p: any): string | undefined => (p?.kind === 'combo' && p.bannerImage) || p?.images?.[0];
