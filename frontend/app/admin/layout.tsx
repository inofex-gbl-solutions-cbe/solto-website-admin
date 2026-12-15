import type { Metadata } from 'next';
import { sget, imgUrl } from '@/lib/server';
import { BrandProvider } from '@/components/admin/Brand';

export const dynamic = 'force-dynamic';

/** Admin panel branding (Settings > Admin panel): its own name, logo and tab icon, falling back to the store's. */
async function adminBrand() {
  const s: any = (await sget('/public/settings')) || {};
  return s.admin || { companyName: s.site?.companyName, logo: s.site?.logo, favicon: s.site?.favicon };
}

export async function generateMetadata(): Promise<Metadata> {
  const a = await adminBrand();
  return {
    title: { default: `${a.companyName || 'Commerce'} Admin`, template: `%s | ${a.companyName || 'Commerce'} Admin` },
    ...(a.favicon ? { icons: { icon: imgUrl(a.favicon), shortcut: imgUrl(a.favicon), apple: imgUrl(a.favicon) } } : {}),
  };
}

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const a = await adminBrand();
  return <BrandProvider site={{ companyName: a.companyName, logo: a.logo }}>{children}</BrandProvider>;
}
