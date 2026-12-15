import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SITE, pub } from '../../config/site';
import { useContent } from '../../lib/content';
import { Field, inputCls } from '../../components/corp/Field';
import { PageHero, Wrap } from '../../components/corp/ui';

const blank = { name: '', email: '', phone: '', company: '', subject: '', message: '', website: '' };

export default function Contact() {
  const { c } = useContent();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ ...blank, subject: params.get('subject') || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fail, setFail] = useState('');
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: '' })); };
  const subjects = ['General enquiry', ...(c?.capabilities || []).map((x) => x.title), ...(c?.offerings || []).filter((o) => o.kind === 'PRODUCT').map((o) => o.title), 'Supplier / partnership'];
  const map = encodeURIComponent(c?.profile?.mapQuery || SITE.address);

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail('');
    if (form.website) return;
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (!form.subject.trim()) er.subject = 'Choose a subject';
    if (form.message.trim().length < 5) er.message = 'Tell us a little about your requirement';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const message = form.company.trim() ? `Company: ${form.company.trim()}\n\n${form.message.trim()}` : form.message.trim();
      const r = await fetch(pub('/enquiries'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), subject: form.subject.trim(), message }) });
      if (!r.ok) throw new Error();
      setDone(true); setForm(blank);
    } catch { setFail(`We could not send your enquiry. Please try again${SITE.email ? ` or email ${SITE.email}` : ''}.`); }
    finally { setBusy(false); }
  }

  const details = [
    [MapPin, 'Address', SITE.address, ''],
    SITE.phone && [Phone, 'Phone', SITE.phone, SITE.phoneHref],
    SITE.email && [Mail, 'Email', SITE.email, `mailto:${SITE.email}`],
    [Clock, 'Business hours', 'Monday to Saturday, 9:00 am to 6:00 pm IST', ''],
  ].filter(Boolean) as [any, string, string, string][];

  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to our engineering team" crumbs={[['Contact']]} text="Business enquiries, requests for quotation and partnership proposals. We usually respond within one working day." />
      <section className="py-20 sm:py-24">
        <Wrap className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div data-reveal>
            <h2 className="text-[26px] font-semibold">Contact details</h2>
            <ul className="mt-8 space-y-4">
              {details.map(([I, l, v, href]) => (
                <li key={l} className="flex gap-4 rounded-2xl border border-hair p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-white"><I size={19} strokeWidth={1.7} /></span>
                  <div><div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-steel">{l}</div>{href ? <a href={href} className="mt-1 block text-[15.5px] font-medium text-ink hover:text-brand">{v}</a> : <div className="mt-1 text-[15.5px] font-medium text-ink">{v}</div>}</div>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="rounded-[28px] border border-hair p-7 shadow-[0_30px_80px_-50px_rgba(10,18,32,.4)] sm:p-10">
            {done ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>
                <h2 className="mt-6 text-[26px] font-semibold">Thank you, your enquiry is with us</h2>
                <p className="mx-auto mt-3 max-w-md text-steel">Our team will contact you shortly. A confirmation has been sent to your email.</p>
                <button onClick={() => setDone(false)} className="mt-8 rounded-full border border-hair px-6 py-3 text-[14px] font-medium hover:border-ink/30">Send another enquiry</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="text-[26px] font-semibold">Business enquiry</h2>
                <p className="mt-2 text-[14.5px] text-steel">Fields marked <span className="text-brand">*</span> are required.</p>
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" required error={errors.name}><input className={inputCls(!!errors.name)} value={form.name} onChange={set('name')} autoComplete="name" /></Field>
                  <Field label="Company / organisation"><input className={inputCls()} value={form.company} onChange={set('company')} autoComplete="organization" /></Field>
                  <Field label="Email" required error={errors.email}><input type="email" className={inputCls(!!errors.email)} value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                  <Field label="Phone" required error={errors.phone}><input type="tel" className={inputCls(!!errors.phone)} value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                  <Field label="Subject" required error={errors.subject} full>
                    <select className={inputCls(!!errors.subject)} value={form.subject} onChange={set('subject')}>
                      <option value="">Choose a subject</option>
                      {[...new Set([form.subject, ...subjects].filter(Boolean))].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Your requirement" required error={errors.message} full><textarea rows={5} className={inputCls(!!errors.message)} value={form.message} onChange={set('message')} placeholder="Describe the part, machine or service you need, quantities and timelines." /></Field>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden />
                </div>
                {fail && <div className="shake mt-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] font-medium text-brand">{fail}</div>}
                <button disabled={busy} className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(211,42,27,.8)] transition hover:bg-brand-dark disabled:opacity-60"><Send size={16} />{busy ? 'Sending…' : 'Send enquiry'}</button>
              </form>
            )}
          </div>
        </Wrap>
      </section>
      <section className="pb-24">
        <Wrap>
          <div data-reveal className="overflow-hidden rounded-[28px] border border-hair">
            <iframe title="Location map" src={`https://www.google.com/maps?q=${map}&output=embed`} className="h-[440px] w-full grayscale-[35%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </Wrap>
      </section>
    </>
  );
}
