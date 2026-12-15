import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useContent } from '../../lib/content';
import { looksLikeHtml, sanitizeHtml } from '../../lib/html';
import Icon from '../../components/corp/Icon';
import { CtaBand, Empty, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

export default function CapabilityDetail() {
  const { slug } = useParams();
  const { c } = useContent();
  const x = c?.capabilities.find((k) => k.slug === slug);
  const others = (c?.capabilities || []).filter((k) => k.slug !== slug).slice(0, 4);
  if (!c) return <><PageHero title="Capabilities" crumbs={[['Capabilities', '/capabilities']]} /><Wrap className="py-20"><Skeleton rows={3} /></Wrap></>;
  if (!x) return <><PageHero title="Capability not found" crumbs={[['Capabilities', '/capabilities']]} /><Wrap className="py-20"><Empty title="This capability is not available" text="It may have been renamed. See all capabilities." /></Wrap></>;
  return (
    <>
      <PageHero eyebrow={x.category} title={x.title} text={x.summary} crumbs={[['Capabilities', '/capabilities'], [x.title]]} />
      <section className="py-20 sm:py-24">
        <Wrap className="grid gap-14 lg:grid-cols-[1.4fr_0.9fr]">
          <div data-reveal>
            {x.image && <img src={x.image} alt={x.title} className="mb-10 aspect-[16/9] w-full rounded-3xl object-cover" />}
            {x.body && (looksLikeHtml(x.body)
              ? <div className="prose-corp text-[16.5px]" dangerouslySetInnerHTML={{ __html: sanitizeHtml(x.body) }} />
              : <div className="prose-corp text-[16.5px]">{x.body.split(/\n+/).map((t, i) => <p key={i}>{t}</p>)}</div>)}
            {x.highlights.length > 0 && (
              <div className="mt-10 rounded-3xl bg-mist p-8">
                <h2 className="text-[20px] font-semibold">What this covers</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">{x.highlights.map((h) => <li key={h} className="flex gap-3 text-[15px] font-medium text-ink"><CheckCircle2 size={19} className="shrink-0 text-brand" />{h}</li>)}</ul>
              </div>
            )}
            <Link to="/capabilities" className="mt-10 inline-flex items-center gap-2 text-[14px] font-medium text-steel hover:text-ink"><ArrowLeft size={15} /> All capabilities</Link>
          </div>
          <aside data-reveal className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl bg-navy p-8 text-white">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10"><Icon name={x.icon} /></span>
              <h3 className="mt-6 text-[20px] font-semibold">Have a requirement?</h3>
              <p className="mt-2 text-[14.5px] text-white/65">Send us your drawing or specification and our engineers will get back to you.</p>
              <Link to={`/contact?subject=${encodeURIComponent(x.title)}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[14px] font-medium text-white hover:bg-brand-dark">Send an enquiry <ArrowRight size={15} /></Link>
            </div>
            {others.length > 0 && (
              <div className="rounded-3xl border border-hair p-6">
                <div className="px-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-steel">Other capabilities</div>
                <ul className="mt-3">{others.map((o) => <li key={o.id}><Link to={`/capabilities/${o.slug}`} className="flex items-center gap-3 rounded-xl px-2 py-3 text-[14.5px] font-medium text-ink transition hover:bg-mist"><Icon name={o.icon} size={17} className="text-steel" />{o.title}</Link></li>)}</ul>
              </div>
            )}
          </aside>
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
