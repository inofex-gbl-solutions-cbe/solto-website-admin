import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'

const rootElement = document.getElementById('root')!;

if (rootElement.hasChildNodes()) {
  hydrateRoot(
    rootElement,
    <StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </StrictMode>
  );
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </StrictMode>
  );
}

// Fade out the loading splash (see index.html) once the page has loaded, after a short minimum so it does not flash.
const splash = document.getElementById('splash');
if (splash) {
  const shownAt = performance.now();
  const hide = () => {
    const wait = Math.max(0, 800 - (performance.now() - shownAt));
    window.setTimeout(() => {
      splash.classList.add('is-done');
      try { sessionStorage.setItem('splashSeen', '1'); } catch { /* private mode */ }
      window.setTimeout(() => splash.remove(), 600);
    }, wait);
  };
  if (document.readyState === 'complete') hide();
  else window.addEventListener('load', hide, { once: true });
}
