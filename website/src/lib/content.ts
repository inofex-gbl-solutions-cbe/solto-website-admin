import { useEffect, useState } from 'react';
import { SITE, applyContact, pub } from '../config/site';

export type Capability = { id: number; title: string; slug: string; category: string; summary: string; body?: string; icon?: string; image?: string; highlights: string[] };
export type Offering = {
  id: number; kind: 'PRODUCT' | 'SERVICE'; title: string; slug?: string; model?: string; category?: string; summary: string; body?: string; icon?: string; image?: string;
  gallery: string[]; specs: string[]; applications: string[]; benefits: string[]; highlights: string[]; videoUrl?: string; brochure?: string; featured: boolean;
};
export type ProductCategory = { id: number; name: string; slug?: string; summary?: string; icon?: string; image?: string };
export type Download = { id: number; title: string; category?: string; summary?: string; file: string; cover?: string };
export type Industry = { id: number; name: string; summary: string; icon?: string; image?: string };
export type Project = { id: number; title: string; slug: string; client?: string; industry?: string; year?: string; summary: string; challenge?: string; solution?: string; outcome?: string; image?: string; gallery: string[]; tags: string[]; caseStudy: boolean; featured: boolean };
export type Leader = { id: number; name: string; designation: string; bio?: string; photo?: string; linkedin?: string; group: string };
export type Certification = { id: number; name: string; kind: string; issuer?: string; certNo?: string; validTill?: string; scope?: string; image?: string };
export type Facility = { id: number; name: string; summary: string; image?: string; specs: string[] };
export type Milestone = { id: number; year: string; title: string; description?: string };
export type Profile = {
  tagline: string; heroEyebrow: string; heroTitle: string; heroText: string; heroImage?: string; overview: string; history: string;
  vision: string; mission: string; values: string[]; stats: string[]; qualityPolicy: string; qualityPoints: string[]; mapQuery?: string; linkedin?: string;
};
export type Content = {
  profile: Profile; contact: { email: string; phone: string; whatsapp?: string; address: string };
  productCategories: ProductCategory[]; downloads: Download[];
  capabilities: Capability[]; offerings: Offering[]; industries: Industry[]; projects: Project[]; leaders: Leader[];
  certifications: Certification[]; facilities: Facility[]; milestones: Milestone[];
};

/** Splits "Title | text" lines from the company profile. */
export const pair = (line: string) => { const [a, ...b] = line.split('|'); return [a.trim(), b.join('|').trim()] as const; };

let cache: Content | null = null;
let pending: Promise<Content | null> | null = null;
function load() {
  if (!pending) {
    pending = fetch(pub('/content'))
      .then((r) => (r.ok ? r.json() : null))
      .then((c: Content | null) => {
        if (c) {
          cache = c;
          applyContact(c.contact || {});
          if (c.profile?.tagline) SITE.tagline = c.profile.tagline;
          if (c.profile?.linkedin) SITE.social.linkedin = c.profile.linkedin;
        }
        return c;
      })
      .catch(() => { pending = null; return null; });
  }
  return pending;
}

/** Everything the website shows (admin: Website content). Loaded once and shared by every page. */
export function useContent() {
  const [c, setC] = useState<Content | null>(cache);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (cache) return;
    let off = false;
    load().then((x) => { if (off) return; if (x) setC(x); else setFailed(true); });
    return () => { off = true; };
  }, []);
  return { c, failed };
}

/** Link key of a product: its slug, else its id. */
export const productKey = (o: Offering) => o.slug || String(o.id);
/** URL-safe key for a category. */
export const catKey = (c: { name: string; slug?: string }) => c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
