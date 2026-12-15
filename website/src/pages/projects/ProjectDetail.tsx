import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CalendarDays, Factory } from 'lucide-react';
import { useContent } from '../../lib/content';
import { CtaBand, Empty, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { c } = useContent();
  const x = c?.projects.find((p) => p.slug === slug);
  if (!c) return <><PageHero title="Projects" crumbs={[['Projects', '/projects']]} /><Wrap className="py-20"><Skeleton rows={3} /></Wrap></>;
  if (!x) return <><PageHero title="Project not found" crumbs={[['Projects', '/projects']]} /><Wrap className="py-20"><Empty title="This project is not available" text="It may no longer be published. See our project portfolio." /></Wrap></>;
  const story = [['The challenge', x.challenge], ['Our solution', x.solution], ['The outcome', x.outcome]].filter(([, t]) => t);
  return (
    <>
      <PageHero eyebrow={x.caseStudy ? 'Case study' : 'Project'} title={x.title} text={x.summary} crumbs={[['Projects', '/projects'], [x.title]]} />
      <section className="py-20 sm:py-24">
        <Wrap>
          <div data-reveal className="grid gap-px overflow-hidden rounded-2xl border border-hair bg-hair sm:grid-cols-3">
            {[[Building2, 'Client', x.client || 'Confidential'], [Factory, 'Industry', x.industry || '-'], [CalendarDays, 'Year', x.year || '-']].map(([I, l, v]: any) => (
              <div key={l} className="flex items-center gap-4 bg-white px-6 py-5"><I size={20} className="text-brand" strokeWidth={1.7} /><div><div className="text-[12px] uppercase tracking-[0.14em] text-steel">{l}</div><div className="text-[15.5px] font-medium">{v}</div></div></div>
            ))}
          </div>
          {x.image && <img data-reveal src={x.image} alt={x.title} className="mt-12 aspect-[21/9] w-full rounded-3xl object-cover" />}
          {story.length > 0 && (
            <div className="mt-16 grid gap-6 lg:grid-cols-3">
              {story.map(([t, d], i) => (
                <div key={t} data-reveal className="rounded-3xl border border-hair p-8"><div className="font-display text-[14px] font-semibold text-brand">0{i + 1}</div><h2 className="mt-5 text-[21px] font-semibold">{t}</h2><p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-steel">{d}</p></div>
              ))}
            </div>
          )}
          {x.gallery.length > 0 && <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{x.gallery.map((g) => <img key={g} data-reveal src={g} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />)}</div>}
          {x.tags.length > 0 && <div className="mt-12 flex flex-wrap gap-2">{x.tags.map((t) => <span key={t} className="rounded-full bg-mist px-3.5 py-1.5 text-[13px] font-medium">{t}</span>)}</div>}
          <Link to="/projects" className="mt-12 inline-flex items-center gap-2 text-[14px] font-medium text-steel hover:text-ink"><ArrowLeft size={15} /> All projects</Link>
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
