import { Link } from 'react-router-dom';
import { ShieldCheck, Ruler, Factory, Truck, FileCheck } from 'lucide-react';
import './products.css';
import { SITE } from '../../config/site';
import FixedCenterSlider from './slider/FixedCenterSlider';

const FEATURES = [
    { Icon: ShieldCheck, title: 'High Tensile Strength', desc: 'Property classes 4.6, 8.8, 10.9 and 12.9 plus A2/A4 stainless' },
    { Icon: Ruler, title: 'Precision Threads', desc: 'Rolled threads held to 6g / 6H tolerance, M3 to M64' },
    { Icon: Factory, title: 'Made In-House', desc: 'Cold forging, machining, heat treatment and plating under one roof' },
    { Icon: FileCheck, title: 'Traceable Lots', desc: 'Batch traceability and test certificates on request' },
    { Icon: Truck, title: 'Bulk & Custom', desc: 'Standard catalogue parts or special fasteners made to your drawing' },
];

const SLUGS: Record<string, string> = { 'Bolts': 'bolts', 'Nuts': 'nuts', 'Washers': 'washers', 'Screws': 'screws', 'Anchors': 'anchors', 'Pins & Dowels': 'pins' };

const CATEGORIES = [
    { name: 'Bolts', img: '/bgr/products/seed-hexbolt-zinc.svg', items: ['Hex bolts (ISO 4014 / 4017, DIN 933 / 931)', 'Carriage bolts', 'Socket head cap screws', 'Anchor & foundation bolts'], photo: '/bgr/photos/bolts-7.jpg' },
    { name: 'Nuts', img: '/bgr/products/seed-nut-steel.svg', items: ['Hex nuts (ISO 4032, DIN 934)', 'Nylock & flange nuts', 'Dome (cap) nuts', 'Wing nuts'], photo: '/bgr/photos/nuts-3.jpg' },
    { name: 'Washers', img: '/bgr/products/seed-washer-zinc.svg', items: ['Flat washers (DIN 125 / 9021)', 'Spring washers (DIN 127)', 'Fender & structural washers'], photo: '/bgr/photos/washers-3.jpg' },
    { name: 'Screws', img: '/bgr/products/seed-socketcap-steel.svg', items: ['Machine screws', 'Self-tapping screws', 'Countersunk & pan head', 'Grub screws'], photo: '/bgr/photos/screws-4.jpg' },
    { name: 'Anchors', img: '/bgr/products/seed-anchor-zinc.svg', items: ['Wedge anchors', 'Sleeve anchors', 'Hollow wall anchors'], photo: '/bgr/photos/anchors-8.jpg' },
    { name: 'Pins & Dowels', img: '/bgr/products/seed-dowel-steel.svg', items: ['Dowel pins', 'Taper pins', 'Custom turned parts'], photo: '/bgr/photos/pins-3.jpg' },
];

const SPECS = [
    { label: 'Size Range', value: 'M3 to M64 (metric); imperial on request' },
    { label: 'Materials', value: 'Carbon steel, alloy steel, stainless steel A2 / A4, brass' },
    { label: 'Property Classes', value: '4.6, 5.6, 8.8, 10.9, 12.9 (ISO 898-1); nuts 4, 8, 10, 12 (ISO 898-2)' },
    { label: 'Thread Tolerance', value: '6g (bolts) / 6H (nuts)' },
    { label: 'Finishes', value: 'Plain, black oxide, electro zinc, zinc-nickel, hot-dip galvanised, passivated' },
    { label: 'Standards', value: 'ISO, DIN, IS 1363 / 1364, ASTM A193 / A307' },
    { label: 'Documents', value: 'Mill test certificate, inspection report on request' },
    { label: 'Supply', value: 'Bulk, OEM, distributor and export orders; custom parts to drawing' },
];

export default function Products() {
    return (
        <div className="products">
            {/* Hero */}
            <section className="hero">
                <img className="hero-video" src="/bgr/photos/nuts-6.jpg" alt="Precision fasteners" />
                <div className="hero-content">
                    <h1 className="hero-title">Fasteners Catalogue</h1>
                    <p className="hero-description">Bolts, nuts, washers, screws, anchors and pins by {SITE.name}</p>
                </div>
            </section>

            {/* About */}
            <section className="pro-sec">
                <div className="container pro-sec-inner">
                    <h2 className="pro-heading">
                        <span className="text-green">Our</span>{' '}
                        <span className="text-red">Fasteners</span>
                    </h2>
                    <p className="pro-text">
                        {SITE.name} manufactures a complete range of industrial fasteners with controlled forging, thread rolling, heat treatment and finishing — so every bolt, nut and washer performs the same on the 1,000th piece as on the first.
                    </p>
                    <p className="pro-text">
                        Choose from standard catalogue parts or send us a drawing for a custom fastener. Small quantities can be ordered from our online store; bulk and OEM orders are quoted directly.
                    </p>
                </div>
            </section>

            <FixedCenterSlider />

            {/* Key Features */}
            <section className="pro-key-sec">
                <div className="container">
                    <div className="pro-key-heading">
                        <h2 className="pro-heading">
                            <span className="text-green">Key</span>{' '}
                            <span className="text-red">Features</span>
                        </h2>
                        <p className="pro-text">Discover the precision engineering and quality controls that make our fasteners stronger and more reliable.</p>
                    </div>
                    <div className="pro-features-grid">
                        {FEATURES.map(({ Icon, title, desc }) => (
                            <div className="pro-feature-card" key={title}>
                                <div className="pro-feature-icon-wrap">
                                    <Icon size={40} color="#d32a1b" strokeWidth={1.6} />
                                </div>
                                <h4 className="pro-feature-title">{title}</h4>
                                <p className="pro-feature-desc">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="pro-sec">
                <div className="container">
                    <h2 className="pro-heading" style={{ textAlign: 'center' }}>
                        <span className="text-green">Product</span>{' '}
                        <span className="text-red">Range</span>
                    </h2>
                    <div className="bgr-cat-list">
                        {CATEGORIES.map((c) => (
                            <Link to={`/products/${SLUGS[c.name]}`} className="bgr-cat" key={c.name} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }} aria-label={`${c.name} - view details and 360° model`}>
                                <img className="bgr-cat-photo" src={c.photo} alt={c.name} loading="lazy" />
                                <div className="bgr-cat-body">
                                    <img className="bgr-cat-icon" src={c.img} alt="" />
                                    <h3>{c.name}</h3>
                                    <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
                                    <span style={{ display: 'inline-block', marginTop: 12, color: '#d32a1b', fontWeight: 700, fontSize: 15 }}>View 360° &amp; details →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Technical Specifications */}
            <section className="tech-specs">
                <div className="container">
                    <h2 className="pro-heading tech-specs-heading">
                        <span className="text-green">Technical</span>{' '}
                        <span className="text-red">Specifications</span>
                    </h2>
                    <div className="specs-list">
                        {SPECS.map((s) => (
                            <div className="specs-row" key={s.label}>
                                <div className="specs-label">{s.label}</div>
                                <div className="specs-value">{s.value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="logo-section">
                <div className="container">
                    <div className="buttons">
                        <Link className="btn-download" to="/contact">Request a Quote</Link>
                        <a className="btn-download" href={SITE.shopUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 16, background: '#6f7069' }}>
                            Shop Online
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
