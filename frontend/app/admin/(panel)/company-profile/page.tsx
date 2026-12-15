'use client';
import { useEffect, useState } from 'react';
import { ExternalLink, FileText, Home, MapPin, ShieldCheck, Target } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { ErrorNote, ImageInput, L, Loading, PageHeader, useCan } from '@/components/admin/kit';
import { toast } from '@/lib/toast';
import { SITE_URL } from '@/lib/contentIcons';

/** One-per-line lists are stored as arrays. */
const lines = (v: string) => v.split('\n').map((x) => x.trim()).filter(Boolean);

/** Defined outside the page so its inputs keep focus while typing. */
function Section({ icon: Icon, title, sub, children }: any) {
  return (
    <section className="card p-6">
      <div className="mb-5 flex items-start gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-500"><Icon size={17} /></span><div><h3 className="font-semibold text-slate-900">{title}</h3><p className="text-sm text-slate-500">{sub}</p></div></div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function CompanyProfile() {
  const can = useCan();
  const ro = !can('content', 'edit');
  const [p, setP] = useState<any>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { adminApi('/admin/company-profile').then(setP).catch((e) => setErr(e.message)); }, []);
  if (!p) return err ? <ErrorNote msg={err} /> : <Loading />;
  const upd = (patch: any) => setP({ ...p, ...patch });
  async function save() {
    setBusy(true); setErr('');
    try { setP(await adminApi('/admin/company-profile', { method: 'PUT', body: p })); toast('success', 'Company profile saved'); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  const text = (k: string, label: string, ph = '') => <div><L>{label}</L><input disabled={ro} className="input" placeholder={ph} value={p[k] ?? ''} onChange={(e) => upd({ [k]: e.target.value })} /></div>;
  const area = (k: string, label: string, rows = 4, help = '') => <div className="sm:col-span-2"><L>{label}</L><textarea disabled={ro} rows={rows} className="input" value={p[k] ?? ''} onChange={(e) => upd({ [k]: e.target.value })} />{help && <p className="mt-1 text-xs text-slate-400">{help}</p>}</div>;
  const list = (k: string, label: string, help: string, rows = 5) => <div className="sm:col-span-2"><L>{label}</L><textarea disabled={ro} rows={rows} className="input font-mono text-[13px]" value={(p[k] || []).join('\n')} onChange={(e) => upd({ [k]: e.target.value.split('\n') })} onBlur={(e) => upd({ [k]: lines(e.target.value) })} /><p className="mt-1 text-xs text-slate-400">{help}</p></div>;

  return (
    <div className="pb-24">
      <PageHeader title="Company profile" sub="The words on the corporate website: home hero, about, vision and mission, values, key figures, quality policy and map.">
        <a href={SITE_URL} target="_blank" rel="noreferrer" className="btn-outline btn-sm"><ExternalLink size={14} /> View website</a>
      </PageHeader>
      <div className="space-y-5">
        <Section icon={Home} title="Home page hero" sub="The first thing visitors see.">
          {text('heroEyebrow', 'Small line above the title', 'Defence · Aerospace · Industrial')}
          {text('tagline', 'Tagline (footer and page titles)')}
          <div className="sm:col-span-2">{text('heroTitle', 'Hero title')}</div>
          {area('heroText', 'Hero text', 3)}
          <div className="sm:col-span-2"><ImageInput label="Hero background image (optional)" value={p.heroImage} onChange={(v) => upd({ heroImage: v })} /><p className="mt-1 text-xs text-slate-400">Wide photo, 1920 × 1080 px. Without one, the hero uses the dark engineering pattern.</p></div>
        </Section>
        <Section icon={FileText} title="About the company" sub="Company profile and history on the About page.">
          {area('overview', 'Company overview', 5)}
          {area('history', 'Our history', 5, 'Add dated milestones under Website content › History milestones.')}
        </Section>
        <Section icon={Target} title="Vision, mission & values" sub="">
          {area('vision', 'Vision', 3)}
          {area('mission', 'Mission', 3)}
          {list('values', 'Values / key differentiators ("Why choose us")', 'One per line as  Title | description')}
          {list('stats', 'Key figures', 'One per line as  Value | label, e.g.  25+ | Years of engineering', 4)}
        </Section>
        <Section icon={ShieldCheck} title="Quality systems" sub="Shown on the Quality page with the published certifications.">
          {area('qualityPolicy', 'Quality policy', 4)}
          {list('qualityPoints', 'Quality system points', 'One per line', 8)}
        </Section>
        <Section icon={MapPin} title="Location map & links" sub="Phone, email and address come from Company website › Website branding.">
          {text('mapQuery', 'Map location', 'e.g. Solto Innovations, SIDCO Industrial Estate, Coimbatore')}
          {text('linkedin', 'LinkedIn page link')}
          <p className="text-xs text-slate-400 sm:col-span-2">The map searches Google Maps for this text. Leave it empty to use the address.</p>
        </Section>
      </div>
      {!ro && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-900/[0.06] bg-white/90 px-4 py-3 backdrop-blur-md lg:left-64">
          <div className="flex items-center justify-end gap-3"><ErrorNote msg={err} /><button className="btn-primary px-6" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save profile'}</button></div>
        </div>
      )}
    </div>
  );
}
