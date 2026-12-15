import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Phone } from 'lucide-react';
import { SITE, waLink } from '../../config/site';

export const Wrap = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>
);

/** Small uppercase label with an orange rule, above section titles. */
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
  <Link to={to} className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[14.5px] font-semibold text-white shadow-[0_10px_30px_-12px_rgba(217,82,11,.8)] transition hover:bg-brand-dark">
    {children}<ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
  </Link>
);
export const BtnGhost = ({ to, children, dark }: { to: string; children: React.ReactNode; dark?: boolean }) => (
  <Link to={to} className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-[14.5px] font-medium transition ${dark ? 'border-white/20 text-white hover:border-white/50 hover:bg-white/5' : 'border-hair text-ink hover:border-ink/30'}`}>{children}</Link>
);
export const TextLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-ink transition hover:text-brand">{children}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
);

/** Closing call to action on most pages: quote, call and WhatsApp. */
export function CtaBand({ title = 'Need a price for your project?', text = 'Tell us the products and quantities you need. Our team replies with the right specification and a clear quotation.' }: { title?: string; text?: string }) {
  return (
    <section className="py-20 sm:py-24">
      <Wrap>
        <div data-reveal className="relative overflow-hidden rounded-[28px] bg-navy px-7 py-14 text-white sm:px-14 sm:py-16">
          <div className="stripe absolute inset-x-0 top-0 h-1.5" />
          <div className="bg-grid absolute inset-0 opacity-70" /><div className="glow-red absolute inset-0" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl"><h2 className="text-[28px] font-semibold leading-tight sm:text-[36px]">{title}</h2><p className="mt-4 text-white/65">{text}</p></div>
            <div className="flex flex-wrap gap-3">
              <BtnPrimary to="/enquiry?type=QUOTE">Request a quote</BtnPrimary>
              {SITE.whatsapp && <a href={waLink('Hello, I would like a quotation.')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-[14.5px] font-semibold text-white transition hover:brightness-95"><WhatsAppIcon size={17} /> WhatsApp</a>}
              {SITE.phone && <a href={SITE.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-[14.5px] font-medium text-white transition hover:border-white/50"><Phone size={15} /> {SITE.phone}</a>}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/** The brand logo from the admin; without one, a lettered tile and the brand name. */
export function Logo({ dark, className = 'h-10' }: { dark?: boolean; className?: string }) {
  if (SITE.logo) return <img src={SITE.logo} alt={SITE.name} className={`${className} w-auto object-contain`} />;
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-brand font-display text-[19px] font-bold text-white">
        {initials(SITE.name).slice(0, 1) || 'B'}<span className="stripe absolute inset-x-0 bottom-0 h-1" />
      </span>
      <span className={`font-display text-[19px] font-bold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>{SITE.name}</span>
    </span>
  );
}

/** WhatsApp mark. */
export const WhatsAppIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43a9.4 9.4 0 0 1 9.43 9.44c0 5.2-4.24 9.42-9.44 9.42m8.03-17.46A11.3 11.3 0 0 0 12.05.72C5.79.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.3 11.3 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" /></svg>
);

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
