import { Link } from 'react-router-dom';
import { SITE } from '../../config/site';
import { Award, Settings, Globe, Ruler, ArrowRight, Phone } from 'lucide-react';
import WhoWeAre from '../../components/WhoWeAre';
import './about-css/about-krg.css';

const values = [
  { title: 'Precision', desc: 'Tight dimensional and thread tolerances, controlled at every stage from raw material to final inspection.' },
  { title: 'Traceability', desc: 'Material grade and batch records maintained so every lot can be traced back to its source.' },
  { title: 'On-time delivery', desc: 'Planned production and dispatch so your assembly lines and projects are never kept waiting.' },
];



const products = ['Bolts', 'Nuts', 'Washers', 'Screws', 'Studs', 'Anchors', 'Pins'];

const industries = [
  'Automotive',
  'Construction & Infrastructure',
  'Power & Energy (incl. solar mounting structures)',
  'Machinery & Equipment',
  'Mould & Tooling',
  'Railways',
];

const standards = ['ISO 898-1', 'ISO 4014 / 4017 / 4032', 'DIN 933 / 934 / 125', 'IS 1363 / 1364', 'ASTM A193 / A307'];

const whyUs = [
  { icon: Award, title: 'Standards-Driven Quality', desc: 'Manufactured to ISO, DIN, IS and ASTM requirements, with documented inspection on every lot.' },
  { icon: Settings, title: 'Custom Engineering', desc: 'Fasteners made to your drawings or samples, in the material, grade and finish your application needs.' },
  { icon: Globe, title: 'Flexible, Reliable Supply', desc: 'From prototype lots to bulk OEM and export orders, backed by responsive technical and sales support.' },
];

export default function AboutBGR() {
  return (
    <div className="content about-content">
      <section className="hero-section">
        <div className="overlay">
          <h1>About {SITE.name}</h1>
          <p>{SITE.tagline}</p>
        </div>
      </section>

      <WhoWeAre />

      <section className="about-section alt">
        <div className="container">
          <div className="about-grid">
            <div className="about-card">
              <h3>Our Vision</h3>
              <p>To be a trusted name in precision fasteners, known for quality that engineers can rely on.</p>
            </div>
            <div className="about-card red">
              <h3>Our Mission</h3>
              <p>To manufacture dependable, standards-compliant fasteners and support our customers with consistent quality and timely delivery.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="container">
          <h2 className="about-heading">Our <span>Values</span></h2>
          <div className="about-grid" style={{ marginTop: 30 }}>
            {values.map((v) => (
              <div className="about-card" key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section alt">
        <div className="container about-layout">
          <img src="/bgr/photos/nuts-3.jpg" alt={`Fasteners manufactured by ${SITE.name}`} />
          <div>
            <h2 className="about-heading" style={{ textAlign: 'left' }}>What We <span>Make</span></h2>
            <p>Our product range covers the core fastener families used across industry:</p>
            <div className="about-chips" style={{ justifyContent: 'flex-start' }}>
              {products.map((p) => (
                <span className="about-chip" key={p}>{p}</span>
              ))}
            </div>
            <p style={{ marginTop: 16 }}>
              Available in a range of materials, strength grades and surface finishes, including custom specifications.
            </p>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="container">
          <h2 className="about-heading">Industries <span>We Serve</span></h2>
          <div className="about-chips" style={{ marginTop: 30 }}>
            {industries.map((i) => (
              <span className="about-chip light" key={i}>{i}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section alt">
        <div className="container">
          <h2 className="about-heading">Standards We <span>Manufacture To</span></h2>
          <p className="about-sub">Our fasteners are manufactured to the dimensional and mechanical requirements of these standards, depending on the product and order.</p>
          <div className="about-chips">
            {standards.map((s) => (
              <span className="about-chip" key={s}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section why-us">
        <div className="container why-us-layout">
          <div className="why-us-text">
            <p className="why-us-eyebrow"><Ruler size={15} /> Why Choose Us ?</p>
            <h2 className="why-us-title">Excellence in Precision Fasteners !</h2>
            <p className="why-us-lead">
              {SITE.name} manufactures bolts, nuts, washers, screws, studs, anchors and pins engineered for strength,
              fit and repeatability. From standard catalogue sizes to parts made to your drawing, our fasteners are
              trusted across automotive, construction, power, machinery and railway applications.
            </p>
            <ul className="why-us-list">
              {whyUs.map(({ icon: Icon, title, desc }) => (
                <li key={title}>
                  <span className="why-us-icon"><Icon size={24} strokeWidth={1.9} /></span>
                  <div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="why-us-media">
            <span className="why-us-dots" aria-hidden="true" />
            <img className="why-us-main" src="/bgr/photos/bolts-7.jpg" alt={`Bolts manufactured by ${SITE.name}`} loading="lazy" />
            <div className="why-us-badge">
              <Ruler size={24} strokeWidth={1.8} />
              <strong>M3–M64</strong>
              <span>Sizes Manufactured</span>
            </div>
            <div className="why-us-inset">
              <img src="/bgr/photos/mold-5.jpg" alt={`${SITE.name} manufacturing`} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="about-cta-card">
          <span className="about-cta-glow" aria-hidden="true" />
          <div className="about-cta-text">
            <p className="about-cta-eyebrow">Let&apos;s build it together</p>
            <h2>Need fasteners for your <span>next project?</span></h2>
            <p>Share your drawing or requirement and we will get back with a quote.</p>
            <div className="about-cta-actions">
              <Link to="/contact" className="about-cta-btn">Get a Quote <ArrowRight size={17} /></Link>
              <a href={SITE.phoneHref} className="about-cta-call"><Phone size={16} /> {SITE.phone}</a>
            </div>
          </div>
          <img className="about-cta-img" src="/home-images/fasteners-cluster.webp" alt="" aria-hidden="true" loading="lazy" />
        </div>
      </section>
    </div>
  );
}
