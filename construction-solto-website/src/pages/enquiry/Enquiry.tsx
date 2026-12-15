import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Handshake, Package, Phone, Quote, Send, Truck } from 'lucide-react';
import { SITE, pub, waLink } from '../../config/site';
import { useContent } from '../../lib/content';
import { Field, inputCls } from '../../components/corp/Field';
import { PageHero, WhatsAppIcon, Wrap } from '../../components/corp/ui';

type Kind = 'PRODUCT' | 'BULK' | 'DEALER' | 'QUOTE';
const KINDS: Record<Kind, { icon: any; label: string; title: string; text: string; message: string; qty?: string; product: boolean }> = {
  PRODUCT: { icon: Package, label: 'Product enquiry', title: 'Ask about a product', text: 'Questions on a product, specification or availability.', message: 'What would you like to know?', product: true },
  BULK: { icon: Truck, label: 'Bulk order', title: 'Bulk & project orders', text: 'Volume pricing and scheduled deliveries for contractors and projects.', message: 'Project details, delivery location and schedule', qty: 'Approximate quantity', product: true },
  DEALER: { icon: Handshake, label: 'Dealer / distributor', title: 'Become a dealer or distributor', text: 'Tell us about your business and the area you cover.', message: 'Your business, current brands, showroom / warehouse and the area you cover', product: false },
  QUOTE: { icon: Quote, label: 'Request a quote', title: 'Request a quotation', text: 'Share products and quantities. We reply with prices and delivery terms.', message: 'Products, specifications, delivery location and timeline', qty: 'Quantity', product: true },
};
const blank = { name: '', email: '', phone: '', company: '', city: '', product: '', quantity: '', message: '', website: '' };

/** One page for the four business enquiry types; ?type= and ?product= preselect them. Each lands in the admin's Enquiries with its type. */
export default function Enquiry() {
  const { c } = useContent();
  const [params, setParams] = useSearchParams();
  const kind = (Object.keys(KINDS).includes(params.get('type') || '') ? params.get('type') : 'PRODUCT') as Kind;
  const K = KINDS[kind];
  const [form, setForm] = useState({ ...blank, product: params.get('product') || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fail, setFail] = useState('');
  useEffect(() => { setErrors({}); setFail(''); }, [kind]);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: '' })); };
  const products = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT').map((o) => o.title);
  const cats = (c?.productCategories || []).map((x) => x.name);
  const choose = (k: Kind) => { const n = new URLSearchParams(params); n.set('type', k); setParams(n, { replace: true }); setDone(false); };

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail('');
    if (form.website) return;
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (kind === 'DEALER' && !form.company.trim()) er.company = 'Enter your business name';
    if ((kind === 'DEALER' || kind === 'BULK') && !form.city.trim()) er.city = 'Enter your city';
    if (K.product && kind !== 'PRODUCT' && !form.product.trim()) er.product = 'Choose or type a product';
    if (K.qty && kind === 'BULK' && !form.quantity.trim()) er.quantity = 'Enter the quantity';
    if (form.message.trim().length < 5) er.message = 'Please add a few details';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const body = {
        type: kind, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), company: form.company.trim() || undefined, city: form.city.trim() || undefined,
        product: K.product ? form.product.trim() || undefined : undefined, quantity: K.qty ? form.quantity.trim() || undefined : undefined,
        subject: `${K.label}${form.product && K.product ? `: ${form.product.trim()}` : ''}`, message: form.message.trim(),
      };
      const r = await fetch(pub('/enquiries'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error();
      setDone(true); setForm(blank);
    } catch { setFail(`We could not send your enquiry. Please try again${SITE.email ? ` or email ${SITE.email}` : ''}.`); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHero eyebrow="Enquiry" title="How can we help?" crumbs={[['Enquiry']]} text="Choose the type of enquiry. Our team usually replies within one working day." />
      <section className="py-16 sm:py-20">
        <Wrap>
          <div role="tablist" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(KINDS) as Kind[]).map((k) => {
              const I = KINDS[k].icon; const on = k === kind;
              return (
                <button key={k} role="tab" aria-selected={on} onClick={() => choose(k)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${on ? 'border-ink bg-ink text-white shadow-[0_20px_40px_-25px_rgba(22,24,28,.7)]' : 'border-hair bg-white hover:border-ink/25'}`}>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${on ? 'bg-brand text-white' : 'bg-mist text-ink'}`}><I size={20} /></span>
                  <span className="text-[15px] font-semibold">{KINDS[k].label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="rounded-[28px] border border-hair p-7 shadow-[0_30px_80px_-50px_rgba(22,24,28,.4)] sm:p-10">
              {done ? (
                <div className="py-10 text-center">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>
                  <h2 className="mt-6 text-[26px] font-semibold">Thank you, we have your {K.label.toLowerCase()}</h2>
                  <p className="mx-auto mt-3 max-w-md text-steel">Our team will contact you shortly. A confirmation has been sent to your email.</p>
                  <button onClick={() => setDone(false)} className="mt-8 rounded-full border border-hair px-6 py-3 text-[14px] font-medium hover:border-ink/30">Send another enquiry</button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate key={kind}>
                  <h2 className="text-[26px] font-semibold">{K.title}</h2>
                  <p className="mt-2 text-[14.5px] text-steel">{K.text} Fields marked <span className="text-brand">*</span> are required.</p>
                  <div className="mt-8 grid gap-5 sm:grid-cols-2">
                    <Field label="Full name" required error={errors.name}><input className={inputCls(!!errors.name)} value={form.name} onChange={set('name')} autoComplete="name" /></Field>
                    <Field label={kind === 'DEALER' ? 'Business name' : 'Company'} required={kind === 'DEALER'} error={errors.company}><input className={inputCls(!!errors.company)} value={form.company} onChange={set('company')} autoComplete="organization" /></Field>
                    <Field label="Email" required error={errors.email}><input type="email" className={inputCls(!!errors.email)} value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                    <Field label="Phone / WhatsApp" required error={errors.phone}><input type="tel" className={inputCls(!!errors.phone)} value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                    <Field label={kind === 'DEALER' ? 'City / territory' : 'City / delivery location'} required={kind === 'DEALER' || kind === 'BULK'} error={errors.city} full={!K.qty && !K.product}>
                      <input className={inputCls(!!errors.city)} value={form.city} onChange={set('city')} autoComplete="address-level2" />
                    </Field>
                    {K.product && (
                      <Field label="Product" required={kind !== 'PRODUCT'} error={errors.product}>
                        <input list="product-list" className={inputCls(!!errors.product)} value={form.product} onChange={set('product')} placeholder="Choose or type a product" />
                        <datalist id="product-list">{[...products, ...cats].map((p) => <option key={p} value={p} />)}</datalist>
                      </Field>
                    )}
                    {K.qty && <Field label={K.qty} required={kind === 'BULK'} error={errors.quantity}><input className={inputCls(!!errors.quantity)} value={form.quantity} onChange={set('quantity')} placeholder="e.g. 20 units" /></Field>}
                    <Field label="Details" required error={errors.message} full><textarea rows={5} className={inputCls(!!errors.message)} value={form.message} onChange={set('message')} placeholder={K.message} /></Field>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden />
                  </div>
                  {fail && <div className="shake mt-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] font-medium text-brand">{fail}</div>}
                  <button disabled={busy} className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-12px_rgba(211,42,27,.8)] transition hover:bg-brand-dark disabled:opacity-60"><Send size={16} />{busy ? 'Sending…' : 'Send enquiry'}</button>
                </form>
              )}
            </div>
            <aside className="space-y-4">
              <div className="rounded-3xl bg-navy p-7 text-white">
                <h3 className="text-[18px] font-semibold">Prefer to talk?</h3>
                <p className="mt-2 text-[14px] text-white/60">Reach our sales team directly.</p>
                <div className="mt-6 grid gap-3">
                  {SITE.whatsapp && <a href={waLink(`Hello, I have a ${K.label.toLowerCase()}.`)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-[14.5px] font-semibold"><WhatsAppIcon size={17} /> Chat on WhatsApp</a>}
                  {SITE.phone && <a href={SITE.phoneHref} className="flex items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-[14.5px] font-medium hover:border-white/50"><Phone size={16} /> {SITE.phone}</a>}
                  {!SITE.whatsapp && !SITE.phone && SITE.email && <a href={`mailto:${SITE.email}`} className="text-center text-[14.5px] underline">{SITE.email}</a>}
                </div>
              </div>
              <div className="rounded-3xl border border-hair p-7 text-[14px] leading-relaxed text-steel">
                <div className="font-semibold text-ink">What happens next</div>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5"><li>We review your requirement.</li><li>A specialist calls or emails you.</li><li>You receive the details or quotation.</li></ol>
              </div>
            </aside>
          </div>
        </Wrap>
      </section>
    </>
  );
}
