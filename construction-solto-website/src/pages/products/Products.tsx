import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { catKey, useContent } from '../../lib/content';
import Icon from '../../components/corp/Icon';
import { CtaBand, Empty, PageHero, SectionHead, Skeleton, Wrap } from '../../components/corp/ui';
import ProductCard from './ProductCard';

/** Product & equipment catalogue: category filter, search and product cards; services below. */
export default function Products() {
  const { c } = useContent();
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') || '';
  const q = params.get('q') || '';
  const cats = c?.productCategories || [];
  const current = cats.find((x) => catKey(x) === cat);
  const all = (c?.offerings || []).filter((o) => o.kind === 'PRODUCT');
  const list = useMemo(() => all.filter((o) => (!current || o.category === current.name)
    && (!q || `${o.title} ${o.model || ''} ${o.summary} ${o.category || ''}`.toLowerCase().includes(q.toLowerCase()))), [all, current, q]);
  const services = (c?.offerings || []).filter((o) => o.kind === 'SERVICE');
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };

  return (
    <>
      <PageHero eyebrow="Products" title={current?.name || 'Products & equipment'} crumbs={current ? [['Products', '/products'], [current.name]] : [['Products']]}
        text={current?.summary || 'Browse the catalogue by category. Open any product for photos, technical specifications, applications and brochures.'} />
      <section className="py-16 sm:py-20">
        <Wrap>
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <button onClick={() => set('category', '')} className={`shrink-0 rounded-full border px-4 py-2 text-[13.5px] font-medium transition ${!cat ? 'border-ink bg-ink text-white' : 'border-hair text-ink hover:border-ink/30'}`}>All</button>
              {cats.map((x) => (
                <button key={x.id} onClick={() => set('category', catKey(x))} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-medium transition ${cat === catKey(x) ? 'border-ink bg-ink text-white' : 'border-hair text-ink hover:border-ink/30'}`}>
                  <Icon name={x.icon} size={15} />{x.name}
                </button>
              ))}
            </div>
            <label className="relative w-full lg:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-steel" />
              <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search products" className="w-full rounded-full border border-hair bg-white py-2.5 pl-10 pr-10 text-[14px] outline-none transition focus:border-ink/40 focus:ring-4 focus:ring-ink/5" />
              {q && <button onClick={() => set('q', '')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-steel hover:text-ink"><X size={16} /></button>}
            </label>
          </div>
          {!c ? <Skeleton rows={6} /> : list.length === 0
            ? <Empty title={all.length ? 'No products match' : 'Our catalogue is being updated'} text={all.length ? 'Try another category or search term.' : 'Send us your requirement and our team will share the right products and prices.'} />
            : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((o) => <ProductCard key={o.id} o={o} />)}</div>}
        </Wrap>
      </section>

      {services.length > 0 && (
        <section className="bg-mist py-20 sm:py-24">
          <Wrap>
            <SectionHead eyebrow="Services" title="Support around every product" />
            <div className="grid gap-5 md:grid-cols-3">
              {services.map((s) => (
                <div key={s.id} data-reveal className="rounded-3xl bg-white p-8">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={s.icon} /></span>
                  <h3 className="mt-6 text-[19px] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-steel">{s.summary}</p>
                </div>
              ))}
            </div>
          </Wrap>
        </section>
      )}
      <CtaBand />
    </>
  );
}
