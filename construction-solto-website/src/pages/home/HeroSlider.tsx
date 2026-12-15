import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SITE, pub } from '../../config/site';

/** One hero slide, managed in the admin under Company website > Website banners (this website's workspace). */
type Slide = {
  id: number; mediaType: 'image' | 'video'; media: string; mobileMedia?: string | null; poster?: string | null;
  heading?: string | null; subHeading?: string | null; buttonText?: string | null; buttonLink?: string | null;
};
/** Default video uploaded in the admin (Website banners > default video); empty = the built-in one. */
type HeroVideo = { useDefaultVideo?: boolean; video?: string | null; mobileVideo?: string | null; poster?: string | null };

const IMAGE_MS = 6000;
const VIDEO_MAX_MS = 60000;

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

const Btn = ({ to, children, ghost }: { to: string; children: React.ReactNode; ghost?: boolean }) => {
  const cls = ghost
    ? 'inline-flex items-center gap-2 rounded-full border border-white/60 px-7 py-3 text-[15px] font-bold text-white transition hover:bg-white hover:text-ink'
    : 'group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-[15px] font-bold text-white shadow-[0_10px_22px_rgba(211,42,27,.35)] transition hover:-translate-y-0.5 hover:bg-brand-dark';
  return /^https?:\/\//.test(to)
    ? <a href={to} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
    : <Link to={to} className={cls}>{children}{!ghost && <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />}</Link>;
};

/** Centred hero text, as on the engineering website. */
function Caption({ title, text, first, children }: { title?: string | null; text?: string | null; first?: boolean; children?: React.ReactNode }) {
  return (
    <div className="hero-rise relative z-10 mx-auto max-w-4xl px-6 pt-24 text-center text-white">
      {title && (first ? <h1 className="text-[34px] font-semibold leading-[1.15] sm:text-[50px] sm:leading-[1.18]">{title}</h1> : <h2 className="text-[34px] font-semibold leading-[1.15] sm:text-[50px]">{title}</h2>)}
      {text && <p className="mx-auto mt-4 max-w-3xl text-[17px] leading-relaxed text-white/90 sm:text-[20px]">{text}</p>}
      {children && <div className="mt-9 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

/**
 * Home page hero. Banners uploaded for this website play as a slider (images on a timer, videos to the end).
 * Without banners, or with "use the default video" switched on in the admin, a full-screen video plays with the
 * company profile's hero title and text.
 */
export default function HeroSlider({ title, text }: { title: string; text: string }) {
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [hero, setHero] = useState<HeroVideo | null>(null);
  const [i, setI] = useState(0);
  const phone = usePhone();
  const videos = useRef<Record<number, HTMLVideoElement | null>>({});

  useEffect(() => {
    let off = false;
    fetch(pub('/site-banners'))
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => { if (!off) setSlides(Array.isArray(rows) ? rows.filter((r) => r?.media) : []); })
      .catch(() => { if (!off) setSlides([]); });
    fetch(pub('/site-hero'))
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => { if (!off && h) setHero(h); })
      .catch(() => {});
    return () => { off = true; };
  }, []);

  const list = hero?.useDefaultVideo ? [] : slides || [];
  const n = list.length;
  const go = useCallback((k: number) => n && setI(((k % n) + n) % n), [n]);
  const cur = list[i];

  useEffect(() => {
    if (!cur || n < 2) return;
    const t = setTimeout(() => go(i + 1), cur.mediaType === 'video' ? VIDEO_MAX_MS : IMAGE_MS);
    return () => clearTimeout(t);
  }, [cur, i, n, go]);

  useEffect(() => {
    Object.entries(videos.current).forEach(([idx, v]) => {
      if (!v) return;
      if (+idx === i) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
    });
  }, [i, phone, slides]);

  const shell = 'relative isolate flex h-[100svh] min-h-[560px] items-center justify-center overflow-hidden bg-navy';
  if (slides === null) return <section className={shell} aria-busy="true" />;

  const actions = (
    <>
      <Btn to="/products">Explore products</Btn>
      <Btn to="/enquiry?type=QUOTE" ghost>Request a quote</Btn>
    </>
  );

  if (!n) {
    const src = (phone && hero?.mobileVideo) || hero?.video || '/img/hero.mp4';
    return (
      <section className={shell}>
        <video key={src} className="absolute inset-0 -z-10 h-full w-full object-cover brightness-[.8]" src={src} poster={hero?.poster || undefined}
          autoPlay muted loop playsInline preload="auto" aria-label={`${SITE.name} at work`} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/20 to-black/55" />
        <Caption title={title} text={text} first>{actions}</Caption>
      </section>
    );
  }

  return (
    <section className={shell} aria-roledescription="carousel" aria-label="Highlights">
      {list.map((s, k) => {
        const src = (phone && s.mobileMedia) || s.media;
        const on = k === i;
        const hasText = !!(s.heading || s.subHeading || s.buttonText);
        return (
          <div key={s.id} className={`hero-fade absolute inset-0 flex items-center justify-center ${on ? 'z-[1] opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!on}>
            {s.mediaType === 'video' ? (
              <video ref={(el) => { videos.current[k] = el; }} className="absolute inset-0 -z-10 h-full w-full object-cover brightness-[.8]" src={src} poster={s.poster || undefined}
                muted playsInline autoPlay={on} loop={n < 2} preload={on ? 'auto' : 'metadata'}
                onEnded={() => n > 1 && on && go(k + 1)} onError={() => n > 1 && on && setTimeout(() => go(k + 1), 1500)} />
            ) : (
              <img className={`absolute inset-0 -z-10 h-full w-full object-cover ${hasText ? 'brightness-[.8]' : ''}`} src={src} alt={s.heading || SITE.name} loading={k === 0 ? 'eager' : 'lazy'} />
            )}
            {hasText && <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/15 to-black/50" />}
            {hasText && (
              <Caption title={s.heading} text={s.subHeading} first={k === 0}>
                {s.buttonText && <Btn to={s.buttonLink || '/products'}>{s.buttonText}</Btn>}
              </Caption>
            )}
          </div>
        );
      })}
      {!list[0].heading && <h1 className="sr-only">{title}</h1>}

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-brand sm:left-8"><ArrowLeft size={22} /></button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-brand sm:right-8"><ArrowRight size={22} /></button>
          <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {list.map((s, k) => (
              <button key={s.id} type="button" onClick={() => go(k)} aria-label={`Show slide ${k + 1}`} aria-current={k === i}
                className={`h-2.5 rounded-full transition-all ${k === i ? 'w-8 bg-brand' : 'w-2.5 bg-white/60 hover:bg-white'}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
