import { Award, BadgeCheck, FileCheck2, ShieldCheck } from 'lucide-react';
import { useContent } from '../../lib/content';
import { CtaBand, Empty, Eyebrow, PageHero, SectionHead, Skeleton, Wrap } from '../../components/corp/ui';

const KIND: Record<string, [string, any]> = { CERTIFICATION: ['Certifications', Award], APPROVAL: ['Approvals & registrations', BadgeCheck], COMPLIANCE: ['Compliance information', FileCheck2] };
const date = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '');

export default function Quality() {
  const { c } = useContent();
  const p = c?.profile;
  const certs = c?.certifications || [];
  const groups = Object.keys(KIND).map((k) => [k, certs.filter((x) => x.kind === k)] as const).filter(([, l]) => l.length);
  return (
    <>
      <PageHero eyebrow="Quality & certifications" title="Quality systems you can audit" crumbs={[['Quality']]} text={p?.qualityPolicy} />

      <section className="py-24 sm:py-28">
        <Wrap className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div data-reveal><Eyebrow>Quality systems</Eyebrow><h2 className="mt-4 text-[32px] font-semibold leading-[1.12] sm:text-[42px]">Controlled processes, documented results</h2><p className="mt-5 text-[16.5px] leading-relaxed text-steel">Every job is planned, inspected and documented so that what we deliver can be traced, verified and repeated.</p></div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {(p?.qualityPoints || []).map((q, i) => (
              <li key={q} data-reveal style={{ '--d': `${(i % 2) * 60}ms` } as React.CSSProperties} className="flex items-start gap-3 rounded-2xl border border-hair p-5 text-[15px] font-medium"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand" strokeWidth={1.8} />{q}</li>
            ))}
          </ul>
        </Wrap>
      </section>

      <section id="certifications" className="scroll-mt-24 bg-mist py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Certifications & compliance" title="Certifications, approvals and compliance" text="Only information approved for publication is shown here. Further details are shared with customers on request, subject to confidentiality." />
          {!c ? <Skeleton rows={3} /> : groups.length === 0
            ? <Empty title="Certification details are being updated" text="Contact us for our current certifications, approvals and compliance documents." />
            : <div className="space-y-14">{groups.map(([k, list]) => {
                const [label, I] = KIND[k];
                return (
                  <div key={k}>
                    <h3 className="mb-6 text-[20px] font-semibold">{label}</h3>
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                      {list.map((x) => (
                        <div key={x.id} data-reveal className="flex flex-col rounded-3xl bg-white p-7 shadow-[0_1px_2px_rgba(22,24,28,.05)]">
                          <div className="flex items-start gap-4">
                            {x.image ? <img src={x.image} alt="" className="h-14 w-14 rounded-xl object-contain ring-1 ring-hair" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-navy text-white"><I size={24} strokeWidth={1.6} /></span>}
                            <div><h4 className="text-[17px] font-semibold leading-snug">{x.name}</h4>{x.issuer && <div className="mt-1 text-[13.5px] text-steel">{x.issuer}</div>}</div>
                          </div>
                          {x.scope && <p className="mt-5 text-[14px] leading-relaxed text-steel">{x.scope}</p>}
                          {(x.certNo || x.validTill) && <div className="mt-auto flex flex-wrap gap-x-6 gap-y-1 border-t border-hair pt-4 text-[13px] text-steel">{x.certNo && <span>No. <b className="font-medium text-ink">{x.certNo}</b></span>}{x.validTill && <span>Valid till <b className="font-medium text-ink">{date(x.validTill)}</b></span>}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}</div>}
        </Wrap>
      </section>

      <section className="py-24 sm:py-28">
        <Wrap>
          <SectionHead eyebrow="Facilities" title="Where quality is built in" />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {(c?.facilities || []).map((f) => <div key={f.id} data-reveal className="rounded-3xl border border-hair p-7"><h3 className="text-[17px] font-semibold">{f.name}</h3><p className="mt-2 text-[14px] leading-relaxed text-steel">{f.summary}</p></div>)}
          </div>
        </Wrap>
      </section>
      <CtaBand />
    </>
  );
}
