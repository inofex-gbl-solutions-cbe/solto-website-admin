import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, Download, FileText, MessageSquareText, PlayCircle, Quote } from 'lucide-react';
import { SITE, waLink } from '../../config/site';
import { catKey, productKey, useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, Skeleton, WhatsAppIcon, Wrap } from '../../components/corp/ui';
import { htmlIsEmpty, sanitizeHtml } from '../../lib/html';
import NotFound from '../notfound/NotFound';
import ProductCard from './ProductCard';

/** YouTube / Vimeo link -> embeddable URL; anything else is played as a video file. */
function embed(url: string) {
  const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(url);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = /vimeo\.com\/(\d+)/.exec(url);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return '';
}

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const { c } = useContent();
  const [pic, setPic] = useState(0);
  if (!c) return <Wrap className="pb-24 pt-36"><Skeleton rows={2} /></Wrap>;
  const o = c.offerings.find((x) => x.kind === 'PRODUCT' && productKey(x) === slug);
  if (!o) return <NotFound />;
  const pics = [o.image, ...(o.gallery || [])].filter(Boolean) as string[];
  const specs = (o.specs || []).map((l) => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()]; });
  const cat = c.productCategories.find((x) => x.name === o.category);
  const related = c.offerings.filter((x) => x.kind === 'PRODUCT' && x.id !== o.id && x.category === o.category).slice(0, 3);
  const enq = (type: string) => `/enquiry?type=${type}&product=${encodeURIComponent(o.title)}`;
  const video = o.videoUrl ? embed(o.videoUrl) : '';

  return (
    <>
      <section className="border-b border-hair bg-mist pb-16 pt-32 sm:pt-36">
        <Wrap>
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-[13px] text-steel">
            <Link to="/" className="hover:text-ink">Home</Link><ChevronRight size={13} />
            <Link to="/products" className="hover:text-ink">Products</Link>
            {cat && <><ChevronRight size={13} /><Link to={`/products?category=${catKey(cat)}`} className="hover:text-ink">{cat.name}</Link></>}
            <ChevronRight size={13} /><span className="text-ink">{o.title}</span>
          </nav>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-hair bg-white">
                {pics.length ? <img src={pics[pic]} alt={o.title} className="h-full w-full object-contain" />
                  : <div className="grid h-full w-full place-items-center text-steel/40"><Icon name={o.icon} size={96} strokeWidth={1} /></div>}
              </div>
              {pics.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                  {pics.map((u, i) => <button key={u + i} onClick={() => setPic(i)} className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition ${i === pic ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100'}`}><img src={u} alt="" className="h-full w-full object-cover" /></button>)}
                </div>
              )}
            </div>
            <div className="hero-rise">
              <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand">{o.category || 'Product'}</div>
              <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] sm:text-[46px]">{o.title}</h1>
              {o.model && <div className="mt-2 text-[15px] text-steel">Model {o.model}</div>}
              <p className="mt-6 text-[17px] leading-relaxed text-steel">{o.summary}</p>
              {o.highlights.length > 0 && <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">{o.highlights.map((h) => <li key={h} className="flex items-center gap-2.5 text-[14.5px] font-medium"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand/10 text-brand"><Check size={14} strokeWidth={2.5} /></span>{h}</li>)}</ul>}
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to={enq('QUOTE')} className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[14.5px] font-semibold text-white shadow-[0_10px_30px_-12px_rgba(217,82,11,.8)] transition hover:bg-brand-dark"><Quote size={16} /> Request a quote</Link>
                <Link to={enq('PRODUCT')} className="inline-flex items-center gap-2 rounded-full border border-hair bg-white px-6 py-3 text-[14.5px] font-medium transition hover:border-ink/30"><MessageSquareText size={16} /> Product enquiry</Link>
                {SITE.whatsapp && <a href={waLink(`Hello, I am interested in ${o.title}${o.model ? ` (${o.model})` : ''}.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-[14.5px] font-semibold text-white transition hover:brightness-95"><WhatsAppIcon size={17} /> WhatsApp</a>}
              </div>
              {o.brochure && <a href={o.brochure} target="_blank" rel="noreferrer" className="mt-6 flex items-center gap-4 rounded-2xl border border-hair bg-white p-4 transition hover:border-ink/20"><span className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-600"><FileText size={20} /></span><span className="flex-1"><span className="block text-[14.5px] font-semibold">Product brochure</span><span className="block text-[12.5px] text-steel">PDF, specifications and details</span></span><Download size={18} className="text-steel" /></a>}
            </div>
          </div>
        </Wrap>
      </section>

      <section className="py-20 sm:py-24">
        <Wrap className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="space-y-14">
            {specs.length > 0 && (
              <div data-reveal>
                <h2 className="text-[26px] font-semibold">Technical specifications</h2>
                <div className="mt-6 overflow-hidden rounded-2xl border border-hair">
                  <table className="w-full text-[14.5px]"><tbody>
                    {specs.map(([k, v], i) => <tr key={k + i} className={i % 2 ? 'bg-white' : 'bg-mist/60'}><th scope="row" className="w-1/2 px-5 py-3.5 text-left font-medium text-steel">{k}</th><td className="px-5 py-3.5 font-semibold text-ink">{v}</td></tr>)}
                  </tbody></table>
                </div>
              </div>
            )}
            {!htmlIsEmpty(o.body) && <div data-reveal><h2 className="text-[26px] font-semibold">Description</h2><div className="prose-corp mt-5" dangerouslySetInnerHTML={{ __html: sanitizeHtml(o.body || '') }} /></div>}
            {o.videoUrl && (
              <div data-reveal>
                <h2 className="flex items-center gap-2.5 text-[26px] font-semibold"><PlayCircle className="text-brand" /> Product demonstration</h2>
                <div className="mt-6 aspect-video overflow-hidden rounded-2xl bg-ink">
                  {video ? <iframe src={video} title={`${o.title} demonstration`} className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
                    : <video src={o.videoUrl} controls preload="metadata" className="h-full w-full" />}
                </div>
              </div>
            )}
          </div>
          <div className="space-y-6">
            {o.applications.length > 0 && (
              <div data-reveal className="rounded-3xl bg-navy p-8 text-white">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/50">Applications</h3>
                <ul className="mt-5 space-y-3">{o.applications.map((a) => <li key={a} className="flex items-start gap-3 text-[15px]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />{a}</li>)}</ul>
              </div>
            )}
            {o.benefits.length > 0 && (
              <div data-reveal className="rounded-3xl border border-hair p-8">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-steel">Benefits</h3>
                <ul className="mt-5 space-y-3">{o.benefits.map((b) => <li key={b} className="flex items-start gap-3 text-[15px] font-medium"><Check size={18} className="mt-0.5 shrink-0 text-brand" />{b}</li>)}</ul>
              </div>
            )}
            <div data-reveal className="rounded-3xl border border-hair bg-mist p-8">
              <h3 className="text-[19px] font-semibold">Buying in volume?</h3>
              <p className="mt-2 text-[14.5px] text-steel">Get project pricing and scheduled deliveries for bulk orders.</p>
              <Link to={enq('BULK')} className="mt-5 inline-flex items-center gap-2 text-[14.5px] font-semibold text-brand hover:text-brand-dark">Bulk order enquiry →</Link>
            </div>
          </div>
        </Wrap>
      </section>

      {related.length > 0 && (
        <section className="bg-mist py-20 sm:py-24">
          <Wrap>
            <h2 className="mb-10 text-[28px] font-semibold">More in {o.category}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <ProductCard key={x.id} o={x} />)}</div>
          </Wrap>
        </section>
      )}
      <CtaBand />
    </>
  );
}
