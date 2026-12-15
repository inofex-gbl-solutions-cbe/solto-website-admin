import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { SITE } from '../../config/site';
import { useContent } from '../../lib/content';
import { LinkedinIcon, Wrap } from '../corp/ui';

export default function Footer() {
  const { c } = useContent();
  const caps = (c?.capabilities || []).slice(0, 6);
  const col = (title: string, links: [string, string][]) => (
    <div>
      <div className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-white/40">{title}</div>
      <ul className="mt-5 space-y-3">{links.map(([l, to]) => <li key={to + l}><Link to={to} className="text-[14px] text-white/70 transition hover:text-white">{l}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="bg-grid absolute inset-0 opacity-50" />
      <Wrap className="relative">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
          <div>
            <div className="inline-flex rounded-xl bg-white px-3 py-2"><img src={SITE.logo} alt={SITE.name} className="h-10 w-auto" /></div>
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-white/60">{SITE.tagline}. Design, precision manufacturing, automation and quality assurance for defence, aerospace and industrial customers.</p>
            {SITE.social.linkedin && <a href={SITE.social.linkedin} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white" aria-label="LinkedIn"><LinkedinIcon /></a>}
          </div>
          {col('Company', [['About us', '/about'], ['Leadership', '/about#leadership'], ['Infrastructure', '/about#infrastructure'], ['Quality & certifications', '/quality'], ['Careers', '/careers']])}
          {col('What we do', ([...caps.map((x) => [x.title, `/capabilities/${x.slug}`]), ['Products & services', '/products-services'], ['Industries', '/industries'], ['Projects', '/projects']] as [string, string][]).slice(0, 8))}
          <div>
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Contact</div>
            <ul className="mt-5 space-y-4 text-[14px] text-white/70">
              <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-brand" />{SITE.address}</li>
              {SITE.phone && <li><a href={SITE.phoneHref} className="flex gap-3 transition hover:text-white"><Phone size={17} className="shrink-0 text-brand" />{SITE.phone}</a></li>}
              {SITE.email && <li><a href={`mailto:${SITE.email}`} className="flex gap-3 transition hover:text-white"><Mail size={17} className="shrink-0 text-brand" />{SITE.email}</a></li>}
            </ul>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition hover:text-brand">Send an enquiry <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[13px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</div>
          <div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy policy</Link><Link to="/terms-and-conditions" className="hover:text-white">Terms</Link></div>
        </div>
      </Wrap>
    </footer>
  );
}
