'use client';
import { useEffect, useState } from 'react';
import { Check, Eye, Minus, Pencil, Plus, Shield, ShieldCheck, Trash2, Users } from 'lucide-react';
import { askConfirm } from '@/lib/confirm';
import { adminApi } from '@/lib/api';
import { ErrorNote, Loading, Modal, PageHeader, Table, useCan, L } from '@/components/admin/kit';

type Mode = 'view' | 'edit';

/** What each permission row covers, shown in the access matrix. */
const MODULE_LABEL: Record<string, [string, string]> = {
  dashboard: ['Dashboard', 'Overview page and file uploads'],
  banners: ['Website banners', 'Home page slides and default hero video'],
  content: ['Website content', 'Company profile, capabilities, products, industries, projects, leadership, certifications'],
  careers: ['Careers', 'Job openings and applications'],
  enquiries: ['Enquiries', 'Contact and partner form messages'],
  masters: ['Masters', 'Departments, locations, job types'],
  notifications: ['Notifications', 'Bell, alert channels and message log'],
  users: ['Users', 'Admin users and activity log'],
  roles: ['Roles & access', 'Roles and this permission matrix'],
  settings: ['Branding settings', 'Website and admin name, logo, icon'],
  workspaces: ['Workspaces', 'Websites run from this admin (add, rename, switch off)'],
};

export default function Roles() {
  const can = useCan();
  const [roles, setRoles] = useState<any[] | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [meta, setMeta] = useState<{ modules: string[]; actions: string[] }>({ modules: [], actions: [] });
  const [sel, setSel] = useState<any>(null);
  const [mode, setMode] = useState<Mode>('view');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    adminApi('/admin/roles').then(setRoles).catch((e) => setErr(e.message));
    adminApi('/admin/users').then(setUsers).catch(() => {});
  };
  useEffect(() => { load(); adminApi('/admin/roles/meta').then(setMeta).catch(() => {}); /* eslint-disable-next-line */ }, []);

  const has = (r: any, m: string, a: string) => !!r?.isSuper || !!r?.permissions?.[m]?.includes(a);
  const modulesOn = (r: any) => (r.isSuper ? meta.modules.length : meta.modules.filter((m) => (r.permissions?.[m] || []).length > 0).length);
  const userCount = (r: any) => users.filter((u) => u.role?.id === r.id).length;
  const flip = (m: string, a: string) => {
    const cur: string[] = sel.permissions[m] || [];
    setSel({ ...sel, permissions: { ...sel.permissions, [m]: cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a] } });
  };
  const rowAll = (m: string) => {
    const all = meta.actions.every((a) => has(sel, m, a));
    setSel({ ...sel, permissions: { ...sel.permissions, [m]: all ? [] : [...meta.actions] } });
  };
  const open = (r: any, m: Mode) => { setErr(''); setMsg(''); setMode(m); setSel(JSON.parse(JSON.stringify(r))); };

  async function save() {
    setErr(''); setBusy(true);
    try {
      if (sel.id) await adminApi(`/admin/roles/${sel.id}`, { method: 'PUT', body: sel }); else await adminApi('/admin/roles', { body: sel });
      setMsg('Saved. New permissions apply on the next request.'); setSel(null); load();
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function del(r: any) {
    if (!(await askConfirm({ title: 'Delete this role?', message: `The role "${r.name}" will be removed. A role that still has users cannot be deleted.` }))) return;
    try { await adminApi(`/admin/roles/${r.id}`, { method: 'DELETE' }); load(); } catch { /* error pop-up comes from the API client */ }
  }
  if (!roles) return <Loading />;
  const editing = mode === 'edit' && !sel?.isSuper;

  return (
    <div>
      <PageHeader title="Roles & access" sub="Roles decide which modules and actions a user can use. Rules are enforced by the API, not just hidden in the menu.">
        {can('roles', 'create') && <button className="btn-primary" onClick={() => open({ name: '', description: '', permissions: {} }, 'edit')}><Plus size={16} /> Add Role</button>}
      </PageHeader>
      {msg && <div className="mb-3 rounded-lg bg-green-50 p-2.5 text-sm font-medium text-green-700">{msg}</div>}
      <ErrorNote msg={!sel ? err : ''} />

      <div className="card">
        <Table head={['Role', 'Access', 'Users', 'Actions']}>
          {roles.map((r) => (
            <tr key={r.id} className="transition-colors hover:bg-gray-50">
              <td className="td"><div className="flex items-center gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${r.isSuper ? 'bg-black text-white' : 'bg-gray-100 text-neutral-600'}`}>{r.isSuper ? <ShieldCheck size={18} /> : <Shield size={18} />}</span>
                <div className="min-w-0"><div className="font-semibold">{r.name}</div><div className="max-w-md truncate text-xs text-muted">{r.description || '-'}</div></div>
              </div></td>
              <td className="td">{r.isSuper
                ? <span className="inline-flex rounded-full bg-black px-2.5 py-1 text-xs font-bold text-white">All access</span>
                : <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-neutral-600">{modulesOn(r)} of {meta.modules.length} modules</span>}</td>
              <td className="td"><span className="inline-flex items-center gap-1.5 text-sm"><Users size={14} className="text-muted" />{userCount(r)}</span></td>
              <td className="td"><div className="flex items-center gap-1.5">
                <button className="btn-outline btn-sm" onClick={() => open(r, 'view')}><Eye size={12} /> View</button>
                {!r.isSuper && can('roles', 'edit') && <button className="btn-outline btn-sm" onClick={() => open(r, 'edit')}><Pencil size={12} /> Edit</button>}
                {!r.isSuper && can('roles', 'delete') && <button className="btn-danger btn-sm" aria-label="Delete role" onClick={() => del(r)}><Trash2 size={12} /></button>}
              </div></td>
            </tr>
          ))}
        </Table>
      </div>

      {sel && (
        <Modal title={sel.id ? (editing ? `Edit role: ${sel.name}` : `Role: ${sel.name}`) : 'Add Role'} onClose={() => setSel(null)} wide>
          {editing ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div><L>Role name</L><input className="input" value={sel.name} onChange={(e) => setSel({ ...sel, name: e.target.value })} /></div>
              <div><L>Description</L><input className="input" value={sel.description || ''} onChange={(e) => setSel({ ...sel, description: e.target.value })} /></div>
            </div>
          ) : (
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-gray-50 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-black text-white">{sel.isSuper ? <ShieldCheck size={22} /> : <Shield size={22} />}</span>
              <div className="min-w-0 flex-1"><div className="text-lg font-semibold">{sel.name}</div><div className="text-sm text-muted">{sel.description || 'No description'}</div></div>
              <div className="shrink-0 text-right text-xs text-muted"><div className="text-base font-semibold text-ink">{userCount(sel)}</div>user{userCount(sel) === 1 ? '' : 's'}</div>
            </div>
          )}

          <div className="mt-4 overflow-hidden rounded-xl border border-line">
            <div className="max-h-[48vh] overflow-auto">
              <table className="w-full min-w-[560px]">
                <thead className="sticky top-0 border-b border-slate-900/[0.06] bg-white"><tr><th className="th">Module</th>{meta.actions.map((a) => <th key={a} className="th text-center capitalize">{a}</th>)}{editing && <th className="th text-center">All</th>}</tr></thead>
                <tbody className="divide-y divide-line">
                  {meta.modules.map((m) => (
                    <tr key={m} className="hover:bg-gray-50"><td className="td"><div className="font-medium">{MODULE_LABEL[m]?.[0] || m}</div>{MODULE_LABEL[m] && <div className="text-xs text-muted">{MODULE_LABEL[m][1]}</div>}</td>
                      {meta.actions.map((a) => (
                        <td key={a} className="td text-center">
                          {editing
                            ? <input type="checkbox" className="h-4 w-4 cursor-pointer accent-black" checked={has(sel, m, a)} onChange={() => flip(m, a)} aria-label={`${m} ${a}`} />
                            : has(sel, m, a) ? <span className="mx-auto grid h-6 w-6 place-items-center rounded-full bg-green-100 text-green-700"><Check size={14} strokeWidth={3} /></span> : <Minus size={14} className="mx-auto text-neutral-300" />}
                        </td>
                      ))}
                      {editing && <td className="td text-center"><button type="button" className="text-xs font-semibold text-brand hover:underline" onClick={() => rowAll(m)}>{meta.actions.every((a) => has(sel, m, a)) ? 'Clear' : 'All'}</button></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="flex-1"><ErrorNote msg={err} /></div>
            <button className="btn-outline" onClick={() => setSel(null)}>Close</button>
            {!editing && !sel.isSuper && can('roles', 'edit') && <button className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold" onClick={() => setMode('edit')}><Pencil size={14} /> Edit</button>}
            {editing && <button disabled={busy} className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold" onClick={save}>{busy ? 'Saving...' : 'Save role'}</button>}
          </div>
        </Modal>
      )}
    </div>
  );
}
