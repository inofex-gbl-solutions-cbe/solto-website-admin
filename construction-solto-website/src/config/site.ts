// Single source of truth for brand + contact details.
// NOTE: phone / email / address / url / social are PLACEHOLDERS - replace with the real Solto details.
export const SITE = {
  name: 'Solto Innovations and Aviation',
  legalName: 'Solto Innovations and Aviation Pvt. Ltd.',
  tagline: 'Precision Fasteners. Engineered to Hold.',
  url: 'https://bgrenergy.in',
  logo: '/img/solto-logo.png',
  icon: '/solto-icon.png',
  phone: '+91 86818 11800',
  phoneHref: 'tel:+918681811800',
  whatsapp: '918681811800',
  email: 'sales@bgrenergy.in',
  address: 'Solto Innovations and Aviation Pvt. Ltd., Industrial Estate, Coimbatore, Tamil Nadu, India',
  // Online store (the ecom project in ../ecom).
  // Fixed on purpose: an old VITE_SHOP_URL in the Vercel project kept sending visitors to the retired shop.
  shopUrl: 'https://eng-igs-demo-v1.vercel.app',
  // Backend (the NestJS API in ../ecom/backend). Public endpoints live under {apiUrl}/public: POST /enquiries, GET /jobs, POST /jobs/:id/apply
  apiUrl: ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'https://solto-website-admin.onrender.com/api').replace(/\/$/, ''),
  /** This website's workspace in the admin (VITE_SITE_KEY). Its banners, branding, jobs and enquiries are kept apart from the first website. */
  siteKey: ((import.meta.env.VITE_SITE_KEY as string | undefined) || 'construction').trim(),
  get publicApi() { return `${this.apiUrl}/public`; },
  social: {
    linkedin: 'https://www.linkedin.com/company/solto-innovations-and-aviation/',
    facebook: 'https://www.facebook.com/bgrenergy',
    instagram: 'https://www.instagram.com/bgrenergy',
    youtube: 'https://www.youtube.com/@bgrenergy',
    x: 'https://x.com/bgrenergy',
  },
} as const;

/** Public API link for this website: adds the workspace key so the admin returns (and files) this website's data. */
export const pub = (path: string) => `${SITE.publicApi}${path}${path.includes('?') ? '&' : '?'}site=${encodeURIComponent(SITE.siteKey)}`;
