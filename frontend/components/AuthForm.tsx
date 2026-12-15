'use client';
import PasswordInput from './PasswordInput';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, Scope } from '@/lib/api';

declare global { interface Window { google?: any } }

/** Three sign-in methods: email + password, email OTP, Google. Used by shop and admin. */
export default function AuthForm({ scope, base, allowRegister, onSuccess, defaultEmail = '', simple, onForgot }: {
  scope: Scope; base: string; allowRegister?: boolean; onSuccess: (r: any, o?: { remember: boolean }) => void; defaultEmail?: string;
  /** email + password only (no tabs), with a rounded Google button below - used by the admin login */
  simple?: boolean;
  /** when set, "Forgot password?" hands over to this (the admin login flips to the email-code reset card) */
  onForgot?: (email: string) => void;
}) {
  const [tab, setTab] = useState<'password' | 'otp' | 'register'>('password');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  // "Remember me": keeps the email filled in and the sign-in after the browser closes (the browser's own password manager saves the password)
  const memKey = `${scope}_remember_email`;
  const [remember, setRemember] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem(memKey);
    if (saved !== null) { setRemember(!!saved); if (saved && !defaultEmail) setEmail(saved); }
  }, [memKey, defaultEmail]);
  const gRef = useRef<HTMLDivElement>(null);
  const gidEnv = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  // the admin can switch Google sign-in off from Users; the shop always follows the env key
  const [googleOn, setGoogleOn] = useState(true);
  useEffect(() => { if (scope === 'admin') api(scope, `${base}/google-config`).then((r) => setGoogleOn(r.enabled !== false)).catch(() => {}); }, [scope, base]);
  // shop: always on when a client ID is configured; admin: also follows the Google switch in Users
  const gid = scope === 'admin' && !googleOn ? undefined : gidEnv;

  const run = async (fn: () => Promise<any>) => {
    setErr(''); setInfo(''); setBusy(true);
    try { return await fn(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  useEffect(() => {
    if (!gid || !gRef.current) return;
    const init = () => {
      window.google?.accounts.id.initialize({
        client_id: gid,
        callback: (resp: any) => run(async () => onSuccess(await api(scope, `${base}/google`, { body: { idToken: resp.credential } }))),
      });
      window.google?.accounts.id.renderButton(gRef.current, { theme: 'outline', size: 'large', width: simple ? 340 : 320, text: 'continue_with', ...(simple ? { shape: 'pill' } : {}) });
    };
    if (window.google) return init();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    document.head.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gid, tab]);

  const tabBtn = (k: typeof tab, label: string) => (
    <button type="button" onClick={() => { setTab(k); setErr(''); setInfo(''); }} className={`flex-1 border-b-2 py-2 text-sm font-medium ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted'}`}>{label}</button>
  );

  return (
    <div>
      {!simple && (
        <div className="mb-5 flex">
          {tabBtn('password', 'Password')}{tabBtn('otp', 'Email OTP')}{allowRegister && tabBtn('register', 'Register')}
        </div>
      )}

      {tab === 'password' && (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await api(scope, `${base}/login`, { body: { email, password } }); localStorage.setItem(memKey, remember ? email : ''); onSuccess(r, { remember }); }); }}>
          <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
          <div><label className="label">Password</label><PasswordInput required className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></div>
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-neutral-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 cursor-pointer rounded border-neutral-300 accent-[#d8261b]" />
              Remember me
            </label>
            <button type="button" className="text-sm font-medium text-[#6f6d69] underline-offset-4 transition hover:text-brand hover:underline" onClick={() => onForgot ? (setErr(''), setInfo(''), onForgot(email)) : run(async () => {
              if (!email) throw new Error('Enter your email first');
              const r = await api(scope, `${base}/forgot`, { body: { email } });
              setInfo(r.devLink ? `Email is not configured. Dev reset link: ${r.devLink}` : 'If the email exists, a reset link has been sent.');
            })}>Forgot password?</button>
          </div>
          <button disabled={busy} className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#d8261b] via-[#a3362f] to-[#6f6d69] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(216,38,27,.7)] transition hover:shadow-[0_14px_30px_-10px_rgba(216,38,27,.8)] hover:brightness-110 active:scale-[.99] disabled:cursor-wait disabled:opacity-80">
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 blur-sm transition-all duration-700 group-hover:left-[110%]" />
            {busy
              ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Signing in…</>
              : <>Login <ArrowRight size={17} className="transition group-hover:translate-x-1" /></>}
          </button>
        </form>
      )}

      {tab === 'otp' && (
        <form className="space-y-3" onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            if (!sent) { const r = await api(scope, `${base}/otp/request`, { body: { email } }); setSent(true); setDevOtp(r.devOtp || ''); setInfo('A 4-digit code was sent to your email.'); }
            else onSuccess(await api(scope, `${base}/otp/verify`, { body: { email, code } }));
          });
        }}>
          <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => { setEmail(e.target.value); setSent(false); }} /></div>
          {sent && <div><label className="label">4-digit code</label><input required inputMode="numeric" maxLength={4} className="input text-center text-xl tracking-[0.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></div>}
          {devOtp && <div className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Dev mode (email not configured): your code is <b>{devOtp}</b></div>}
          <button className="btn-primary w-full" disabled={busy}>{sent ? 'Verify and login' : 'Send code'}</button>
        </form>
      )}

      {tab === 'register' && allowRegister && (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => onSuccess(await api(scope, `${base}/register`, { body: { name, email, password, phone: phone || undefined } }))); }}>
          <div><label className="label">Full name</label><input required minLength={2} className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="label">Phone (optional)</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><label className="label">Password (min 8 characters)</label><PasswordInput required minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></div>
          <button className="btn-primary w-full" disabled={busy}>Create account</button>
        </form>
      )}

      {err && <div className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</div>}
      {info && <div className="mt-3 break-all rounded-lg bg-brand-soft p-2 text-sm text-brand-dark">{info}</div>}

      {gid && (simple
        ? (<><div className="my-5 flex items-center gap-3 text-[11px] font-medium tracking-wider text-muted"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div><div ref={gRef} className="flex justify-center" /></>)
        : (<><div className="my-4 text-center text-xs text-muted">or continue with</div><div ref={gRef} className="flex justify-center" /></>))}
      {/* dev preview only: shows where the Google button goes until NEXT_PUBLIC_GOOGLE_CLIENT_ID is configured */}
      {!gidEnv && googleOn && simple && (
        <>
          <div className="my-5 flex items-center gap-3 text-[11px] font-medium tracking-wider text-muted"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
          <button type="button" disabled title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full border border-gray-300 bg-white py-2.5 text-sm font-medium text-gray-500 opacity-80">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}
