import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, RotateCcw } from 'lucide-react';
import { SITE } from '../../config/site';
import './success-card.css';

const CONFETTI = Array.from({ length: 18 }, (_, i) => i);

/** Celebratory "sent" card shown in place of a form after it is submitted. */
export default function SuccessCard({ title, text, onReset, resetLabel = 'Send another enquiry' }: {
  title: string; text: string; onReset: () => void; resetLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, []);
  return (
    <div className="sc" ref={ref} role="status">
      <div className="sc-burst" aria-hidden="true">
        {CONFETTI.map((i) => <i key={i} style={{ '--a': `${i * 20}deg`, '--d': `${70 + (i % 3) * 26}px`, '--c': ['#d32a1b', '#6f7069', '#f5a623', '#22c55e'][i % 4] } as React.CSSProperties} />)}
      </div>
      <div className="sc-badge"><Check size={38} strokeWidth={3} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="sc-meta">Need it sooner? Call <a href={SITE.phoneHref}>{SITE.phone}</a></div>
      <div className="sc-actions">
        <Link className="sc-btn" to="/products">Browse products <ArrowRight size={16} /></Link>
        <button type="button" className="sc-link" onClick={onReset}><RotateCcw size={15} /> {resetLabel}</button>
      </div>
    </div>
  );
}
