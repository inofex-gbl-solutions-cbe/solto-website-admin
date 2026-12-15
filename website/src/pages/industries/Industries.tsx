import { useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

export default function Industries() {
  const { c } = useContent();
  return (
    <>
      <PageHero eyebrow="Industries served" title="Precision engineering for demanding sectors" crumbs={[['Industries']]}
        text="Our engineering, manufacturing and automation capabilities serve customers where reliability, traceability and confidentiality matter." />
      <section className="py-24 sm:py-28">
        <Wrap>
          {!c ? <Skeleton rows={6} /> : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {c.industries.map((x, i) => (
                <div key={x.id} data-reveal style={{ '--d': `${(i % 3) * 70}ms` } as React.CSSProperties} className="group overflow-hidden rounded-3xl border border-hair transition hover:shadow-[0_30px_60px_-40px_rgba(10,18,32,.5)]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy">
                    {x.image ? <img src={x.image} alt={x.name} className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105" /> : <div className="bg-grid glow-red h-full w-full" />}
                    <span className="absolute left-6 top-6 grid h-12 w-12 place-items-center rounded-xl bg-white text-ink shadow-lg"><Icon name={x.icon} /></span>
                  </div>
                  <div className="p-8"><h2 className="text-[21px] font-semibold">{x.name}</h2><p className="mt-2 text-[15px] leading-relaxed text-steel">{x.summary}</p></div>
                </div>
              ))}
            </div>
          )}
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
