/** Full-colour channel marks (Gmail logo for email) used on the Notifications screen (bell, email, WhatsApp, app push). */
export function ChannelLogo({ k, size = 36, muted }: { k: string; size?: number; muted?: boolean }) {
  const s = { width: size, height: size, filter: muted ? 'grayscale(1)' : undefined, opacity: muted ? 0.55 : 1 };
  if (k === 'whatsapp') return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden>
      <path fill="#25D366" d="M24 4C13 4 4 12.9 4 23.9c0 3.9 1.1 7.5 3.1 10.6L4.5 44l9.8-2.6c2.9 1.6 6.2 2.5 9.7 2.5 11 0 20-8.9 20-19.9S35 4 24 4Z" />
      <path fill="#fff" d="M33.6 28.6c-.5-.3-3-1.5-3.4-1.6-.5-.2-.8-.3-1.1.2-.3.5-1.3 1.6-1.6 2-.3.3-.6.4-1.1.1-.5-.3-2.1-.8-4-2.5-1.5-1.3-2.5-2.9-2.8-3.4-.3-.5 0-.8.2-1 .2-.2.5-.6.7-.9.3-.3.3-.5.5-.9.2-.3.1-.6 0-.9-.1-.3-1.1-2.7-1.5-3.6-.4-1-.8-.8-1.1-.8h-.9c-.3 0-.9.1-1.3.6-.5.5-1.7 1.7-1.7 4.1s1.8 4.8 2 5.1c.2.3 3.5 5.4 8.5 7.5 1.2.5 2.1.8 2.8 1 1.2.4 2.3.3 3.1.2 1-.1 3-1.2 3.4-2.4.4-1.2.4-2.2.3-2.4-.1-.2-.4-.3-.9-.6Z" />
    </svg>
  );
  if (k === 'email') return (
    <svg viewBox="48 38 96 74" style={s} aria-hidden>
      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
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

/** Google's four-colour "G" mark, for anything about Google sign-in. */
export function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="Google">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
