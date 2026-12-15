import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from '../../lib/content';
import { CtaBand, Empty, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

export default function Projects() {
  const { c } = useContent();
  const [f, setF] = useState('All');
  const all = c?.projects || [];
  const filters = useMemo(() => ['All', 'Case studies', ...new Set(all.map((p) => p.industry).filter(Boolean) as string[])], [all]);
  const shown = all.filter((p) => f === 'All' || (f === 'Case studies' ? p.caseStudy : p.industry === f));
  return (
    <>
      <PageHero eyebrow="Projects & case studies" title="Selected engineering work" crumbs={[['Projects']]}
        text="A selection of programmes we can share. Much of our defence work is confidential; ask us for references relevant to your requirement." />
      <section className="py-20 sm:py-24">
        <Wrap>
          {!c ? <Skeleton rows={3} /> : all.length === 0
            ? <Empty title="Our project portfolio is being updated" text="Please contact us for case studies and references relevant to your programme." />
            : <>
                <div className="mb-10 flex flex-wrap gap-2">
                  {filters.map((x) => <button key={x} onClick={() => setF(x)} className={`rounded-full px-4 py-2 text-[13.5px] font-medium transition ${f === x ? 'bg-navy text-white' : 'bg-mist text-ink hover:bg-hair'}`}>{x}</button>)}
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {shown.map((x) => (
                    <Link key={x.id} to={`/projects/${x.slug}`} data-reveal className="group overflow-hidden rounded-3xl border border-hair transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(10,18,32,.45)]">
                      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                        {x.image ? <img src={x.image} alt={x.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="bg-grid glow-red h-full w-full" />}
                        {x.caseStudy && <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink">Case study</span>}
                      </div>
                      <div className="p-7">
                        <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-steel">{x.industry}{x.year && <><span>·</span>{x.year}</>}</div>
                        <h2 className="mt-2 flex items-start justify-between gap-3 text-[19px] font-semibold">{x.title}<ArrowUpRight size={18} className="mt-1 shrink-0 text-steel/40 transition group-hover:text-brand" /></h2>
                        <p className="mt-2 line-clamp-3 text-[14.5px] text-steel">{x.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </>}
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
