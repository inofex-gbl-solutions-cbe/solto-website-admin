// Built-in brand + contact defaults for the construction products & equipment website. The admin overrides these at runtime
// (workspace "construction": Settings > Website branding, and Website content > Company profile).
export const SITE = {
  name: 'Solto',
  legalName: 'Solto',
  tagline: 'Construction products & equipment',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) || '',
  /** Shown until a logo is uploaded in the admin (Website branding). */
  logo: '/img/solto-logo.png',
  phone: '',
  phoneHref: '',
  whatsapp: '',
  email: '',
  address: '',
  /** This website's workspace in the admin. Its products, enquiries, jobs and content are kept apart from the other website. */
  siteKey: ((import.meta.env.VITE_SITE_KEY as string | undefined) || 'construction').trim(),
  apiUrl: ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'https://solto-website-admin.onrender.com/api').replace(/\/$/, ''),
  get publicApi() { return `${this.apiUrl}/public`; },
  social: {} as Record<string, string>,
};

/** Public API link for this website: adds the workspace key so the admin returns (and files) this website's data. */
export const pub = (path: string) => `${SITE.publicApi}${path}${path.includes('?') ? '&' : '?'}site=${encodeURIComponent(SITE.siteKey)}`;

/** Applies phone / WhatsApp / email / address from the admin. WhatsApp falls back to the phone number. */
export function applyContact(c: { email?: string; phone?: string; whatsapp?: string; address?: string }) {
  if (c.email) SITE.email = c.email;
  if (c.phone) {
    SITE.phone = c.phone;
    const digits = c.phone.replace(/[^\d+]/g, '');
    SITE.phoneHref = `tel:${digits}`;
    if (!SITE.whatsapp) SITE.whatsapp = digits.replace(/^\+/, '');
  }
  if (c.whatsapp) {
    const d = c.whatsapp.replace(/\D/g, '');
    SITE.whatsapp = d.length === 10 ? `91${d}` : d;
  }
  if (c.address) SITE.address = c.address;
}

/** WhatsApp chat link with a prefilled message. */
export const waLink = (text = '') => (SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '');
