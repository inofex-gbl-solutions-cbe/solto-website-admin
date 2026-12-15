import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Download, FileText, Handshake, Package, Truck } from 'lucide-react';
import { pub } from '../../config/site';
import { catKey, pair, useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { BtnGhost, BtnPrimary, CtaBand, Eyebrow, IconTile, SectionHead, Skeleton, TextLink, Wrap } from '../../components/corp/ui';
import ProductCard from '../products/ProductCard';

export default function Home() {
  const { c } = useContent();
  const p = c?.profile;
  // Hero picture: the company profile's hero image, else the first website banner uploaded for this website.
  const [banner, setBanner] = useState('');
  useEffect(() => {
    fetch(pub('/site-banners')).then((r) => (r.ok ? r.json() : [])).then((b: any[]) => setBanner(b?.find((x) => x.mediaType !== 'video')?.media || '')).catch(() => {});
  }, []);
  const heroImg = p?.heroImage || banner;
  const stats = (p?.stats || []).map(pair).slice(0, 4);
  const cats = c?.productCategories || [];
  const allProducts = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT');
  const products = allProducts.filter((o) => o.featured).concat(allProducts.filter((o) => !o.featured)).slice(0, 6);
  const services = (c?.offerings || []).filter((o) => o.kind === 'SERVICE');
  const values = (p?.values || []).map(pair);
  const refs = (c?.projects || []).filter((x) => x.featured).concat((c?.projects || []).filter((x) => !x.featured)).slice(0, 3);
  const count = (name: string) => allProducts.filter((o) => o.category === name).length;

  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-navy text-white">
        {heroImg && <img src={heroImg} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/75 to-navy/30" />
        <div className="bg-grid bg-grid-fade absolute inset-0 -z-10" />
        <div className="glow-red absolute inset-0 -z-10" /><div className="glow-steel absolute inset-0 -z-10" />
        <Wrap className="pb-14 pt-40 sm:pb-20">
          <div className="hero-rise max-w-4xl">
            <Eyebrow dark>{p?.heroEyebrow || 'Construction products · Equipment'}</Eyebrow>
            <h1 className="mt-6 text-[42px] font-semibold leading-[1.03] sm:text-[64px] lg:text-[74px]">{p?.heroTitle || 'Products and equipment that keep every site moving'}</h1>
            {p?.heroText && <p className="mt-7 max-w-2xl text-[17px] leading-relaxed text-white/70 sm:text-[19px]">{p.heroText}</p>}
            <div className="mt-10 flex flex-wrap gap-3"><BtnPrimary to="/products">Explore products</BtnPrimary><BtnGhost to="/enquiry?type=QUOTE" dark>Request a quote</BtnGhost></div>
          </div>
          {/* Quick routes into the three main enquiry types */}
          <div className="mt-16 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:mt-20 sm:grid-cols-3">
            {([
              [Package, 'Product enquiry', 'Ask about a product or specification', '/enquiry?type=PRODUCT'],
              [Truck, 'Bulk & project orders', 'Volume pricing and scheduled supply', '/enquiry?type=BULK'],
              [Handshake, 'Become a dealer', 'Dealer and distributor partnership', '/enquiry?type=DEALER'],
            ] as const).map(([I, t, d, to]) => (
              <Link key={t} to={to} className="group flex items-center gap-4 bg-navy/80 px-6 py-5 backdrop-blur transition hover:bg-navy-2">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-amber"><I size={20} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{t}</span><span className="block text-[13px] text-white/55">{d}</span></span>
                <ArrowRight size={17} className="text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </Link>
            ))}
          </div>
        </Wrap>
      </section>

      {/* CATEGORIES */}
      <section className="py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Product range" title="Everything the site needs, from one brand" text="Browse by category to see products, photos and technical specifications." action={<TextLink to="/products">View catalogue</TextLink>} />
          {!c ? <Skeleton rows={6} /> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cats.map((x, i) => (
                <Link key={x.id} to={`/products?category=${catKey(x)}`} data-reveal style={{ '--d': `${(i % 4) * 70}ms` } as React.CSSProperties}
                  className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-3xl border border-hair bg-white p-7 transition hover:-translate-y-1 hover:border-transparent hover:shadow-[0_30px_60px_-35px_rgba(22,24,28,.5)]">
                  {x.image && <img src={x.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
                  {x.image && <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-ink/30 opacity-0 transition group-hover:opacity-100" />}
                  <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-mist text-ink transition group-hover:bg-brand group-hover:text-white"><Icon name={x.icon} /></span>
                  <div className="relative mt-auto pt-10">
                    <h3 className={`text-[18px] font-semibold leading-snug text-ink transition ${x.image ? 'group-hover:text-white' : ''}`}>{x.name}</h3>
                    {x.summary && <p className={`mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-steel transition ${x.image ? 'group-hover:text-white/70' : ''}`}>{x.summary}</p>}
                    {count(x.name) > 0 && <div className="mt-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand">{count(x.name)} products</div>}
                  </div>
                  <ArrowUpRight size={18} className="absolute right-6 top-7 text-steel/40 transition group-hover:text-brand" />
                </Link>
              ))}
            </div>
          )}
        </Wrap>
      </section>

      {/* FEATURED PRODUCTS */}
      {products.length > 0 && (
        <section className="bg-mist py-24 sm:py-28">
          <Wrap>
            <SectionHead eyebrow="Featured products" title="Built for daily work on site" action={<TextLink to="/products">All products</TextLink>} />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((o) => <ProductCard key={o.id} o={o} />)}</div>
          </Wrap>
        </section>
      )}

      {/* ABOUT + WHY US */}
      <section className="py-24 sm:py-28">
        <Wrap className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div data-reveal>
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-4 text-[32px] font-semibold leading-[1.12] sm:text-[42px]">A construction brand you can build on</h2>
            <p className="mt-6 text-[17px] leading-relaxed text-steel">{p?.overview}</p>
            {stats.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-6">
                {stats.map(([v, l]) => <div key={v + l} className="border-l-2 border-brand pl-4"><div className="font-display text-[28px] font-semibold">{v}</div><div className="text-[13px] text-steel">{l}</div></div>)}
              </div>
            )}
            <div className="mt-9"><TextLink to="/about">About the company</TextLink></div>
          </div>
          <div data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
            <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-steel">Why choose us</div>
            <ul className="mt-5 grid gap-4">
              {values.map(([t, d], i) => (
                <li key={t} className="flex gap-5 rounded-2xl border border-hair p-6 transition hover:border-ink/15 hover:shadow-[0_20px_50px_-40px_rgba(22,24,28,.5)]">
                  <span className="font-display text-[15px] font-semibold text-brand">0{i + 1}</span>
                  <div><h3 className="text-[17px] font-semibold">{t}</h3>{d && <p className="mt-1 text-[14.5px] leading-relaxed text-steel">{d}</p>}</div>
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </section>

      {/* APPLICATIONS */}
      {(c?.industries || []).length > 0 && (
        <section className="relative overflow-hidden bg-navy py-24 text-white sm:py-28">
          <div className="bg-grid absolute inset-0 opacity-60" /><div className="glow-steel absolute inset-0" />
          <Wrap className="relative">
            <SectionHead dark eyebrow="Applications & industries" title="Used on every kind of project" action={<Link to="/industries" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-white/80 hover:text-white">All applications <ArrowRight size={15} /></Link>} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c!.industries.map((x, i) => (
                <div key={x.id} data-reveal style={{ '--d': `${(i % 3) * 80}ms` } as React.CSSProperties} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-white/25 hover:bg-white/[0.06]">
                  <IconTile dark><Icon name={x.icon} /></IconTile>
                  <h3 className="mt-6 text-[19px] font-semibold">{x.name}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{x.summary}</p>
                </div>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* SERVICES */}
      {services.length > 0 && (
        <section className="py-24 sm:py-28">
          <Wrap>
            <SectionHead eyebrow="Support" title="Demonstrations, supply and service" />
            <div className="grid gap-px overflow-hidden rounded-3xl border border-hair bg-hair md:grid-cols-3">
              {services.map((s) => (
                <div key={s.id} data-reveal className="bg-white p-8">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={s.icon} /></span>
                  <h3 className="mt-6 text-[19px] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-steel">{s.summary}</p>
                  {s.highlights.length > 0 && <ul className="mt-4 space-y-1.5">{s.highlights.map((h) => <li key={h} className="flex items-center gap-2 text-[13.5px] text-ink"><Check size={14} className="text-brand" />{h}</li>)}</ul>}
                </div>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* REFERENCES */}
      {refs.length > 0 && (
        <section className="bg-mist py-24 sm:py-28">
          <Wrap>
            <SectionHead eyebrow="Projects & references" title="Where our products are working" action={<TextLink to="/projects">All projects</TextLink>} />
            <div className="grid gap-6 md:grid-cols-3">
              {refs.map((x) => (
                <Link key={x.id} to={`/projects/${x.slug}`} data-reveal className="group overflow-hidden rounded-3xl border border-hair bg-white transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(22,24,28,.45)]">
                  <div className="aspect-[4/3] overflow-hidden bg-navy">{x.image ? <img src={x.image} alt={x.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="bg-grid h-full w-full" />}</div>
                  <div className="p-6"><div className="text-[12px] font-medium uppercase tracking-[0.14em] text-steel">{[x.client, x.industry].filter(Boolean).join(' · ')}</div><h3 className="mt-2 text-[18px] font-semibold">{x.title}</h3><p className="mt-2 line-clamp-2 text-[14px] text-steel">{x.summary}</p></div>
                </Link>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* DOWNLOADS + DEALER */}
      <section className="py-24 sm:py-28">
        <Wrap className="grid gap-6 lg:grid-cols-2">
          <div data-reveal className="flex flex-col rounded-3xl border border-hair p-9 sm:p-11">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-mist text-ink"><FileText size={22} /></span>
            <h3 className="mt-7 text-[26px] font-semibold">Brochures & catalogues</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-steel">Download our product catalogues and specification sheets to share with your team.</p>
            {(c?.downloads || []).length > 0 && <ul className="mt-6 divide-y divide-hair">{c!.downloads.slice(0, 3).map((d) => <li key={d.id}><a href={d.file} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 py-3 text-[14.5px] font-medium hover:text-brand">{d.title}<Download size={16} /></a></li>)}</ul>}
            <div className="mt-auto pt-8"><TextLink to="/downloads">All downloads</TextLink></div>
          </div>
          <div data-reveal className="relative flex flex-col overflow-hidden rounded-3xl bg-brand p-9 text-white sm:p-11">
            <div className="stripe absolute inset-x-0 bottom-0 h-1.5 opacity-80" />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Handshake size={22} /></span>
            <h3 className="mt-7 text-[26px] font-semibold">Become a dealer or distributor</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/80">Grow with a construction brand that backs its partners with training, demonstrations and marketing support.</p>
            <div className="mt-auto pt-8"><Link to="/enquiry?type=DEALER" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14.5px] font-semibold text-ink transition hover:bg-white/90">Apply now <ArrowRight size={16} /></Link></div>
          </div>
        </Wrap>
      </section>

      <CtaBand />
    </>
  );
}
