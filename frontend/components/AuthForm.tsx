'use client';
import { GoogleLogo } from '@/components/admin/ChannelLogo';
import PasswordInput from './PasswordInput';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, KeyRound, Mail } from 'lucide-react';
import { api, Scope } from '@/lib/api';

declare global { interface Window { google?: any } }

/** Three sign-in methods: email + password, email OTP, Google. Used by shop and admin. */
export default function AuthForm({ scope, base, allowRegister, onSuccess, defaultEmail = '', simple, onForgot }: {
  scope: Scope; base: string; allowRegister?: boolean; onSuccess: (r: any, o?: { remember: boolean }) => void; defaultEmail?: string;
  /** admin login layout: a Password / Email OTP switch, the gradient Login button and a rounded Google button below */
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
    try { return await fn(); } catch (e: any) { setErr(e instanceof TypeError ? 'Cannot reach the server. It may be starting up: wait a minute and try again.' : e.message); } finally { setBusy(false); }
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

  // gradient submit button shared by the admin layout's password and code forms
  const mainBtn = (label: string, busyLabel: string) => (
    <button disabled={busy} className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#d8261b] via-[#a02a3c] to-[#4a2146] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(216,38,27,.7)] transition hover:shadow-[0_14px_30px_-10px_rgba(216,38,27,.8)] hover:brightness-110 active:scale-[.99] disabled:cursor-wait disabled:opacity-80">
      <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 blur-sm transition-all duration-700 group-hover:left-[110%]" />
      {busy
        ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> {busyLabel}</>
        : <>{label} <ArrowRight size={17} className="transition group-hover:translate-x-1" /></>}
    </button>
  );
  const seg = (k: 'password' | 'otp', label: string, Icon: typeof Mail) => (
    <button type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setErr(''); setInfo(''); }}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${tab === k ? 'bg-white text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-muted hover:text-neutral-700'}`}>
      <Icon size={16} />{label}
    </button>
  );

  return (
    <div>
      {simple && (
        <div role="tablist" className="mb-5 [@media(max-height:720px)]:mb-3 flex gap-1 rounded-xl bg-neutral-100 p-1">
          {seg('password', 'Password', KeyRound)}{seg('otp', 'Email OTP', Mail)}
        </div>
      )}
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
            <button type="button" className="text-sm font-medium text-[#5d5875] underline-offset-4 transition hover:text-brand hover:underline" onClick={() => onForgot ? (setErr(''), setInfo(''), onForgot(email)) : run(async () => {
              if (!email) throw new Error('Enter your email first');
              const r = await api(scope, `${base}/forgot`, { body: { email } });
              setInfo(r.devLink ? `Email is not configured. Dev reset link: ${r.devLink}` : 'If the email exists, a reset link has been sent.');
            })}>Forgot password?</button>
          </div>
          {mainBtn('Login', 'Signing in…')}
        </form>
      )}

      {tab === 'otp' && (
        <form className="space-y-3" onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            if (!sent) { const r = await api(scope, `${base}/otp/request`, { body: { email } }); setSent(true); setCode(''); setDevOtp(r.devOtp || ''); setInfo('If this email has an account, a 4-digit code is on its way. It is valid for 10 minutes.'); }
            else { const r = await api(scope, `${base}/otp/verify`, { body: { email, code } }); localStorage.setItem(memKey, remember ? email : ''); onSuccess(r, { remember }); }
          });
        }}>
          <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => { setEmail(e.target.value); setSent(false); setDevOtp(''); }} autoComplete="username" /></div>
          {sent && (
            <div>
              <div className="flex items-baseline justify-between">
                <label className="label">4-digit code</label>
                <button type="button" disabled={busy} className="text-xs font-medium text-[#5d5875] underline-offset-4 hover:text-brand hover:underline"
                  onClick={() => run(async () => { const r = await api(scope, `${base}/otp/request`, { body: { email } }); setCode(''); setDevOtp(r.devOtp || ''); setInfo('A new code has been sent.'); })}>Resend code</button>
              </div>
              <input required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="\d{4}" maxLength={4} className="input text-center text-xl tracking-[0.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            </div>
          )}
          {devOtp && <div className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Dev mode (email not configured): your code is <b>{devOtp}</b></div>}
          {simple && (
            <label className="flex cursor-pointer select-none items-center gap-2 pt-0.5 text-sm text-neutral-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 cursor-pointer rounded border-neutral-300 accent-[#d8261b]" />
              Remember me
            </label>
          )}
          {simple
            ? mainBtn(sent ? 'Verify and login' : 'Send code', sent ? 'Verifying…' : 'Sending…')
            : <button className="btn-primary w-full" disabled={busy}>{sent ? 'Verify and login' : 'Send code'}</button>}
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
        ? (<><div className="my-5 [@media(max-height:720px)]:my-3 flex items-center gap-3 text-[11px] font-medium tracking-wider text-muted"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div><div ref={gRef} className="flex justify-center" /></>)
        : (<><div className="my-4 text-center text-xs text-muted">or continue with</div><div ref={gRef} className="flex justify-center" /></>))}
      {/* dev preview only: shows where the Google button goes until NEXT_PUBLIC_GOOGLE_CLIENT_ID is configured */}
      {!gidEnv && googleOn && simple && (
        <>
          <div className="my-5 [@media(max-height:720px)]:my-3 flex items-center gap-3 text-[11px] font-medium tracking-wider text-muted"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
          <button type="button" title="Google sign-in is not set up yet"
            onClick={() => { setInfo(''); setErr('Google sign-in is not set up yet. Sign in with your email and password, or ask the administrator to add the Google Client ID.'); }}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-gray-300 bg-white py-2.5 text-sm font-medium text-gray-500 opacity-80 hover:opacity-100">
            <GoogleLogo size={18} />
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}
