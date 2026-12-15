'use client';
import PasswordInput from './PasswordInput';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, Scope } from '@/lib/api';

function Inner({ scope, base, loginPath }: { scope: Scope; base: string; loginPath: string }) {
  const sp = useSearchParams();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    try { await api(scope, `${base}/reset`, { body: { email: sp.get('email'), token: sp.get('token'), password } }); setDone(true); setTimeout(() => router.push(loginPath), 1500); }
    catch (x: any) { setErr(x.message); }
  }
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <div className="card p-6">
        <h1 className="text-xl font-bold">Set a new password</h1>
        {done ? <p className="mt-4 text-sm text-brand-dark">Password updated. Redirecting to login...</p> : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div><label className="label">New password (min 8 characters)</label><PasswordInput required minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            {err && <div className="text-sm text-red-600">{err}</div>}
            <button className="btn-primary w-full">Update password</button>
          </form>
        )}
      </div>
    </div>
  );
}
export default function ResetPassword(p: { scope: Scope; base: string; loginPath: string }) { return <Suspense><Inner {...p} /></Suspense>; }
