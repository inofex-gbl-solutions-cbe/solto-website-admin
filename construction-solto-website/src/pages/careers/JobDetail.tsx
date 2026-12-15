import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarDays, CheckCircle2, Clock, FileUp, IndianRupee, MapPin, Users } from 'lucide-react';
import { SITE, pub } from '../../config/site';
import { looksLikeHtml, sanitizeHtml } from '../../lib/html';
import { Field, inputCls } from '../../components/corp/Field';
import { Empty, PageHero, Skeleton, Wrap } from '../../components/corp/ui';
import type { ApiJob } from './Careers';

const initial = { fullName: '', email: '', phone: '', totalExperience: '', currentCtc: '', expectedCtc: '', noticePeriod: '', portfolioLink: '', coverNote: '', website: '' };
const MAX = 5 * 1024 * 1024;
const okFile = (f: File) => /\.(pdf|docx?)$/i.test(f.name);

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState<ApiJob | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [portfolio, setPortfolio] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fail, setFail] = useState('');
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setState('loading');
    fetch(pub(`/jobs/${id}`)).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setJob(j); setState('ready'); }).catch(() => setState('missing'));
  }, [id]);

  const set = (k: keyof typeof initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value;
    setForm((f) => ({ ...f, [k]: v })); setErrors((x) => ({ ...x, [k]: '' }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail('');
    if (form.website) return;
    const er: Record<string, string> = {};
    if (!form.fullName.trim()) er.fullName = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^\d{10}$/.test(form.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (!form.totalExperience.trim()) er.totalExperience = 'Required';
    if (!form.noticePeriod.trim()) er.noticePeriod = 'Required';
    if (!form.currentCtc.trim()) er.currentCtc = 'Required';
    if (!form.expectedCtc.trim()) er.expectedCtc = 'Required';
    if (!file) er.resume = 'Attach your resume (PDF, DOC or DOCX)';
    else if (file.size > MAX) er.resume = 'Resume must be 5 MB or smaller';
    else if (!okFile(file)) er.resume = 'Only PDF, DOC or DOCX files are accepted';
    if (portfolio && (portfolio.size > MAX || !okFile(portfolio))) er.portfolio = 'PDF, DOC or DOCX up to 5 MB';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const fd = new FormData();
      (['fullName', 'email', 'phone', 'totalExperience', 'currentCtc', 'expectedCtc', 'noticePeriod', 'portfolioLink', 'coverNote'] as const).forEach((k) => form[k].trim() && fd.append(k, form[k].trim()));
      fd.append('resume', file as File);
      if (portfolio) fd.append('portfolio', portfolio);
      const r = await fetch(pub(`/jobs/${id}/apply`), { method: 'POST', body: fd });
      if (!r.ok) { const m = await r.json().then((j) => (Array.isArray(j?.message) ? j.message.join(', ') : j?.message)).catch(() => ''); throw new Error(m || ''); }
      setDone(true); setForm(initial); setFile(null); setPortfolio(null);
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (x: any) { setFail(`${x?.message ? x.message + '. ' : ''}We could not submit your application. Please try again${SITE.email ? ` or email your CV to ${SITE.email}` : ''}.`); }
    finally { setBusy(false); }
  }

  if (state === 'loading') return <><PageHero title="Careers" crumbs={[['Careers', '/careers']]} /><Wrap className="py-20"><Skeleton rows={2} /></Wrap></>;
  if (state === 'missing' || !job) return <><PageHero title="Position closed" crumbs={[['Careers', '/careers']]} /><Wrap className="py-20"><Empty title="This position is no longer open" text="See our current vacancies on the careers page." /><div className="mt-8 text-center"><Link to="/careers" className="font-medium text-brand">View open positions</Link></div></Wrap></>;

  const facts = [[Briefcase, 'Department', job.department], [MapPin, 'Location', job.location], [Clock, 'Job type', job.jobType], [Users, 'Experience', job.experience],
    [IndianRupee, 'Salary', job.salaryRange], [CalendarDays, 'Apply by', job.lastDate ? new Date(job.lastDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '']].filter(([, , v]) => v) as [any, string, string][];
  const fileBox = (f: File | null, setF: (x: File | null) => void, key: string, label: string, req?: boolean) => (
    <Field label={label} required={req} error={errors[key]} full>
      <label className={`flex cursor-pointer items-center gap-4 rounded-xl border border-dashed px-5 py-4 transition hover:border-ink/30 ${errors[key] ? 'border-brand/60' : 'border-hair'}`}>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-ink"><FileUp size={19} /></span>
        <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] font-medium text-ink">{f ? f.name : 'Choose a file'}</span><span className="block text-[12.5px] text-steel">PDF, DOC or DOCX, up to 5 MB</span></span>
        <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => { setF(e.target.files?.[0] || null); setErrors((x) => ({ ...x, [key]: '' })); }} />
      </label>
    </Field>
  );

  return (
    <>
      <PageHero eyebrow={job.department || 'Careers'} title={job.title} crumbs={[['Careers', '/careers'], [job.title]]} />
      <section className="py-16 sm:py-20">
        <Wrap className="grid gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div data-reveal>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-hair bg-hair sm:grid-cols-2">
              {facts.map(([I, l, v]) => <div key={l} className="flex items-center gap-3.5 bg-white px-5 py-4"><I size={18} className="text-brand" strokeWidth={1.7} /><div><div className="text-[11.5px] uppercase tracking-[0.14em] text-steel">{l}</div><div className="text-[15px] font-medium">{v}</div></div></div>)}
            </div>
            {job.skills && job.skills.length > 0 && <div className="mt-8"><h2 className="text-[18px] font-semibold">Skills</h2><div className="mt-3 flex flex-wrap gap-2">{job.skills.map((s) => <span key={s} className="rounded-full bg-mist px-3.5 py-1.5 text-[13px] font-medium">{s}</span>)}</div></div>}
            {job.description && <div className="mt-8"><h2 className="mb-3 text-[18px] font-semibold">About the role</h2>{looksLikeHtml(job.description) ? <div className="prose-corp" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description) }} /> : <div className="prose-corp whitespace-pre-line">{job.description}</div>}</div>}
            <Link to="/careers" className="mt-10 inline-flex items-center gap-2 text-[14px] font-medium text-steel hover:text-ink"><ArrowLeft size={15} /> All positions</Link>
          </div>
          <div ref={top} className="scroll-mt-28">
            <div data-reveal className="rounded-[28px] border border-hair p-7 shadow-[0_30px_80px_-50px_rgba(22,24,28,.4)] sm:p-9 lg:sticky lg:top-28">
              {done ? (
                <div className="py-8 text-center">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>
                  <h2 className="mt-6 text-[24px] font-semibold">Application received</h2>
                  <p className="mx-auto mt-3 max-w-sm text-steel">Thank you for applying for {job.title}. Our HR team will review your profile and get in touch.</p>
                  <Link to="/careers" className="mt-8 inline-flex rounded-full border border-hair px-6 py-3 text-[14px] font-medium hover:border-ink/30">See other positions</Link>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <h2 className="text-[24px] font-semibold">Apply for this position</h2>
                  <p className="mt-1.5 text-[14px] text-steel">Fields marked <span className="text-brand">*</span> are required.</p>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <Field label="Full name" required error={errors.fullName} full><input className={inputCls(!!errors.fullName)} value={form.fullName} onChange={set('fullName')} autoComplete="name" /></Field>
                    <Field label="Email" required error={errors.email}><input type="email" className={inputCls(!!errors.email)} value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                    <Field label="Mobile number" required error={errors.phone}><input inputMode="numeric" className={inputCls(!!errors.phone)} value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" /></Field>
                    <Field label="Total experience" required error={errors.totalExperience}><input className={inputCls(!!errors.totalExperience)} value={form.totalExperience} onChange={set('totalExperience')} placeholder="e.g. 3 years" /></Field>
                    <Field label="Notice period" required error={errors.noticePeriod}><input className={inputCls(!!errors.noticePeriod)} value={form.noticePeriod} onChange={set('noticePeriod')} placeholder="e.g. 30 days" /></Field>
                    <Field label="Current salary" required error={errors.currentCtc}><input className={inputCls(!!errors.currentCtc)} value={form.currentCtc} onChange={set('currentCtc')} placeholder="e.g. 4.5 LPA" /></Field>
                    <Field label="Expected salary" required error={errors.expectedCtc}><input className={inputCls(!!errors.expectedCtc)} value={form.expectedCtc} onChange={set('expectedCtc')} placeholder="e.g. 6 LPA" /></Field>
                    {fileBox(file, setFile, 'resume', 'Resume', true)}
                    {fileBox(portfolio, setPortfolio, 'portfolio', 'Portfolio (optional)')}
                    <Field label="Portfolio link (optional)" full><input className={inputCls()} value={form.portfolioLink} onChange={set('portfolioLink')} placeholder="https://" /></Field>
                    <Field label="Cover note (optional)" full><textarea rows={4} className={inputCls()} value={form.coverNote} onChange={set('coverNote')} /></Field>
                    <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden />
                  </div>
                  {fail && <div className="shake mt-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] font-medium text-brand">{fail}</div>}
                  <button disabled={busy} className="mt-7 w-full rounded-full bg-brand py-3.5 text-[15px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(217,82,11,.8)] transition hover:bg-brand-dark disabled:opacity-60">{busy ? 'Submitting…' : 'Submit application'}</button>
                </form>
              )}
            </div>
          </div>
        </Wrap>
      </section>
    </>
  );
}
