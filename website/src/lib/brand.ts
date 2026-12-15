import { useEffect, useState } from 'react';
import { SITE, applyContact, pub } from '../config/site';

/** Applies the branding set in the admin (name, logo, tab icon, contact details) over the defaults in config/site.ts. */
export function useWebsiteBrand() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let off = false;
    fetch(pub('/website-settings'))
      .then((r) => (r.ok ? r.json() : null))
      .then((b) => {
        if (off || !b) return;
        if (b.companyName) SITE.name = b.companyName;
        if (b.legalName || b.companyName) SITE.legalName = b.legalName || b.companyName;
        SITE.logo = b.logo || '';
        applyContact(b);
        if (b.favicon) {
          document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]').forEach((l) => {
            l.href = b.favicon; l.removeAttribute('type'); l.removeAttribute('sizes');
          });
        }
        setVersion((v) => v + 1);
      })
      .catch(() => {});
    return () => { off = true; };
  }, []);
  return version;
}
