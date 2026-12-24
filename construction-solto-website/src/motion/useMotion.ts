import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import './motion.css';

/*
 * Site-wide motion layer (mounted once in Layout). Everything here is progressive: it only decorates elements that
 * the pages already render, and it switches itself off for people who ask for reduced motion.
 *
 *  - smooth, slightly slowed scrolling on desktop (Lenis)
 *  - scroll progress bar
 *  - parallax: hero video and text, banner backgrounds, photos
 *  - 3D tilt with a moving glare on cards
 *  - magnetic buttons, click ripple, cursor ring
 */

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

// ---------- what gets which effect ----------
/** Cards that tilt in 3D towards the cursor. */
const TILT = [
  '.cat-card', '.why-space-section .cards .card', '.blog-card', '.job-card', '.pro-feature-card', '.bgr-cat', '.cd-card',
  '.al-feature', '.about-card', '.who-cards > *', '.jc-card', '.dealer-card', '.home-about .stat', '.home-about [class*="stat-card"]',
  '.product-card', '.pd-card', '.fsm-card', '.adpvm-card', '.aitech-card', '.ti-card', '.pc-card',
].join(',');
/** Buttons that lean towards the cursor and ripple on click. */
const MAGNETIC = [
  '.view-all-btn', '.hero-btn', '.btn-download', '.job-apply-btn', '.contact-modern-submit', 'a.contact-btn', '.about-cta-card a',
  '.home-about a[class*="btn"]', 'main button[type="submit"]', 'main a[class*="-btn"]', 'main button[class*="-btn"]',
].join(',');
/** Section backgrounds that drift slower than the page (background-image banners). */
const BG_PARALLAX = [
  '.trina-solor-section', '.careers-banner', '.contact-banner', '.banner', '.adpvm-hero', '.aitech-hero', '.fsm-hero',
  '.pd-hero', '.about-hero', '.ab-hero', '.blog-banner', '.faq-banner', '.legal-banner', '.pwu-banner', '.inner-banner',
  'main section[class*="banner"]', 'main section[class*="hero"]:not(.hero-section)',
].join(',');
/** Photos that float a little against the scroll; [selector, speed]. */
const IMG_PARALLAX: [string, number][] = [
  ['.who-media img', -0.08],
  ['.why-us-media img', -0.08],
  ['.al-hero-img', -0.1],
  ['.tech-heading', 0.05],
];

export default function useMotion() {
  const { pathname } = useLocation();

  // ---------- once: smooth scroll, progress bar, cursor ----------
  useEffect(() => {
    if (reduced()) return;
    const root = document.documentElement;
    root.classList.add('motion-on');

    // Smooth scrolling on mouse/trackpad devices only (touch keeps its native feel).
    let lenis: Lenis | null = null;
    let raf = 0;
    if (finePointer()) {
      lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, allowNestedScroll: true, anchors: true });
      (window as any).__lenis = lenis;
      const loop = (t: number) => { lenis!.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }

    // Scroll progress bar
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    // Cursor ring that eases after the pointer and swells over anything clickable.
    let ring: HTMLDivElement | null = null;
    let rx = -100, ry = -100, tx = -100, ty = -100, ringRaf = 0;
    const onPointer = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      if (!ring) return;
      ring.classList.toggle('is-hot', !!(e.target as Element)?.closest?.('a, button, [role="button"], input, select, textarea, label'));
      ring.classList.remove('is-hidden');
    };
    const onLeave = () => ring?.classList.add('is-hidden');
    const onDown = () => ring?.classList.add('is-down');
    const onUp = () => ring?.classList.remove('is-down');
    if (finePointer()) {
      ring = document.createElement('div');
      ring.className = 'cursor-ring is-hidden';
      ring.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ring);
      const follow = () => {
        rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
        ring!.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        ringRaf = requestAnimationFrame(follow);
      };
      ringRaf = requestAnimationFrame(follow);
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.addEventListener('pointerleave', onLeave);
      window.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
    }

    // Click ripple on buttons
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element)?.closest?.<HTMLElement>(MAGNETIC);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const s = document.createElement('span');
      const d = Math.max(r.width, r.height) * 2;
      s.className = 'motion-ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      el.classList.add('has-ripple');
      el.appendChild(s);
      s.addEventListener('animationend', () => s.remove(), { once: true });
    };
    document.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(ringRaf);
      lenis?.destroy(); delete (window as any).__lenis;
      bar.remove(); ring?.remove();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('click', onClick);
      root.classList.remove('motion-on');
    };
  }, []);

  // ---------- per page: parallax, tilt, magnetic ----------
  useEffect(() => {
    if (reduced()) return;
    // new page starts at the top without a smooth glide from the old position
    (window as any).__lenis?.scrollTo(0, { immediate: true, force: true });

    const bar = () => document.querySelector<HTMLElement>('.scroll-progress');
    const fine = finePointer();
    const cleanups: (() => void)[] = [];
    const bound = new WeakSet<Element>();

    let bgEls: HTMLElement[] = [];
    let imgEls: [HTMLElement, number][] = [];
    let hero: { media: HTMLElement[]; text: HTMLElement[]; el: HTMLElement } | null = null;

    // 3D tilt + glare
    const bindTilt = (el: HTMLElement) => {
      el.classList.add('tilt');
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);
      let frame = 0;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 9}deg) rotateY(${(px - 0.5) * 11}deg) translate3d(0, -8px, 0) scale(1.02)`;
          el.style.setProperty('--gx', `${px * 100}%`);
          el.style.setProperty('--gy', `${py * 100}%`);
        });
      };
      const enter = () => el.classList.add('is-tilting');
      const leave = () => { cancelAnimationFrame(frame); el.classList.remove('is-tilting'); el.style.transform = ''; };
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      cleanups.push(() => {
        el.removeEventListener('pointerenter', enter); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave);
        glare.remove(); el.classList.remove('tilt', 'is-tilting'); el.style.transform = '';
      });
    };

    // Magnetic pull (uses the independent `translate` property so it stacks with hover transforms)
    const bindMagnet = (el: HTMLElement) => {
      el.classList.add('magnetic');
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.28}px ${(e.clientY - r.top - r.height / 2) * 0.38}px`;
      };
      const leave = () => { el.style.translate = ''; };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.style.translate = ''; el.classList.remove('magnetic'); });
    };

    const scan = () => {
      if (fine) {
        document.querySelectorAll<HTMLElement>(TILT).forEach((el) => { if (!bound.has(el) && !el.closest('header, footer')) { bound.add(el); bindTilt(el); } });
        document.querySelectorAll<HTMLElement>(MAGNETIC).forEach((el) => { if (!bound.has(el)) { bound.add(el); bindMagnet(el); } });
      }
      bgEls = Array.from(document.querySelectorAll<HTMLElement>(BG_PARALLAX)).filter((el) => /url\(/.test(getComputedStyle(el).backgroundImage));
      imgEls = IMG_PARALLAX.flatMap(([sel, speed]) => Array.from(document.querySelectorAll<HTMLElement>(`main ${sel}`))
        // skip anything positioned with its own `translate` (overwriting it would knock it out of place)
        .filter((el) => el.style.translate || ['none', '0px'].includes(getComputedStyle(el).translate))
        .map((el) => [el, speed] as [HTMLElement, number]));
      const h = document.querySelector<HTMLElement>('main .hero-section');
      hero = h ? { el: h, media: Array.from(h.querySelectorAll<HTMLElement>('.hero-video, .hero-poster-stage')), text: Array.from(h.querySelectorAll<HTMLElement>('.overlay .container > *')) } : null;
      update();
    };

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight, y = window.scrollY;
      const max = document.documentElement.scrollHeight - vh;
      const b = bar(); if (b) b.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

      if (hero) {
        const hh = hero.el.offsetHeight || vh;
        if (y < hh * 1.2) {
          const k = Math.min(1, y / hh);
          hero.media.forEach((m) => { m.style.translate = `0 ${y * 0.38}px`; m.style.scale = `${1 + k * 0.12}`; });
          hero.text.forEach((t) => { t.style.translate = `0 ${y * 0.22}px`; t.style.opacity = `${1 - k * 1.15}`; });
        }
      }
      for (const el of bgEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 while it crosses the screen
        el.style.backgroundPosition = `center ${Math.max(0, Math.min(100, 50 + p * 32))}%`;
      }
      for (const [el, speed] of imgEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.translate = `0 ${(r.top + r.height / 2 - vh / 2) * speed}px`;
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const t = window.setTimeout(scan, 80);
    let pending = 0;
    const mo = new MutationObserver((muts) => {
      // ignore our own glare/ripple nodes
      if (muts.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n instanceof HTMLElement && /tilt-glare|motion-ripple|cursor-ring|scroll-progress/.test(n.className)))) return;
      window.clearTimeout(pending);
      pending = window.setTimeout(scan, 160);
    });
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(t); window.clearTimeout(pending); mo.disconnect();
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
      cleanups.forEach((c) => c());
      if (hero) { hero.media.forEach((m) => { m.style.translate = ''; m.style.scale = ''; }); hero.text.forEach((x) => { x.style.translate = ''; x.style.opacity = ''; }); }
      bgEls.forEach((el) => { el.style.backgroundPosition = ''; });
      imgEls.forEach(([el]) => { el.style.translate = ''; });
    };
  }, [pathname]);
}
