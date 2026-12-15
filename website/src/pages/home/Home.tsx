import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import { pub } from '../../config/site';
import { pair, useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { BtnGhost, BtnPrimary, CtaBand, Eyebrow, IconTile, SectionHead, Skeleton, TextLink, Wrap } from '../../components/corp/ui';

export default function Home() {
  const { c } = useContent();
  const p = c?.profile;
  // Hero picture: the company profile's hero image, else the first website banner uploaded for this website.
  const [banner, setBanner] = useState('');
  useEffect(() => {
    fetch(pub('/site-banners')).then((r) => (r.ok ? r.json() : [])).then((b: any[]) => setBanner(b?.[0]?.image || '')).catch(() => {});
  }, []);
  const heroImg = p?.heroImage || banner;
  const stats = (p?.stats || []).map(pair).slice(0, 4);
  const products = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT');
  const services = (c?.offerings || []).filter((o) => o.kind === 'SERVICE');
  const featured = (c?.projects || []).filter((x) => x.featured).concat((c?.projects || []).filter((x) => !x.featured)).slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-navy text-white">
        {heroImg && <img src={heroImg} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/80 to-navy/40" />
        <div className="bg-grid bg-grid-fade absolute inset-0 -z-10" />
        <div className="glow-red absolute inset-0 -z-10" /><div className="glow-steel absolute inset-0 -z-10" />
        <Wrap className="pb-14 pt-40 sm:pb-20">
          <div className="hero-rise max-w-4xl">
            <Eyebrow dark>{p?.heroEyebrow || 'Defence · Aerospace · Industrial'}</Eyebrow>
            <h1 className="mt-6 text-[42px] font-semibold leading-[1.02] sm:text-[68px] lg:text-[78px]">{p?.heroTitle || 'Precision engineering for missions that cannot fail'}</h1>
            <p className="mt-7 max-w-2xl text-[17px] leading-relaxed text-white/70 sm:text-[19px]">{p?.heroText || ''}</p>
            <div className="mt-10 flex flex-wrap gap-3"><BtnPrimary to="/capabilities">Explore capabilities</BtnPrimary><BtnGhost to="/contact" dark>Discuss a requirement</BtnGhost></div>
          </div>
          {stats.length > 0 && (
            <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 sm:mt-20 lg:grid-cols-4">
              {stats.map(([v, l]) => (
                <div key={v + l} className="bg-navy/80 px-6 py-6 backdrop-blur"><div className="font-display text-[24px] font-semibold sm:text-[28px]">{v}</div><div className="mt-1 text-[13px] text-white/55">{l}</div></div>
              ))}
            </div>
          )}
        </Wrap>
      </section>

      {/* OVERVIEW */}
      <section className="py-24 sm:py-28">
        <Wrap className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div data-reveal>
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-4 text-[32px] font-semibold leading-[1.12] sm:text-[44px]">One accountable partner from design to qualified hardware</h2>
          </div>
          <div data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
            <p className="text-[17px] leading-relaxed text-steel">{p?.overview}</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {(p?.values || []).map(pair).map(([t]) => <li key={t} className="flex items-center gap-2.5 text-[15px] font-medium text-ink"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand/10 text-brand"><Check size={14} strokeWidth={2.5} /></span>{t}</li>)}
            </ul>
            <div className="mt-9"><TextLink to="/about">About the company</TextLink></div>
          </div>
        </Wrap>
      </section>

      {/* CAPABILITIES */}
      <section className="bg-mist py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Capabilities" title="Engineering and manufacturing depth across the programme life-cycle" action={<TextLink to="/capabilities">All capabilities</TextLink>} />
          {!c ? <Skeleton rows={6} /> : (
            <div className="grid gap-px overflow-hidden rounded-3xl border border-hair bg-hair sm:grid-cols-2 lg:grid-cols-4">
              {c.capabilities.map((x, i) => (
                <Link key={x.id} to={`/capabilities/${x.slug}`} data-reveal style={{ '--d': `${(i % 4) * 70}ms` } as React.CSSProperties}
                  className="group relative flex min-h-[260px] flex-col bg-white p-7 transition hover:bg-navy">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-mist text-ink transition group-hover:bg-white/10 group-hover:text-white"><Icon name={x.icon} /></span>
                  <div className="mt-auto pt-10">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-steel transition group-hover:text-white/50">{x.category}</div>
                    <h3 className="mt-2 text-[19px] font-semibold leading-snug text-ink transition group-hover:text-white">{x.title}</h3>
                    <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-steel transition group-hover:text-white/65">{x.summary}</p>
                  </div>
                  <ArrowUpRight size={18} className="absolute right-6 top-7 text-steel/40 transition group-hover:text-brand" />
                </Link>
              ))}
            </div>
          )}
        </Wrap>
      </section>

      {/* PRODUCTS & SERVICES */}
      <section className="py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Products & services" title="What we build, and how we support you" action={<TextLink to="/products-services">Products & services</TextLink>} />
          <div className="grid gap-6 lg:grid-cols-2">
            {[['Products', products], ['Services', services]].map(([label, list]: any) => (
              <div key={label} data-reveal className="rounded-3xl border border-hair p-8 sm:p-10">
                <div className="flex items-center justify-between"><h3 className="text-[22px] font-semibold">{label}</h3><span className="text-[13px] text-steel">{list.length}</span></div>
                <ul className="mt-6 divide-y divide-hair">
                  {list.map((o: any) => (
                    <li key={o.id} className="flex items-start gap-4 py-4">
                      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mist text-ink"><Icon name={o.icon} size={17} /></span>
                      <div><div className="text-[15.5px] font-medium text-ink">{o.title}</div><p className="mt-0.5 text-[14px] text-steel">{o.summary}</p></div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      {/* INDUSTRIES */}
      <section className="relative overflow-hidden bg-navy py-24 text-white sm:py-28">
        <div className="bg-grid absolute inset-0 opacity-60" /><div className="glow-steel absolute inset-0" />
        <Wrap className="relative">
          <SectionHead dark eyebrow="Industries served" title="Trusted where precision and reliability are non-negotiable" action={<Link to="/industries" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-white/80 hover:text-white">All industries <ArrowRight size={15} /></Link>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(c?.industries || []).map((x, i) => (
              <div key={x.id} data-reveal style={{ '--d': `${(i % 3) * 80}ms` } as React.CSSProperties} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-white/25 hover:bg-white/[0.06]">
                <IconTile dark><Icon name={x.icon} /></IconTile>
                <h3 className="mt-6 text-[19px] font-semibold">{x.name}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{x.summary}</p>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      {/* PROJECTS */}
      {featured.length > 0 && (
        <section className="py-24 sm:py-28">
          <Wrap>
            <SectionHead eyebrow="Projects & case studies" title="Selected work" action={<TextLink to="/projects">View portfolio</TextLink>} />
            <div className="grid gap-6 md:grid-cols-3">
              {featured.map((x) => (
                <Link key={x.id} to={`/projects/${x.slug}`} data-reveal className="group overflow-hidden rounded-3xl border border-hair transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(10,18,32,.45)]">
                  <div className="aspect-[4/3] overflow-hidden bg-navy">{x.image ? <img src={x.image} alt={x.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="bg-grid h-full w-full" />}</div>
                  <div className="p-6"><div className="text-[12px] font-medium uppercase tracking-[0.14em] text-steel">{x.industry}</div><h3 className="mt-2 text-[18px] font-semibold">{x.title}</h3><p className="mt-2 line-clamp-2 text-[14px] text-steel">{x.summary}</p></div>
                </Link>
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {/* QUALITY */}
      <section className="bg-mist py-24 sm:py-28">
        <Wrap className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <Eyebrow>Quality & compliance</Eyebrow>
            <h2 className="mt-4 text-[32px] font-semibold leading-[1.12] sm:text-[42px]">Quality built into every stage</h2>
            <p className="mt-5 text-[16.5px] leading-relaxed text-steel">{p?.qualityPolicy}</p>
            <div className="mt-9 flex flex-wrap gap-3"><BtnPrimary to="/quality">Quality & certifications</BtnPrimary></div>
          </div>
          <ul data-reveal className="grid content-start gap-3 sm:grid-cols-2">
            {(p?.qualityPoints || []).slice(0, 8).map((q) => (
              <li key={q} className="flex items-start gap-3 rounded-2xl bg-white p-5 text-[14.5px] font-medium text-ink shadow-[0_1px_2px_rgba(10,18,32,.05)]"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-brand" />{q}</li>
            ))}
          </ul>
        </Wrap>
      </section>

      {/* CAREERS */}
      <section className="py-24 sm:py-28">
        <Wrap className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div data-reveal><Eyebrow>Careers</Eyebrow><h2 className="mt-4 max-w-2xl text-[30px] font-semibold leading-tight sm:text-[40px]">Build hardware that matters. Join our engineering team.</h2></div>
          <div data-reveal><BtnPrimary to="/careers">View open positions</BtnPrimary></div>
        </Wrap>
      </section>

      <CtaBand />
    </>
  );
}
