'use client';
import { useEffect, useState } from 'react';
import { ExternalLink, Globe, PanelsTopLeft, Pencil, Plus, Unplug } from 'lucide-react';
import { adminApi, img } from '@/lib/api';
import { Empty, ErrorNote, ImageInput, L, Loading, Modal, PageHeader, Toggle, useCan } from '@/components/admin/kit';
import { toast } from '@/lib/toast';

type Brand = { companyName: string; logo: string; favicon: string };
type W = { id: number; key: string; name: string; websiteUrl?: string; sortOrder: number; active: boolean; admin?: Brand; website?: Brand };
const EMPTY: Brand = { companyName: '', logo: '', favicon: '' };

/** Small logo preview; an initial when there is no image. */
function Logo({ src, name, wide }: { src?: string; name: string; wide?: boolean }) {
  return src
    ? <span className={`logo-tile grid h-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-white ${wide ? 'w-24 px-2' : 'w-11'}`}><img src={img(src)} alt="" className="max-h-[78%] max-w-full object-contain" /></span>
    : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-900 text-base font-semibold text-white">{name.trim()[0]?.toUpperCase()}</span>;
}

/** Websites run from this admin. Each workspace keeps its own jobs, applications, enquiries, banners, branding and content;
 *  a website picks its workspace with its key (VITE_SITE_KEY). Its admin and website branding are edited here too. */
export default function Workspaces() {
  const can = useCan();
  const [rows, setRows] = useState<W[] | null>(null);
  const [form, setForm] = useState<any>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => adminApi('/admin/workspaces').then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const blank = () => ({ key: '', name: '', websiteUrl: '', sortOrder: (rows?.length || 0) + 1, active: true, admin: { ...EMPTY }, website: { ...EMPTY } });
  // "Create workspace" in the sidebar switcher lands here with ?new=1
  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new') === '1' && can('workspaces', 'create')) {
      setForm(blank());
      window.history.replaceState(null, '', '/admin/workspaces');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    let url = String(form.websiteUrl || '').trim().replace(/\/+$/, '');
    if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
    try { if (url) new URL(url); } catch { setErr('Enter a valid website link, e.g. https://example.com'); return; }
    const body = { ...form, websiteUrl: url };
    setBusy(true);
    try {
      if (form.id) await adminApi(`/admin/workspaces/${form.id}`, { method: 'PUT', body });
      else await adminApi('/admin/workspaces', { body });
      toast('success', 'Workspace saved'); setForm(null); load();
      window.dispatchEvent(new Event('workspaces-changed')); // side menu logo, tab icon and View website follow at once
    } catch (x: any) { setErr(x.message); }
    finally { setBusy(false); }
  }
  const set = async (w: W, patch: Partial<W>) => { try { await adminApi(`/admin/workspaces/${w.id}`, { method: 'PUT', body: patch }); load(); } catch (x: any) { toast('error', x.message); } };
  const brandFields = (k: 'admin' | 'website', nameLabel: string) => {
    const b = form[k] || EMPTY;
    const upd = (patch: Partial<Brand>) => setForm({ ...form, [k]: { ...b, ...patch } });
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><L>{nameLabel}</L><input className="input" value={b.companyName} onChange={(e) => upd({ companyName: e.target.value })} /></div>
        <div><ImageInput label="Logo" value={b.logo} onChange={(v) => upd({ logo: v })} /><p className="mt-1 text-xs text-slate-400">Wide PNG, transparent background.</p></div>
        <div><ImageInput aspect={1} label="Favicon (browser tab icon)" value={b.favicon} onChange={(v) => upd({ favicon: v })} /><p className="mt-1 text-xs text-slate-400">Square PNG or ICO, 256 × 256 px.</p></div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader title="Workspaces" sub="Each website run from this admin is a workspace with its own jobs, applications, enquiries, banners, branding and content. Set each one's admin logo, website link and website logo here.">
        {can('workspaces', 'create') && <button className="btn-primary" onClick={() => { setErr(''); setForm(blank()); }}><Plus size={16} /> Add workspace</button>}
      </PageHeader>
      <ErrorNote msg={form ? '' : err} />
      {!rows ? <Loading /> : rows.length === 0 ? <Empty /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((w) => {
            const a = w.admin || EMPTY, s = w.website || EMPTY;
            return (
              <div key={w.id} className="card flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <Logo src={s.favicon || s.logo || a.favicon || a.logo} name={w.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900">{s.companyName || w.name}</div>
                    {s.companyName && s.companyName !== w.name && <div className="text-xs text-slate-400">{w.name}</div>}
                    {w.websiteUrl
                      ? <a href={w.websiteUrl} target="_blank" rel="noreferrer" className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 hover:text-slate-800 hover:underline"><Globe size={12} />{w.websiteUrl}</a>
                      : <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11.5px] font-medium text-amber-700"><Unplug size={11} /> Site not connected</div>}
                  </div>
                  <Toggle checked={w.active} disabled={!can('workspaces', 'edit')} onChange={(v) => set(w, { active: v })} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400"><PanelsTopLeft size={12} /> Admin</div>
                    <div className="flex items-center gap-2"><Logo src={a.logo || s.logo} name={w.name} wide />{(a.favicon || s.favicon) && <Logo src={a.favicon || s.favicon} name={w.name} />}</div>
                    <div className="mt-1.5 truncate text-xs text-slate-500">{a.companyName || (a.logo ? '' : 'Uses the website branding')}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400"><Globe size={12} /> Website</div>
                    <div className="flex items-center gap-2"><Logo src={s.logo} name={w.name} wide />{s.favicon && <Logo src={s.favicon} name={w.name} />}</div>
                    <div className="mt-1.5 truncate text-xs text-slate-500">{s.companyName || 'Name not set'}</div>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
                  Website key <code className="ml-1 rounded bg-white px-1.5 py-0.5 font-mono text-[12px] text-slate-900 ring-1 ring-slate-200">{w.key}</code>
                  <span className="mt-1 block">{w.id === 1 ? 'Default workspace: a website with no key uses this one.' : <>Set <code className="font-mono">VITE_SITE_KEY={w.key}</code> on that website.</>}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  {can('workspaces', 'edit') && <button className="btn-outline btn-sm" onClick={() => { setErr(''); setForm({ ...w, admin: { ...EMPTY, ...w.admin }, website: { ...EMPTY, ...w.website } }); }}><Pencil size={13} /> Edit</button>}
                  {w.websiteUrl && <a className="btn-outline btn-sm" href={w.websiteUrl} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Open website</a>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {form && (
        <Modal title={form.id ? 'Edit workspace' : 'Add workspace'} onClose={() => setForm(null)} wide>
          <form onSubmit={save} className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2">
              <div><L>Workspace name *</L><input required className="input" placeholder="e.g. Construction Website" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><L>Website key *</L><input required disabled={!!form.id} className="input font-mono disabled:bg-slate-50" placeholder="e.g. construction" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} /><p className="mt-1 text-xs text-slate-400">Lower-case letters, numbers and dashes. Cannot change later.</p></div>
              <div className="sm:col-span-2"><L>Website link</L><input className="input" placeholder="https://your-website.com" value={form.websiteUrl || ''} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} /><p className="mt-1 text-xs text-slate-400">The top bar&apos;s View website button opens this. Empty = &ldquo;Site not connected&rdquo;. The website can also load its content from the admin once this is set.</p></div>
              <div><L>Display order</L><input type="number" className="input" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: +e.target.value })} /></div>
            </section>

            <section>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900"><PanelsTopLeft size={15} className="text-slate-500" /> Admin branding <span className="font-normal text-slate-400">· this workspace&apos;s admin panel</span></h3>
              {brandFields('admin', 'Name shown in the admin')}
            </section>

            <section>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900"><Globe size={15} className="text-slate-500" /> Website branding <span className="font-normal text-slate-400">· shown on the website</span></h3>
              {brandFields('website', 'Company / brand name')}
            </section>

            <ErrorNote msg={err} />
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : form.id ? 'Save' : 'Create workspace'}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
