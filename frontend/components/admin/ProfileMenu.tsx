'use client';
import PasswordInput from '../PasswordInput';
import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronUp, Crop, KeyRound, LogOut, Trash2, UserCog } from 'lucide-react';
import { adminApi, img, setToken } from '@/lib/api';
import { askCrop, askCropUrl, canCropUrl } from '@/lib/crop';
import { ErrorNote, Modal, L } from './kit';

/** Round profile photo, or the first letter of the name when there is no photo. */
export function Avatar({ user, size }: { user: any; size: number }) {
  const s = { width: size, height: size };
  // a photo whose file is missing falls back to the initial instead of a broken-image icon
  const [failed, setFailed] = useState<string | null>(null);
  return user.photo && failed !== user.photo
    ? <img src={img(user.photo)} alt="" style={s} onError={() => setFailed(user.photo)} className="shrink-0 rounded-full object-cover" />
    : <div style={{ ...s, fontSize: size * 0.4 }} className="grid shrink-0 place-items-center rounded-full bg-brand font-bold text-white">{(user.name || '?')[0].toUpperCase()}</div>;
}

/** Account card at the bottom of the sidebar: edit profile, change password, log out. */
export default function ProfileMenu({ user, onUser, onLogout }: { user: any; onUser: (u: any) => void; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState<'profile' | 'password' | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  // Settings > Your profile / Login & security open these same forms
  useEffect(() => {
    const prof = () => setModal('profile'), pass = () => setModal('password');
    window.addEventListener('open-profile', prof); window.addEventListener('open-password', pass);
    return () => { window.removeEventListener('open-profile', prof); window.removeEventListener('open-password', pass); };
  }, []);

  return (
    <div className="relative border-t border-black/[0.06] p-3" ref={ref}>
      {open && (
        <div className="absolute bottom-[calc(100%-4px)] left-3 right-3 z-20 overflow-hidden rounded-xl border border-line bg-white p-1 shadow-xl">
          <div className="border-b border-line px-3 py-2"><div className="truncate text-sm font-medium">{user.name}</div><div className="truncate text-xs text-muted">{user.email}</div></div>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50" onClick={() => { setModal('profile'); setOpen(false); }}><UserCog size={15} /> My profile</button>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50" onClick={() => { setModal('password'); setOpen(false); }}><KeyRound size={15} /> Change password</button>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50" onClick={onLogout}><LogOut size={15} /> Log out</button>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 rounded-xl bg-neutral-50 p-2 text-left ring-1 ring-black/[0.05] transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25" aria-haspopup="menu" aria-expanded={open}>
        <Avatar user={user} size={36} />
        <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{user.name}</div><div className="truncate text-xs text-muted">{user.role?.name}</div></div>
        <ChevronUp size={16} className={`text-muted transition ${open ? '' : 'rotate-180'}`} />
      </button>
      {modal === 'profile' && <ProfileForm user={user} onClose={() => setModal(null)} onSaved={onUser} />}
      {modal === 'password' && <PasswordForm onClose={() => setModal(null)} />}
    </div>
  );
}

function ProfileForm({ user, onClose, onSaved }: { user: any; onClose: () => void; onSaved: (u: any) => void }) {
  const [name, setName] = useState(user.name);
  const [mobile, setMobile] = useState(user.mobile || '');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setOk(false);
    try { onSaved(await adminApi('/admin/auth/profile', { method: 'PUT', body: { name, mobile } })); setOk(true); } catch (x: any) { setErr(x.message); }
  }
  const cropOpts = { round: true, title: 'Crop your new profile picture', maxSide: 640 };
  async function photo(picked?: File | null) {
    if (!picked) return;
    setErr(''); setOk(false);
    if (!/^image\/(png|jpe?g|webp)$/.test(picked.type)) return setErr('Choose a PNG, JPG or WebP image');
    if (picked.size > 20 * 1024 * 1024) return setErr('The photo must be 20 MB or smaller');
    const file = await askCrop(picked, cropOpts);
    if (file) await send(file);
  }
  async function adjust() {
    setErr(''); setOk(false); setBusy(true);
    try { const file = await askCropUrl(user.photo, cropOpts); if (file) await send(file); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  async function send(file: File) {
    const f = new FormData(); f.append('photo', file);
    setBusy(true);
    try { onSaved(await adminApi('/admin/auth/photo', { form: f })); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  async function removePhoto() {
    setErr(''); setBusy(true);
    try { onSaved(await adminApi('/admin/auth/photo/remove', { method: 'POST' })); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <Modal title="My profile" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        <div className="flex items-center gap-4">
          <Avatar user={user} size={72} />
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { photo(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" disabled={busy} className="btn-outline btn-sm" onClick={() => fileRef.current?.click()}><Camera size={14} /> {busy ? 'Uploading…' : user.photo ? 'Change photo' : 'Upload photo'}</button>
            {canCropUrl(user.photo) && <button type="button" disabled={busy} className="btn-outline btn-sm" onClick={adjust}><Crop size={14} /> Adjust</button>}
            {user.photo && <button type="button" disabled={busy} className="btn-outline btn-sm text-red-600" onClick={removePhoto}><Trash2 size={14} /> Remove</button>}
            <p className="w-full text-xs text-muted">PNG, JPG or WebP, up to 20 MB. You can move and zoom it before saving.</p>
          </div>
        </div>
        <div><L>Email (sign-in)</L><input disabled className="input bg-gray-50" value={user.email} /></div>
        <div><L>Role</L><input disabled className="input bg-gray-50" value={user.role?.name || ''} /></div>
        <div><L>Full name *</L><input required minLength={2} className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><L>Mobile (for WhatsApp alerts)</L><input className="input" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 98xxx xxxxx" /></div>
        <ErrorNote msg={err} />{ok && <div className="rounded-lg bg-brand-soft px-3 py-2 text-sm text-brand-dark">Profile updated</div>}
        <div className="flex gap-2"><button className="btn-primary">Save changes</button><button type="button" className="btn-outline" onClick={onClose}>Close</button></div>
      </form>
    </Modal>
  );
}

function PasswordForm({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ current: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (f.password.length < 8) return setErr('New password must be at least 8 characters');
    if (f.password !== f.confirm) return setErr('New passwords do not match');
    try {
      const r = await adminApi('/admin/auth/password', { method: 'PUT', body: { current: f.current, password: f.password } });
      if (r.token) setToken('admin', r.token); // keep this session; others are signed out
      setOk(true); setF({ current: '', password: '', confirm: '' });
    } catch (x: any) { setErr(x.message); }
  }
  return (
    <Modal title="Change password" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        <div><L>Current password</L><PasswordInput required className="input" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></div>
        <div><L>New password (min 8 characters)</L><PasswordInput required className="input" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <div><L>Confirm new password</L><PasswordInput required className="input" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></div>
        <ErrorNote msg={err} />{ok && <div className="rounded-lg bg-brand-soft px-3 py-2 text-sm text-brand-dark">Password changed. Your other sessions were signed out.</div>}
        <div className="flex gap-2"><button className="btn-primary">Update password</button><button type="button" className="btn-outline" onClick={onClose}>Close</button></div>
      </form>
    </Modal>
  );
}
