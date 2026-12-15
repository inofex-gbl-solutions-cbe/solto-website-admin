import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SITE, pub } from '../../config/site';

/** One hero slide, managed in the admin under Company website > Website banners (order, image or video, on/off). */
type Slide = {
  id: number; mediaType: 'image' | 'video'; media: string; mobileMedia?: string | null; poster?: string | null;
  heading?: string | null; subHeading?: string | null; buttonText?: string | null; buttonLink?: string | null;
};

const IMAGE_MS = 6000;     // how long an image slide stays
const VIDEO_MAX_MS = 60000; // safety net: move on even if a video never reports "ended"

const usePhone = () => {
  const q = '(max-width: 767px)';
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
};

/** A slide that is only a picture: the banner artwork already carries its own text, so show it whole and undimmed. */
const isPlainImage = (s: Slide) => s.mediaType === 'image' && !s.heading && !s.subHeading && !s.buttonText;

/** A banner picture whose button is drawn into the artwork: with a link set in the admin, the whole banner is clickable. */
function SlideLink({ s, children }: { s: Slide; children: React.ReactNode }) {
  const href = s.buttonLink?.trim();
  if (!href || !isPlainImage(s)) return <>{children}</>;
  const label = `Open ${href}`;
  return /^https?:\/\//.test(href)
    ? <a className="hero-slide-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>{children}</a>
    : <Link className="hero-slide-link" to={href} aria-label={label}>{children}</Link>;
}

function SlideButton({ s }: { s: Slide }) {
  if (!s.buttonText) return null;
  const href = s.buttonLink || '/products';
  return /^https?:\/\//.test(href)
    ? <a className="hero-btn hero-btn--primary" href={href} target="_blank" rel="noopener noreferrer">{s.buttonText}</a>
    : <Link className="hero-btn hero-btn--primary" to={href}>{s.buttonText}</Link>;
}

/** Default video uploaded in the admin (Website banners > Use the default video); null links = the built-in one. */
type HeroVideo = { video?: string | null; mobileVideo?: string | null; poster?: string | null };

/** The default video hero: used when the admin switches it on, when no banners are added, or if they cannot be loaded. */
function DefaultHero({ hero, phone }: { hero: HeroVideo | null; phone: boolean }) {
  const src = (phone && hero?.mobileVideo) || hero?.video || '/img/hero.mp4';
  return (
    <section className="hero-section">
      <video key={src} className="hero-video" src={src} poster={hero?.poster || '/bgr/photos/mold-7.jpg'} autoPlay muted loop playsInline preload="auto" aria-label="Precision fastener manufacturing" />
      <div className="overlay">
        <div className="container">
          <h1>Precision Fasteners. Engineered to Hold.</h1>
          <p>Bolts | Nuts | Washers | Screws | Anchors — manufactured to ISO, DIN &amp; IS standards.</p>
        </div>
      </div>
    </section>
  );
}

export default function HeroSlider() {
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [hero, setHero] = useState<HeroVideo | null>(null);
  const [i, setI] = useState(0);
  const phone = usePhone();
  const videos = useRef<Record<number, HTMLVideoElement | null>>({});
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [headerH, setHeaderH] = useState(0);

  useEffect(() => {
    let off = false;
    fetch(pub(`/site-banners`))
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => { if (!off) setSlides(Array.isArray(rows) ? rows.filter((r) => r?.media) : []); })
      .catch(() => { if (!off) setSlides([]); });
    fetch(pub(`/site-hero`))
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => { if (!off && h) setHero(h); })
      .catch(() => {});
    return () => { off = true; };
  }, []);

  const n = slides?.length || 0;
  const go = useCallback((k: number) => n && setI(((k % n) + n) % n), [n]);
  const cur = slides?.[i];
  // Poster mode: every slide is designed artwork, so the slider sits below the header at the artwork's own shape.
  const poster = !!slides?.length && slides.every(isPlainImage);

  // Uploaded banners: solid cream header. Default video (no banners, or switched on in the admin): transparent header.
  const solid = n > 0;
  useEffect(() => {
    const root = document.documentElement;
    const set = (v: boolean) => { if (v) root.dataset.heroSolid = '1'; else delete root.dataset.heroSolid; window.dispatchEvent(new Event('herosolid')); };
    set(solid);
    return () => set(false);
  }, [solid]);

  useEffect(() => {
    if (!poster) return;
    const measure = () => setHeaderH((document.querySelector('.header') as HTMLElement | null)?.offsetHeight || 0);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [poster]);

  // Images advance on a timer; videos play to the end (with a safety timer), then the next slide shows.
  useEffect(() => {
    if (!cur || n < 2) return;
    const t = setTimeout(() => go(i + 1), cur.mediaType === 'video' ? VIDEO_MAX_MS : IMAGE_MS);
    return () => clearTimeout(t);
  }, [cur, i, n, go]);

  // Only the visible video plays; it restarts from the beginning each time its slide comes back.
  useEffect(() => {
    Object.entries(videos.current).forEach(([idx, v]) => {
      if (!v) return;
      if (+idx === i) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
    });
  }, [i, phone, slides]);

  if (slides === null) return <section className="hero-section hero-slider hero-loading" aria-busy="true" />;
  if (!n) return <DefaultHero hero={hero} phone={phone} />;

  const curSrc = cur ? (phone && cur.mobileMedia) || cur.media : '';
  const ratio = ratios[curSrc] || (phone ? 4 / 5 : 16 / 7);
  const posterStyle = poster
    ? ({ height: 'auto', minHeight: 0, paddingTop: headerH, '--hero-ratio': String(ratio) } as React.CSSProperties)
    : undefined;

  return (
    <section className={`hero-section hero-slider${poster ? ' hero-poster' : ''}`} style={posterStyle} aria-roledescription="carousel" aria-label="Highlights">
      {poster && <div className="hero-poster-stage" aria-hidden="true" />}
      {slides.map((s, k) => {
        const src = (phone && s.mobileMedia) || s.media;
        const on = k === i;
        return (
          <div key={s.id} className={`hero-slide${on ? ' is-active' : ''}`} aria-hidden={!on}>
            {s.mediaType === 'video' ? (
              <video
                ref={(el) => { videos.current[k] = el; }}
                className="hero-video"
                src={src}
                poster={s.poster || undefined}
                muted
                playsInline
                autoPlay={on}
                loop={n < 2}
                preload={on ? 'auto' : 'metadata'}
                onEnded={() => n > 1 && on && go(k + 1)}
                onError={() => n > 1 && on && setTimeout(() => go(k + 1), 1500)}
              />
            ) : (
              <SlideLink s={s}>
              <img
                className={`hero-video${isPlainImage(s) ? ' hero-plain' : ''}`}
                src={src}
                alt={s.heading || SITE.name}
                loading={k === 0 ? 'eager' : 'lazy'}
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h) setRatios((r) => (r[src] ? r : { ...r, [src]: w / h }));
                }}
              />
              </SlideLink>
            )}
            {(s.heading || s.subHeading || s.buttonText) && (
              <div className="overlay">
                <div className="container">
                  {s.heading && (k === 0 ? <h1>{s.heading}</h1> : <h2 className="hero-h">{s.heading}</h2>)}
                  {s.subHeading && <p>{s.subHeading}</p>}
                  <SlideButton s={s} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {/* keep one page heading for search engines when the first slide has no text of its own */}
      {!slides[0].heading && <h1 className="visually-hidden">{SITE.name}: {SITE.tagline}</h1>}

      {n > 1 && (
        <>
          <div className="hero-nav">
            <button type="button" className="hero-arrow hero-arrow-prev" onClick={() => go(i - 1)} aria-label="Previous slide"><ArrowLeft size={24} /></button>
            <button type="button" className="hero-arrow hero-arrow-next" onClick={() => go(i + 1)} aria-label="Next slide"><ArrowRight size={24} /></button>
          </div>
          <div className="hero-dots">
            {slides.map((s, k) => (
              <button key={s.id} type="button" className={`hero-dot${k === i ? ' is-active' : ''}`} onClick={() => go(k)} aria-label={`Show slide ${k + 1}`} aria-current={k === i} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
