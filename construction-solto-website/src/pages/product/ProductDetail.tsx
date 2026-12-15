import { lazy, Suspense, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, FileCheck, Gauge, Layers, Ruler, ShieldCheck, Truck, Wrench, Zap, Cog } from 'lucide-react';
import { SITE } from '../../config/site';
import { findProduct, PRODUCTS } from './productData';
import { type AdminProduct, productKey, productPhoto, specPair, useAdminProducts } from '../../lib/adminProducts';
import './product-detail.css';

const Product360 = lazy(() => import('./Product360'));

const ICONS = { strength: ShieldCheck, precision: Ruler, corrosion: Layers, range: Gauge, custom: Wrench, quality: FileCheck, fit: Cog, speed: Zap } as const;

export default function ProductDetail() {
  const { slug } = useParams();
  const p = findProduct(slug);
  const admin = useAdminProducts();
  const a = p ? undefined : admin.products.find((x) => productKey(x) === slug);

  useEffect(() => {
    if (p) document.title = `${p.name} | ${SITE.name}`;
    else if (a) document.title = `${a.title} | ${SITE.name}`;
  }, [p, a]);

  if (!p && a) return <AdminProductDetail p={a} others={admin.products.filter((x) => x.id !== a.id)} />;
  if (!p && !admin.loaded) return <div className="pd-notfound" aria-busy="true" />;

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

/** Detail page of a product added in the admin (Website content > Products & services), in the same design. */
function AdminProductDetail({ p, others }: { p: AdminProduct; others: AdminProduct[] }) {
  const photo = productPhoto(p);
  const pictures = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];
  const points = [...p.highlights, ...p.benefits].filter((x, i, all) => x && all.indexOf(x) === i);
  const specs = p.specs.map(specPair);
  const related = (p.category ? others.filter((x) => x.category === p.category) : []).concat(others.filter((x) => x.category !== p.category)).slice(0, 4);
  return (
    <div className="pd">
      <section className="pd-hero" style={photo ? { backgroundImage: `url(${photo})` } : { background: 'linear-gradient(135deg, #5c140a 0%, #1c1414 100%)' }}>
        <div className="pd-hero-overlay" />
        <div className="pd-hero-text">
          <nav className="pd-crumbs" aria-label="Breadcrumb">
            <Link to="/products">Products</Link><ChevronRight size={14} />{p.category && <><span>{p.category}</span><ChevronRight size={14} /></>}<span>{p.title}</span>
          </nav>
          <h1>{p.title}</h1>
          {p.model && <p>Model {p.model}</p>}
        </div>
      </section>

      <section className="pd-main">
        <div className="pd-main-grid">
          <div className="adm-gallery">
            {pictures.length ? <img src={pictures[0]} alt={p.title} className="adm-gallery-main" /> : <div className="adm-gallery-main adm-noimg">{p.title.slice(0, 1)}</div>}
            {pictures.length > 1 && <div className="adm-gallery-thumbs">{pictures.slice(1, 5).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}</div>}
          </div>
          <div className="pd-summary">
            <h2>About {p.title}</h2>
            {p.summary && <p className="pd-intro">{p.summary}</p>}
            {points.length > 0 && <ul className="pd-highlights">{points.slice(0, 5).map((t) => <li key={t}><Check size={18} /> <span>{t}</span></li>)}</ul>}
            <div className="pd-actions">
              <Link to="/contact" className="pd-btn pd-btn--primary">Request a quote</Link>
              {p.brochure && <a href={p.brochure} target="_blank" rel="noopener noreferrer" className="pd-btn pd-btn--ghost">Download brochure</a>}
              {p.videoUrl && <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className="pd-btn pd-btn--ghost">Watch video</a>}
            </div>
          </div>
        </div>
      </section>

      {p.body && (
        <section className="pd-section">
          <div className="pd-wrap adm-body" dangerouslySetInnerHTML={{ __html: p.body }} />
        </section>
      )}

      {(specs.length > 0 || p.applications.length > 0) && (
        <section className="pd-section pd-section--alt">
          <div className="pd-wrap pd-two">
            {specs.length > 0 && (
              <div>
                <h2 className="pd-h2"><span>Technical</span> <em>Specifications</em></h2>
                <div className="pd-specs">{specs.map((x) => <div className="pd-spec" key={x.label + x.value}><div>{x.label}</div><div>{x.value}</div></div>)}</div>
              </div>
            )}
            {p.applications.length > 0 && (
              <div>
                <h2 className="pd-h2"><span>Where</span> <em>It's Used</em></h2>
                <div className="pd-chips">{p.applications.map((x) => <span key={x}>{x}</span>)}</div>
              </div>
            )}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="pd-section">
          <div className="pd-wrap">
            <h2 className="pd-h2"><span>Related</span> <em>Products</em></h2>
            <div className="pd-related">
              {related.map((x) => (
                <Link key={x.id} to={`/products/${productKey(x)}`} className="pd-rel">
                  {productPhoto(x) ? <img src={productPhoto(x)} alt={x.title} loading="lazy" /> : <div className="adm-noimg" style={{ position: 'absolute', inset: 0, fontSize: 48 }}>{x.title.slice(0, 1)}</div>}
                  <span>{x.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pd-cta">
        <h2>Need {p.title.toLowerCase()} for your project?</h2>
        <p>Tell us the quantity and specification. Our team replies with a quotation.</p>
        <div className="pd-actions" style={{ justifyContent: 'center' }}>
          <Link to="/contact" className="pd-btn pd-btn--light">Request a quote</Link>
          {SITE.phone && <a href={SITE.phoneHref} className="pd-btn pd-btn--outline">Call {SITE.phone}</a>}
        </div>
      </section>
    </div>
  );
}
