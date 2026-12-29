'use client';
import { use, useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { adminApi } from '@/lib/api';
import { ErrorNote, ImageInput, Loading, PageHeader, useCan, L } from '@/components/admin/kit';

const TABS: Record<string, [string, string]> = {
  admin: ['Admin panel', 'Name, logo and tab icon of the admin for this workspace. Leave a field empty to use this workspace\'s website branding.'],
  website: ['Company website', 'Name, logo, tab icon and contact details of the company website. Leave a field empty to keep the website\'s built-in one.'],
};

export default function Settings({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = use(params);
  if (!TABS[tab]) notFound();
  const can = useCan();
  const [s, setS] = useState<any>(null);
  const [err, setErr] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'done'>('');
  useEffect(() => { adminApi('/admin/settings').then(setS).catch((e) => setErr(e.message)); }, []);
  if (!s) return err ? <ErrorNote msg={err} /> : <Loading />;
  const ro = !can('settings', 'edit');
  const g = s[tab];
  const upd = (patch: any) => setS({ ...s, [tab]: { ...g, ...patch } });
  async function save() {
    setErr(''); setState('busy');
    try { setS({ ...s, [tab]: await adminApi(`/admin/settings/${tab}`, { method: 'PUT', body: g }) }); setState('done'); setTimeout(() => setState(''), 1800); window.dispatchEvent(new Event('workspaces-changed')); }
    catch (e: any) { setErr(e.message); setState(''); }
  }
  const text = (k: string, label: string, type = 'text') => (<div><L>{label}</L><input type={type} disabled={ro} className="input" value={g[k] ?? ''} onChange={(e) => upd({ [k]: type === 'number' ? +e.target.value : e.target.value })} /></div>);

  return (
    <div>
      <PageHeader title={TABS[tab][0]} sub={TABS[tab][1]} />
      <div className="card mt-3 w-full p-5">
        {(tab === 'admin' || tab === 'website') && (
          <div className="grid gap-4 sm:grid-cols-2">
            {text('companyName', tab === 'admin' ? 'Name shown in the admin' : 'Company name')}
            {tab === 'website' && text('legalName', 'Legal name (copyright line, e.g. "… Pvt. Ltd.")')}
            <div className="sm:col-span-2"><ImageInput label="Logo" value={g.logo} onChange={(v) => upd({ logo: v })} /><p className="mt-1 text-xs text-muted">{tab === 'admin' ? 'Shown on the admin login page and in the side menu. A wide PNG with a transparent background works best.' : 'Shown in the website header, menu and footer. A wide PNG with a transparent background works best.'}</p></div>
            <div className="sm:col-span-2"><ImageInput aspect={1} label="Favicon (browser tab icon)" value={g.favicon} onChange={(v) => upd({ favicon: v })} /><p className="mt-1 text-xs text-muted">Square PNG or ICO, 256 × 256 px is ideal.</p></div>
            {tab === 'website' && <>{text('email', 'Contact email (shown in emails; default recipient for alerts)')}{text('phone', 'Phone (call button)')}{text('whatsapp', 'WhatsApp number (with country code, e.g. 919876543210)')}<div className="sm:col-span-2">{text('address', 'Address')}</div></>}
          </div>
        )}
        <div className="mt-5 flex items-center gap-3">{!ro && (
          <button className="btn-primary min-w-[140px] justify-center" onClick={save} disabled={state === 'busy'}>
            {state === 'busy' ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : state === 'done' ? <><Check size={16} /> Saved</> : 'Save changes'}
          </button>
        )}<ErrorNote msg={err} /></div>
      </div>
    </div>
  );
}
