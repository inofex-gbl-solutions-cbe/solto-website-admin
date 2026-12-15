import { Compass, Target } from 'lucide-react';
import { pair, useContent } from '../../lib/content';
import { CtaBand, Empty, Eyebrow, LinkedinIcon, PageHero, SectionHead, Skeleton, Wrap, initials } from '../../components/corp/ui';

export default function About() {
  const { c } = useContent();
  const p = c?.profile;
  const leaders = (c?.leaders || []).filter((x) => x.group !== 'TEAM');
  const team = (c?.leaders || []).filter((x) => x.group === 'TEAM');
  const person = (x: NonNullable<typeof c>['leaders'][number], big?: boolean) => (
    <div key={x.id} data-reveal className="group">
      <div className={`relative overflow-hidden rounded-3xl bg-navy ${big ? 'aspect-[4/5]' : 'aspect-square'}`}>
        {x.photo ? <img src={x.photo} alt={x.name} className="h-full w-full object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0" />
          : <div className="bg-grid grid h-full w-full place-items-center"><span className="font-display text-[44px] font-semibold text-white/80">{initials(x.name)}</span></div>}
        {x.linkedin && <a href={x.linkedin} target="_blank" rel="noreferrer" aria-label={`${x.name} on LinkedIn`} className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink transition hover:bg-white"><LinkedinIcon /></a>}
      </div>
      <h3 className="mt-5 text-[19px] font-semibold text-ink">{x.name}</h3>
      <div className="mt-0.5 text-[14px] font-medium text-brand">{x.designation}</div>
      {x.bio && <p className="mt-3 text-[14.5px] leading-relaxed text-steel">{x.bio}</p>}
    </div>
  );

  return (
    <>
      <PageHero eyebrow="About us" title="Engineering the hardware behind critical missions" text={p?.overview} crumbs={[['About']]} />

      {/* PROFILE & HISTORY */}
      <section id="history" className="scroll-mt-24 py-24 sm:py-28">
        <Wrap className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div data-reveal><Eyebrow>Our story</Eyebrow><h2 className="mt-4 text-[32px] font-semibold leading-[1.12] sm:text-[42px]">From a focused engineering practice to a multi-disciplinary partner</h2></div>
          <div data-reveal className="space-y-5 text-[17px] leading-relaxed text-steel">{(p?.history || '').split(/\n+/).map((t, i) => <p key={i}>{t}</p>)}</div>
        </Wrap>
        {(c?.milestones || []).length > 0 && (
          <Wrap className="mt-20">
            <ol className="relative grid gap-8 border-l border-hair pl-8 md:grid-cols-2 md:border-l-0 md:pl-0 lg:grid-cols-4">
              {c!.milestones.map((m) => (
                <li key={m.id} data-reveal className="relative md:border-t md:border-hair md:pt-8">
                  <span className="absolute -left-[37px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand ring-1 ring-brand md:-top-[7px] md:left-0" />
                  <div className="font-display text-[26px] font-semibold text-ink">{m.year}</div>
                  <div className="mt-2 text-[15.5px] font-medium text-ink">{m.title}</div>
                  {m.description && <p className="mt-1.5 text-[14px] leading-relaxed text-steel">{m.description}</p>}
                </li>
              ))}
            </ol>
          </Wrap>
        )}
      </section>

      {/* VISION & MISSION */}
      <section className="relative overflow-hidden bg-navy py-24 text-white sm:py-28">
        <div className="bg-grid absolute inset-0 opacity-60" /><div className="glow-red absolute inset-0" />
        <Wrap className="relative grid gap-6 md:grid-cols-2">
          {[[Compass, 'Vision', p?.vision], [Target, 'Mission', p?.mission]].map(([I, t, text]: any) => (
            <div key={t} data-reveal className="rounded-3xl border border-white/10 bg-white/[0.04] p-9 sm:p-11">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand text-white"><I size={22} strokeWidth={1.7} /></span>
              <h3 className="mt-8 text-[13px] font-semibold uppercase tracking-[0.18em] text-white/50">{t}</h3>
              <p className="mt-3 text-[21px] font-medium leading-snug sm:text-[24px]">{text}</p>
            </div>
          ))}
        </Wrap>
      </section>

      {/* VALUES */}
      <section className="py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Our values" title="How we work" />
          <div className="grid gap-px overflow-hidden rounded-3xl border border-hair bg-hair sm:grid-cols-2 lg:grid-cols-4">
            {(p?.values || []).map(pair).map(([t, d], i) => (
              <div key={t} data-reveal className="bg-white p-8"><div className="font-display text-[15px] font-semibold text-brand">0{i + 1}</div><h3 className="mt-6 text-[20px] font-semibold">{t}</h3><p className="mt-2 text-[14.5px] leading-relaxed text-steel">{d}</p></div>
            ))}
          </div>
        </Wrap>
      </section>

      {/* LEADERSHIP */}
      <section id="leadership" className="scroll-mt-24 bg-mist py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Leadership & team" title="The people accountable for your programme" />
          {!c ? <Skeleton rows={3} /> : leaders.length + team.length === 0
            ? <Empty title="Leadership profiles are being updated" text="Please contact us to speak with our leadership team." />
            : <>
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{leaders.map((x) => person(x, true))}</div>
                {team.length > 0 && <><h3 className="mb-8 mt-20 text-[22px] font-semibold">Our team</h3><div className="grid gap-8 sm:grid-cols-3 lg:grid-cols-4">{team.map((x) => person(x))}</div></>}
              </>}
        </Wrap>
      </section>

      {/* INFRASTRUCTURE */}
      <section id="infrastructure" className="scroll-mt-24 py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Infrastructure" title="Facilities built for precision and control" text="Design, manufacturing, assembly and inspection under one roof." />
          {!c ? <Skeleton rows={4} /> : (
            <div className="grid gap-6 md:grid-cols-2">
              {c.facilities.map((f) => (
                <div key={f.id} data-reveal className="overflow-hidden rounded-3xl border border-hair">
                  {f.image && <img src={f.image} alt={f.name} className="aspect-[16/9] w-full object-cover" />}
                  <div className="p-8">
                    <h3 className="text-[20px] font-semibold">{f.name}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-steel">{f.summary}</p>
                    {f.specs.length > 0 && <div className="mt-6 flex flex-wrap gap-2">{f.specs.map((s) => <span key={s} className="rounded-full bg-mist px-3.5 py-1.5 text-[13px] font-medium text-ink">{s}</span>)}</div>}
                  </div>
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
