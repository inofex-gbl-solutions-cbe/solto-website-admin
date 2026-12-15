import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, PageHero, SectionHead, Skeleton, Wrap } from '../../components/corp/ui';

export default function ProductsServices() {
  const { c } = useContent();
  const list = (kind: 'PRODUCT' | 'SERVICE') => (c?.offerings || []).filter((o) => o.kind === kind);
  const block = (kind: 'PRODUCT' | 'SERVICE', eyebrow: string, title: string, text: string, alt?: boolean) => (
    <section id={kind === 'PRODUCT' ? 'products' : 'services'} className={`scroll-mt-24 py-24 sm:py-28 ${alt ? 'bg-mist' : ''}`}>
      <Wrap>
        <SectionHead eyebrow={eyebrow} title={title} text={text} />
        {!c ? <Skeleton rows={3} /> : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list(kind).map((o, i) => (
              <div key={o.id} data-reveal style={{ '--d': `${(i % 3) * 70}ms` } as React.CSSProperties} className="flex flex-col overflow-hidden rounded-3xl border border-hair bg-white">
                {o.image && <img src={o.image} alt={o.title} className="aspect-[16/10] w-full object-cover" />}
                <div className="flex flex-1 flex-col p-8">
                  {!o.image && <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-white"><Icon name={o.icon} /></span>}
                  <h3 className={`${o.image ? '' : 'mt-7'} text-[19px] font-semibold`}>{o.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-steel">{o.summary}</p>
                  {o.highlights.length > 0 && <ul className="mt-5 space-y-1.5 text-[13.5px] text-ink">{o.highlights.map((h) => <li key={h} className="flex gap-2"><span className="mt-2 h-1 w-1 rounded-full bg-brand" />{h}</li>)}</ul>}
                  <Link to={`/contact?subject=${encodeURIComponent(o.title)}`} className="group mt-auto inline-flex items-center gap-1.5 pt-6 text-[14px] font-medium text-ink hover:text-brand">Enquire <ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Wrap>
    </section>
  );
  return (
    <>
      <PageHero eyebrow="Products & services" title="Engineered products and the services behind them" crumbs={[['Products & Services']]}
        text="Special purpose machines, fixtures, precision components and automation, supported by design, manufacturing and after-sales services." />
      {block('PRODUCT', 'Products', 'What we build', 'Designed and built in-house, validated before delivery.')}
      {block('SERVICE', 'Services', 'How we support your programme', 'Engagement models that fit where you are: from concept to series supply and support.', true)}
      <CtaBand />
    </>
  );
}
