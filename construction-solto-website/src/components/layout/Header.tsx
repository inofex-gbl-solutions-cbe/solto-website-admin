import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './css/header.css';
import { SITE } from '../../config/site';
import { Building2, Hammer, Cog, Flame, Microscope, Factory, BookOpen, HelpCircle, ChevronRight, ArrowRight, type LucideIcon } from 'lucide-react';

/** Desktop dropdowns: each entry gets an icon tile and a one-line description. */
type SubLink = { to: string; label: string; desc: string; icon: LucideIcon };
const MENUS: Record<'about' | 'manufacturing' | 'insights', SubLink[]> = {
  about: [
    { to: '/about-bgr', label: 'About Solto', desc: 'Who we are, what we make, standards', icon: Building2 },
  ],
  manufacturing: [
    { to: '/forging-cold-heading', label: 'Forging & Cold Heading', desc: 'Strong, grain-aligned blanks', icon: Hammer },
    { to: '/thread-rolling-machining', label: 'Thread Rolling & Machining', desc: 'Precise 6g / 6H threads', icon: Cog },
    { to: '/heat-treatment-plating', label: 'Heat Treatment & Plating', desc: 'Hardness & corrosion protection', icon: Flame },
    { to: '/testing-inspection', label: 'Testing & Inspection', desc: 'Tensile, hardness & salt-spray', icon: Microscope },
    { to: '/production-capacity', label: 'Production Capacity', desc: 'M3–M64, OEM & export volumes', icon: Factory },
  ],
  insights: [
    { to: '/blogs', label: 'Blogs', desc: 'Guides and fastener know-how', icon: BookOpen },
    { to: '/faq', label: 'FAQ', desc: 'Grades, finishes and ordering', icon: HelpCircle },
  ],
};

export default function Header() {
  const [isSticky, setIsSticky] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isManufacturingOpen, setIsManufacturingOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The home slider asks for a solid (cream) header while uploaded banners are showing; the default video keeps it transparent.
  const [solidHero, setSolidHero] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.heroSolid === '1');
  useEffect(() => {
    const on = () => setSolidHero(document.documentElement.dataset.heroSolid === '1');
    window.addEventListener('herosolid', on);
    return () => window.removeEventListener('herosolid', on);
  }, []);

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  const isInsightsActive = location.pathname.startsWith('/blogs') || location.pathname.startsWith('/insights') || location.pathname.startsWith('/faq');
  const isAboutActive = location.pathname === '/about' ||
    location.pathname.startsWith('/about-bgr');

  const isManufacturingActive = location.pathname === '/manufacturing' ||
    location.pathname.startsWith('/forging-cold-heading') ||
    location.pathname.startsWith('/thread-rolling-machining') ||
    location.pathname.startsWith('/heat-treatment-plating') ||
    location.pathname.startsWith('/testing-inspection') ||
    location.pathname.startsWith('/production-capacity');

  const isCareersActive = location.pathname.startsWith('/careers');

  const SubMenu = ({ items, feature }: { items: SubLink[]; feature?: { title: string; text: string } }) => (
    <ul className={`submenu submenu-rich${items.length > 3 ? ' submenu-wide' : ''}${feature ? ' has-feature' : ''}`}>
      {feature && (
        <li className="sm-feature">
          <span className="sm-feature-icon"><Factory size={18} /></span>
          <span className="sm-feature-title">{feature.title}</span>
          <span className="sm-feature-text">{feature.text}</span>
          <Link to="/contact" className="sm-feature-cta">Get a Quote <ArrowRight size={15} /></Link>
        </li>
      )}
      {items.map(({ to, label, desc, icon: Icon }, i) => (
        <li key={to} className={isActive(to)} style={{ '--i': i } as React.CSSProperties}>
          <Link to={to}>
            <span className="sm-icon"><Icon size={18} strokeWidth={1.9} /></span>
            <span className="sm-text"><span className="sm-label">{label}</span><span className="sm-desc">{desc}</span></span>
            <ChevronRight className="sm-go" size={16} />
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>

      <header className={`header ${isSticky || solidHero ? 'sticky' : ''} ${solidHero && !isSticky ? 'header-cream' : ''} ${location.pathname.startsWith('/applaunch') ? 'header-applaunch' : ''}`}>
        <div className="container">
          <div className="site-logo">
            <Link to="/">
              <img src={SITE.logo} alt={`${SITE.name} logo`} className="logo-white" />
            </Link>
            <Link to="/">
              <img src={SITE.logo} alt={`${SITE.name} logo`} className="logo-default" />
            </Link>
          </div>
          <nav className="nav-menu">
            <ul>
              <li className={`lg-menu ${isActive('/')}`}>
                <Link className="menu" to="/" data-text="Home">Home</Link>
              </li>
              <li className={`lg-menu ${isAboutActive ? 'active' : ''}`}>
                <a className="menu" href="#" data-text="About Us">About Us</a>
                <SubMenu items={MENUS.about} />
              </li>
              <li className={`lg-menu ${isManufacturingActive ? 'active' : ''}`}>
                <a className="menu" href="#" data-text="Manufacturing">Manufacturing</a>
                <SubMenu items={MENUS.manufacturing} feature={{ title: 'Made in-house', text: 'Forging, threading, heat treatment and testing under one roof, for every lot we ship.' }} />
              </li>
              <li className={`lg-menu ${isActive('/products')}`}>
                <Link className="menu" to="/products" data-text="Products">Products</Link>
              </li>
              <li className={`lg-menu ${isInsightsActive ? 'active' : ''}`}>
                <a className="menu" href="#" data-text="Insights">Insights</a>
                <SubMenu items={MENUS.insights} />
              </li>

              <li className={`lg-menu ${isCareersActive ? 'active' : ''}`}>
                <Link className="menu" to="/careers" data-text="Careers">Careers</Link>
              </li>
            </ul>
          </nav>
          <Link className="header-cta" to="/contact">Contact Us</Link>
          <div className="hamburger-menu">
            <div className="hamburger-icon" aria-label="Toggle menu" onClick={() => setIsMobileMenuOpen(true)}>
              <img src="/img/hamburger.svg" alt="hamburger" />
              <img className="dark" src="/img/dark-hamburger.svg" alt="hamburger" />
              {/* <img className="mb-dark" src="/img/mbdark-hamburge.svg" alt="hamburger" /> */}
            </div>

            {/* Backdrop for click-away to close - optional but good practice */}
            {isMobileMenuOpen && (
              <div
                className="fixed inset-0 z-40 bg-black/20"
                onClick={() => setIsMobileMenuOpen(false)}
              ></div>
            )}

            <nav className={`hamburger-nav ${isMobileMenuOpen ? 'open' : ''}`}>
              <button
                className="close-menu"
                aria-label="Close menu"
                onClick={() => setIsMobileMenuOpen(false)}
              >&#x2715;</button>

              {/* MOBILE VIEW (Old Nav Look) */}
              <div className="mobile-nav-content mobile-only">
                <Link className="hamburger-logo" to="/"><img src={SITE.logo} alt={`${SITE.name} logo`} /></Link>
                <ul>
                  <li>
                    <Link to="/" className={isActive('/')} onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                  </li>
                  <li className={`has-dropdown ${isAboutActive ? 'active' : ''} ${isAboutOpen ? 'open' : ''}`}>
                    <a
                      href="#"
                      className={`about-toggle ${isAboutActive ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsAboutOpen(!isAboutOpen);
                      }}
                    >
                      About Us <img src="/img/arrow.svg" className="arrow-icon" alt="arrow icon" />
                    </a>
                    <ul className="submenu">
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/about-bgr" className={isActive('/about-bgr')} onClick={() => setIsMobileMenuOpen(false)}>About Solto</Link>
                      </li>
                    </ul>
                  </li>
                  <li className={`has-dropdown ${isManufacturingActive ? 'active' : ''} ${isManufacturingOpen ? 'open' : ''}`}>
                    <a
                      href="#"
                      className={`manufacturing-toggle ${isManufacturingActive ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsManufacturingOpen(!isManufacturingOpen);
                      }}
                    >
                      Manufacturing <img src="/img/arrow.svg" className="arrow-icon" alt="arrow icon" />
                    </a>
                    <ul className="submenu">
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/forging-cold-heading" className={isActive('/forging-cold-heading')} onClick={() => setIsMobileMenuOpen(false)}>Forging & Cold Heading</Link>
                      </li>
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/thread-rolling-machining" className={isActive('/thread-rolling-machining')} onClick={() => setIsMobileMenuOpen(false)}>Thread Rolling & Machining</Link>
                      </li>
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/heat-treatment-plating" className={isActive('/heat-treatment-plating')} onClick={() => setIsMobileMenuOpen(false)}>Heat Treatment & Plating</Link>
                      </li>
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/testing-inspection" className={isActive('/testing-inspection')} onClick={() => setIsMobileMenuOpen(false)}>Testing & Inspection</Link>
                      </li>
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/production-capacity" className={isActive('/production-capacity')} onClick={() => setIsMobileMenuOpen(false)}>Production Capacity</Link>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <Link to="/products" className={isActive('/products')} onClick={() => setIsMobileMenuOpen(false)}>Products</Link>
                  </li>

                  <li className={`has-dropdown ${isInsightsActive ? 'active' : ''} ${isInsightsOpen ? 'open' : ''}`}>
                    <a
                      href="#"
                      className={`insights-toggle ${isInsightsActive ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsInsightsOpen(!isInsightsOpen);
                      }}
                    >
                      Insights <img src="/img/arrow.svg" className="arrow-icon" alt="arrow icon" />
                    </a>
                    <ul className="submenu">
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/blogs" className={`insights ${isActive('/blogs')}`} onClick={() => setIsMobileMenuOpen(false)}>Blogs</Link>
                      </li>
                      <li style={{ borderBottom: 'none' }}>
                        <Link to="/faq" className={`insights ${isActive('/faq')}`} onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
                      </li>
                    </ul>
                  </li>

                  <li>
                    <Link to="/careers" className={isActive('/careers')} onClick={() => setIsMobileMenuOpen(false)}>Careers</Link>
                  </li>

                  <li>
                    <Link to="/contact" className={`contact-btn ${isActive('/contact')}`} onClick={() => setIsMobileMenuOpen(false)}>Contact Us</Link>
                  </li>
                </ul>
              </div>


              <div className="desktop-info-panel desktop-only bgr-info-panel">
                <img src={SITE.logo} alt={`${SITE.name} logo`} className="bgr-info-logo" />
                <p className="bgr-info-tag">{SITE.tagline}</p>
                <a className="bgr-info-line" href={SITE.phoneHref}>{SITE.phone}</a>
                <a className="bgr-info-line" href={`mailto:${SITE.email}`}>{SITE.email}</a>
                <a
                  className="bgr-info-btn"
                  href={`https://wa.me/${SITE.whatsapp}?text=Hi,%20I%20need%20a%20fastener%20quote.`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat on WhatsApp
                </a>
                <a className="bgr-info-btn bgr-info-btn--red" href={SITE.shopUrl} target="_blank" rel="noopener noreferrer">
                  Shop Online
                </a>
              </div>

            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
