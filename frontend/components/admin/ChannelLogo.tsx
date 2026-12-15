/** Full-colour channel marks used on the Notifications screen (bell, email, WhatsApp, app push). */
export function ChannelLogo({ k, size = 36, muted }: { k: string; size?: number; muted?: boolean }) {
  const s = { width: size, height: size, filter: muted ? 'grayscale(1)' : undefined, opacity: muted ? 0.55 : 1 };
  if (k === 'whatsapp') return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden>
      <path fill="#25D366" d="M24 4C13 4 4 12.9 4 23.9c0 3.9 1.1 7.5 3.1 10.6L4.5 44l9.8-2.6c2.9 1.6 6.2 2.5 9.7 2.5 11 0 20-8.9 20-19.9S35 4 24 4Z" />
      <path fill="#fff" d="M33.6 28.6c-.5-.3-3-1.5-3.4-1.6-.5-.2-.8-.3-1.1.2-.3.5-1.3 1.6-1.6 2-.3.3-.6.4-1.1.1-.5-.3-2.1-.8-4-2.5-1.5-1.3-2.5-2.9-2.8-3.4-.3-.5 0-.8.2-1 .2-.2.5-.6.7-.9.3-.3.3-.5.5-.9.2-.3.1-.6 0-.9-.1-.3-1.1-2.7-1.5-3.6-.4-1-.8-.8-1.1-.8h-.9c-.3 0-.9.1-1.3.6-.5.5-1.7 1.7-1.7 4.1s1.8 4.8 2 5.1c.2.3 3.5 5.4 8.5 7.5 1.2.5 2.1.8 2.8 1 1.2.4 2.3.3 3.1.2 1-.1 3-1.2 3.4-2.4.4-1.2.4-2.2.3-2.4-.1-.2-.4-.3-.9-.6Z" />
    </svg>
  );
  if (k === 'email') return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden>
      <defs><linearGradient id="cl-mail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4ea8ff" /><stop offset="1" stopColor="#1d6fe0" /></linearGradient></defs>
      <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#cl-mail)" />
      <rect x="12" y="15" width="24" height="18" rx="3" fill="#fff" />
      <path d="M13 17l11 8 11-8" fill="none" stroke="#1d6fe0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (k === 'push') return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden>
      <defs><linearGradient id="cl-push" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb547" /><stop offset="1" stopColor="#f47a1f" /></linearGradient></defs>
      <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#cl-push)" />
      <rect x="16" y="11" width="16" height="26" rx="3.5" fill="#fff" />
      <rect x="21" y="33" width="6" height="1.6" rx=".8" fill="#f47a1f" />
      <circle cx="32" cy="12.5" r="4.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
    </svg>
  );
  return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden>
      <defs><linearGradient id="cl-bell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ef4a3e" /><stop offset="1" stopColor="#b81e14" /></linearGradient></defs>
      <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#cl-bell)" />
      <path fill="#fff" d="M24 12.5c-4.4 0-7.5 3.3-7.5 7.6v4.6l-2.1 3.6c-.5.8.1 1.8 1 1.8h17.2c.9 0 1.5-1 1-1.8l-2.1-3.6v-4.6c0-4.3-3.1-7.6-7.5-7.6Z" />
      <path fill="#fff" d="M20.6 32.2a3.4 3.4 0 0 0 6.8 0Z" />
    </svg>
  );
}
