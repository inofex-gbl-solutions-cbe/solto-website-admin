import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Download, FileText, Handshake, Layers, Package, Phone, ShieldCheck, Truck } from 'lucide-react';
import { SITE } from '../../config/site';
import { catKey, pair, useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, Logo, Skeleton, Wrap } from '../../components/corp/ui';
import ProductCard from '../products/ProductCard';
import HeroSlider from './HeroSlider';

/** Two-tone section title, as on the engineering website: first words grey, the rest red. */
const Title = ({ grey, red, center = true }: { grey: string; red: string; center?: boolean }) => (
  <h2 data-reveal className={`text-[32px] font-semibold leading-[1.15] sm:text-[45px] ${center ? 'text-center' : ''}`}>
    <span className="text-steel">{grey}</span> <span className="text-brand">{red}</span>
  </h2>
);

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

export default function Home() {
  const { c } = useContent();
  const p = c?.profile;
  const cats = c?.productCategories || [];
  const allProducts = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT');
  const products = allProducts.filter((o) => o.featured).concat(allProducts.filter((o) => !o.featured)).slice(0, 6);
  const services = (c?.offerings || []).filter((o) => o.kind === 'SERVICE');
  const values = (p?.values || []).map(pair);
  const caps = c?.capabilities || [];
  const refs = (c?.projects || []).filter((x) => x.featured).concat((c?.projects || []).filter((x) => !x.featured)).slice(0, 3);
  const count = (name: string) => allProducts.filter((o) => o.category === name).length;

  // Key figures: the company profile's own, else facts counted from the published content.
  const ICONS = [Layers, Package, ShieldCheck];
  const stats = (p?.stats?.length ? p.stats.map(pair) : ([
    [`${cats.length || 7}+`, 'Product categories'],
    [`${(c?.industries || []).length || 6}`, 'Application sectors'],
    ['Bulk', 'Project supply'],
  ] as const)).slice(0, 3);

  const heroTitle = p?.heroTitle || 'Products and equipment that keep every site moving';
  const heroText = p?.heroText || 'Construction products and equipment for builders, contractors and dealers, with technical guidance, bulk supply and after-sales support.';

  return (
    <>
      {/* 1. HERO: banners / video from the admin (Company website > Website banners) */}
      <HeroSlider title={heroTitle} text={heroText} />

      {/* Quick routes into the three main enquiry types, lifted over the hero's edge */}
      <section className="relative z-10 -mt-14 sm:-mt-16">
        <Wrap>
          <div className="grid gap-4 sm:grid-cols-3">
            {([
              [Package, 'Product enquiry', 'Ask about a product or specification', '/enquiry?type=PRODUCT'],
              [Truck, 'Bulk & project orders', 'Volume pricing and scheduled supply', '/enquiry?type=BULK'],
              [Handshake, 'Become a dealer', 'Dealer and distributor partnership', '/enquiry?type=DEALER'],
            ] as const).map(([I, t, d, to], k) => (
              <Link key={t} to={to} data-reveal style={delay(k * 90)}
                className="bar-card group flex items-center gap-4 rounded-2xl border border-hair bg-white px-6 py-5 shadow-[0_24px_50px_-30px_rgba(0,0,0,.35)] transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(211,42,27,.35)]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white"><I size={21} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[16px] font-bold text-ink">{t}</span><span className="block text-[13.5px] text-steel">{d}</span></span>
                <ArrowRight size={17} className="text-steel/50 transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 2. ABOUT: product stage + intro and key figures */}
      <section className="py-20 sm:py-24">
        <Wrap className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div data-reveal className="relative mx-auto aspect-square w-full max-w-[480px]">
            <div className="absolute inset-x-[6%] bottom-[3%] top-[14%] overflow-hidden rounded-[28px] bg-[radial-gradient(90%_70%_at_50%_30%,#5c140a_0%,#2b0b07_42%,#141010_72%,#0b0b0b_100%)] shadow-[0_40px_70px_-30px_rgba(0,0,0,.55)]">
              <div className="bg-grid absolute inset-0 opacity-60" />
              <div className="absolute left-1/2 top-[-40%] aspect-square w-[120%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(211,42,27,.8)_0%,rgba(211,42,27,.25)_35%,transparent_62%)] opacity-75" />
              {/* product categories as tiles on the stage */}
              <div className="absolute inset-x-[10%] top-[16%] grid grid-cols-3 gap-3">
                {(cats.length ? cats : [{ id: 0, name: 'Equipment', icon: 'Truck' }]).slice(0, 6).map((x, k) => (
                  <div key={x.id} className="floaty flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] p-2 text-center text-white backdrop-blur" style={{ animationDelay: `${k * 0.4}s` }}>
                    <Icon name={x.icon} size={26} strokeWidth={1.5} />
                    <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-white/80">{x.name}</span>
                  </div>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-0 hidden flex-wrap justify-center gap-2 p-4 sm:flex">
                {['Bulk supply', 'Demonstrations', 'After-sales'].map((t) => <span key={t} className="rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-ink shadow">{t}</span>)}
              </div>
            </div>
            <span className="floaty absolute right-0 top-[8%] z-10 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(211,42,27,.6)]"><i className="live-dot" /> Site Ready</span>
          </div>

          <div>
            <p data-reveal className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.2em] text-brand"><span className="h-0.5 w-8 bg-brand" /> About {SITE.name}</p>
            <h2 data-reveal style={delay(80)} className="mt-4 text-[32px] font-semibold leading-[1.18] text-ink sm:text-[40px]">
              Construction Products Built for{' '}
              <span className="relative inline-block whitespace-nowrap text-brand">
                Every Site
                <svg className="mark-line absolute -bottom-2 left-0 h-3.5 w-full overflow-visible" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden><path d="M3 13 C 50 3, 120 3, 197 9" /></svg>
              </span>
            </h2>
            <p data-reveal style={delay(160)} className="mt-6 text-[16px] leading-[1.75] text-[#555]">{p?.overview || 'We supply construction products and equipment to builders, contractors, infrastructure projects and dealers.'}</p>
            {p?.mission && <p data-reveal style={delay(220)} className="mt-3 text-[16px] leading-[1.75] text-[#555]">{p.mission}</p>}
            <ul className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {stats.map(([v, l], k) => {
                const I = ICONS[k] || Layers;
                return (
                  <li key={v + l} data-reveal style={delay(280 + k * 90)} className={`bar-card rounded-2xl border border-hair bg-mist px-4 pb-3.5 pt-4 transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_16px_30px_rgba(0,0,0,.08)] ${k === 2 ? 'col-span-2 sm:col-span-1' : ''}`}>
                    <span className="mb-2.5 grid h-9 w-9 place-items-center rounded-[10px] bg-brand-soft text-brand"><I size={18} /></span>
                    <strong className="block whitespace-nowrap text-[20px] font-black leading-tight text-ink">{v}</strong>
                    <small className="mt-1 block text-[13px] text-steel">{l}</small>
                  </li>
                );
              })}
            </ul>
            <div data-reveal style={delay(500)} className="mt-8 flex flex-wrap items-center gap-6">
              <Link to="/about" className="group inline-flex items-center gap-2.5 rounded-full bg-brand px-6 py-3 text-[15px] font-bold text-white shadow-[0_10px_22px_rgba(211,42,27,.28)] transition hover:-translate-y-0.5 hover:bg-ink">Learn More About Us <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link>
              {SITE.phone ? (
                <a href={SITE.phoneHref} className="group inline-flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-brand text-brand transition group-hover:bg-brand group-hover:text-white"><Phone size={16} /></span>
                  <span><small className="block text-[12px] text-steel">Talk to our team</small><strong className="block text-[16px] text-ink">{SITE.phone}</strong></span>
                </a>
              ) : (
                <Link to="/contact" className="group inline-flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-brand text-brand transition group-hover:bg-brand group-hover:text-white"><Phone size={16} /></span>
                  <span><small className="block text-[12px] text-steel">Talk to our team</small><strong className="block text-[16px] text-ink">Contact us</strong></span>
                </Link>
              )}
            </div>
          </div>
        </Wrap>
      </section>

      {/* skyline drawing */}
      <div className="-mb-px leading-none" aria-hidden><img src="/img/skyline.svg" alt="" loading="lazy" className="block h-auto w-full" /></div>

      {/* 3. PRODUCT RANGE */}
      <section className="bg-mist py-20 sm:py-24">
        <Wrap>
          <Title grey="Our" red="Product Range" />
          <p data-reveal className="mx-auto mt-4 max-w-2xl text-center text-[17px] text-steel">Browse by category to see products, photos and technical specifications.</p>
          <div className="mt-12">
            {!c ? <Skeleton rows={6} /> : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {cats.map((x, i) => (
                  <Link key={x.id} to={`/products?category=${catKey(x)}`} data-reveal style={delay((i % 4) * 70)}
                    className="bar-card group relative flex min-h-[230px] flex-col overflow-hidden rounded-3xl border border-hair bg-white p-7 transition hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(211,42,27,.15)]">
                    {x.image && <img src={x.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
                    {x.image && <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/25 opacity-0 transition group-hover:opacity-100" />}
                    <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white"><Icon name={x.icon} size={26} /></span>
                    <div className="relative mt-auto pt-10">
                      <h3 className={`text-[19px] font-bold leading-snug text-ink transition ${x.image ? 'group-hover:text-white' : 'group-hover:text-brand'}`}>{x.name}</h3>
                      {x.summary && <p className={`mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-steel transition ${x.image ? 'group-hover:text-white/75' : ''}`}>{x.summary}</p>}
                      {count(x.name) > 0 && <div className="mt-3 text-[12px] font-bold uppercase tracking-[0.14em] text-brand">{count(x.name)} products</div>}
                    </div>
                    <ArrowUpRight size={18} className="absolute right-6 top-7 text-steel/40 transition group-hover:text-brand" />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="mt-12 text-center"><Link to="/products" className="inline-flex items-center gap-2 rounded-full bg-brand px-8 py-3.5 text-[15px] font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(211,42,27,.25)]">View all products <ArrowRight size={16} /></Link></div>
        </Wrap>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      {products.length > 0 && (
        <section className="py-20 sm:py-24">
          <Wrap>
            <Title grey="Featured" red="Products" />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((o) => <ProductCard key={o.id} o={o} />)}</div>
          </Wrap>
        </section>
      )}

      {/* 5. WHY CHOOSE US: logo card + numbered cards (as the engineering website's manufacturing cards) */}
      {values.length > 0 && (
        <section className="bg-mist py-20 sm:py-24">
          <Wrap>
            <Title grey="Why Build" red="With Us" />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div data-reveal className="grid min-h-[220px] place-items-center rounded-3xl border border-hair bg-white p-8"><Logo className="h-20" /></div>
              {values.map(([t, d], k) => (
                <div key={t} data-reveal style={delay((k + 1) * 80)} className="bar-card group relative min-h-[220px] overflow-hidden rounded-3xl border border-hair bg-white p-8 transition hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(211,42,27,.15)]">
                  <h3 className="relative z-10 text-[21px] font-bold text-ink">{t}</h3>
                  {d && <p className="relative z-10 mt-3 text-[15px] leading-relaxed text-steel">{d}</p>}
                  <span className="absolute -bottom-6 right-4 font-display text-[120px] font-extrabold leading-none text-brand/10 transition group-hover:text-brand/20">{k + 1}</span>
                </div>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* 6. APPLICATIONS */}
      {(c?.industries || []).length > 0 && (
        <section className="py-20 sm:py-24">
          <Wrap>
            <Title grey="Applications &" red="Industries" />
            <p data-reveal className="mx-auto mt-4 max-w-2xl text-center text-[17px] text-steel">Our products work on every kind of project, from homes to highways.</p>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c!.industries.map((x, i) => (
                <div key={x.id} data-reveal style={delay((i % 3) * 80)} className="bar-card group flex gap-5 rounded-2xl border border-hair bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(211,42,27,.12)]">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white"><Icon name={x.icon} size={24} /></span>
                  <div><h3 className="text-[18px] font-bold text-ink">{x.name}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-steel">{x.summary}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center"><Link to="/industries" className="inline-flex items-center gap-1.5 text-[15px] font-bold text-brand hover:underline">All applications <ArrowRight size={15} /></Link></div>
          </Wrap>
        </section>
      )}

      {/* 7. SERVICES on a dark band */}
      {services.length > 0 && (
        <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
          <div className="bg-grid absolute inset-0 opacity-50" /><div className="glow-red absolute inset-0" />
          <Wrap className="relative">
            <h2 data-reveal className="text-center text-[32px] font-semibold sm:text-[45px]">Demonstrations, <span className="text-amber">Supply & Service</span></h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {services.map((s, k) => (
                <div key={s.id} data-reveal style={delay(k * 90)} className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 transition hover:border-white/25 hover:bg-white/[0.07]">
                  <span className="grid h-13 w-13 place-items-center rounded-2xl bg-brand p-3 text-white"><Icon name={s.icon} size={24} /></span>
                  <h3 className="mt-6 text-[20px] font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">{s.summary}</p>
                  {s.highlights.length > 0 && <ul className="mt-4 space-y-1.5">{s.highlights.map((h) => <li key={h} className="flex items-center gap-2 text-[14px] text-white/85"><Check size={14} className="text-amber" />{h}</li>)}</ul>}
                </div>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* 8. QUALITY & SUPPORT: icon row (as the engineering website's "Quality you can tighten on") */}
      {caps.length > 0 && (
        <section className="py-20 sm:py-24">
          <Wrap>
            <h2 data-reveal className="text-center text-[32px] font-semibold leading-[1.15] sm:text-[45px]"><span className="text-steel">Quality You Can</span><br /><span className="text-brand">Build On</span></h2>
            {p?.vision && <p data-reveal className="mx-auto mt-5 max-w-2xl text-center text-[17px] text-steel">{p.vision}</p>}
            <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {caps.map((x, k) => (
                <Link key={x.id} to={`/capabilities/${x.slug}`} data-reveal style={delay(k * 70)} className="group flex flex-col items-center text-center">
                  <span className="grid h-20 w-20 place-items-center rounded-full border border-hair bg-mist text-brand transition group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-white"><Icon name={x.icon} size={34} strokeWidth={1.5} /></span>
                  <span className="mt-4 text-[15.5px] font-bold text-ink">{x.title}</span>
                  <span className="mt-1 line-clamp-2 max-w-[220px] text-[13.5px] text-steel">{x.summary}</span>
                </Link>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* 9. REFERENCES */}
      {refs.length > 0 && (
        <section className="bg-mist py-20 sm:py-24">
          <Wrap>
            <Title grey="Projects &" red="References" />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {refs.map((x) => (
                <Link key={x.id} to={`/projects/${x.slug}`} data-reveal className="group overflow-hidden rounded-3xl border border-hair bg-white transition hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(211,42,27,.15)]">
                  <div className="aspect-[4/3] overflow-hidden bg-navy">{x.image ? <img src={x.image} alt={x.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="bg-grid h-full w-full" />}</div>
                  <div className="p-6"><div className="text-[12px] font-bold uppercase tracking-[0.14em] text-steel">{[x.client, x.industry].filter(Boolean).join(' · ')}</div><h3 className="mt-2 text-[18px] font-bold group-hover:text-brand">{x.title}</h3><p className="mt-2 line-clamp-2 text-[14px] text-steel">{x.summary}</p></div>
                </Link>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* 10. DOWNLOADS + DEALER */}
      <section className="py-20 sm:py-24">
        <Wrap className="grid gap-6 lg:grid-cols-2">
          <div data-reveal className="bar-card flex flex-col rounded-3xl border border-hair bg-white p-9 sm:p-11">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand"><FileText size={22} /></span>
            <h3 className="mt-7 text-[26px] font-bold">Brochures & catalogues</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-steel">Download our product catalogues and specification sheets to share with your team.</p>
            {(c?.downloads || []).length > 0 && <ul className="mt-6 divide-y divide-hair">{c!.downloads.slice(0, 3).map((d) => <li key={d.id}><a href={d.file} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 py-3 text-[14.5px] font-bold hover:text-brand">{d.title}<Download size={16} /></a></li>)}</ul>}
            <div className="mt-auto pt-8"><Link to="/downloads" className="inline-flex items-center gap-1.5 text-[15px] font-bold text-brand hover:underline">All downloads <ArrowRight size={15} /></Link></div>
          </div>
          <div data-reveal className="relative flex flex-col overflow-hidden rounded-3xl bg-brand p-9 text-white sm:p-11">
            <div className="bg-grid absolute inset-0 opacity-40" />
            <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Handshake size={22} /></span>
            <h3 className="relative mt-7 text-[26px] font-bold">Become a dealer or distributor</h3>
            <p className="relative mt-3 text-[15px] leading-relaxed text-white/85">Grow with a construction brand that backs its partners with training, demonstrations and marketing support.</p>
            <div className="relative mt-auto pt-8"><Link to="/enquiry?type=DEALER" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14.5px] font-bold text-brand transition hover:bg-ink hover:text-white">Apply now <ArrowRight size={16} /></Link></div>
          </div>
        </Wrap>
      </section>

      <CtaBand />
    </>
  );
}
