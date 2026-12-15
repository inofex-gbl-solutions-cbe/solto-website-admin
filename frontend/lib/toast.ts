// Tiny event bus for the admin's top-right pop-ups. Safe to import anywhere; does nothing on the server.
export type ToastKind = 'success' | 'error' | 'delete' | 'info';
export function toast(kind: ToastKind, message: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('admin-toast', { detail: { kind, message } }));
}

const SKIP = [/\/auth\//, /\/notifications\/read/, /preview/, /\/upload/, /\/export/, /\/reports\//, /resend/, /\/dashboard/];
const NOUN: Record<string, string> = { stock: 'Stock', settings: 'Settings', cod: 'Settings', shipping: 'Settings', alerts: 'Settings', site: 'Settings', admin: 'Settings', website: 'Settings', reorder: 'Display order', 'site-banners': 'Website banner', team: 'Team member', pages: 'Page', seo: 'SEO', import: 'Import' };

/** "/admin/products/12" + PUT -> "Product updated successfully", etc. Used by the API client for every admin change. */
export function announce(method: string, path: string, ok: boolean, error?: string) {
  const m = method.toUpperCase();
  if (m === 'GET' || SKIP.some((r) => r.test(path))) return;
  if (!ok) { toast('error', error || 'Something went wrong. Please try again.'); return; }
  const segs = path.split('?')[0].split('/').filter(Boolean).filter((s) => s !== 'admin');
  const named = segs.filter((s) => !/^\d+$/.test(s));
  const raw = (named.length > 1 && m !== 'DELETE' ? named[named.length - 1] : named[0]) || 'item';
  const single = (w: string) => (w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.endsWith('ss') || w.endsWith('us') ? w : w.endsWith('ses') ? w.slice(0, -2) : w.endsWith('s') ? w.slice(0, -1) : w);
  let n = raw.replace(/-/g, ' ');
  // /admin/shipments/5/status -> "Shipment status"
  n = raw === 'status' && named.length > 1 ? `${single(named[0].replace(/-/g, ' '))} status` : NOUN[raw] || single(n);
  n = n.charAt(0).toUpperCase() + n.slice(1);
  const last = segs[segs.length - 1] || '';
  if (m === 'POST' && raw === 'shipment') { toast('success', 'Shipment created successfully'); return; }
  if (m === 'DELETE') toast('delete', `${n} deleted successfully`);
  else if (m === 'POST' && (/^\d+$/.test(last) || segs.length === 1 || named.length === 1)) toast('success', `${n} added successfully`);
  else toast('success', raw === 'import' ? 'Import completed successfully' : `${n} updated successfully`);
}
