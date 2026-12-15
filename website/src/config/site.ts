// Built-in brand + contact defaults for the defence corporate website. The admin overrides these at runtime
// (workspace "defence": Company website > Website branding, and Website content > Company profile).
export const SITE = {
  name: 'Solto Innovations and Aviation',
  legalName: 'Solto Innovations and Aviation Pvt. Ltd.',
  tagline: 'Engineering precision for defence, aerospace and industry',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://solto-defence.vercel.app',
  logo: '/img/solto-logo.png',
  icon: '/solto-icon.png',
  phone: '',
  phoneHref: '',
  whatsapp: '',
  email: '',
  address: 'Coimbatore, Tamil Nadu, India',
  /** This website's workspace in the admin. Its jobs, enquiries, banners and content are kept apart from the other website. */
  siteKey: ((import.meta.env.VITE_SITE_KEY as string | undefined) || 'defence').trim(),
  apiUrl: ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'https://solto-website-admin.onrender.com/api').replace(/\/$/, ''),
  get publicApi() { return `${this.apiUrl}/public`; },
  social: {
    linkedin: 'https://www.linkedin.com/company/solto-innovations-and-aviation/',
  } as Record<string, string>,
};

/** Public API link for this website: adds the workspace key so the admin returns (and files) this website's data. */
export const pub = (path: string) => `${SITE.publicApi}${path}${path.includes('?') ? '&' : '?'}site=${encodeURIComponent(SITE.siteKey)}`;

/** Applies phone / email / address from the admin. */
export function applyContact(c: { email?: string; phone?: string; address?: string }) {
  if (c.email) SITE.email = c.email;
  if (c.phone) {
    SITE.phone = c.phone;
    const digits = c.phone.replace(/[^\d+]/g, '');
    SITE.phoneHref = `tel:${digits}`;
    SITE.whatsapp = digits.replace(/^\+/, '');
  }
  if (c.address) SITE.address = c.address;
}
