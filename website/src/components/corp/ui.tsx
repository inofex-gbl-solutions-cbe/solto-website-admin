import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Phone } from 'lucide-react';
import { SITE } from '../../config/site';

export const Wrap = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>
);

/** Small uppercase label with a red rule, above section titles. */
export const Eyebrow = ({ children, dark }: { children: React.ReactNode; dark?: boolean }) => (
  <div className={`flex items-center gap-3 text-[11.5px] font-semibold uppercase tracking-[0.2em] ${dark ? 'text-white/60' : 'text-steel'}`}>
    <span className="h-px w-8 bg-brand" />{children}
  </div>
);

export function SectionHead({ eyebrow, title, text, dark, center, action }: { eyebrow?: string; title: React.ReactNode; text?: string; dark?: boolean; center?: boolean; action?: React.ReactNode }) {
  return (
    <div data-reveal className={`mb-12 flex flex-wrap items-end gap-6 ${center ? 'flex-col items-center text-center' : 'justify-between'}`}>
      <div className={`max-w-2xl ${center ? 'flex flex-col items-center' : ''}`}>
        {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
        <h2 className={`mt-4 text-[30px] font-semibold leading-[1.12] sm:text-[40px] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
        {text && <p className={`mt-4 text-[16px] leading-relaxed ${dark ? 'text-white/65' : 'text-steel'}`}>{text}</p>}
      </div>
      {action}
    </div>
  );
}

/** Dark banner at the top of inner pages. */
export function PageHero({ eyebrow, title, text, crumbs = [] }: { eyebrow?: string; title: string; text?: string; crumbs?: [string, string?][] }) {
  return (
    <section className="relative overflow-hidden bg-navy pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
      <div className="bg-grid bg-grid-fade absolute inset-0" />
      <div className="glow-red absolute inset-0" /><div className="glow-steel absolute inset-0" />
      <Wrap className="relative">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-[13px] text-white/50">
          <Link to="/" className="transition hover:text-white">Home</Link>
          {crumbs.map(([label, to]) => (
            <span key={label} className="flex items-center gap-1.5"><ChevronRight size={13} />{to ? <Link to={to} className="transition hover:text-white">{label}</Link> : <span className="text-white/80">{label}</span>}</span>
          ))}
        </nav>
        <div className="hero-rise max-w-3xl">
          {eyebrow && <Eyebrow dark>{eyebrow}</Eyebrow>}
          <h1 className="mt-5 text-[38px] font-semibold leading-[1.06] sm:text-[56px]">{title}</h1>
          {text && <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/70">{text}</p>}
        </div>
      </Wrap>
    </section>
  );
}

export const BtnPrimary = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[14.5px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(211,42,27,.8)] transition hover:bg-brand-dark">
    {children}<ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
  </Link>
);
export const BtnGhost = ({ to, children, dark }: { to: string; children: React.ReactNode; dark?: boolean }) => (
  <Link to={to} className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-[14.5px] font-medium transition ${dark ? 'border-white/20 text-white hover:border-white/50 hover:bg-white/5' : 'border-hair text-ink hover:border-ink/30'}`}>{children}</Link>
);
export const TextLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-ink transition hover:text-brand">{children}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
);

/** Closing call to action on most pages. */
export function CtaBand({ title = 'Discuss your next programme with our engineers', text = 'Share your requirement, drawing or specification. We respond with a clear technical and commercial proposal.' }: { title?: string; text?: string }) {
  return (
    <section className="py-20 sm:py-24">
      <Wrap>
        <div data-reveal className="relative overflow-hidden rounded-[28px] bg-navy px-7 py-14 text-white sm:px-14 sm:py-16">
          <div className="bg-grid absolute inset-0 opacity-70" /><div className="glow-red absolute inset-0" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl"><h2 className="text-[28px] font-semibold leading-tight sm:text-[36px]">{title}</h2><p className="mt-4 text-white/65">{text}</p></div>
            <div className="flex flex-wrap gap-3">
              <BtnPrimary to="/contact">Send an enquiry</BtnPrimary>
              {SITE.phone && <a href={SITE.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-[14.5px] font-medium text-white transition hover:border-white/50"><Phone size={15} /> {SITE.phone}</a>}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/** Shown while the content loads. */
export const Skeleton = ({ rows = 3, className = '' }: { rows?: number; className?: string }) => (
  <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
    {Array.from({ length: rows }, (_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-mist" />)}
  </div>
);

/** Friendly note for a section with nothing published yet. */
export const Empty = ({ title, text }: { title: string; text: string }) => (
  <div className="rounded-2xl border border-dashed border-hair bg-mist/60 px-6 py-14 text-center">
    <div className="text-[15px] font-semibold text-ink">{title}</div>
    <p className="mx-auto mt-2 max-w-md text-sm text-steel">{text}</p>
  </div>
);

/** Icon tile used on cards. */
export const IconTile = ({ children, dark }: { children: React.ReactNode; dark?: boolean }) => (
  <span className={`grid h-12 w-12 place-items-center rounded-xl ${dark ? 'bg-white/10 text-white' : 'bg-navy text-white'}`}>{children}</span>
);

/** Two-letter initials for people without a photo. */
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

/** LinkedIn mark (lucide has no brand icons). */
export const LinkedinIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
);
