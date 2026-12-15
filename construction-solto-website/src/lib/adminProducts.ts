import { useEffect, useState } from 'react';
import { pub } from '../config/site';

/** A product added in the admin (Website content > Products & services), for this website's workspace. */
export type AdminProduct = {
  id: number; kind: 'PRODUCT' | 'SERVICE'; title: string; slug?: string; model?: string; category?: string; summary?: string; body?: string;
  image?: string; gallery: string[]; specs: string[]; applications: string[]; benefits: string[]; highlights: string[];
  videoUrl?: string; brochure?: string; featured: boolean;
};
export type AdminCategory = { id: number; name: string; slug?: string; summary?: string; image?: string };

type Catalogue = { products: AdminProduct[]; categories: AdminCategory[] };

let cache: Catalogue | null = null;
let pending: Promise<Catalogue> | null = null;

/** Loads the published products and categories once; shared by every page. */
function load(): Promise<Catalogue> {
  if (!pending) {
    pending = fetch(pub('/content'))
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        const all: AdminProduct[] = Array.isArray(c?.offerings) ? c.offerings : [];
        const products = all.filter((o) => o.kind === 'PRODUCT');
        cache = { products: products.filter((o) => o.featured).concat(products.filter((o) => !o.featured)), categories: c?.productCategories || [] };
        return cache;
      })
      .catch(() => { pending = null; return { products: [], categories: [] }; });
  }
  return pending;
}

/** Products from the admin. `loaded` is false until the first answer arrives. */
export function useAdminProducts() {
  const [data, setData] = useState<Catalogue | null>(cache);
  useEffect(() => {
    if (cache) return;
    let off = false;
    load().then((x) => { if (!off) setData(x); });
    return () => { off = true; };
  }, []);
  return { products: data?.products || [], categories: data?.categories || [], loaded: !!data };
}

/** Link key of a product: its slug, else its id. */
export const productKey = (p: AdminProduct) => p.slug || String(p.id);
/** "Label | value" lines from the admin's specification list. */
export const specPair = (line: string) => { const [a, ...b] = line.split('|'); return { label: a.trim(), value: b.join('|').trim() }; };
/** The product's main picture: its photo, else the first gallery picture. */
export const productPhoto = (p: AdminProduct) => p.image || p.gallery?.[0] || '';
