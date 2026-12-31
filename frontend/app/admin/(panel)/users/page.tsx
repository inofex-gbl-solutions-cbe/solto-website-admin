'use client';
import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy, KeyRound, Plus, Users as UsersIcon, Wand2 } from 'lucide-react';
import PasswordInput from '@/components/PasswordInput';
import { askConfirm } from '@/lib/confirm';
import { img, adminApi, dt } from '@/lib/api';
import { ChannelLogo, GoogleLogo } from '@/components/admin/ChannelLogo';
import { Empty, ErrorNote, Loading, Modal, PageHeader, Pill, RowAction, RowActions, SearchBox, Table, Toggle, useAdmin, useCan, L } from '@/components/admin/kit';

/** Ready-to-send sign-in details for a user. The password is only known right after it was set in this browser tab. */
function credText(u: { name?: string; email: string }, password?: string) {
  const login = typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : '/admin/login';
  return [
    `Hello ${u.name || ''},`.replace(' ,', ','),
    '',
    'Your admin account is ready.',
    `Sign in: ${login}`,
    `Email: ${u.email}`,
    password ? `Password: ${password}` : 'Password: the one shared with you earlier (or use "Forgot password" on the sign-in page to set a new one)',
    '',
    'Please change your password after you sign in.',
  ].join('\n');
}
const mailLink = (u: { name?: string; email: string }, pw?: string) =>
  `mailto:${encodeURIComponent(u.email)}?subject=${encodeURIComponent('Your admin account')}&body=${encodeURIComponent(credText(u, pw))}`;
/** WhatsApp chat with the user's mobile (10-digit Indian numbers get +91); without a mobile, WhatsApp asks whom to send to. */
const waLink = (u: { name?: string; email: string; mobile?: string }, pw?: string) => {
  let d = (u.mobile || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = `91${d}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(credText(u, pw))}`;
};
/** Gmail / WhatsApp logo buttons that open a message with the sign-in details. */
function ShareCreds({ u, pw, big }: { u: { name?: string; email: string; mobile?: string }; pw?: string; big?: boolean }) {
  const cls = big ? 'btn-outline btn-sm shrink-0' : 'grid h-8 w-8 place-items-center rounded-lg transition hover:bg-gray-100';
  return (
    <>
      <a href={mailLink(u, pw)} className={cls} title={`Email sign-in details to ${u.email}`} aria-label="Share by email"><ChannelLogo k="email" size={big ? 15 : 17} />{big && ' Email'}</a>
      <a href={waLink(u, pw)} target="_blank" rel="noreferrer" className={cls} title={u.mobile ? `WhatsApp sign-in details to ${u.mobile}` : 'Share sign-in details on WhatsApp'} aria-label="Share on WhatsApp"><ChannelLogo k="whatsapp" size={big ? 16 : 19} />{big && ' WhatsApp'}</a>
    </>
  );
}

export default function Users() {
  const can = useCan();
  const { user: me } = useAdmin();
  const [users, setUsers] = useState<any[] | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState<any>(null);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  // passwords set in this tab, so the share buttons can include them (never stored anywhere)
  const [pwOf, setPwOf] = useState<Record<number, string>>({});
  const [noteUser, setNoteUser] = useState<any>(null);
  const [g, setG] = useState<any>(null);
  useEffect(() => { adminApi('/admin/users/google-settings').then(setG).catch(() => {}); }, []);
  /** Saves straight away. Turning "existing users only" off needs a default role, so one is picked for you. */
  async function setGoogle(patch: any) {
    const safeRole = roles.find((r) => !r.isSuper)?.id ?? null;
    const body = { ...patch };
    if (patch.existingOnly === false && !g?.defaultRoleId && safeRole) body.defaultRoleId = safeRole;
    try { setG(await adminApi('/admin/users/google-settings', { method: 'PUT', body })); } catch (e: any) { setErr(e.message); }
  }

  const load = () => adminApi(`/admin/users?q=${encodeURIComponent(q)}`).then(setUsers).catch((e) => setErr(e.message));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [q]);
  useEffect(() => { adminApi('/admin/roles').then(setRoles).catch(() => {}); }, []);
  // websites (workspaces) the editor can give access to
  const [spaces, setSpaces] = useState<{ id: number; name: string; websiteUrl?: string; brandName?: string; brandLogo?: string; brandIcon?: string }[]>([]);
  useEffect(() => { adminApi('/admin/workspaces/mine').then((m) => setSpaces(m.items || [])).catch(() => {}); }, []);
  const wsNames = (ids?: number[]) => (!ids?.length ? 'All workspaces' : spaces.filter((w) => ids.includes(w.id)).map((w) => w.name).join(', ') || '-');

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setNote('');
    try {
      if (form.id) await adminApi(`/admin/users/${form.id}`, { method: 'PUT', body: form });
      else {
        const r = await adminApi('/admin/users', { body: { name: form.name, email: form.email, mobile: form.mobile, roleId: form.roleId, active: form.active, password: form.password, workspaceIds: form.workspaceIds || [] } });
        const id = r?.user?.id;
        if (id) setPwOf((m) => ({ ...m, [id]: form.password }));
        setNoteUser({ id, name: form.name, email: form.email, mobile: form.mobile, pw: form.password });
        setNote(`User created. Sign-in: ${form.email}  |  Password: ${form.password}  (share this with them - no email was sent)`);
      }
      setForm(null); load();
    } catch (x: any) { setErr(x.message); }
  }
  const act = async (fn: () => Promise<any>, ok?: (r: any) => string) => { try { const r = await fn(); if (ok) { setNoteUser(null); setNote(ok(r)); } load(); } catch (e: any) { setErr(e.message); } };

  return (
    <div>
      <PageHeader title="Users" sub="Staff who can sign in. Each user has a role that decides which modules they can use.">
        <SearchBox value={q} onChange={setQ} placeholder="Search users" />
        {can('users', 'create') && <button className="btn-primary" onClick={() => { setErr(''); setForm({ name: '', email: '', mobile: '', roleId: roles[0]?.id, active: true, password: '', workspaceIds: [] }); }}><Plus size={16} /> Add User</button>}
      </PageHeader>
      {g && (
        <div className="mb-4 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center gap-3 border-b border-line bg-gray-50 px-5 py-3.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white shadow-sm"><GoogleLogo size={22} /></span>
            <div><div className="font-semibold">Google sign-in for admin</div><div className="text-xs text-muted">Choose who can use the "Continue with Google" button on the admin login page.</div></div>
          </div>
          <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
            <label className={`flex items-start gap-4 p-5 ${can('users', 'edit') ? 'cursor-pointer' : 'opacity-70'}`}>
              <Toggle checked={!!g.enabled} disabled={!can('users', 'edit')} onChange={(v) => setGoogle({ enabled: v })} />
              <span><span className="block text-sm font-semibold">Allow Google sign-in</span><span className="mt-0.5 block text-xs leading-relaxed text-muted">{g.enabled ? 'The Google button is shown on the admin login page.' : 'Turned off: the Google button is hidden and Google logins are refused. Password and OTP still work.'}</span></span>
            </label>
            <label className={`flex items-start gap-4 p-5 ${can('users', 'edit') && g.enabled ? 'cursor-pointer' : 'pointer-events-none opacity-50'}`}>
              <Toggle checked={g.existingOnly !== false} disabled={!can('users', 'edit') || !g.enabled} onChange={(v) => setGoogle({ existingOnly: v })} />
              <span><span className="flex items-center gap-1.5 text-sm font-semibold"><UsersIcon size={14} /> Existing users only</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">{g.existingOnly !== false ? 'ON: only emails already in the list below can sign in with Google. Everyone else is refused.' : 'OFF: anyone with a Google account can sign in. They are added to Users automatically with the role chosen below.'}</span></span>
            </label>
          </div>
          {g.enabled && g.existingOnly === false && (
            <div className="border-t border-amber-200 bg-amber-50 px-5 py-4">
              <div className="flex items-start gap-2 text-xs font-medium text-amber-900"><AlertTriangle size={15} className="mt-px shrink-0" />Anyone with a Google account will be able to open the admin panel. Give new users a role with very limited access.</div>
              <div className="mt-3 max-w-sm"><L>Role for new Google users *</L>
                <select className="input bg-white" disabled={!can('users', 'edit')} value={g.defaultRoleId || ''} onChange={(e) => setGoogle({ defaultRoleId: +e.target.value })}>
                  <option value="" disabled>Choose a role</option>{roles.filter((r) => !r.isSuper).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select></div>
            </div>
          )}
        </div>
      )}
      {note && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-line bg-gray-50 p-3.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-black text-white"><KeyRound size={16} /></span>
          <div className="min-w-0 flex-1"><div className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Share this with the user</div><div className="mt-0.5 break-all text-sm">{note}</div></div>
          {noteUser && <ShareCreds u={noteUser} pw={noteUser.pw} big />}
          <button type="button" className="btn-outline btn-sm shrink-0" onClick={() => { navigator.clipboard?.writeText(noteUser ? credText(noteUser, noteUser.pw) : note.replace(/^[^:]*:\s*/, '')); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}</button>
          <button type="button" aria-label="Dismiss" className="shrink-0 text-neutral-400 hover:text-black" onClick={() => { setNote(''); setNoteUser(null); }}>&times;</button>
        </div>
      )}
      <ErrorNote msg={form ? '' : err} />
      <div className="card">
        {!users ? <Loading /> : users.length === 0 ? <Empty /> : (
          <Table head={['User', 'Role', 'Workspaces', 'Active', 'Last login', 'Actions']}>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="td"><div className="flex items-center gap-3"><div className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft font-semibold text-brand">{u.name[0]}</div><div><div className="font-medium">{u.name}</div><div className="text-xs text-muted">{u.email}</div></div></div></td>
                <td className="td"><Pill tone="brand">{u.role?.name || 'No role'}</Pill></td>
                <td className="td text-xs text-slate-500">{u.role?.isSuper ? 'All workspaces' : wsNames(u.workspaceIds)}</td>
                <td className="td"><Toggle checked={u.active} disabled={!can('users', 'edit') || u.id === me.id} onChange={(v) => act(() => adminApi(`/admin/users/${u.id}`, { method: 'PUT', body: { active: v } }))} /></td>
                <td className="td text-sm text-muted">{u.lastLoginAt ? dt(u.lastLoginAt) : 'Never'}</td>
                <td className="td"><RowActions>
                  <ShareCreds u={u} pw={pwOf[u.id]} />
                  {can('users', 'edit') && <RowAction kind="edit" label="Edit user" onClick={() => { setErr(''); setForm({ id: u.id, name: u.name, email: u.email, mobile: u.mobile || '', roleId: u.role?.id, active: u.active, workspaceIds: u.workspaceIds || [] }); }} />}
                  {can('users', 'edit') && <RowAction kind="key" label="Email a password reset link" onClick={() => act(() => adminApi(`/admin/users/${u.id}/reset-password`, { method: 'POST' }), (r) => (r.link ? `Email is not set up on the server, so no email was sent. Password reset link: ${r.link}` : 'Reset link emailed'))} />}
                  {can('users', 'edit') && u.id !== me.id && <RowAction kind="logout" label="Log out of all devices" onClick={() => act(() => adminApi(`/admin/users/${u.id}/logout`, { method: 'POST' }), () => 'User logged out of all devices')} />}
                  {can('users', 'delete') && u.id !== me.id && <RowAction kind="delete" label="Delete user" onClick={async () => { if (await askConfirm({ title: 'Delete this user?', message: `${u.name} will be removed. Consider switching them off instead if you may need the account again.` })) act(() => adminApi(`/admin/users/${u.id}`, { method: 'DELETE' })); }} />}
                </RowActions></td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      {form && (
        <Modal title={form.id ? 'Edit user' : 'Add New User'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <div><L>Full name *</L><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><L>Work email *</L><input required type="email" disabled={!!form.id} className="input disabled:bg-gray-50" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><L>Mobile (for WhatsApp alerts)</L><input className="input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
            <div><L>Role *</L><select required className="input" value={form.roleId || ''} onChange={(e) => setForm({ ...form, roleId: +e.target.value })}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
            {spaces.length > 1 && (
              <div>
                <L>Workspace access</L>
                <div className="space-y-1.5 rounded-xl border border-slate-200 p-2">
                  {[{ id: 0, name: 'All workspaces', websiteUrl: 'Every website, including ones added later' } as (typeof spaces)[number], ...spaces].map((w) => {
                    const ids: number[] = form.workspaceIds || [];
                    const on = w.id === 0 ? !ids.length : ids.includes(w.id);
                    const flip = () => setForm({ ...form, workspaceIds: w.id === 0 ? [] : on ? ids.filter((x) => x !== w.id) : [...ids, w.id] });
                    // each website's logo (Website branding of that workspace); "All" shows every logo side by side
                    const logos = w.id === 0 ? spaces : [w];
                    return (
                      <label key={w.id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 transition ${on ? 'bg-slate-50' : 'hover:bg-slate-50'}`}>
                        <input type="checkbox" className="h-4 w-4 accent-slate-900" checked={on} onChange={flip} />
                        <span className="flex shrink-0 -space-x-2">
                          {logos.map((x) => {
                            const src = x.brandLogo || x.brandIcon;
                            return (
                              <span key={x.id} className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm" title={x.brandName || x.name}>
                                {src ? <img src={img(src)} alt="" className="h-full w-full object-contain p-1" /> : <span className="text-sm font-semibold text-slate-500">{(x.brandName || x.name)[0]}</span>}
                              </span>
                            );
                          })}
                        </span>
                        <span className="min-w-0"><span className="block text-sm font-medium text-slate-900">{w.id === 0 ? w.name : w.brandName && w.brandName !== w.name ? <>{w.brandName} <span className="font-normal text-slate-400">· {w.name}</span></> : w.name}</span><span className="block truncate text-xs text-slate-400">{w.websiteUrl || ''}</span></span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs text-slate-400">Which websites this person can switch to. Super Admins always see every workspace.</p>
              </div>
            )}
            <label className="flex items-center gap-3 text-sm"><Toggle checked={form.active} onChange={(v) => setForm({ ...form, active: v })} /> Active</label>
            {!form.id && (
              <div>
                <L>Password *</L>
                <div className="flex gap-2">
                  <div className="flex-1"><PasswordInput required minLength={8} className="input" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
                  <button type="button" className="btn-outline shrink-0" title="Generate a strong password" onClick={() => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%'; const a = new Uint32Array(12); crypto.getRandomValues(a); setForm({ ...form, password: Array.from(a, (n) => c[n % c.length]).join('') }); }}><Wand2 size={14} /> Generate</button>
                </div>
                <p className="mt-1 text-xs text-muted">The account is created straight away. No email is sent, so share the password with the user yourself. They can change it after signing in.</p>
              </div>
            )}
            <ErrorNote msg={err} />
            <div className="flex justify-end gap-2 pt-1"><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary">{form.id ? 'Save' : 'Create user'}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
