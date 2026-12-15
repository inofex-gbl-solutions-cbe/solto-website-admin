import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** New page: start at the top, or at the #section the link points to (waits briefly for content to load). */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }
    let tries = 0;
    const go = () => {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 20) setTimeout(go, 100);
    };
    go();
  }, [pathname, hash]);
  return null;
}
