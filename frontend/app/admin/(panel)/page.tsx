'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Image as ImageIcon, Mail, MessageSquare, TrendingUp, UserRoundSearch,
} from 'lucide-react';
import { adminApi, dt } from '@/lib/api';
import { ErrorNote, Loading, Status, useAdmin } from '@/components/admin/kit';
import { useBrand } from '@/components/admin/Brand';
import DateRangeFilter, { presetRange } from '@/components/admin/DateRangeFilter';

/* Categorical slots in fixed order (validated: CVD / normal-vision pass; slots 2-4 are under 3:1 so every chart shows its numbers as text). */
const C = ['#257de0', '#f47230', '#00b894', '#f2a600'];
const ENQ = C[0], APP = C[1];
const GRID = '#e8ebf0', AXIS = '#8a94a3';

type Row = { m: string; enquiries: number; applications: number };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Every month between the two dates, zero-filled, so the lines always have a shape. */
function fillMonths(rows: Row[], from: string, to: string) {
  const out: Row[] = [];
  const a = new Date(from + 'T00:00:00'), b = new Date(to + 'T00:00:00');
  for (let d = new Date(a.getFullYear(), a.getMonth(), 1); d <= b && out.length < 60; d.setMonth(d.getMonth() + 1)) {
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    out.push(rows.find((r) => r.m === m) || { m, enquiries: 0, applications: 0 });
  }
  return out;
}

/** Smooth curve (Catmull-Rom -> Bezier), clamped so it never dips under the baseline. */
function smooth(pts: [number, number][], top: number, bottom: number) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  const cl = (v: number) => Math.min(Math.max(v, top), bottom);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${cl(p1[1] + (p2[1] - p0[1]) / 6)} ${p2[0] - (p3[0] - p1[0]) / 6},${cl(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
const niceMax = (v: number) => { if (v <= 4) return 4; const e = Math.pow(10, Math.floor(Math.log10(v))); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };

/** Width of an element, kept up to date (charts draw at real pixel size instead of stretching). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const W = 110, H = 36, max = Math.max(...values, 1);
  if (values.length < 2 || !values.some((v) => v > 0)) return <svg width={W} height={H} aria-hidden><line x1="2" x2={W - 2} y1={H - 4} y2={H - 4} stroke={GRID} strokeWidth="2" strokeLinecap="round" /></svg>;
  const pts: [number, number][] = values.map((v, i) => [(i * (W - 4)) / (values.length - 1) + 2, H - 4 - (v / max) * (H - 10)]);
  const line = smooth(pts, 2, H - 4), id = `sp${color.slice(1)}`;
  return (
    <svg width={W} height={H} aria-hidden>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill={color} stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

function Kpi({ label, value, delta, icon: Icon, tone, sub, href, spark, color }: { label: string; value: number; delta?: number | null; icon: any; tone: string; sub?: string; href: string; spark?: number[]; color?: string }) {
  return (
    <Link href={href} className="block" title={`Open ${label}`}>
      <div className="card h-full p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><div className="text-[13px] font-medium text-muted">{label}</div><div className="mt-2 text-[30px] font-semibold leading-none tracking-tight">{value}</div></div>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={20} strokeWidth={1.8} /></span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          {delta !== undefined
            ? delta != null
              ? <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${delta >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{delta >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(delta)}%<span className="font-normal text-neutral-500">vs last period</span></span>
              : <span className="text-xs text-neutral-400">No earlier period to compare</span>
            : <span className="text-xs text-neutral-500">{sub}</span>}
          {spark && color && <Spark values={spark} color={color} />}
        </div>
      </div>
    </Link>
  );
}

/** Two-series smooth area chart with a hover crosshair + tooltip. One y-axis (both series are counts). */
function TrendChart({ data }: { data: Row[] }) {
  const [box, W] = useWidth<HTMLDivElement>();
  const [hi, setHi] = useState<number | null>(null);
  const H = 300, L = 34, R = 14, T = 16, B = 34;
  const n = data.length;
  const top = niceMax(Math.max(1, ...data.map((d) => Math.max(d.enquiries, d.applications))));
  const x = (i: number) => (n <= 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (n - 1));
  const y = (v: number) => H - B - (v / top) * (H - T - B);
  const series = [{ key: 'enquiries' as const, name: 'Enquiries', color: ENQ }, { key: 'applications' as const, name: 'Job applications', color: APP }];
  const empty = !data.some((d) => d.enquiries || d.applications);
  const step = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((W - L - R) / 56))));
  const cur = hi != null ? data[hi] : null;
  return (
    <div ref={box} className="relative w-full" onMouseLeave={() => setHi(null)}>
      {W > 0 && (empty
        ? <div className="grid place-items-center text-sm text-muted" style={{ height: H }}>No enquiries or applications in this period yet</div>
        : (
          <svg width={W} height={H} role="img" aria-label="Enquiries and applications per month">
            <defs>{series.map((s) => <linearGradient key={s.key} id={`g-${s.key}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".2" /><stop offset="1" stopColor={s.color} stopOpacity="0" /></linearGradient>)}</defs>
            {[0, 1, 2, 3, 4].map((t) => (
              <g key={t}>
                <line x1={L} x2={W - R} y1={y((top * t) / 4)} y2={y((top * t) / 4)} stroke={GRID} strokeDasharray={t ? '3 5' : undefined} />
                <text x={L - 8} y={y((top * t) / 4) + 4} fontSize="11" textAnchor="end" fill={AXIS}>{(top * t) / 4}</text>
              </g>
            ))}
            {series.map((s) => {
              const pts: [number, number][] = data.map((d, i) => [x(i), y(d[s.key])]);
              const line = smooth(pts, T, H - B);
              return (
                <g key={s.key}>
                  <path d={`${line} L${pts[n - 1][0]},${H - B} L${pts[0][0]},${H - B} Z`} fill={`url(#g-${s.key})`} />
                  <path d={line} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" />
                </g>
              );
            })}
            {hi != null && <line x1={x(hi)} x2={x(hi)} y1={T} y2={H - B} stroke="#111" strokeOpacity=".18" strokeDasharray="4 4" />}
            {data.map((d, i) => (
              <g key={d.m}>
                {(i % step === 0 || i === n - 1) && <text x={x(i)} y={H - 10} fontSize="11" textAnchor="middle" fill={hi === i ? '#111' : AXIS} fontWeight={hi === i ? 600 : 400}>{MON[+d.m.slice(5) - 1]} {d.m.slice(2, 4)}</text>}
                {hi === i && series.map((s) => <circle key={s.key} cx={x(i)} cy={y(d[s.key])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />)}
                <rect x={x(i) - (W - L - R) / Math.max(1, n - 1) / 2} y={T} width={(W - L - R) / Math.max(1, n - 1)} height={H - T - B} fill="transparent" onMouseEnter={() => setHi(i)} />
              </g>
            ))}
          </svg>
        ))}
      {cur && hi != null && (
        <div className="pointer-events-none absolute z-10 w-48 -translate-x-1/2 rounded-xl border border-line bg-white p-3 text-xs shadow-xl" style={{ left: Math.min(W - 100, Math.max(100, x(hi))), top: 8 }}>
          <div className="mb-1.5 font-semibold text-ink">{MON_FULL[+cur.m.slice(5) - 1]} {cur.m.slice(0, 4)}</div>
          {series.map((s) => <div key={s.key} className="flex items-center justify-between py-0.5"><span className="flex items-center gap-1.5 text-muted"><i className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.name}</span><b className="text-ink">{cur[s.key]}</b></div>)}
        </div>
      )}
    </div>
  );
}

/** Part-to-whole: one segmented bar (2px gaps, rounded ends) + a legend row per part with its count and share. */
function Breakdown({ title, icon: Icon, parts, href }: { title: string; icon: any; parts: { label: string; n: number; color: string; status: string }[]; href: string }) {
  const total = parts.reduce((s, p) => s + p.n, 0);
  const [hi, setHi] = useState<string | null>(null);
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gray-100 text-neutral-600"><Icon size={16} /></span>{title}</div>
        <span className="text-xs text-muted">{total} total</span>
      </div>
      {total === 0 ? <div className="h-3 rounded-full bg-gray-100" /> : (
        <div className="flex h-3.5 gap-[2px] overflow-hidden rounded-full">
          {parts.filter((p) => p.n > 0).map((p) => (
            <div key={p.status} title={`${p.label}: ${p.n} (${Math.round((p.n / total) * 100)}%)`} onMouseEnter={() => setHi(p.status)} onMouseLeave={() => setHi(null)}
              className="h-full transition-opacity" style={{ width: `${(p.n / total) * 100}%`, background: p.color, opacity: hi && hi !== p.status ? 0.35 : 1 }} />
          ))}
        </div>
      )}
      <div className="mt-4 grid gap-1">
        {parts.map((p) => (
          <Link key={p.status} href={`${href}`} onMouseEnter={() => setHi(p.status)} onMouseLeave={() => setHi(null)}
            className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition ${hi === p.status ? 'bg-gray-50' : ''}`}>
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.label}</span>
            <span className="tabular-nums"><b>{p.n}</b><span className="ml-1.5 text-xs text-muted">{total ? Math.round((p.n / total) * 100) : 0}%</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

const initials = (s: string) => String(s || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
function Person({ name, sub, tone }: { name: string; sub: React.ReactNode; tone: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${tone}`}>{initials(name)}</span>
      <div className="min-w-0"><div className="truncate font-medium">{name}</div><div className="flex items-center gap-1 text-xs text-muted">{sub}</div></div>
    </div>
  );
}

export default function Dashboard() {
  const { can, user } = useAdmin();
  const brand = useBrand();
  const [range, setRange] = useState(() => presetRange('this_year'));
  const { from, to } = range;
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(() => { adminApi(`/admin/dashboard?from=${from}&to=${to}`).then(setD).catch((e) => setErr(e.message)); }, [from, to]);

  if (!can('dashboard')) return <div className="card p-10 text-center text-muted">Welcome. Pick a module from the sidebar.</div>;
  if (err) return <ErrorNote msg={err} />;
  if (!d) return <Loading />;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = String(user?.name || 'there').split(' ')[0];
  const months = fillMonths(d.series, from, to);
  const count = (rows: any[], s: string) => +(rows || []).find((r: any) => r.status === s)?.n || 0;
  const enqParts = [['NEW', 'New'], ['IN_PROGRESS', 'In progress'], ['RESOLVED', 'Resolved']].map(([s, l], i) => ({ status: s, label: l, n: count(d.enquiryStatus, s), color: C[i] }));
  const appParts = [['NEW', 'New'], ['SHORTLISTED', 'Shortlisted'], ['HIRED', 'Hired'], ['REJECTED', 'Rejected']].map(([s, l], i) => ({ status: s, label: l, n: count(d.applicationStatus, s), color: C[i] }));
  const jobMax = Math.max(1, ...d.topJobs.map((j: any) => j.n));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm text-muted">{greeting}, {firstName}</div>
          <h2 className="text-2xl font-semibold tracking-tight">{brand.companyName || 'Website'} Overview</h2>
          <p className="mt-0.5 text-sm text-muted">Enquiries, job applications, openings and banners at a glance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangeFilter value={range} onChange={setRange} />
          {can('careers', 'create') && <Link href="/admin/careers" className="btn-primary inline-flex items-center gap-1.5 !rounded-xl !py-2.5">+ Post a job</Link>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Enquiries" icon={MessageSquare} tone="bg-blue-50 text-blue-600" value={d.cards.enquiries.value} delta={d.cards.enquiries.delta} href="/admin/enquiries" spark={months.map((m) => m.enquiries)} color={ENQ} />
        <Kpi label="Job applications" icon={UserRoundSearch} tone="bg-orange-50 text-orange-600" value={d.cards.applications.value} delta={d.cards.applications.delta} href="/admin/applications" spark={months.map((m) => m.applications)} color={APP} />
        <Kpi label="Open jobs" icon={BriefcaseBusiness} tone="bg-emerald-50 text-emerald-600" value={d.cards.openJobs.value} sub="Published on the careers page" href="/admin/careers" />
        <Kpi label="Live banners" icon={ImageIcon} tone="bg-amber-50 text-amber-600" value={d.cards.banners.value} sub="Active home page slides" href="/admin/site-banners" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="card p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gray-100 text-neutral-600"><TrendingUp size={16} /></span>
              <div><div className="text-base font-semibold">Leads trend</div><div className="text-xs text-muted">{dt(d.range.from)} to {dt(d.range.to)} · hover for monthly figures</div></div>
            </div>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-muted"><i className="h-2.5 w-2.5 rounded-full" style={{ background: ENQ }} />Enquiries <b className="text-ink">{d.cards.enquiries.value}</b></span>
              <span className="flex items-center gap-1.5 text-muted"><i className="h-2.5 w-2.5 rounded-full" style={{ background: APP }} />Applications <b className="text-ink">{d.cards.applications.value}</b></span>
            </div>
          </div>
          <TrendChart data={months} />
        </div>
        <div className="grid content-start gap-4">
          <div className="card p-4 sm:p-5">
            <div className="mb-2 font-semibold">Needs attention</div>
            {([['New enquiries', d.leads.newEnquiries, '/admin/enquiries', MessageSquare, 'bg-blue-50 text-blue-600'], ['New applications', d.leads.newApplications, '/admin/applications', UserRoundSearch, 'bg-orange-50 text-orange-600']] as any[]).map(([l, n, h, Icon, tone]) => (
              <Link key={l} href={h} className="flex items-center justify-between rounded-lg px-1.5 py-2 text-sm hover:bg-gray-50">
                <span className="flex items-center gap-2.5"><span className={`grid h-8 w-8 place-items-center rounded-lg ${tone}`}><Icon size={15} /></span>{l}</span>
                <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-bold ${n > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-muted'}`}>{n}</span>
              </Link>
            ))}
          </div>
          <div className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gray-100 text-neutral-600"><BriefcaseBusiness size={16} /></span>Applications per job</div>
            {d.topJobs.length === 0 ? <div className="text-sm text-muted">No jobs yet</div> : (
              <div className="space-y-3">
                {d.topJobs.map((j: any) => (
                  <Link key={j.id} href="/admin/applications" className="group block" title={`${j.title}: ${j.n} application${j.n === 1 ? '' : 's'}`}>
                    <div className="mb-1 flex items-center justify-between text-sm"><span className="truncate pr-2 group-hover:text-brand">{j.title}</span><b className="tabular-nums">{j.n}</b></div>
                    <div className="h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full" style={{ width: `${(j.n / jobMax) * 100}%`, background: ENQ, minWidth: j.n ? 8 : 0 }} /></div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Breakdown title="Enquiry status" icon={Mail} parts={enqParts} href="/admin/enquiries" />
        <Breakdown title="Hiring pipeline" icon={UserRoundSearch} parts={appParts} href="/admin/applications" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3"><div className="flex items-center gap-2 font-semibold"><MessageSquare size={16} className="text-blue-600" />Recent enquiries</div><Link href="/admin/enquiries" className="text-xs text-brand">View all</Link></div>
          <table className="w-full">
            <thead className="border-y border-slate-900/[0.06]"><tr>{['From', 'Subject', 'Status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-900/[0.05] [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/70">
              {d.recentEnquiries.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-sm text-muted">No enquiries yet</td></tr>}
              {d.recentEnquiries.map((e: any) => (
                <tr key={e.id}><td className="td"><Person name={e.name} tone="bg-blue-50 text-blue-700" sub={<><CalendarDays size={11} />{dt(e.createdAt)}</>} /></td><td className="td"><div className="max-w-[220px] truncate">{e.subject || e.message}</div></td><td className="td"><Status s={e.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3"><div className="flex items-center gap-2 font-semibold"><UserRoundSearch size={16} className="text-orange-600" />Recent applications</div><Link href="/admin/applications" className="text-xs text-brand">View all</Link></div>
          <table className="w-full">
            <thead className="border-y border-slate-900/[0.06]"><tr>{['Applicant', 'Job', 'Status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-900/[0.05] [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/70">
              {d.recentApplications.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-sm text-muted">No applications yet</td></tr>}
              {d.recentApplications.map((a: any) => (
                <tr key={a.id}><td className="td"><Person name={a.fullName} tone="bg-orange-50 text-orange-700" sub={<><CalendarDays size={11} />{dt(a.createdAt)}</>} /></td><td className="td"><div className="flex max-w-[220px] items-center gap-1.5 truncate"><BriefcaseBusiness size={13} className="shrink-0 text-muted" />{a.job?.title || '-'}</div></td><td className="td"><Status s={a.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
