import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { SITE } from '../../config/site';
import { useContent } from '../../lib/content';
import Icon from '../corp/Icon';

type Item = { to: string; label: string; desc?: string; icon?: string };

/** Top navigation. Transparent over the dark page heroes, solid white once the page scrolls. */
export default function Header() {
  const { c } = useContent();
  const { pathname } = useLocation();
  const [solid, setSolid] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  useEffect(() => { const on = () => setSolid(window.scrollY > 24); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  useEffect(() => { setMobile(false); setOpenMenu(null); }, [pathname]);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const about: Item[] = [
    { to: '/about', label: 'Company profile', desc: 'Who we are, history, vision and mission', icon: 'Building2' },
    { to: '/about#leadership', label: 'Leadership & team', desc: 'The people behind Solto', icon: 'BadgeCheck' },
    { to: '/about#infrastructure', label: 'Infrastructure', desc: 'Facilities and equipment', icon: 'Factory' },
    { to: '/quality', label: 'Quality & certifications', desc: 'Quality systems and compliance', icon: 'Award' },
  ];
  const caps: Item[] = (c?.capabilities || []).slice(0, 8).map((x) => ({ to: `/capabilities/${x.slug}`, label: x.title, desc: x.category, icon: x.icon }));
  const NAV: { label: string; to: string; menu?: Item[] }[] = [
    { label: 'About', to: '/about', menu: about },
    { label: 'Capabilities', to: '/capabilities', menu: caps.length ? caps : undefined },
    { label: 'Products & Services', to: '/products-services' },
    { label: 'Industries', to: '/industries' },
    { label: 'Projects', to: '/projects' },
    { label: 'Careers', to: '/careers' },
  ];
  const light = solid || mobile;
  const isOn = (to: string) => pathname === to || pathname.startsWith(to + '/');

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${light ? 'border-b border-hair bg-white/90 shadow-[0_8px_30px_-20px_rgba(10,18,32,.35)] backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link to="/" className={`flex items-center rounded-lg transition ${light ? '' : 'rounded-xl bg-white/95 px-3 py-1.5'}`} aria-label={`${SITE.name} home`}>
          <img src={SITE.logo} alt={SITE.name} className="h-10 w-auto object-contain" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <div key={n.label} className="relative" onMouseEnter={() => n.menu && setOpenMenu(n.label)} onMouseLeave={() => setOpenMenu(null)}>
              <NavLink to={n.to} className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium transition ${isOn(n.to) ? (light ? 'text-brand' : 'text-white') : light ? 'text-ink/75 hover:text-ink' : 'text-white/75 hover:text-white'}`}>
                {n.label}{n.menu && <ChevronDown size={14} className={`transition ${openMenu === n.label ? 'rotate-180' : ''}`} />}
              </NavLink>
              {n.menu && openMenu === n.label && (
                <div className="absolute left-1/2 top-full w-[420px] -translate-x-1/2 pt-3">
                  <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-[0_30px_70px_-25px_rgba(10,18,32,.45)] ring-1 ring-ink/5">
                    {n.menu.map((m) => (
                      <Link key={m.to} to={m.to} className="group flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-mist">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mist text-ink transition group-hover:bg-navy group-hover:text-white"><Icon name={m.icon} size={17} /></span>
                        <span><span className="block text-[14px] font-medium text-ink">{m.label}</span>{m.desc && <span className="block text-[12.5px] text-steel">{m.desc}</span>}</span>
                      </Link>
                    ))}
                    {n.label === 'Capabilities' && <Link to="/capabilities" className="mt-1 flex items-center justify-between rounded-xl bg-mist px-4 py-3 text-[13px] font-medium text-ink transition hover:bg-navy hover:text-white">All capabilities <ArrowRight size={15} /></Link>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/contact" className="hidden rounded-full bg-brand px-5 py-2.5 text-[14px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(211,42,27,.9)] transition hover:bg-brand-dark sm:inline-flex">Contact us</Link>
          <button className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${light ? 'text-ink' : 'text-white'}`} onClick={() => setMobile((m) => !m)} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobile && (
        <div className="h-[calc(100dvh-76px)] overflow-y-auto border-t border-hair bg-white px-5 pb-10 pt-4 lg:hidden">
          <Link to="/" className="block border-b border-hair py-4 text-[17px] font-medium text-ink">Home</Link>
          {NAV.map((n) => (
            <div key={n.label} className="border-b border-hair">
              <Link to={n.to} className="block py-4 text-[17px] font-medium text-ink">{n.label}</Link>
              {n.menu && <div className="-mt-1 grid gap-1 pb-4">{n.menu.map((m) => <Link key={m.to} to={m.to} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[14.5px] text-steel"><Icon name={m.icon} size={15} />{m.label}</Link>)}</div>}
            </div>
          ))}
          <Link to="/contact" className="mt-6 flex items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-medium text-white">Contact us <ArrowRight size={16} /></Link>
        </div>
      )}
    </header>
  );
}
