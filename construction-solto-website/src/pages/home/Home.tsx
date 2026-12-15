import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SchemaMarkup from '../../components/SchemaMarkup';
import { localBusinessSchema, organizationSchema, articleSchema } from '../../schema/krgSchema';

import { Cog, ShieldCheck, Ruler, Truck, Factory, Wrench } from 'lucide-react';
import { SITE } from '../../config/site';
import './home.css';
import HeroSlider from './HeroSlider';
import WhoWeAre from '../../components/WhoWeAre';
import HomeAbout from './HomeAbout';

export default function Home() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [activeFaq, setActiveFaq] = useState('item1');

  useEffect(() => {
    // Fetch Blogs XML
    fetch('/blogs/blogs.xml')
      .then(response => response.text())
      .then(str => new window.DOMParser().parseFromString(str, 'text/xml'))
      .then(data => {
        const blogNodes = data.querySelectorAll('blog');
        const blogsArray = Array.from(blogNodes)
          .slice(0, 3)
          .map(node => ({
            id: parseInt(node.querySelector('id')?.textContent || '0', 10),
            image: node.querySelector('image')?.textContent || '',
            title: node.querySelector('title')?.textContent || '',
            slug: node.querySelector('slug')?.textContent || '',
            desc: node.querySelector('desc')?.textContent || '',
          }));
        setBlogs(blogsArray);
      })
      .catch(err => console.error('Error loading XML:', err));

    // Scroll Animation (Cards)
    const cards = document.querySelectorAll('.why-space-section .card');
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('show');
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach(card => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  const faqData = [
    {
      id: 'item1',
      question: 'Which fasteners does Solto Innovations and Aviation manufacture ?',
      answer:
        'We manufacture hex bolts, socket head cap screws, nuts (hex, nylock, flange, dome, wing), flat and spring washers, studs, anchors, dowel pins and custom cold-forged parts in carbon steel, alloy steel and stainless steel, from M3 up to M64.',
    },
    {
      id: 'item2',
      question: 'Which grades and standards do you work to ?',
      answer:
        'Property classes 4.6, 8.8, 10.9 and 12.9 (ISO 898-1) and A2/A4 stainless, made to ISO, DIN, IS and ASTM dimensional standards. Custom fasteners are produced to your drawing.',
    },
    {
      id: 'item3',
      question: 'What surface finishes are available ?',
      answer:
        'Plain, black oxide, electro zinc plating (clear, yellow, blue), zinc-nickel, hot-dip galvanising and passivation for stainless parts, depending on the corrosion resistance you need.',
    },
    {
      id: 'item4',
      question: 'Can I order small quantities online ?',
      answer:
        'Yes. Standard catalogue items are available in our online store with GST invoicing, while bulk, OEM and export orders are handled through a quotation. Send your requirement from the Contact page.',
    },
  ];

  const toggleFaq = (id: string) => {
    setActiveFaq(prev => (prev === id ? '' : id));
  };

  return (
    <>
      <SchemaMarkup
        schemas={[localBusinessSchema, organizationSchema, articleSchema]}
      />

      <div className="content home-content">

        {/* 1. HERO: slides (images / videos) from the admin, Company website > Website banners */}
        <HeroSlider />

        {/* 2. ABOUT: photo collage + intro and key figures */}
        <HomeAbout />

        {/* skyline drawing */}
        <section className="who-we-are-section who-we-are-skyline">
          <div className="who-we-are-wave">
            <img className="wave" src="/home-images/wind-mills.svg" alt="Industrial, commercial and power infrastructure" loading="lazy" />
          </div>
        </section>

        {/* 3. PRODUCTS OVERVIEW */}
        <section className="product-section home-categories">
          <div className="container">
            <div className="tech-heading">
              <h1><span className="technology-text">Our</span> <span className="manufacturing-text">Product Range</span></h1>
            </div>
            <div className="cat-grid">
              {[
                ['Bolts', '/bgr/photos/bolts-8.jpg'],
                ['Nuts', '/bgr/photos/nuts-3.jpg'],
                ['Washers', '/bgr/photos/washers-3.jpg'],
                ['Screws', '/bgr/photos/screws-13.jpg'],
                ['Anchors', '/bgr/photos/anchors-9.jpg'],
                ['Pins & Dowels', '/bgr/photos/pins-3.jpg'],
              ].map(([name, img]) => (
                <Link to={`/products/${({ 'Pins & Dowels': 'pins' } as Record<string, string>)[name] || name.toLowerCase()}`} className="cat-card" key={name}>
                  <img src={img} alt={name} loading="lazy" />
                  <h3>{name}</h3>
                </Link>
              ))}
            </div>
            <div className="text-center mt-5">
              <a className="view-all-btn" href={SITE.shopUrl} target="_blank" rel="noopener noreferrer">Shop Online</a>
            </div>
          </div>
        </section>

        {/* 4. TECHNOLOGY & MANUFACTURING CARDS */}
        <section className="why-space-section">
          <div className="container">
            <div className="tech-heading">
              <h1>
                <span className="technology-text">Engineering &amp;</span>{' '}
                <span className="manufacturing-text">Manufacturing</span>
              </h1>
            </div>
            <div className="section-heading">
              <div className="cards">
                <div className="card">
                  <img src={SITE.logo} alt={`${SITE.name} logo`} />
                </div>
                <div className="card">
                  <h2>Forging &amp; Cold Heading</h2>
                  <p>Multi-station cold heading produces strong, grain-aligned bolts, nuts and screws with minimal waste.</p>
                  <p className="number">1</p>
                </div>
                <div className="card">
                  <h2>Thread Rolling &amp; Machining</h2>
                  <p>Rolled threads and CNC machining hold 6g/6H tolerances for smooth, repeatable assembly.</p>
                  <p className="number">2</p>
                </div>
                <div className="card">
                  <h2>Heat Treatment &amp; Plating</h2>
                  <p>Controlled hardening, tempering and corrosion protection for every property class.</p>
                  <p className="number">3</p>
                </div>
                <div className="card">
                  <h2>Test &amp; Inspection</h2>
                  <p>Tensile, hardness, torque and salt-spray testing with lot traceability and test certificates.</p>
                  <p className="number">4</p>
                </div>
                <div className="card">
                  <h2>Production Capacity</h2>
                  <p>High-volume output from M3 to M64 supports OEM, distributor and export orders.</p>
                  <p className="number">5</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. WHO WE ARE & WHAT WE DO */}
        <WhoWeAre />

        {/* 6. BLOG & INSIGHTS */}
        <section className="home-blog-section">
          <div className="container">
            <div className="section-header text-center">
              <h1>Blog &amp; <span>Insights</span></h1>
            </div>
            <div className="row mt-5">
              {blogs.map(blog => (
                <div key={blog.id} className="col-md-6 col-lg-4 blog-card-wrapper">
                  <div className="blog-card">
                    <img src={`/blog-images/${blog.image}`} className="blog-img" alt={blog.title} loading="lazy" />
                    <div className="blog-body">
                      <h3 className="blog-title">{blog.title}</h3>
                      <p className="blog-desc">{blog.desc}</p>
                      {/* <Link to={`/blogs-inner?id=${blog.id}`} className="read-more">
                      Read More <img src="/blog-images/Vector 26.png" alt="arrow" />
                    </Link> */}
                      <Link to={`/insights/${blog.slug}`} className="read-more">
                        Read More <img src="/blog-images/Vector 26.png" alt="arrow" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-5 home-readmore">
              <Link to="/blogs" className="view-all-btn">Read more Blogs</Link>
            </div>
          </div>
        </section>

        {/* 7. FREQUENTLY ASKED QUESTIONS */}
        <section className="home-faq-section">
          <div className="container">
            <div className="section-header">
              <h1>Frequently Asked <span>Question</span></h1>
            </div>
            <div className="row align-items-start">
              <div className="col-lg-12">
                <div className="accordion" id="homeFaqAccordion">
                  {faqData.map(item => (
                    <div className="accordion-item" key={item.id}>
                      <h2 className="accordion-header">
                        <button
                          className={`accordion-button ${activeFaq === item.id ? '' : 'collapsed'}`}
                          type="button"
                          onClick={() => toggleFaq(item.id)}
                        >
                          {item.question}
                        </button>
                      </h2>
                      <div className={`accordion-collapse ${activeFaq === item.id ? 'show' : ''}`}>
                        <div className="accordion-body">{item.answer}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. QUALITY & STRENGTH */}
        <section className="trina-solor-section">
          <div className="container">
            <div className="section-header text-center">
              <h1>
                Quality You Can <br />
                <span>Tighten On</span>
              </h1>
              <h2 className="mt-3">ISO 898-1 Property Classes 4.6 – 12.9</h2>
              <p className="tech-desc mt-4">
                Every lot is traceable from wire rod to finished part, tested and shipped with the documents you need.
              </p>
            </div>
            <div className="tech-features mt-5">
              {[
                [Cog, 'M3 to M64', 'Wide size range'],
                [ShieldCheck, 'Grades 4.6 – 12.9', 'plus A2 / A4 stainless'],
                [Ruler, '6g / 6H', 'Thread tolerance'],
                [Wrench, 'Custom parts', 'Made to your drawing'],
                [Truck, 'On-time', 'Bulk & export supply'],
                [Factory, 'In-house', 'Forge to finish'],
              ].map(([Icon, t1, t2]: any) => (
                <div className="tech-feature-item" key={t1}>
                  <div className="tech-feature-icon"><Icon size={48} color="#d32a1b" strokeWidth={1.6} /></div>
                  <div className="tech-feature-text">{t1}<br />{t2}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </>
  );
}