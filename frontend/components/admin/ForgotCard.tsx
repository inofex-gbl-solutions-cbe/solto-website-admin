'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import PasswordInput from '@/components/PasswordInput';
import { api } from '@/lib/api';

type Step = 'email' | 'code' | 'password';
const STEPS: { key: Step; label: string }[] = [{ key: 'email', label: 'Email' }, { key: 'code', label: 'Code' }, { key: 'password', label: 'New password' }];
const RESEND_SECONDS = 30;

/**
 * Back of the admin login card: forgot password by email code.
 * 1. email -> a 4-digit code is emailed   2. code is checked   3. new + confirm password, then signed straight in.
 */
export default function ForgotCard({ email: startEmail, active, onBack, onDone }: {
  email: string; active: boolean; onBack: () => void; onDone: (r: { token: string; user: any }) => void;
}) {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(startEmail);
  const [digits, setDigits] = useState(['', '', '', '']);
  const [resetToken, setResetToken] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const emailRef = useRef<HTMLInputElement>(null);

  // every time the card is flipped open, start again from the email step with the login email filled in
  useEffect(() => {
    if (!active) return;
    setStep('email'); setEmail(startEmail); setDigits(['', '', '', '']); setResetToken(''); setPw(''); setPw2(''); setDevOtp(''); setErr('');
    const t = setTimeout(() => emailRef.current?.focus(), 650);
    return () => clearTimeout(t);
  }, [active, startEmail]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const run = async (fn: () => Promise<void>) => {
    setErr(''); setBusy(true);
    try { await fn(); } catch (e: any) { setErr(e.message || 'Something went wrong'); } finally { setBusy(false); }
  };

  const sendCode = () => run(async () => {
    const r = await api('admin', '/admin/auth/forgot-otp', { body: { email } });
    setDevOtp(r.devOtp || ''); setDigits(['', '', '', '']); setStep('code'); setWait(RESEND_SECONDS);
    setTimeout(() => boxes.current[0]?.focus(), 50);
  });

  const code = digits.join('');
  const verify = (c = code) => run(async () => {
    const r = await api('admin', '/admin/auth/forgot-otp/verify', { body: { email, code: c } });
    setResetToken(r.resetToken); setStep('password');
  });

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length > 1) { // pasted the whole code
      const next = clean.slice(0, 4).split('').concat(['', '', '', '']).slice(0, 4);
      setDigits(next);
      boxes.current[Math.min(clean.length, 4) - 1]?.focus();
      if (clean.length >= 4) verify(next.join(''));
      return;
    }
    const next = [...digits]; next[i] = clean; setDigits(next);
    if (clean && i < 3) boxes.current[i + 1]?.focus();
    if (clean && i === 3 && next.every(Boolean)) verify(next.join(''));
  };

  const rules = [
    { ok: pw.length >= 8, text: 'At least 8 characters' },
    { ok: /[A-Za-z]/.test(pw) && /\d/.test(pw), text: 'Letters and numbers' },
    { ok: !!pw && pw === pw2, text: 'Both passwords match' },
  ];
  const save = () => run(async () => {
    if (pw.length < 8) throw new Error('Use at least 8 characters');
    if (pw !== pw2) throw new Error('The two passwords do not match');
    onDone(await api('admin', '/admin/auth/forgot-otp/reset', { body: { email, token: resetToken, password: pw } }));
  });

  const idx = STEPS.findIndex((s) => s.key === step);
  const head = {
    email: { title: 'Forgot password?', sub: <>Enter your work email.<br className="hidden sm:block" /> We will send you a 4-digit code.</> },
    code: { title: 'Check your email', sub: <>Enter the 4-digit code sent to<br /><b className="font-semibold text-ink">{email}</b></> },
    password: { title: 'Set a new password', sub: <>Code verified.<br className="hidden sm:block" /> Choose a new password to sign in with.</> },
  }[step];

  const btn = 'group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#d8261b] via-[#a02a3c] to-[#4a2146] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(216,38,27,.7)] transition hover:brightness-110 active:scale-[.99] disabled:cursor-wait disabled:opacity-80';
  const label = (text: string, done: string) => busy
    ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> {done}</>
    : <>{text} <ArrowRight size={17} className="transition group-hover:translate-x-1" /></>;

  const link = 'inline-flex items-center gap-1.5 text-sm font-medium text-[#5d5875] underline-offset-4 transition hover:text-brand hover:underline';
  const back = <button type="button" onClick={onBack} className={link}><ArrowLeft size={15} /> Back to login</button>;

  return (
    <div className="w-full max-w-[340px]">
      {/* same header as the login side */}
      <div className="mb-3 flex justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/login/solto-logo.png" alt="Solto" className="h-20 w-auto object-contain drop-shadow-[0_2px_6px_rgba(18,21,48,0.12)]" />
      </div>
      <h1 className="text-center text-2xl font-bold leading-tight">{head.title}</h1>
      <p className="mt-1.5 text-center text-[13px] text-muted">{head.sub}</p>

      {/* slim step bar */}
      <div className="mb-5 mt-4 flex items-center justify-center gap-1.5" aria-label={`Step ${idx + 1} of 3: ${STEPS[idx].label}`}>
        {STEPS.map((s, i) => (
          <span key={s.key} className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? 'w-8 bg-gradient-to-r from-[#d8261b] to-[#4a2146]' : i < idx ? 'w-4 bg-[#4a2146]' : 'w-4 bg-neutral-200'}`} />
        ))}
      </div>

      {step === 'email' && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); sendCode(); }}>
          <div><label className="label">Email</label><input ref={emailRef} required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="you@company.com" /></div>
          <button disabled={busy} className={btn}>{label('Send code', 'Sending…')}</button>
          <div className="flex justify-center pt-1">{back}</div>
        </form>
      )}

      {step === 'code' && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); verify(); }}>
          <div><label className="label">4-digit code</label>
          <div className="grid grid-cols-4 gap-2.5">
            {digits.map((d, i) => (
              <input key={i} ref={(el) => { boxes.current[i] = el; }} value={d} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`Digit ${i + 1}`}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) boxes.current[i - 1]?.focus(); }}
                className="input h-12 text-center text-xl font-bold tracking-normal" />
            ))}
          </div></div>
          {devOtp && <div className="rounded-lg bg-amber-50 p-2 text-center text-xs text-amber-800">Dev mode (email not configured): your code is <b>{devOtp}</b></div>}
          <button disabled={busy || code.length < 4} className={btn}>{label('Verify code', 'Checking…')}</button>
          <div className="flex items-center justify-between pt-1">
            {back}
            <button type="button" disabled={wait > 0 || busy} onClick={sendCode} className={`${link} disabled:cursor-default disabled:text-neutral-400 disabled:no-underline`}>
              {wait > 0 ? `Resend in ${wait}s` : 'Resend code'}
            </button>
          </div>
        </form>
      )}

      {step === 'password' && (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <input type="email" value={email} readOnly hidden autoComplete="username" />
          <div><label className="label">New password</label><PasswordInput required minLength={8} className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" autoFocus /></div>
          <div><label className="label">Confirm password</label><PasswordInput required minLength={8} className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></div>
          <ul className="space-y-1 pb-1 pt-0.5">
            {rules.map((r) => (
              <li key={r.text} className={`flex items-center gap-2 text-xs transition ${r.ok ? 'text-emerald-700' : 'text-neutral-400'}`}>
                <span className={`grid h-4 w-4 place-items-center rounded-full ${r.ok ? 'bg-emerald-500 text-white' : 'bg-neutral-200'}`}>{r.ok && <Check size={10} strokeWidth={3.5} />}</span>{r.text}
              </li>
            ))}
          </ul>
          <button disabled={busy} className={btn}>{label('Save and sign in', 'Signing you in…')}</button>
          <div className="flex justify-center pt-1">{back}</div>
        </form>
      )}

      {err && <div className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</div>}
    </div>
  );
}
