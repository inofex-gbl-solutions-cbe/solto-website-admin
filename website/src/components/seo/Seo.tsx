import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE } from '../../config/site';

const PAGES: Record<string, [string, string]> = {
  '': ['Defence, Aerospace & Industrial Engineering', 'Design, precision manufacturing, special purpose machines, jigs & fixtures and automation for defence, aerospace and industrial customers.'],
  about: ['About Us', 'Company profile, history, vision, mission, leadership and infrastructure.'],
  capabilities: ['Capabilities', 'Defence and aerospace engineering, manufacturing, automation, jigs & fixtures and special purpose machines.'],
  'products-services': ['Products & Services', 'Special purpose machines, fixtures, precision components, engineering and manufacturing services.'],
  industries: ['Industries Served', 'Defence, aerospace, automotive, industrial manufacturing, energy and transportation.'],
  projects: ['Projects & Case Studies', 'Selected engineering projects and case studies.'],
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
