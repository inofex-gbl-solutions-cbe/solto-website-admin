import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, X, Send, ArrowRight, SquarePen } from 'lucide-react';
import { SITE } from '../../config/site';
import './floating-dock.css';

type Action = { label: string; to?: string; href?: string };
type Msg = { from: 'bot' | 'me'; text: string; time: string; actions?: Action[] };

/** The conversation is kept in this browser so a refresh doesn't lose it. */
const CHAT_KEY = 'soltoChat';
const loadChat = (): Msg[] => {
  try {
    const v = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]');
    return Array.isArray(v) ? v.filter((m) => m && (m.from === 'bot' || m.from === 'me') && typeof m.text === 'string') : [];
  } catch { return []; }
};
type Topic = { key: string; label: string; reply: string; actions: Action[]; words: string[] };

const wa = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

const TOPICS: Topic[] = [
  {
    key: 'product', label: 'Product Enquiry', words: ['product', 'bolt', 'nut', 'washer', 'screw', 'anchor', 'size', 'stock'],
    reply: 'We make bolts, nuts, washers, screws and anchors from M3 to M64, in property classes 4.6 to 12.9 and A2 / A4 stainless.',
    actions: [{ label: 'Browse products', to: '/products' }, { label: 'Shop online', href: SITE.shopUrl }],
  },
  {
    key: 'quote', label: 'Pricing & Quote', words: ['price', 'pricing', 'quote', 'cost', 'rate', 'bulk', 'order'],
    reply: 'Prices depend on size, grade, finish and quantity. Share your requirement and our team will send you a quote.',
    actions: [{ label: 'Request a quote', to: '/contact' }, { label: 'Ask on WhatsApp', href: wa('Hi, I need a fastener quote.') }],
  },
  {
    key: 'custom', label: 'Custom Parts', words: ['custom', 'drawing', 'special', 'design', 'oem'],
    reply: 'We also make parts to your drawing. Send us the drawing, material, finish and quantity to get started.',
    actions: [{ label: 'Send your drawing', to: '/contact' }, { label: 'Our manufacturing', to: '/forging-cold-heading' }],
  },
  {
    key: 'job', label: 'Job Enquiry', words: ['job', 'career', 'hiring', 'vacancy', 'work', 'apply'],
    reply: 'Great to hear you want to join us! Our current openings are listed on the Careers page.',
    actions: [{ label: 'View openings', to: '/careers' }],
  },
  {
    key: 'browse', label: "I'm just browsing", words: ['browse', 'browsing', 'looking', 'info', 'about'],
    reply: 'No problem, take your time. Here are some good places to start.',
    actions: [{ label: 'About us', to: '/about-bgr' }, { label: 'FAQs', to: '/faq' }, { label: 'Insights', to: '/blogs' }],
  },
];

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function Bot({ size = 26 }: { size?: number }) {
  return (
    <svg className="ai-bot" width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="aiHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffe3df" />
        </linearGradient>
        <linearGradient id="aiVisor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b2b2b" />
          <stop offset="1" stopColor="#0d0d0d" />
        </linearGradient>
      </defs>
      {/* antenna with glowing tip */}
      <path d="M20 8.5V12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle className="ai-tip" cx="20" cy="6.5" r="2.6" fill="#fff" />
      {/* ears */}
      <rect x="5" y="18" width="3.2" height="8" rx="1.6" fill="#fff" opacity=".85" />
      <rect x="31.8" y="18" width="3.2" height="8" rx="1.6" fill="#fff" opacity=".85" />
      {/* head */}
      <rect x="8" y="12" width="24" height="20" rx="8" fill="url(#aiHead)" />
      {/* visor */}
      <rect x="11" y="16" width="18" height="10" rx="5" fill="url(#aiVisor)" />
      {/* eyes (blink) */}
      <g className="ai-eyes">
        <rect x="14.2" y="19" width="3.6" height="4" rx="1.8" fill="#ff6b5e" />
        <rect x="22.2" y="19" width="3.6" height="4" rx="1.8" fill="#ff6b5e" />
      </g>
      {/* smile */}
      <path d="M17 28.6c1.8 1.2 4.2 1.2 6 0" stroke="#d32a1b" strokeWidth="1.6" strokeLinecap="round" />
      {/* AI sparkle */}
      <path className="ai-spark" d="M33.5 4.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#fff" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41z" />
    </svg>
  );
}

/** One short, soft two-tone chime. Browsers only allow sound after the visitor has clicked or tapped the page. */
function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const play = (freq: number, at: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + 0.3);
    };
    const go = () => { play(880, 0); play(1320, 0.12); window.setTimeout(() => ctx.close(), 700); };
    if (ctx.state === 'suspended') ctx.resume().then(go).catch(() => ctx.close()); else go();
  } catch { /* sound is a nice-to-have */ }
}

export default function FloatingDock() {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>(loadChat);
  const restored = useRef(msgs.length); // messages from an earlier visit appear without the entrance animation
  useEffect(() => {
    try { msgs.length ? localStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-60))) : localStorage.removeItem(CHAT_KEY); } catch { /* storage full or blocked */ }
  }, [msgs]);
  const newChat = () => {
    window.clearTimeout(timer.current);
    setTyping(false);
    restored.current = 0;
    setMsgs([{ from: 'bot', text: 'Hey there! Anything we can do to help out?', time: now() }]);
  };
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  // scroll progress drives the back-to-top ring
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  // greet on first open
  useEffect(() => {
    if (open && msgs.length === 0) setMsgs([{ from: 'bot', text: 'Hey there! Anything we can do to help out?', time: now() }]);
  }, [open, msgs.length]);

  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Open the chat by itself 8 s after the visit starts (once per visit), with one soft beep.
  useEffect(() => {
    if (sessionStorage.getItem('chatAutoOpened')) return;
    const t = window.setTimeout(() => {
      if (sessionStorage.getItem('chatAutoOpened')) return;
      sessionStorage.setItem('chatAutoOpened', '1');
      setOpen(true);
      beep();
    }, 8000);
    // A visitor who opens the chat themselves first never gets the auto-open.
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => { if (open) sessionStorage.setItem('chatAutoOpened', '1'); }, [open]);

  // Esc closes the chat
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const reply = (userText: string, topic?: Topic) => {
    setMsgs((m) => [...m, { from: 'me', text: userText, time: now() }]);
    window.clearTimeout(timer.current);
    const answerLen = (topic?.reply || '').length || 90;
    window.setTimeout(() => setTyping(true), 250); // a beat before the bot starts "typing"
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [
        ...m,
        topic
          ? { from: 'bot', text: topic.reply, time: now(), actions: topic.actions }
          : {
              from: 'bot', time: now(),
              text: 'Thanks for your message! For a quick answer, chat with our team on WhatsApp or send us an enquiry.',
              actions: [{ label: 'Chat on WhatsApp', href: wa(userText) }, { label: 'Send an enquiry', to: '/contact' }],
            },
      ]);
    }, Math.min(1700, 650 + answerLen * 6));
  };

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    const lower = text.toLowerCase();
    reply(text, TOPICS.find((t) => t.words.some((w) => lower.includes(w))));
  };

  const last = msgs[msgs.length - 1];
  const showChips = !typing && last?.from === 'bot';
  const R = 22, C = 2 * Math.PI * R;

  return (
    <div className={`fdock${open ? ' is-open' : ''}`}>
      {open && (
        <section className="fchat" role="dialog" aria-label={`${SITE.name} assistant`}>
          <header className="fchat-head">
            <span className="fchat-avatar"><img src={SITE.icon} alt={`${SITE.name} logo`} /></span>
            <div className="fchat-who">
              <strong>{SITE.name} Assistant</strong>
              <span className="fchat-meta">
                <span className="fchat-status"><i className="fchat-online" /> Online</span>
                <span className="fchat-sub">Replies instantly</span>
              </span>
            </div>
            {msgs.length > 1 && (
              <button className="fchat-close fchat-new" onClick={newChat} aria-label="Start a new chat" title="New chat"><SquarePen size={16} /></button>
            )}
            <button className="fchat-close" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button>
          </header>

          <div className="fchat-body" ref={bodyRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`fchat-msg fchat-${m.from}${i < restored.current ? ' is-old' : ''}`}>
                {m.from === 'bot' && i === 0 && <span className="fchat-name">{SITE.name}</span>}
                <div className="fchat-bubble">
                  {m.text}
                  <time>{m.time}</time>
                </div>
                {m.actions && (
                  <div className="fchat-actions">
                    {m.actions.map((a, k) =>
                      a.to ? (
                        <Link key={a.label} to={a.to} onClick={() => setOpen(false)} style={{ '--i': k } as React.CSSProperties}>{a.label} <ArrowRight size={14} /></Link>
                      ) : (
                        <a key={a.label} href={a.href} target="_blank" rel="noopener noreferrer" style={{ '--i': k } as React.CSSProperties}>{a.label} <ArrowRight size={14} /></a>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="fchat-msg fchat-bot"><div className="fchat-bubble fchat-typing"><i /><i /><i /></div></div>}
            {showChips && (
              <div className="fchat-chips">
                {TOPICS.map((t, k) => <button key={t.key} type="button" style={{ '--i': k } as React.CSSProperties} onClick={() => reply(t.label, t)}>{t.label}</button>)}
              </div>
            )}
          </div>

          <form className="fchat-input" onSubmit={onSend}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type your message…" aria-label="Message" />
            <button type="submit" aria-label="Send" disabled={!draft.trim()}><Send size={17} /></button>
          </form>
        </section>
      )}

      <div className="fdock-stack">
        <button
          className={`fdock-btn fdock-top${progress > 0.04 ? ' is-shown' : ''}`}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          tabIndex={progress > 0.04 ? 0 : -1}
        >
          <svg className="fdock-ring" viewBox="0 0 50 50" aria-hidden="true">
            <circle cx="25" cy="25" r={R} />
            <circle cx="25" cy="25" r={R} style={{ strokeDasharray: C, strokeDashoffset: C * (1 - progress) }} />
          </svg>
          <ArrowUp size={20} strokeWidth={2.4} />
        </button>
        <a className="fdock-btn fdock-wa" href={wa(`Hello ${SITE.name}, I have an enquiry.`)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <WhatsAppIcon />
          <span className="fdock-tip">Chat on WhatsApp</span>
        </a>

        <button className="fdock-btn fdock-bot" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close chat' : 'Open chat'} aria-expanded={open}>
          {open ? <X size={24} /> : <Bot size={46} />}
          {!open && <span className="fdock-brand" aria-hidden="true"><img src={SITE.icon} alt="" /></span>}
          {!open && <span className="fdock-tip">Need help? Ask us</span>}
        </button>

      </div>
    </div>
  );
}
