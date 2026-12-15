import { Link } from 'react-router-dom';
import { SITE } from '../../config/site';
import './applaunch.css';

const FEATURES = [
  { n: '01', t: 'Search by Standard & Size', d: 'Find any bolt, nut or washer by DIN / ISO number, thread size or material in seconds.' },
  { n: '02', t: 'Assortment Kits', d: 'Ready-made fastener kits and mold components for workshops, maintenance and R&D.' },
  { n: '03', t: 'GST Invoice on Every Order', d: 'Proper tax invoices, order history and easy reordering from your account.' },
  { n: '04', t: 'Bulk Pricing & Free Shipping', d: 'Offers on larger orders with free delivery above the threshold shown in the store.' },
  { n: '05', t: 'Wishlist & Saved Addresses', d: 'Save frequently used parts and delivery addresses for faster checkout.' },
  { n: '06', t: 'Easy Returns & Support', d: 'Quick support by phone or WhatsApp, and simple returns on eligible items.' },
];

export default function AppLaunch() {
  return (
    <div className="content applaunch-content">
      {/* HERO */}
      <section className="al-hero">
        <div className="container">
          <h1 className="al-title">
            <span className="al-blue">Shop Fasteners Online, </span>
            <br />
            <span className="al-red">Right From Your Phone</span>
          </h1>
          <p className="al-subtitle">
            The {SITE.name} online store brings our complete range of bolts, nuts, washers, screws, anchors and mold
            components to your pocket - search, compare, order and track in a few taps.
          </p>

          <div className="al-hero-visual">
            <span className="al-callout al-callout--tl">Search by DIN / Size</span>
            <span className="al-callout al-callout--bl">Wishlist & Saved Addresses</span>
            <span className="al-callout al-callout--tr">GST Invoice on Every Order</span>
            <span className="al-callout al-callout--br">Fast Delivery & Easy Returns</span>

            <img
              className="al-hero-img"
              src="/applaunch-images/ecom-hero.svg"
              alt={`${SITE.name} online store on mobile`}
            />
          </div>

          <div className="al-cta">
            <a className="al-btn al-btn--primary" href={SITE.shopUrl} target="_blank" rel="noopener noreferrer">Open the Store</a>
            <Link className="al-btn al-btn--ghost" to="/products">View Catalogue</Link>
          </div>
        </div>
      </section>

      {/* PRODUCT PAGE + FEATURES */}
      <section className="al-features">
        <div className="container">
          <h2 className="al-heading">
            <span className="al-blue">Everything You Need to </span>
            <span className="al-red">Order with Confidence</span>
          </h2>

          <div className="al-features-grid">
            <div className="al-feature-col">
              {FEATURES.slice(0, 3).map((f) => (
                <div className="al-feature" key={f.n}>
                  <span className="al-feature-n">{f.n}</span>
                  <h4>{f.t}</h4>
                  <p>{f.d}</p>
                </div>
              ))}
            </div>

            <div className="al-rings-wrap">
              <img
                className="al-rings"
                src="/applaunch-images/ecom-rings.svg"
                alt={`${SITE.name} online store - product page`}
                loading="lazy"
              />
            </div>

            <div className="al-feature-col">
              {FEATURES.slice(3).map((f) => (
                <div className="al-feature" key={f.n}>
                  <span className="al-feature-n">{f.n}</span>
                  <h4>{f.t}</h4>
                  <p>{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="al-closing">
        <div className="container">
          <h2>Ready to order?</h2>
          <p>Browse the full range online, or talk to our team for bulk and custom requirements.</p>
          <div className="al-cta">
            <a className="al-btn al-btn--primary" href={SITE.shopUrl} target="_blank" rel="noopener noreferrer">Shop Online</a>
            <a className="al-btn al-btn--ghost-dark" href={`https://wa.me/${SITE.whatsapp}?text=Hi,%20I%20need%20a%20fastener%20quote.`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}
