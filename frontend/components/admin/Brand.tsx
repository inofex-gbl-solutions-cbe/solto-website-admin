'use client';
import { createContext, useContext } from 'react';
import { img } from '@/lib/api';

type Site = { companyName?: string; logo?: string };
const BrandCtx = createContext<Site>({});
/** Filled on the server in app/admin/layout.tsx from the saved website/admin branding, so no client fetch or flicker. */
export const BrandProvider = ({ site, children }: { site: Site; children: React.ReactNode }) => <BrandCtx.Provider value={site}>{children}</BrandCtx.Provider>;
export const useBrand = () => useContext(BrandCtx);

/** Admin brand mark: just the logo saved in Settings; without a logo, a letter tile and the company name. */
export default function Brand({ size = 8 }: { size?: 8 | 9 }) {
  const site = useBrand();
  const name = site.companyName || 'Solto Admin';
  const box = size === 9 ? 'h-9 w-9' : 'h-8 w-8';
  if (site.logo) return <img src={img(site.logo)} alt={name} title={name} className={`${size === 9 ? 'h-14 max-w-[220px]' : 'h-10 max-w-[190px]'} brand-logo shrink-0 object-contain mix-blend-multiply`} />;
  return (
    <>
      <span className={`grid ${box} shrink-0 place-items-center rounded-lg bg-brand text-white`}>{name[0]}</span>
      <span className="truncate">{name}</span>
    </>
  );
}
