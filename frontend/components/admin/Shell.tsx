'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Briefcase, ClipboardList, Images, Inbox, Package,
  Bell, BellRing, SunMoon, ExternalLink, Unplug, BriefcaseBusiness, Building2, Database, Globe, History, KeyRound, LayoutGrid, LayoutTemplate, Palette, PanelsTopLeft, ShieldCheck, UserRound, Users, LayoutDashboard, LogOut, Mail, Menu, Settings, ChevronDown, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';
import { adminApi, getToken, getWs, img, setToken, setWs } from '@/lib/api';
import WelcomeScreen, { useFirstLogin } from './WelcomeScreen';
import WorkspaceSwitcher, { wsLabel, type WorkspaceRow } from './WorkspaceSwitcher';
import { toast } from '@/lib/toast';
import { AdminCtx, PageTitleCtx } from './kit';
import ProfileMenu, { Avatar } from './ProfileMenu';
import Loader from '../Loader';
import Toaster from './Toaster';
import ConfirmHost from './ConfirmHost';
import CropHost from './CropHost';
import NotificationDrawer from './NotificationDrawer';
import { desktopAlert, playChime, unlockChime } from '@/lib/chime';
import SoundMenu from './SoundMenu';
import Brand, { BrandProvider, useBrand } from './Brand';
import { accentOf, accentVars, readAppearance, type Appearance } from '@/lib/appearance';

type NavChild = { href: string; label: string; module: string };
type BadgeKey = 'enquiries' | 'applications';
/** badge: shows how many items of that kind are still NEW (from /admin/dashboard/badges). */
type NavEntry = { label: string; icon: any; href?: string; module?: string; children?: NavChild[]; section?: string; badge?: BadgeKey };
// Top block: Dashboard and the pages used most, one click away. Below it the full grouped menu (main + sub items) stays as it was,
// so each of these pages is also in its group.
const NAV: NavEntry[] = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin', module: 'dashboard' },
  { label: 'Enquiries', icon: Inbox, href: '/admin/enquiries', module: 'enquiries', badge: 'enquiries' },
  { label: 'Job applications', icon: ClipboardList, href: '/admin/applications', module: 'careers', badge: 'applications' },
  { label: 'Jobs', icon: Briefcase, href: '/admin/careers', module: 'careers' },
  { label: 'Website banners', icon: Images, href: '/admin/site-banners', module: 'banners' },
  { label: 'Products & services', icon: Package, href: '/admin/offerings', module: 'content' },
  { label: 'Company profile', icon: Building2, href: '/admin/company-profile', module: 'content' },
  { label: 'Company website', icon: Globe, section: 'Website', children: [
    { href: '/admin/site-banners', label: 'Website banners', module: 'banners' },
  ] },
  { label: 'Website content', icon: LayoutTemplate, children: [
    { href: '/admin/company-profile', label: 'Company profile', module: 'content' },
    { href: '/admin/product-categories', label: 'Product categories', module: 'content' },
    { href: '/admin/offerings', label: 'Products & services', module: 'content' },
    { href: '/admin/downloads', label: 'Brochures & downloads', module: 'content' },
    { href: '/admin/capabilities', label: 'Capabilities', module: 'content' },
    { href: '/admin/industries', label: 'Industries & applications', module: 'content' },
    { href: '/admin/projects', label: 'Projects & references', module: 'content' },
    { href: '/admin/leaders', label: 'Leadership & team', module: 'content' },
    { href: '/admin/facilities', label: 'Facilities', module: 'content' },
    { href: '/admin/certifications', label: 'Certifications', module: 'content' },
    { href: '/admin/milestones', label: 'History milestones', module: 'content' },
  ] },
  { label: 'Careers', icon: BriefcaseBusiness, children: [
    { href: '/admin/careers', label: 'Jobs', module: 'careers' },
    { href: '/admin/applications', label: 'Job applications', module: 'careers' },
  ] },
  { label: 'Masters', icon: Database, children: [
    { href: '/admin/departments', label: 'Departments', module: 'masters' },
    { href: '/admin/locations', label: 'Locations', module: 'masters' },
    { href: '/admin/job-types', label: 'Job types', module: 'masters' },
    { href: '/admin/experience-levels', label: 'Experience levels', module: 'masters' },
    { href: '/admin/salary-ranges', label: 'Salary ranges', module: 'masters' },
  ] },
  { label: 'Communication', icon: Mail, children: [
    { href: '/admin/enquiries', label: 'Enquiries', module: 'enquiries' },
  ] },
];

/** Settings has its own section list (like a settings app): shown beside every settings page. */
export type SettingsLink = { href?: string; event?: string; label: string; icon: any; module?: string };
export const SETTINGS_NAV: { section?: string; items: SettingsLink[] }[] = [
  { items: [{ href: '/admin/settings', label: 'Overview', icon: LayoutGrid }] },
  { section: 'Account', items: [
    { event: 'open-profile', label: 'Your profile', icon: UserRound },
    { event: 'open-password', label: 'Login & security', icon: ShieldCheck },
  ] },
  { section: 'Workspace', items: [
    { href: '/admin/settings/website', label: 'Website branding', icon: Palette, module: 'settings' },
    { href: '/admin/settings/appearance', label: 'Appearance', icon: SunMoon },
    { href: '/admin/notifications', label: 'Notifications', icon: BellRing, module: 'notifications' },
    { href: '/admin/workspaces', label: 'Workspaces', icon: Building2, module: 'workspaces' },
  ] },
  { section: 'Admin', items: [
    { href: '/admin/settings/admin', label: 'Admin branding', icon: PanelsTopLeft, module: 'settings' },
    { href: '/admin/users', label: 'Users', icon: Users, module: 'users' },
    { href: '/admin/roles', label: 'Roles & access', icon: KeyRound, module: 'roles' },
    { href: '/admin/activity', label: 'Audit log', icon: History, module: 'users' },
  ] },
];
const SETTINGS_PATHS = SETTINGS_NAV.flatMap((g) => g.items.map((i) => i.href)).filter(Boolean) as string[];
const SETTINGS_TITLES: Record<string, string> = { ...Object.fromEntries(SETTINGS_NAV.flatMap((g) => g.items.filter((i) => i.href).map((i) => [i.href!, i.label]))), '/admin/settings': 'Settings' };

const badgeText = (n: number) => (n > 99 ? '99+' : String(n));

const TITLES: Record<string, string> = {
  ...Object.fromEntries(NAV.flatMap((e) => (e.children ? e.children.map((c) => [c.href, c.label]) : e.href ? [[e.href, e.label]] : []))),
  ...SETTINGS_TITLES,
};

export default function Shell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const adminBrand = useBrand();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => { try { setCollapsed(localStorage.getItem('admin-menu') === 'closed'); } catch { /* storage unavailable */ } }, []);
  const saveMenu = (closed: boolean) => { try { localStorage.setItem('admin-menu', closed ? 'closed' : 'open'); } catch { /* storage unavailable */ } };
  const toggleMenu = () => setCollapsed((c) => { saveMenu(!c); return !c; });
  // Menu groups work like an accordion: the group of the current page is open, opening another closes it.
  // null = follow the current page; '' = all closed.
  const [expanded, setExpanded] = useState<string | null>(null);
  /** From the icon rail: open the full menu with the clicked group already expanded. */
  const openMenuAt = (label: string) => { setCollapsed(false); saveMenu(false); setExpanded(label); };
  const [bell, setBell] = useState<{ items: any[]; unread: number; unreadByWs?: Record<string, number> }>({ items: [], unread: 0 });
  // Workspaces = websites run from this admin. ws is the one being worked on; data on every page belongs to it.
  const [spaces, setSpaces] = useState<WorkspaceRow[]>([]);
  const [ws, setWsState] = useState(0);
  // Logo, name and tab icon follow the selected workspace: its Admin branding first, then its Website branding.
  const curWs = spaces.find((w) => w.id === ws);
  const brand = curWs
    ? { companyName: curWs.adminName || curWs.brandName || curWs.name, logo: curWs.adminLogo || curWs.brandLogo || '' }
    : adminBrand;
  const siteName = brand.companyName || '';
  // Remember this workspace's name and logo for the loading screen on the next visit.
  const [splash, setSplash] = useState<{ name: string; logo: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [splashAccent, setSplashAccent] = useState<string | undefined>(undefined);
  useEffect(() => {
    setMounted(true);
    try { setSplash(JSON.parse(localStorage.getItem(`admin-splash:${getWs()}`) || 'null')); } catch { /* storage unavailable */ }
    setSplashAccent(accentOf(readAppearance(getWs()).accent).color);
  }, []);
  useEffect(() => {
    if (!curWs) return;
    try { localStorage.setItem(`admin-splash:${curWs.id}`, JSON.stringify({ name: siteName, logo: brand.logo || '' })); } catch { /* storage unavailable */ }
  }, [curWs, siteName, brand.logo]);
  const favicon = curWs ? curWs.adminFavicon || curWs.brandFavicon || curWs.adminLogo || curWs.brandLogo || '' : '';
  useEffect(() => {
    const links = document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]');
    links.forEach((l) => { if (!l.dataset.orig) l.dataset.orig = l.href; l.href = favicon ? img(favicon) : l.dataset.orig; });
  }, [favicon]);
  // Appearance (mode + accent) is per workspace, so each website's admin keeps its own look.
  const [look, setLook] = useState<Appearance | null>(null);
  const [sysDark, setSysDark] = useState(false);
  useEffect(() => {
    const load = () => setLook(readAppearance(ws));
    load();
    window.addEventListener('appearance-changed', load);
    return () => window.removeEventListener('appearance-changed', load);
  }, [ws]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSysDark(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const dark = !!look && (look.mode === 'dark' || (look.mode === 'system' && sysDark));
  const themeVars = look ? (accentVars(accentOf(look.accent), dark) as React.CSSProperties) : undefined;
  // Bell switch: also show notifications from the other workspaces (without leaving this one).
  const [allWs, setAllWs] = useState(false);
  useEffect(() => { try { setAllWs(localStorage.getItem('notif_all_ws') === '1'); } catch { /* storage unavailable */ } }, []);
  const toggleAllWs = (on: boolean) => { setAllWs(on); try { localStorage.setItem('notif_all_ws', on ? '1' : '0'); } catch { /* storage unavailable */ } };
  const switchWs = (id: number, go?: string) => {
    if (id === ws) { if (go) router.push(go); return; }
    setWs(id); setWsState(id);
    if (go) router.push(go);
  };
  const [showBell, setShowBell] = useState(false);
  const [unreadAtOpen, setUnreadAtOpen] = useState(0);
  /** Opens the notification panel and marks everything read on the server (the panel keeps showing what was new). */
  const openBell = () => {
    window.dispatchEvent(new Event('notifications-refresh'));
    setUnreadAtOpen(bell.unread); setShowBell(true);
    if (bell.unread) adminApi('/admin/notifications/read', { method: 'POST', body: { scope: allWs ? 'all' : 'current' } }).then(() => setTimeout(() => setBell((b) => ({ ...b, unread: 0 })), 400)).catch(() => {});
  };
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!getToken('admin')) { router.replace('/admin/login'); return; }
    adminApi('/admin/auth/me')
      .then(async (u) => {
        const m: { current: number; items: WorkspaceRow[] } = await adminApi('/admin/workspaces/mine').catch(() => ({ current: 0, items: [] }));
        const keep = m.items.some((w) => w.id === getWs()) ? getWs() : m.current || m.items[0]?.id || 0;
        if (keep) setWs(keep);
        setSpaces(m.items); setWsState(keep); setUser(u);
        // names and icons change when Website branding is saved
        window.addEventListener('workspaces-changed', () => { adminApi<{ items: WorkspaceRow[] }>('/admin/workspaces/mine').then((x) => setSpaces(x.items)).catch(() => {}); });
      })
      .catch(() => router.replace('/admin/login')).finally(() => setReady(true));
    const out = () => router.replace('/admin/login');
    window.addEventListener('admin-logout', out);
    return () => window.removeEventListener('admin-logout', out);
  }, [router]);

  const can = (m: string, a = 'view') => !!user && (user.role?.isSuper || !!user.role?.permissions?.[m]?.includes(a));

  useEffect(() => {
    if (!user || !can('notifications')) return;
    // Chime when a notification arrives that we had not seen before (never on the first load of the page).
    let lastId: number | null = null;
    const load = () => adminApi(`/admin/notifications${allWs ? '?scope=all' : ''}`).then((b: { items: any[]; unread: number }) => {
      const newest = Math.max(0, ...(b.items || []).map((n) => Number(n.id) || 0));
      const fresh = lastId === null ? [] : (b.items || []).filter((n) => !n.read && Number(n.id) > lastId!);
      if (fresh.length) {
        playChime();
        // popup while the tab is hidden; clicking it opens that item (switching website if needed)
        fresh.slice(0, 3).forEach((n) => desktopAlert(n.title, n.body, () => switchWs(n.workspaceId || ws, n.link || '/admin')));
      }
      lastId = newest;
      setBell(b);
    }).catch(() => {});
    load();
    // New notifications show up without a reload: every 8 s while the tab is visible (the browser slows timers in hidden
    // tabs), straight away when you come back to the tab, and when the bell is opened.
    const t = setInterval(() => { if (!document.hidden) load(); }, 8000);
    const slow = setInterval(() => { if (document.hidden) load(); }, 30000); // still chimes / pops up in the background
    const onShow = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('focus', onShow);
    window.addEventListener('notifications-refresh', load);
    const unlock = unlockChime();
    return () => {
      clearInterval(t); clearInterval(slow); unlock();
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('focus', onShow);
      window.removeEventListener('notifications-refresh', load);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, allWs, ws]);

  // Menu count badges (NEW enquiries / job applications in this workspace). Refreshed on page change, every 20 s while
  // the tab is visible, on returning to the tab, and when a page fires 'badges-refresh' (e.g. after a status change).
  const [badges, setBadges] = useState<Partial<Record<BadgeKey, number | null>>>({});
  useEffect(() => {
    if (!user || !ws) return;
    const load = () => adminApi<Record<BadgeKey, number | null>>('/admin/dashboard/badges').then(setBadges).catch(() => {});
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 20000);
    const onShow = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('badges-refresh', load);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onShow); window.removeEventListener('badges-refresh', load); };
  }, [user, ws, path]);

  // On navigation keep the open group if the new page is inside it (choosing a sub item must not close its main menu);
  // otherwise go back to following the current page.
  useEffect(() => {
    setOpen(false);
    setExpanded((cur) => (cur && NAV.some((e) => e.label === cur && e.children?.some((k) => path === k.href || path.startsWith(k.href + '/'))) ? cur : null));
  }, [path]);

  // section name for the top bar and the browser tab (computed before the early return below so hook order stays the same)
  const title = TITLES[path] || Object.entries(TITLES).filter(([h]) => h !== '/admin' && path.startsWith(h)).sort((a, b) => b[0].length - a[0].length)[0]?.[1] || 'Admin';
  useEffect(() => { document.title = `${title} | ${siteName || 'Admin'}`; }, [title, siteName]);

  // first login of this user in this browser: illustrated welcome before the dashboard
  const welcome = useFirstLogin(user?.id);

  if (!ready || !user) {
    // Until the workspaces load, show the last-opened workspace's logo (remembered below), not the server's default admin logo.
    // never seen this workspace in this browser: a neutral mark (the server's default admin logo may belong to another workspace)
    const look = mounted ? splash : null;
    return <Loader bare label="Loading your workspace" name={look?.name} logo={look?.logo ? img(look.logo) : undefined} accent={splashAccent} />;
  }

  const active = (h: string) => (h === '/admin' ? path === '/admin' : path === h || path.startsWith(h + '/'));
  // a page that has its own link in the top block is highlighted there only: its group stays closed and unmarked
  const quickOn = NAV.some((e) => !e.children && e.href && e.href !== '/admin' && active(e.href));
  const groupActive = (kids: NavChild[]) => !quickOn && kids.some((k) => active(k.href));
  const inSettings = SETTINGS_PATHS.some((h) => (h === '/admin/settings' ? path === h : path === h || path.startsWith(h + '/')));
  const settingsOn = (h: string) => (h === '/admin/settings' ? path === h : path === h || path.startsWith(h + '/'));

  const sidebar = (
    <aside className="admin-side flex h-full w-64 flex-col border-r border-black/[0.06]">
      <Link href="/admin" title="Go to dashboard" className="flex h-16 items-center px-5 transition hover:opacity-80 focus-visible:outline-none"><Brand /></Link>
      {spaces.length > 0 && <div className="mb-2 mt-1"><WorkspaceSwitcher spaces={spaces} ws={ws} unreadByWs={bell.unreadByWs || {}} onSwitch={(id) => switchWs(id)} canCreate={can('workspaces', 'create')} /></div>}
      <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 [scrollbar-width:thin]">
        {NAV.map((e) => {
          const kids = e.children ? e.children.filter((k) => can(k.module)) : [];
          if (e.children ? !kids.length : (!e.href || !can(e.module!))) return null;
          const heading = e.section ? <div className="mb-1.5 mt-6 flex items-center gap-3 px-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{e.section}<span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" /></div> : null;
          if (!e.children) {
            const on = active(e.href!);
            return (
              <div key={e.label}>{heading}
                <Link href={e.href!} className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 ${on ? 'nav-active font-semibold' : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'}`}>
                                    <e.icon size={18} strokeWidth={1.7} className={on ? 'text-brand-dark' : 'text-slate-500 group-hover:text-slate-700'} /><span className="flex-1 truncate">{e.label}</span>
                  {e.badge && !!badges[e.badge] && <span title={`${badges[e.badge]} new`} aria-label={`${badges[e.badge]} new`} className="min-w-[20px] rounded-full bg-brand px-1.5 py-px text-center text-[11px] font-semibold leading-[18px] text-white">{badgeText(badges[e.badge]!)}</span>}
                </Link>
              </div>
            );
          }
          const hasActive = groupActive(kids);
          const isOpen = expanded === e.label || (expanded === null && hasActive);
          return (
            <div key={e.label}>{heading}
              <button onClick={() => setExpanded(isOpen ? '' : e.label)} className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition hover:bg-slate-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 ${isOpen || hasActive ? 'font-semibold text-slate-900' : 'text-slate-700 hover:text-slate-900'}`}>
                <e.icon size={18} strokeWidth={1.7} className={hasActive ? 'text-brand-dark' : isOpen ? 'text-slate-800' : 'text-slate-500 group-hover:text-slate-700'} />
                <span className="flex-1 text-left">{e.label}</span>
                <ChevronDown size={15} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {/* smooth open / close: the row height animates between 0fr and 1fr */}
              <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`} aria-hidden={!isOpen}>
                <div className="overflow-hidden">
                  <div className="relative my-1 ml-[21px] space-y-0.5 border-l border-slate-200 pl-3">
                    {kids.map((k) => {
                      const on = active(k.href);
                      return (
                        <Link key={k.href} href={k.href} onClick={() => setExpanded(e.label)} tabIndex={isOpen ? 0 : -1} className={`relative block rounded-md px-3 py-2 text-[13.5px] font-medium leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 ${on ? 'nav-active font-semibold' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}`}>
                          {on && <span className="absolute -left-[13.5px] inset-y-1 w-[2px] rounded-full bg-brand" />}
                          {k.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>
      <div className="border-t border-black/[0.06] px-3 py-2">
        <Link href="/admin/settings" className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition ${inSettings ? 'nav-active font-semibold' : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'}`}>
          <Settings size={18} strokeWidth={1.7} className={inSettings ? 'text-brand-dark' : 'text-slate-500 group-hover:text-slate-700'} />Settings
        </Link>
      </div>
      <ProfileMenu user={user} onUser={setUser} onLogout={() => { setToken('admin', null); router.replace('/admin/login'); }} />
    </aside>
  );

  // Collapsed desktop menu: a narrow rail of icons. Single links navigate; groups reopen the full menu at that group.
  const rail = (
    <aside className="admin-side flex h-full w-20 flex-col items-center border-r border-black/[0.06]">
      <Link href="/admin" title="Go to dashboard" className="grid h-16 w-full place-items-center">
        {brand.logo ? <img src={img(brand.logo)} alt={siteName} className="h-12 w-12 object-contain" /> : <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-base font-bold text-brand">{(siteName || 'C')[0]}</span>}
      </Link>
      {spaces.length > 0 && <div className="mb-1"><WorkspaceSwitcher compact spaces={spaces} ws={ws} unreadByWs={bell.unreadByWs || {}} onSwitch={(id) => switchWs(id)} canCreate={can('workspaces', 'create')} /></div>}
      <nav className="mt-3 flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto px-2 pb-4">
        {NAV.map((e) => {
          const kids = e.children ? e.children.filter((k) => can(k.module)) : [];
          if (e.children ? !kids.length : (!e.href || !can(e.module!))) return null;
          const on = e.children ? groupActive(kids) : active(e.href!);
          const cls = `grid h-12 w-12 shrink-0 place-items-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 ${on ? 'nav-active' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`;
          return (
            <div key={e.label} className="flex w-full flex-col items-center">
              {e.section && <div className="my-2.5 h-px w-10 bg-slate-200" />}
              {e.children
                ? <button type="button" onClick={() => openMenuAt(e.label)} title={e.label} aria-label={e.label} className={cls}><e.icon size={22} strokeWidth={1.7} /></button>
                : <Link href={e.href!} title={e.badge && badges[e.badge] ? `${e.label} (${badges[e.badge]} new)` : e.label} aria-label={e.label} className={`${cls} relative`}><e.icon size={22} strokeWidth={1.7} />
                    {e.badge && !!badges[e.badge] && <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-brand px-1 text-center text-[10px] font-semibold leading-[18px] text-white ring-2 ring-white">{badgeText(badges[e.badge]!)}</span>}
                  </Link>}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-line py-3">
        <button type="button" onClick={toggleMenu} title={`${user.name} - open menu`} aria-label="Open menu" className="rounded-full"><Avatar user={user} size={42} /></button>
      </div>
    </aside>
  );

  return (
    <BrandProvider site={brand}>
    <AdminCtx.Provider value={{ user, can }}>
      <PageTitleCtx.Provider value={title}>
      <div className={`admin-theme admin-bg flex h-screen ${dark ? 'dark' : ''}`} style={themeVars}>
        <Toaster />
        <ConfirmHost />
        <CropHost />
        {welcome.show && <WelcomeScreen name={user.name} company={siteName} onDone={welcome.done} />}
        <NotificationDrawer open={showBell} onClose={() => setShowBell(false)} items={bell.items} unreadAtOpen={unreadAtOpen}
          spaces={spaces} ws={ws} allWs={allWs} onAllWs={toggleAllWs} unreadByWs={bell.unreadByWs || {}}
          onOpen={(n) => { setShowBell(false); switchWs(n.workspaceId || ws, n.link || '/admin'); }} />
        <div className={`relative z-30 hidden shrink-0 transition-[width] duration-300 ease-in-out lg:block ${collapsed ? 'w-20 overflow-visible' : 'w-64 overflow-hidden'}`}>{collapsed ? rail : sidebar}</div>
        {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} /><div className="absolute inset-y-0 left-0">{sidebar}</div></div>}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-slate-900/[0.06] bg-white/85 px-4 backdrop-blur-md lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
              <button type="button" onClick={toggleMenu} aria-label={collapsed ? 'Open menu' : 'Close menu'} title={collapsed ? 'Open menu' : 'Close menu'}
                className="hidden h-9 w-9 place-items-center rounded-lg text-neutral-600 transition hover:bg-black/5 hover:text-ink lg:grid">{collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
              <h1 className="truncate text-[17px] font-semibold tracking-tight text-slate-900">{title}</h1>
            </div>
            <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-3">
              {/* the current workspace's own website (Website link in Workspaces); without one, say so */}
              {curWs?.websiteUrl
                ? <a href={curWs.websiteUrl} target="_blank" rel="noopener noreferrer" title={curWs.websiteUrl} className="btn-outline btn-sm hidden sm:inline-flex"><ExternalLink size={13} /> View website</a>
                : <button type="button" title="No website link for this workspace yet" className="btn-outline btn-sm hidden text-slate-400 sm:inline-flex"
                    onClick={() => { toast('error', `Site not connected: add ${wsLabel(curWs)}'s website link in Settings › Workspaces.`); if (can('workspaces', 'edit')) router.push('/admin/workspaces'); }}>
                    <Unplug size={13} /> Site not connected
                  </button>}
              {can('notifications') && <SoundMenu />}
              {can('notifications') && (
                <button className="relative rounded-full p-2 transition hover:bg-gray-100" aria-label="Open notifications" onClick={openBell}>
                  <Bell size={18} />{bell.unread > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{bell.unread}</span>}
                </button>
              )}
              <Avatar user={user} size={32} />
            </div>
          </header>
          {/* keyed by workspace: switching website reloads the page's data for that website */}
          {inSettings ? (
            <div key={ws} className="flex min-h-0 flex-1">
              {/* settings section list */}
              <aside className="hidden w-60 shrink-0 overflow-y-auto border-r border-slate-900/[0.06] bg-white px-3 py-6 md:block">
                <div className="mb-3 flex items-center gap-2 px-3 text-[15px] font-semibold text-slate-900"><Settings size={17} className="text-slate-500" /> Settings</div>
                {SETTINGS_NAV.map((g, gi) => {
                  const items = g.items.filter((i) => !i.module || can(i.module));
                  if (!items.length) return null;
                  return (
                    <div key={gi} className={g.section ? 'mt-5' : ''}>
                      {g.section && <div className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{g.section}</div>}
                      {items.map((i) => {
                        const on = !!i.href && settingsOn(i.href);
                        const cls = `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] transition ${on ? 'nav-active font-semibold' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}`;
                        const inner = <><i.icon size={16} strokeWidth={1.7} className={on ? 'text-brand-dark' : 'text-slate-400'} />{i.label}</>;
                        return i.href ? <Link key={i.label} href={i.href} className={cls}>{inner}</Link>
                          : <button key={i.label} type="button" className={cls} onClick={() => window.dispatchEvent(new Event(i.event!))}>{inner}</button>;
                      })}
                    </div>
                  );
                })}
              </aside>
              <main className="relative min-w-0 flex-1 overflow-y-auto admin-bg p-4 lg:px-8 lg:py-7">
                {/* phones and tablets: the settings sections as a scrolling row (the side list is hidden there) */}
                <nav className="-mx-4 -mt-4 mb-4 flex gap-1.5 overflow-x-auto border-b border-slate-900/[0.06] bg-white px-4 py-2.5 [scrollbar-width:none] md:hidden">
                  {SETTINGS_NAV.flatMap((g) => g.items).filter((i) => !i.module || can(i.module)).map((i) => {
                    const on = !!i.href && settingsOn(i.href);
                    const cls = `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition ${on ? 'nav-active font-semibold' : 'bg-slate-100 text-slate-600'}`;
                    const inner = <><i.icon size={13} strokeWidth={1.8} />{i.label}</>;
                    return i.href ? <Link key={i.label} href={i.href} className={cls}>{inner}</Link>
                      : <button key={i.label} type="button" className={cls} onClick={() => window.dispatchEvent(new Event(i.event!))}>{inner}</button>;
                  })}
                </nav>
                {children}
              </main>
            </div>
          ) : (
            <main key={ws} className="relative flex-1 overflow-y-auto admin-bg p-4 lg:px-8 lg:py-7">{children}</main>
          )}
        </div>
      </div>
      </PageTitleCtx.Provider>
    </AdminCtx.Provider>
    </BrandProvider>
  );
}
