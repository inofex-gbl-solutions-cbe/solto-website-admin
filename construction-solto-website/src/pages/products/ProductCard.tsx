import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { productKey, type Offering } from '../../lib/content';
import Icon from '../../components/corp/Icon';

/** Catalogue card: photo, category, name, short description and up to three key specifications. */
export default function ProductCard({ o }: { o: Offering }) {
  const specs = (o.specs || []).slice(0, 3).map((l) => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()]; });
  return (
    <Link to={`/products/${productKey(o)}`} data-reveal className="group flex flex-col overflow-hidden rounded-3xl border border-hair bg-white transition hover:-translate-y-1 hover:border-transparent hover:shadow-[0_30px_60px_-35px_rgba(22,24,28,.5)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        {o.image ? <img src={o.image} alt={o.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          : <div className="grid h-full w-full place-items-center text-steel/50"><Icon name={o.icon} size={56} strokeWidth={1.2} /></div>}
        {o.featured && <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-[11.5px] font-semibold text-white">Featured</span>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-brand">{o.category || 'Product'}</div>
        <h3 className="mt-2 flex items-start justify-between gap-3 text-[18px] font-semibold leading-snug text-ink">{o.title}<ArrowUpRight size={18} className="mt-0.5 shrink-0 text-steel/40 transition group-hover:text-brand" /></h3>
        {o.model && <div className="mt-0.5 text-[13px] text-steel">Model {o.model}</div>}
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-steel">{o.summary}</p>
        {specs.length > 0 && (
          <dl className="mt-auto grid gap-1.5 border-t border-hair pt-4 text-[13px]" style={{ marginTop: 'auto' }}>
            {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-steel">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>)}
          </dl>
        )}
      </div>
    </Link>
  );
}
