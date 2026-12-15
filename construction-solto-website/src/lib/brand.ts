import { useEffect, useState } from 'react';
import { SITE, pub } from '../config/site';

/**
 * Loads the website branding set in the admin (Company website > Website branding) and applies it over the built-in
 * defaults in config/site.ts: company name, legal name, logo and browser-tab icon. Empty values keep the defaults.
 * Returns a counter that changes once the branding has been applied, so the app re-renders with it.
 */
export function useWebsiteBrand() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let off = false;
    fetch(pub(`/website-settings`))
      .then((r) => (r.ok ? r.json() : null))
      .then((b) => {
        if (off || !b) return;
        const s = SITE as any;
        // "Your Brand" is the admin's placeholder for a new workspace: keep this website's own name until a real one is set
        if (b.companyName && b.companyName !== 'Your Brand') s.name = b.companyName;
        if (b.legalName) s.legalName = b.legalName;
        if (b.logo) s.logo = b.logo;
        // chat bot avatar: the tab icon, else the logo
        if (b.favicon || b.logo) s.icon = b.favicon || b.logo;
        // remembered for the loading splash on the next visit (index.html reads it before the app starts)
        try { localStorage.setItem('site-brand', JSON.stringify({ logo: b.logo || '', icon: b.favicon || '', name: s.name })); } catch { /* private mode */ }
        if (b.favicon) {
          document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]').forEach((l) => {
            l.href = b.favicon;
            l.removeAttribute('type');
            l.removeAttribute('sizes');
          });
        }
        setVersion((v) => v + 1);
      })
      .catch(() => {});
    return () => { off = true; };
  }, []);
  return version;
}
