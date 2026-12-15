import { Download, FileText } from 'lucide-react';
import { useContent } from '../../lib/content';
import { CtaBand, Empty, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

/** Brochures and downloadable catalogues, grouped by category. */
export default function Downloads() {
  const { c } = useContent();
  const list = c?.downloads || [];
  // Product brochures attached to individual products are listed too.
  const sheets = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT' && o.brochure).map((o) => ({ id: -o.id, title: `${o.title} brochure`, category: o.category || 'Product brochures', summary: o.model ? `Model ${o.model}` : '', file: o.brochure!, cover: o.image }));
  const all = [...list, ...sheets];
  const groups = [...new Set(all.map((d) => d.category || 'Company'))];
  return (
    <>
      <PageHero eyebrow="Downloads" title="Brochures & catalogues" crumbs={[['Downloads']]} text="Product catalogues, brochures and specification sheets to download and share." />
      <section className="py-20 sm:py-24">
        <Wrap>
          {!c ? <Skeleton rows={3} /> : all.length === 0
            ? <Empty title="Brochures are being prepared" text="Ask us for the latest catalogue and we will send it to you." />
            : groups.map((g) => (
              <div key={g} className="mb-14 last:mb-0">
                <h2 className="mb-6 text-[22px] font-semibold">{g}</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {all.filter((d) => (d.category || 'Company') === g).map((d) => (
                    <a key={d.id} href={d.file} target="_blank" rel="noreferrer" data-reveal className="group flex items-center gap-5 rounded-2xl border border-hair p-5 transition hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_24px_50px_-35px_rgba(22,24,28,.55)]">
                      <span className="grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-mist text-red-600">{d.cover ? <img src={d.cover} alt="" className="h-full w-full object-cover" /> : <FileText size={26} />}</span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold text-ink">{d.title}</span>{d.summary && <span className="mt-1 line-clamp-2 block text-[13.5px] text-steel">{d.summary}</span>}<span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">Download PDF <Download size={14} /></span></span>
                    </a>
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
