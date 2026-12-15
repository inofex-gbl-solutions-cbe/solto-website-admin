import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { SITE, waLink } from '../../config/site';
import { catKey, useContent } from '../../lib/content';
import { LinkedinIcon, Logo, WhatsAppIcon, Wrap } from '../corp/ui';

export default function Footer() {
  const { c } = useContent();
  const cats = (c?.productCategories || []).slice(0, 7);
  const col = (title: string, links: [string, string][]) => (
    <div>
      <div className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-white/40">{title}</div>
      <ul className="mt-5 space-y-3">{links.map(([l, to]) => <li key={to + l}><Link to={to} className="text-[14px] text-white/70 transition hover:text-white">{l}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="stripe h-1.5" />
      <div className="bg-grid absolute inset-0 opacity-50" />
      <Wrap className="relative">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
          <div>
            <Link to="/" className={SITE.logo ? 'inline-flex rounded-xl bg-white px-3 py-2' : 'inline-flex'}><Logo dark /></Link>
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-white/60">{c?.profile?.overview?.split('. ')[0] || SITE.tagline}.</p>
            <div className="mt-6 flex gap-2">
              {SITE.whatsapp && <a href={waLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#25D366] hover:text-[#25D366]"><WhatsAppIcon /></a>}
              {SITE.social.linkedin && <a href={SITE.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white"><LinkedinIcon /></a>}
            </div>
          </div>
          {col('Products', ([...cats.map((x) => [x.name, `/products?category=${catKey(x)}`]), ['All products', '/products']] as [string, string][]))}
          {col('Company', [['About us', '/about'], ['Capabilities', '/capabilities'], ['Applications', '/industries'], ['Projects', '/projects'], ['Downloads', '/downloads'], ['Become a dealer', '/enquiry?type=DEALER'], ['Careers', '/careers']])}
          <div>
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Contact</div>
            <ul className="mt-5 space-y-4 text-[14px] text-white/70">
              {SITE.address && <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-brand" />{SITE.address}</li>}
              {SITE.phone && <li><a href={SITE.phoneHref} className="flex gap-3 transition hover:text-white"><Phone size={17} className="shrink-0 text-brand" />{SITE.phone}</a></li>}
              {SITE.email && <li><a href={`mailto:${SITE.email}`} className="flex gap-3 transition hover:text-white"><Mail size={17} className="shrink-0 text-brand" />{SITE.email}</a></li>}
            </ul>
            <Link to="/enquiry" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition hover:text-brand">Send an enquiry <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[13px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} {SITE.legalName || SITE.name}. All rights reserved.</div>
          <div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy policy</Link><Link to="/terms-and-conditions" className="hover:text-white">Terms</Link></div>
        </div>
      </Wrap>
    </footer>
  );
}
