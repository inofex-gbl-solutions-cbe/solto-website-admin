import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Elements that fade/slide in as they scroll into view. Elements that use AOS (data-aos) are skipped,
// and so is anything inside a block that is already revealed as a whole (no double animation).
const TARGETS = [
  // headings & intro copy
  'main h1', 'main h2', 'main .section-header', 'main .tech-heading', 'main .openings-header-container',
  'main .who-we-are-content p', 'main .hero-cta', 'main .tech-desc',
  // cards & lists
  'main .cat-card', 'main .jc-card', 'main .jd-card', 'main ul.cards > li', 'main .card', 'main .blog-card', 'main .job-card',
  'main .pro-feature-card', 'main .bgr-cat', 'main .specs-row', 'main .tech-feature-item', 'main .accordion-item',
  'main .cd-card', 'main .al-feature', 'main .about-card', 'main .about-chip',
  'main .contact-modern-form', 'main .view-all-btn', 'main .btn-download',
  // pictures
  'main .wave', 'main .al-hero-img', 'main .al-rings', 'main .fixed-center-slider .slider-wrapper',
  // Who we are & what we do
  'main .who-eyebrow', 'main .who-lead', 'main .who-cards > *', 'main .who-quote', 'main .who-media',
  // Why choose us
  'main .why-us-eyebrow', 'main .why-us-lead', 'main .why-us-list > li', 'main .why-us-media',
  // CTA card
  'main .about-cta-card',
  // footer
  'footer .krg-footer-logo', 'footer .krg-footer-heading', 'footer .krg-footer-links > li', 'footer .krg-footer-social',
].join(',');

// Which way each kind of element travels in
const FROM_LEFT = '.who-eyebrow, .who-lead, .who-cards > *, .who-quote, .why-us-eyebrow, .why-us-lead, .why-us-list > li, .tech-feature-item';
const FROM_RIGHT = '.who-media, .why-us-media';
const ZOOM = '.wave, .al-hero-img, .al-rings, .slider-wrapper, .about-cta-card, .cat-card, .blog-card';
// Blocks that run their own entrance animation
const SKIP = '[data-aos], header, .home-about, .hero-section';

const VARIANTS = ['reveal', 'reveal-in', 'reveal-left', 'reveal-right', 'reveal-zoom'];

export default function useScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.classList.add('reveal-in');
          el.addEventListener('animationend', () => el.classList.remove(...VARIANTS), { once: true });
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );

    const done = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (done.has(el)) return;
        done.add(el);
        if (el.closest(SKIP)) return;
        // parent already animates as a whole: let the child ride along
        if (el.parentElement?.closest('.reveal')) return;
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        const idx = Math.max(0, siblings.indexOf(el)) % 6;
        el.style.setProperty('--reveal-delay', `${idx * 110}ms`);
        el.classList.add('reveal');
        if (el.matches(FROM_LEFT)) el.classList.add('reveal-left');
        else if (el.matches(FROM_RIGHT)) el.classList.add('reveal-right');
        else if (el.matches(ZOOM)) el.classList.add('reveal-zoom');
        io.observe(el);
      });
    };

    // first pass once the new route has rendered, then pick up anything loaded later (blogs, FAQs, products)
    const t = window.setTimeout(scan, 60);
    let pending = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(pending);
      pending = window.setTimeout(scan, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(t);
      window.clearTimeout(pending);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);
}
