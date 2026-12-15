import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

const ORDER = ['Defence & Aerospace', 'Engineering', 'Manufacturing', 'Automation'];

export default function Capabilities() {
  const { c } = useContent();
  const caps = c?.capabilities || [];
  const groups = [...ORDER, ...[...new Set(caps.map((x) => x.category))].filter((g) => !ORDER.includes(g))]
    .map((g) => [g, caps.filter((x) => x.category === g)] as const).filter(([, l]) => l.length);
  return (
    <>
      <PageHero eyebrow="Capabilities" title="From concept and design to qualified, delivered hardware" crumbs={[['Capabilities']]}
        text="Defence and aerospace engineering, engineering services, precision manufacturing, automation, jigs & fixtures and special purpose machines, delivered by one team." />
      <section className="py-24 sm:py-28">
        <Wrap className="space-y-20">
          {!c ? <Skeleton rows={6} /> : groups.map(([g, list]) => (
            <div key={g}>
              <div data-reveal className="mb-8 flex items-baseline justify-between border-b border-hair pb-5">
                <h2 className="text-[26px] font-semibold sm:text-[30px]">{g}</h2><span className="text-[13px] text-steel">{list.length} {list.length === 1 ? 'capability' : 'capabilities'}</span>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {list.map((x) => (
                  <Link key={x.id} to={`/capabilities/${x.slug}`} data-reveal className="group relative flex gap-6 rounded-3xl border border-hair p-8 transition hover:border-ink/20 hover:shadow-[0_30px_60px_-40px_rgba(10,18,32,.5)]">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy text-white transition group-hover:bg-brand"><Icon name={x.icon} size={24} /></span>
                    <div className="min-w-0">
                      <h3 className="text-[20px] font-semibold text-ink">{x.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-steel">{x.summary}</p>
                      {x.highlights.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{x.highlights.slice(0, 4).map((h) => <li key={h} className="rounded-full bg-mist px-3 py-1 text-[12.5px] font-medium text-ink">{h}</li>)}</ul>}
                    </div>
                    <ArrowUpRight size={19} className="absolute right-7 top-8 text-steel/40 transition group-hover:text-brand" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
