import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE } from '../../config/site';

const PAGES: Record<string, [string, string]> = {
  '': ['Construction Products & Equipment', 'Construction products and equipment with technical specifications, bulk supply, dealer network and after-sales service.'],
  about: ['About Us', 'Company overview, vision, mission and what sets us apart.'],
  capabilities: ['Capabilities', 'Product range, technical guidance, bulk supply, dealer network and after-sales service.'],
  products: ['Products & Equipment', 'Product and equipment catalogue with photos, technical specifications, applications and brochures.'],
  downloads: ['Brochures & Catalogues', 'Download product catalogues, brochures and specification sheets.'],
  enquiry: ['Enquiry & Quotation', 'Product enquiries, bulk orders, dealer and distributor enquiries and quotation requests.'],
  industries: ['Applications & Industries', 'Residential, commercial, roads, infrastructure, industrial and government projects.'],
  projects: ['Projects & References', 'Customer projects and references.'],
  quality: ['Quality & Certifications', 'Quality systems, certifications, facilities and compliance information.'],
  careers: ['Careers', 'Current vacancies. Apply online with your resume.'],
  contact: ['Contact', 'Business enquiries, contact details and location map.'],
};

/** Page title and description for search engines and link previews. */
export default function Seo() {
  const { pathname } = useLocation();
  const key = pathname.replace(/^\/|\/$/g, '').split('/')[0] || '';
  const [t, d] = PAGES[key] || [SITE.name, SITE.tagline];
  const title = key ? `${t} | ${SITE.name}` : `${SITE.name} | ${t}`;
  const url = `${SITE.url}${pathname}`;
  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={d} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={d} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
    </Helmet>
  );
}
