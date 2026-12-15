'use client';
import { useEffect, useState } from 'react';
import { ExternalLink, Globe, Pencil, Plus } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Empty, ErrorNote, L, Loading, Modal, PageHeader, Toggle, useCan } from '@/components/admin/kit';
import { toast } from '@/lib/toast';
import { Mark, type WorkspaceRow } from '@/components/admin/WorkspaceSwitcher';

type W = { id: number; key: string; name: string; websiteUrl?: string; sortOrder: number; active: boolean };

/** Websites run from this admin. Each workspace keeps its own jobs, applications, enquiries, banners, branding and content;
 *  a website picks its workspace with its key (VITE_SITE_KEY). */
export default function Workspaces() {
  const can = useCan();
  const [rows, setRows] = useState<W[] | null>(null);
  const [form, setForm] = useState<any>(null);
  const [err, setErr] = useState('');
  // logos come from each workspace's Website branding
  const [brands, setBrands] = useState<Record<number, WorkspaceRow>>({});
  const load = () => {
    adminApi('/admin/workspaces').then(setRows).catch((e) => setErr(e.message));
    adminApi<{ items: WorkspaceRow[] }>('/admin/workspaces/mine').then((m) => setBrands(Object.fromEntries(m.items.map((x) => [x.id, x])))).catch(() => {});
  };
  useEffect(() => { load(); }, []);
  // "Create workspace" in the sidebar switcher lands here with ?new=1
  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new') === '1' && can('workspaces', 'create')) {
      setForm({ key: '', name: '', websiteUrl: '', sortOrder: 1, active: true });
      window.history.replaceState(null, '', '/admin/workspaces');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    try {
      if (form.id) await adminApi(`/admin/workspaces/${form.id}`, { method: 'PUT', body: form });
      else await adminApi('/admin/workspaces', { body: form });
      toast('success', 'Workspace saved'); setForm(null); load();
    } catch (x: any) { setErr(x.message); }
  }
  const set = async (w: W, patch: Partial<W>) => { try { await adminApi(`/admin/workspaces/${w.id}`, { method: 'PUT', body: patch }); load(); } catch (x: any) { toast('error', x.message); } };

  return (
    <div>
      <PageHeader title="Workspaces" sub="Each website run from this admin is a workspace with its own jobs, applications, enquiries, banners, branding and content. Switch between them from the top bar.">
        {can('workspaces', 'create') && <button className="btn-primary" onClick={() => { setErr(''); setForm({ key: '', name: '', websiteUrl: '', sortOrder: (rows?.length || 0) + 1, active: true }); }}><Plus size={16} /> Add workspace</button>}
      </PageHeader>
      <ErrorNote msg={form ? '' : err} />
      {!rows ? <Loading /> : rows.length === 0 ? <Empty /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((w) => (
            <div key={w.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <Mark w={brands[w.id] || w} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900">{w.name}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><Globe size={12} />{w.websiteUrl || 'No website link yet'}</div>
                </div>
                <Toggle checked={w.active} disabled={!can('workspaces', 'edit')} onChange={(v) => set(w, { active: v })} />
              </div>
              <div className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
                Website key <code className="ml-1 rounded bg-white px-1.5 py-0.5 font-mono text-[12px] text-slate-900 ring-1 ring-slate-200">{w.key}</code>
                <span className="mt-1 block">{w.id === 1 ? 'Default workspace: a website with no key uses this one.' : <>Set <code className="font-mono">VITE_SITE_KEY={w.key}</code> on that website.</>}</span>
              </div>
              <div className="mt-4 flex gap-2">
                {can('workspaces', 'edit') && <button className="btn-outline btn-sm" onClick={() => { setErr(''); setForm({ ...w }); }}><Pencil size={13} /> Edit</button>}
                {w.websiteUrl && <a className="btn-outline btn-sm" href={w.websiteUrl} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Open website</a>}
              </div>
            </div>
          ))}
        </div>
      )}
      {form && (
        <Modal title={form.id ? 'Edit workspace' : 'Add workspace'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-4">
            <div><L>Name *</L><input required className="input" placeholder="e.g. Defence Website" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><L>Website key *</L><input required disabled={!!form.id} className="input font-mono disabled:bg-slate-50" placeholder="e.g. defence" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} /><p className="mt-1 text-xs text-slate-400">Lower-case letters, numbers and dashes. Cannot change later.</p></div>
            <div><L>Website link</L><input className="input" placeholder="https://..." value={form.websiteUrl || ''} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} /></div>
            <div><L>Display order</L><input type="number" className="input" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: +e.target.value })} /></div>
            <ErrorNote msg={err} />
            <div className="flex gap-2"><button className="btn-primary">{form.id ? 'Save' : 'Create workspace'}</button><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
