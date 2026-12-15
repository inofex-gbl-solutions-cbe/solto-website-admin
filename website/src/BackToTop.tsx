import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Round button that returns to the top after the visitor has scrolled down. */
export default function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => { const on = () => setShow(window.scrollY > 500); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  if (!show) return null;
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
      className="fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-navy text-white shadow-[0_12px_30px_-10px_rgba(22,24,28,.6)] transition hover:-translate-y-0.5 hover:bg-brand">
      <ArrowUp size={19} />
    </button>
  );
}
