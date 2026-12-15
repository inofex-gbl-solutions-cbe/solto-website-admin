'use client';
import { useState } from 'react';
import { Banknote, Briefcase, CalendarDays, Download, Eye, Hourglass, Mail, Phone, TrendingUp, User } from 'lucide-react';
import SimpleList from '@/components/admin/SimpleList';
import ApplicationModal from '@/components/admin/ApplicationModal';
import { Status, useCan } from '@/components/admin/kit';
import { adminApi, dt, download } from '@/lib/api';
import { useOpenParam } from '@/lib/useOpenParam';

export default function Applications() {
  const can = useCan();
  const [view, setView] = useState<any>(null);
  useOpenParam('/admin/applications', setView);
  return (
    <>
      <SimpleList title="Job applications" sub="Resumes are stored privately and opened only through authenticated downloads." path="/admin/applications"
        tabs={[['', 'All'], ['NEW', 'New'], ['SHORTLISTED', 'Shortlisted'], ['REJECTED', 'Rejected'], ['HIRED', 'Hired']]} exportPath="/admin/applications/export" module="careers"
        head={['Applied', 'Candidate', 'Job', 'Phone', 'Profile', 'Status', 'Resume']}
        row={(a, reload) => (
          <tr key={a.id}>
            <td className="td"><span className="flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={13} className="text-muted" />{dt(a.createdAt)}</span></td>
            <td className="td"><div className="flex items-center gap-1.5 font-medium"><User size={13} className="text-muted" />{a.fullName}</div><div className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Mail size={11} />{a.email}</div></td>
            <td className="td"><span className="flex items-center gap-1.5"><Briefcase size={13} className="shrink-0 text-muted" />{a.job?.title}</span></td>
            <td className="td"><span className="flex items-center gap-1.5 whitespace-nowrap"><Phone size={13} className="text-muted" />{a.phone}</span></td>
            <td className="td text-xs leading-5">
              <div className="flex items-center gap-1.5"><TrendingUp size={12} className="text-muted" />Exp: {a.totalExperience || '-'}</div>
              <div className="flex items-center gap-1.5"><Banknote size={12} className="text-muted" />CTC: {a.currentCtc || '-'} → {a.expectedCtc || '-'}</div>
              <div className="flex items-center gap-1.5"><Hourglass size={12} className="text-muted" />Notice: {a.noticePeriod || '-'}</div>
              {a.coverNote && <div className="max-w-[220px] truncate text-muted" title={a.coverNote}>“{a.coverNote}”</div>}
            </td>
            <td className="td">{can('careers', 'edit') ? (
              <select className="input w-auto py-1 text-xs" value={a.status} onChange={async (x) => { await adminApi(`/admin/applications/${a.id}`, { method: 'PUT', body: { status: x.target.value } }); reload(); }}>
                {['NEW', 'SHORTLISTED', 'REJECTED', 'HIRED'].map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}</select>) : <Status s={a.status} />}</td>
            <td className="td"><div className="flex flex-wrap gap-1.5">
              <button className="btn-primary btn-sm" onClick={() => setView(a)}><Eye size={13} /> View</button>
              <button className="btn-outline btn-sm" title="Download resume" aria-label="Download resume" onClick={() => download('admin', `/admin/applications/${a.id}/resume`, `${a.fullName.replace(/\s+/g, '_')}_resume${a.resumePath.slice(a.resumePath.lastIndexOf('.'))}`)}><Download size={13} /></button>
            </div></td>
          </tr>
        )} />
      {view && <ApplicationModal app={view} onClose={() => setView(null)} />}
    </>
  );
}
