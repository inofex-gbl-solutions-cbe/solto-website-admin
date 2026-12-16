'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BellRing, Building2, ChevronRight, History, KeyRound, Palette, PanelsTopLeft, ShieldCheck, SunMoon, Users } from 'lucide-react';
import { adminApi, getWs, img } from '@/lib/api';
import { useAdmin, useCan } from '@/components/admin/kit';
import { accentOf, readAppearance } from '@/lib/appearance';

/** Settings overview: who you are, then a card for each settings area with a one-line summary. */
export default function SettingsOverview() {
  const { user } = useAdmin();
  const can = useCan();
  const [s, setS] = useState<any>({});
  useEffect(() => {
    const get = (k: string, p: Promise<any>) => p.then((v) => setS((x: any) => ({ ...x, [k]: v }))).catch(() => {});
    get('spaces', adminApi('/admin/workspaces/mine'));
    if (can('settings')) get('settings', adminApi('/admin/settings'));
    if (can('users')) get('users', adminApi('/admin/users'));
    if (can('roles')) get('roles', adminApi('/admin/roles'));
    if (can('notifications')) get('nset', adminApi('/admin/notification-settings'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [look, setLook] = useState<ReturnType<typeof readAppearance> | null>(null);
  useEffect(() => { setLook(readAppearance(getWs())); }, []);
  if (!user) return null;
  const ws = (s.spaces?.items || []).find((w: any) => w.id === (getWs() || s.spaces?.current));
  const site = s.settings?.website || {}, adm = s.settings?.admin || {};
  const channels = (s.nset || []).reduce((a: Set<string>, n: any) => { ['inApp', 'email', 'whatsapp', 'push'].forEach((k) => n[k] && a.add(k)); return a; }, new Set<string>());
  const chName: Record<string, string> = { inApp: 'Bell', email: 'Email', whatsapp: 'WhatsApp', push: 'App push' };
  const initials = String(user.name || '?').split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase()).join('');

  type Item = { href?: string; event?: string; icon: any; title: string; sub: string };
  // the settings people open most, as large cards
  const main = [
    can('settings') && { href: '/admin/settings/website', icon: Palette, title: 'Website branding', sub: [ws?.name, site.companyName || 'Name not set'].filter(Boolean).join(' · ') },
    { href: '/admin/settings/appearance', icon: SunMoon, title: 'Appearance', sub: look ? `${look.mode[0].toUpperCase() + look.mode.slice(1)} mode · ${accentOf(look.accent).name}` : 'Mode and accent colour' },
    can('notifications') && { href: '/admin/notifications', icon: BellRing, title: 'Notifications', sub: channels.size ? [...channels].map((c) => chName[c]).join(' · ') : 'All channels off' },
    can('users') && { href: '/admin/users', icon: Users, title: 'Users', sub: s.users ? `${s.users.length} users · ${s.users.filter((u: any) => u.active).length} active` : '-' },
  ].filter(Boolean) as Item[];
  // everything else, as grouped lists
  const groups = ([
    { title: 'Workspace', items: [
      can('workspaces') && { href: '/admin/workspaces', icon: Building2, title: 'Workspaces', sub: `${s.spaces?.items?.length ?? '-'} websites` },
      can('settings') && { href: '/admin/settings/admin', icon: PanelsTopLeft, title: 'Admin branding', sub: adm.companyName || 'Uses the website branding' },
    ] },
    { title: 'Access & security', items: [
      can('roles') && { href: '/admin/roles', icon: KeyRound, title: 'Roles & access', sub: s.roles ? `${s.roles.length} roles` : '-' },
      can('users') && { href: '/admin/activity', icon: History, title: 'Audit log', sub: 'Who changed what, and when' },
      { event: 'open-password', icon: ShieldCheck, title: 'Login & security', sub: 'Change your password' },
    ] },
  ].map((g) => ({ ...g, items: g.items.filter(Boolean) as Item[] })).filter((g) => g.items.length));
  const cols = ['', 'lg:grid-cols-1', 'sm:grid-cols-2', 'sm:grid-cols-3', 'sm:grid-cols-2 xl:grid-cols-4'][main.length] || '';
  const Tile = ({ href, event, className, children }: { href?: string; event?: string; className: string; children: React.ReactNode }) =>
    href ? <Link href={href} className={className}>{children}</Link>
      : <button type="button" onClick={() => window.dispatchEvent(new Event(event!))} className={`${className} w-full text-left`}>{children}</button>;

  return (
    <div className="max-w-6xl">
      <h2 className="text-[24px] font-semibold tracking-tight text-slate-900">Settings</h2>
      <p className="mt-1 max-w-xl text-[14px] text-slate-500">Everything in one place: your account and your workspace. Pick a section to manage it.</p>

      <div className="card mt-6 flex items-center gap-4 p-5">
        {user.photo ? <img src={img(user.photo)} alt="" className="h-12 w-12 rounded-full object-cover" />
          : <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-900 text-[15px] font-semibold text-white">{initials}</span>}
        <div className="min-w-0 flex-1"><div className="font-semibold text-slate-900">{user.name}</div><div className="truncate text-sm text-slate-500">{user.email}</div></div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">{user.role?.name || 'No role'}</span>
        <div className="hidden gap-2 sm:flex">
          <button className="btn-outline btn-sm" onClick={() => window.dispatchEvent(new Event('open-profile'))}>Edit profile</button>
          <button className="btn-outline btn-sm" onClick={() => window.dispatchEvent(new Event('open-password'))}><ShieldCheck size={13} /> Password</button>
        </div>
      </div>

      <div className={`mt-4 grid gap-4 ${cols}`}>
        {main.map((c) => (
          <Tile key={c.title} href={c.href} event={c.event} className="card group flex flex-col p-5 transition hover:border-slate-300 hover:shadow-[0_8px_24px_-16px_rgba(15,23,42,.35)]">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand-dark"><c.icon size={18} strokeWidth={1.8} /></span>
              <ChevronRight size={17} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
            </div>
            <div className="mt-4 text-[14.5px] font-semibold text-slate-900">{c.title}</div>
            <div className="mt-0.5 line-clamp-2 text-[12.5px] text-slate-500">{c.sub}</div>
          </Tile>
        ))}
      </div>

      {groups.length > 0 && (
        <div className={`mt-6 grid gap-4 ${groups.length > 1 ? 'lg:grid-cols-2' : ''}`}>
          {groups.map((g) => (
            <section key={g.title}>
              <h3 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g.title}</h3>
              <div className="card divide-y divide-slate-100 overflow-hidden p-0">
                {g.items.map((c) => (
                  <Tile key={c.title} href={c.href} event={c.event} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><c.icon size={16} strokeWidth={1.8} /></span>
                    <div className="min-w-0 flex-1"><div className="text-[13.5px] font-medium text-slate-900">{c.title}</div><div className="truncate text-[12px] text-slate-500">{c.sub}</div></div>
                    <ChevronRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
                  </Tile>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
