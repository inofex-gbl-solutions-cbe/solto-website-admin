import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ruler, Factory, Truck, Wrench, ArrowRight, Phone } from 'lucide-react';
import { SITE } from '../config/site';
import './who-we-are.css';

/** Each card swaps the picture and the paragraph on the right. */
const highlights = [
  {
    icon: Factory, label: 'Precision Fastener Manufacturing', to: '/forging-cold-heading', more: 'See how we make them',
    img: '/home-images/fasteners-cluster.webp', alt: 'Bolts, nuts, washers and screws',
    text: 'manufactures bolts, nuts, washers, screws, studs, anchors and pins in-house, with cold forging, thread rolling, heat treatment and testing behind every part, so it fits correctly and holds under load.',
  },
  {
    icon: Truck, label: 'Pan-India & Export Supply', to: '/production-capacity', more: 'Our production capacity',
    img: '/home-images/assembly-cutout.webp', alt: 'Fasteners, gears and bearings for machinery',
    text: 'supplies OEMs, contractors and distributors across India and abroad, with batch-traceable lots, test certificates on request and dependable, on-time dispatch.',
  },
  {
    icon: Wrench, label: 'Custom Parts to Your Drawing', to: '/contact', more: 'Send us your drawing',
    img: '/home-images/impeller-cutout.webp', alt: 'Custom machined impeller with matching fasteners',
    text: 'makes special fasteners and machined parts to your drawing or sample, in the material, grade and finish you need, from prototype quantities to full production runs.',
  },
];

/** "Who We Are & What We Do?": highlight cards, product photo with hand-drawn arrows, intro and a call button. Used on Home and About. */
export default function WhoWeAre() {
  const [active, setActive] = useState(0);
  const cur = highlights[active];
  return (
    <section className="who-section">
      <div className="who-layout">
        <ul className="who-cards">
          {highlights.map(({ icon: Icon, label }, i) => (
            <li key={label}>
              <button type="button" className={`who-card${i === active ? ' active' : ''}`} aria-pressed={i === active} onClick={() => setActive(i)}>
                <span className="who-card-icon"><Icon size={26} strokeWidth={1.8} /></span>
                <span className="who-card-label">{label}</span>
                <span className="who-card-arrow"><ArrowRight size={20} /></span>
              </button>
            </li>
          ))}
        </ul>

        <div className="who-media">
          <svg className="who-arrow who-arrow-top" viewBox="0 0 160 70" aria-hidden="true">
            <path d="M4 22 C 40 2, 100 0, 140 52" fill="none" stroke="#111" strokeWidth="3" strokeDasharray="12 9" strokeLinecap="round" />
            <path d="M124 48 L142 58 L144 38" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <img key={cur.img} className="who-swap" src={cur.img} alt={`${cur.alt}, by ${SITE.name}`} width={1000} height={1000} loading="lazy" />
          <svg className="who-arrow who-arrow-bottom" viewBox="0 0 160 70" aria-hidden="true">
            <path d="M156 4 C 140 50, 70 66, 14 48" fill="none" stroke="#111" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
            <path d="M30 36 L12 47 L28 60" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="who-text">
          <p className="who-eyebrow"><Ruler size={18} /> {SITE.name}</p>
          <h2 className="who-title">Who We Are &amp; What We Do?</h2>
          <p key={active} className="who-lead who-swap-text">
            {SITE.name} {cur.text}
          </p>
          <Link className="who-more" to={cur.to}>{cur.more} <ArrowRight size={16} /></Link>
          <a className="who-quote" href={SITE.phoneHref}>
            <span className="who-quote-icon"><Phone size={24} /></span>
            <span>
              <strong>Get a Quote Now!</strong>
              <small>CALL US: {SITE.phone}</small>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
