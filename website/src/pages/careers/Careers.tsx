import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Clock, MapPin, Search } from 'lucide-react';
import { pub } from '../../config/site';
import { CtaBand, Empty, Eyebrow, PageHero, Skeleton, Wrap } from '../../components/corp/ui';

export type ApiJob = {
  id: number; title: string; department?: string; location?: string; jobType?: string; experience?: string; salaryRange?: string;
  openings?: number; lastDate?: string; skills?: string[]; description?: string; urgent?: boolean; createdAt?: string;
};

export default function Careers() {
  const [jobs, setJobs] = useState<ApiJob[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [dep, setDep] = useState('All');
  useEffect(() => { fetch(pub('/jobs')).then((r) => (r.ok ? r.json() : Promise.reject())).then(setJobs).catch(() => { setJobs([]); setFailed(true); }); }, []);
  const deps = useMemo(() => ['All', ...new Set((jobs || []).map((j) => j.department).filter(Boolean) as string[])], [jobs]);
  const shown = (jobs || []).filter((j) => (dep === 'All' || j.department === dep) && (!q || `${j.title} ${j.location} ${j.skills?.join(' ')}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <PageHero eyebrow="Careers" title="Engineer what matters" crumbs={[['Careers']]} text="Join a team that designs and builds hardware for defence, aerospace and industry. Explore open positions and apply online." />
      <section className="py-20 sm:py-24">
        <Wrap>
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div data-reveal><Eyebrow>Open positions</Eyebrow><h2 className="mt-3 text-[30px] font-semibold">{jobs ? `${jobs.length} current ${jobs.length === 1 ? 'vacancy' : 'vacancies'}` : 'Current vacancies'}</h2></div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-steel" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles or skills" className="w-full rounded-full border border-hair py-2.5 pl-11 pr-4 text-[14px] outline-none focus:border-ink/40 sm:w-72" /></div>
              <select value={dep} onChange={(e) => setDep(e.target.value)} className="rounded-full border border-hair px-4 py-2.5 text-[14px] outline-none">{deps.map((d) => <option key={d}>{d}</option>)}</select>
            </div>
          </div>
          {!jobs ? <Skeleton rows={3} /> : shown.length === 0
            ? <Empty title={failed ? 'Vacancies could not be loaded' : 'No open positions right now'} text="We are always happy to hear from talented engineers. Send your profile through the contact page." />
            : <div className="divide-y divide-hair overflow-hidden rounded-3xl border border-hair">
                {shown.map((j) => (
                  <Link key={j.id} to={`/careers/${j.id}`} className="group flex flex-col gap-4 bg-white px-7 py-7 transition hover:bg-mist sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[19px] font-semibold text-ink">{j.title}</h3>
                        {j.urgent && <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand">Urgent</span>}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-steel">
                        {j.department && <span className="flex items-center gap-1.5"><Briefcase size={14} />{j.department}</span>}
                        {j.location && <span className="flex items-center gap-1.5"><MapPin size={14} />{j.location}</span>}
                        {j.jobType && <span className="flex items-center gap-1.5"><Clock size={14} />{j.jobType}</span>}
                        {j.experience && <span>{j.experience}</span>}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink group-hover:text-brand">View & apply <ArrowUpRight size={16} /></span>
                  </Link>
                ))}
              </div>}
        </Wrap>
      </section>
      <CtaBand title="Don't see the right role?" text="Send us your profile through the contact page and we will keep you in mind for future openings." />
    </>
  );
}
