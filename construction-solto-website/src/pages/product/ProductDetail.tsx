import { lazy, Suspense, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, FileCheck, Gauge, Layers, Ruler, ShieldCheck, Truck, Wrench, Zap, Cog } from 'lucide-react';
import { SITE } from '../../config/site';
import { findProduct, PRODUCTS } from './productData';
import './product-detail.css';

const Product360 = lazy(() => import('./Product360'));

const ICONS = { strength: ShieldCheck, precision: Ruler, corrosion: Layers, range: Gauge, custom: Wrench, quality: FileCheck, fit: Cog, speed: Zap } as const;

export default function ProductDetail() {
  const { slug } = useParams();
  const p = findProduct(slug);

  useEffect(() => {
    if (p) document.title = `${p.name} | ${SITE.name}`;
  }, [p]);

  if (!p) {
    return (
      <div className="pd-notfound">
        <h1>Product not found</h1>
        <p>We could not find that product. Browse the full catalogue instead.</p>
        <Link to="/products" className="pd-btn pd-btn--primary">View all products</Link>
      </div>
    );
  }

  const others = PRODUCTS.filter((x) => x.slug !== p.slug);
  const quote = `/contact`;

  return (
    <div className="pd">
      <section className="pd-hero" style={{ backgroundImage: `url(${p.photo})` }}>
        <div className="pd-hero-overlay" />
        <div className="pd-hero-text">
          <nav className="pd-crumbs" aria-label="Breadcrumb">
            <Link to="/products">Products</Link><ChevronRight size={14} /><span>{p.name}</span>
          </nav>
          <h1>{p.name}</h1>
          <p>{p.tagline}</p>
        </div>
      </section>

      <section className="pd-main">
        <div className="pd-main-grid">
          <Suspense fallback={<div className="p360 p360--loading">Loading 3D view…</div>}>
            <Product360 key={p.slug} model={p.model} finishes={p.finishes} label={p.name} />
          </Suspense>

          <div className="pd-summary">
            <h2>About {p.name.toLowerCase()}</h2>
            <p className="pd-intro">{p.intro}</p>
            <ul className="pd-highlights">
              {p.features.slice(0, 4).map((f) => <li key={f.title}><Check size={18} /> <span><b>{f.title}.</b> {f.desc}</span></li>)}
            </ul>
            <div className="pd-actions">
              <Link to={quote} className="pd-btn pd-btn--primary">Request a quote</Link>
              <a href={SITE.shopUrl} target="_blank" rel="noopener noreferrer" className="pd-btn pd-btn--ghost">Shop online</a>
            </div>
            <div className="pd-ship"><Truck size={16} /> Bulk, OEM and export supply · Test certificates on request</div>
          </div>
        </div>
      </section>

      <section className="pd-section">
        <div className="pd-wrap">
          <h2 className="pd-h2"><span>Key</span> <em>Features</em></h2>
          <div className="pd-features">
            {p.features.map((f) => {
              const Icon = ICONS[f.icon];
              return (
                <div className="pd-feature" key={f.title}>
                  <div className="pd-feature-icon"><Icon size={26} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pd-section pd-section--alt">
        <div className="pd-wrap pd-two">
          <div>
            <h2 className="pd-h2 pd-h2--left"><span>Technical</span> <em>Specifications</em></h2>
            <div className="pd-specs">
              {p.specs.map((s) => (
                <div className="pd-spec" key={s.label}><div>{s.label}</div><div>{s.value}</div></div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="pd-h2 pd-h2--left"><span>Types</span> <em>Available</em></h2>
            <ul className="pd-types">
              {p.types.map((t) => <li key={t}><Check size={16} /> {t}</li>)}
            </ul>
            <h3 className="pd-h3">Typical applications</h3>
            <div className="pd-chips">
              {p.applications.map((a) => <span key={a}>{a}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="pd-section">
        <div className="pd-wrap">
          <h2 className="pd-h2"><span>More</span> <em>Fasteners</em></h2>
          <div className="pd-related">
            {others.map((o) => (
              <Link to={`/products/${o.slug}`} className="pd-rel" key={o.slug}>
                <img src={o.photo} alt={o.name} loading="lazy" />
                <span>{o.name} <ChevronRight size={16} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pd-cta">
        <h2>Need a custom size or grade?</h2>
        <p>Send us your drawing or requirement and we will quote quickly.</p>
        <div className="pd-actions" style={{ justifyContent: 'center' }}>
          <Link to={quote} className="pd-btn pd-btn--light">Request a quote</Link>
          <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, I need a quote for ${p.name}.`)}`} target="_blank" rel="noopener noreferrer" className="pd-btn pd-btn--outline">Chat on WhatsApp</a>
        </div>
      </section>
    </div>
  );
}
