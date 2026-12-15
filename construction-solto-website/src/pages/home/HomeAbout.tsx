import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ruler, ShieldCheck, Layers, Phone } from 'lucide-react';
import { SITE } from '../../config/site';
import './home-about.css';

/** Studio shots of single parts, shown as chips at the foot of the card. */
const parts = [
  { src: '/home-images/part-nut.webp', alt: 'Nuts' },
  { src: '/home-images/part-washer.webp', alt: 'Washers' },
  { src: '/home-images/part-screw.webp', alt: 'Screws' },
];

// Facts from the product range (see the FAQ on this page): no invented counts.
const stats = [
  { icon: Ruler, value: 'M3–M64', label: 'Size range' },
  { icon: Layers, value: '4.6–12.9', label: 'Property classes' },
  { icon: ShieldCheck, value: 'ISO · DIN', label: 'IS · ASTM standards' },
];

/**
 * Home, right after the banner. Left: a bolt-head hexagon photo inside a slowly turning gear ring, with product
 * photos in orbit and two floating badges. Right: intro, key figures and actions. Parts fade up when scrolled into view.
 */
export default function HomeAbout() {
  const root = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // gentle 3D tilt of the card toward the pointer (mouse only)
  const stage = useRef<HTMLDivElement>(null);
  const tilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el || window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
  };
  const untilt = () => { stage.current?.style.setProperty('--rx', '0deg'); stage.current?.style.setProperty('--ry', '0deg'); };

  return (
    <section ref={root} className={`home-about${shown ? ' is-in' : ''}`}>
      <div className="home-about-layout">
        <div className="ha-visual hs" onMouseMove={tilt} onMouseLeave={untilt} ref={stage}>
          <div className="hs-card">
            <span className="hs-glow" aria-hidden="true" />
            <span className="hs-spot" aria-hidden="true" />
            <span className="hs-grid" aria-hidden="true" />
            <span className="hs-floor" aria-hidden="true" />
            <div className="hs-foot">
              {parts.map((p) => (
                <span key={p.src} className="hs-chip"><img src={p.src} alt="" loading="lazy" />{p.alt}</span>
              ))}
            </div>
          </div>

          <img className="hs-parts" src="/home-images/impeller-cutout.webp" alt={`Machined impeller with bolts, nuts, washers, bearings and brass fittings by ${SITE.name}`} loading="lazy" />

          <span className="hs-pill"><i className="ha-live" aria-hidden="true" /> Precision Engineered</span>
        </div>

        <div className="ha-text">
          <p className="ha-eyebrow ha-up"><span className="ha-eyebrow-line" /> About Solto</p>
          <h2 className="ha-title ha-up">
            Engineering Fasteners Built for{' '}
            <span className="ha-mark">
              Strength
              <svg viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13 C 50 3, 120 3, 197 9" /></svg>
            </span>
          </h2>
          <p className="ha-lead ha-up">
            {SITE.name} is an engineering company manufacturing high-tensile bolts, nuts, washers, screws and anchors
            with in-house cold forging, thread rolling, heat treatment and testing.
          </p>
          <p className="ha-lead ha-up">
            From automotive and machinery to construction, power and solar structures, our fasteners deliver consistent
            quality, traceable batches and dependable on-time supply.
          </p>
          <ul className="ha-stats">
            {stats.map(({ icon: Icon, value, label }) => (
              <li key={label} className="ha-up">
                <span className="ha-stat-icon"><Icon size={18} /></span>
                <strong>{value}</strong>
                <small>{label}</small>
              </li>
            ))}
          </ul>
          <div className="ha-actions ha-up">
            <Link to="/about-bgr" className="ha-btn">Learn More About Us <ArrowRight size={16} /></Link>
            <a href={SITE.phoneHref} className="ha-call">
              <span className="ha-call-icon"><Phone size={16} /></span>
              <span><small>Talk to an engineer</small><strong>{SITE.phone}</strong></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
