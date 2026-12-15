'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Image as ImageIcon, MessageSquare, UserRoundSearch } from 'lucide-react';
import { adminApi, dt } from '@/lib/api';
import { ErrorNote, Loading, Status, useAdmin } from '@/components/admin/kit';
import { useBrand } from '@/components/admin/Brand';
import DateRangeFilter, { presetRange } from '@/components/admin/DateRangeFilter';

type Row = { m: string; enquiries: number; applications: number };

/** Every month between the two dates, with zero for empty months, so the chart always has a shape. */
function fillMonths(rows: Row[], from: string, to: string) {
  const out: Row[] = [];
  const a = new Date(from + 'T00:00:00'), b = new Date(to + 'T00:00:00');
  for (let d = new Date(a.getFullYear(), a.getMonth(), 1); d <= b && out.length < 60; d.setMonth(d.getMonth() + 1)) {
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    out.push(rows.find((r) => r.m === m) || { m, enquiries: 0, applications: 0 });
  }
  return out;
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Kpi({ label, value, delta, icon: Icon, tone, sub, href }: { label: string; value: number; delta?: number | null; icon: any; tone: string; sub?: string; href: string }) {
  return (
    <Link href={href} className="block" title={`Open ${label}`}>
      <div className="card h-full p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><div className="text-[13px] font-medium text-muted">{label}</div><div className="mt-2 text-[28px] font-semibold leading-none tracking-tight">{value}</div></div>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={20} strokeWidth={1.8} /></span>
        </div>
        <div className="mt-4">
          {delta !== undefined
            ? delta != null
              ? <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${delta >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{delta >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(delta)}%<span className="font-normal text-neutral-500">vs last period</span></span>
              : <span className="text-xs text-neutral-400">No earlier period to compare</span>
            : <span className="text-xs text-neutral-500">{sub}</span>}
        </div>
      </div>
    </Link>
  );
}

/** Grouped monthly bars: enquiries and job applications. */
function Bars({ data }: { data: Row[] }) {
  const W = 760, H = 260, L = 36, R = 10, T = 12, B = 30;
  const max = Math.max(1, ...data.map((d) => Math.max(d.enquiries, d.applications)));
  const top = Math.ceil(max / 4) * 4 || 4;
  const n = data.length, slot = (W - L - R) / Math.max(1, n), bw = Math.min(18, slot / 3);
  const y = (v: number) => H - B - (v / top) * (H - T - B);
  if (!data.some((d) => d.enquiries || d.applications)) return <div className="grid h-52 place-items-center text-sm text-muted">No enquiries or applications in this period yet</div>;
  const step = Math.ceil(n / 12);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Enquiries and applications by month">
      {[0, 1, 2, 3, 4].map((t) => <g key={t}><line x1={L} x2={W - R} y1={y((top * t) / 4)} y2={y((top * t) / 4)} stroke="#e8ebf0" strokeDasharray={t ? '3 5' : undefined} /><text x={L - 8} y={y((top * t) / 4) + 4} fontSize="11" textAnchor="end" fill="#8a94a3">{(top * t) / 4}</text></g>)}
      {data.map((d, i) => {
        const cx = L + slot * i + slot / 2;
        return (
          <g key={d.m}>
            <rect x={cx - bw - 1} y={y(d.enquiries)} width={bw} height={H - B - y(d.enquiries)} rx="3" fill="#7c3aed"><title>{`${d.enquiries} enquiries`}</title></rect>
            <rect x={cx + 1} y={y(d.applications)} width={bw} height={H - B - y(d.applications)} rx="3" fill="#d97706"><title>{`${d.applications} applications`}</title></rect>
            {(i % step === 0 || i === n - 1) && <text x={cx} y={H - 10} fontSize="11" textAnchor="middle" fill="#8a94a3">{MON[+d.m.slice(5) - 1]} {d.m.slice(2, 4)}</text>}
          </g>
        );
      })}
    </svg>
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
        <Kpi label="Enquiries" icon={MessageSquare} tone="bg-violet-50 text-violet-600" value={d.cards.enquiries.value} delta={d.cards.enquiries.delta} href="/admin/enquiries" />
        <Kpi label="Job applications" icon={UserRoundSearch} tone="bg-amber-50 text-amber-600" value={d.cards.applications.value} delta={d.cards.applications.delta} href="/admin/applications" />
        <Kpi label="Open jobs" icon={BriefcaseBusiness} tone="bg-blue-50 text-blue-600" value={d.cards.openJobs.value} sub="Published on the careers page" href="/admin/careers" />
        <Kpi label="Live banners" icon={ImageIcon} tone="bg-emerald-50 text-emerald-600" value={d.cards.banners.value} sub="Active home page slides" href="/admin/site-banners" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div><div className="text-base font-semibold">Leads by month</div><div className="text-xs text-muted">{dt(d.range.from)} to {dt(d.range.to)}</div></div>
            <div className="flex gap-4 text-xs text-muted"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-violet-600" />Enquiries</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-amber-600" />Applications</span></div>
          </div>
          <Bars data={fillMonths(d.series, from, to)} />
        </div>
        <div className="card flex flex-col p-4">
          <div className="font-semibold">Needs attention</div>
          <div className="mt-3 space-y-1">
            {([['New enquiries', d.leads.newEnquiries, '/admin/enquiries'], ['New applications', d.leads.newApplications, '/admin/applications']] as any[]).map(([l, n, h]) => (
              <Link key={l} href={h} className="flex items-center justify-between rounded-md px-1.5 py-2 text-sm hover:bg-gray-50"><span>{l}</span><span className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold ${n > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-muted'}`}>{n}</span></Link>
            ))}
          </div>
          <div className="mt-4 border-t border-line pt-3">
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Applications per job</div>
            {d.topJobs.length === 0 ? <div className="text-sm text-muted">No jobs yet</div> : d.topJobs.map((j: any) => (
              <Link key={j.id} href={`/admin/applications?jobId=${j.id}`} className="flex items-center justify-between rounded-md px-1.5 py-1.5 text-sm hover:bg-gray-50"><span className="truncate pr-2">{j.title}</span><b>{j.n}</b></Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3"><div className="font-semibold">Recent enquiries</div><Link href="/admin/enquiries" className="text-xs text-brand">View all</Link></div>
          <table className="w-full">
            <thead className="border-y border-line bg-gray-50/60"><tr>{['From', 'Subject', 'Status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {d.recentEnquiries.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-sm text-muted">No enquiries yet</td></tr>}
              {d.recentEnquiries.map((e: any) => (
                <tr key={e.id}><td className="td">{e.name}<div className="text-xs text-muted">{dt(e.createdAt)}</div></td><td className="td"><div className="max-w-[220px] truncate">{e.subject || e.message}</div></td><td className="td"><Status s={e.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3"><div className="font-semibold">Recent applications</div><Link href="/admin/applications" className="text-xs text-brand">View all</Link></div>
          <table className="w-full">
            <thead className="border-y border-line bg-gray-50/60"><tr>{['Applicant', 'Job', 'Status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {d.recentApplications.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-sm text-muted">No applications yet</td></tr>}
              {d.recentApplications.map((a: any) => (
                <tr key={a.id}><td className="td">{a.fullName}<div className="text-xs text-muted">{dt(a.createdAt)}</div></td><td className="td"><div className="max-w-[220px] truncate">{a.job?.title || '-'}</div></td><td className="td"><Status s={a.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
