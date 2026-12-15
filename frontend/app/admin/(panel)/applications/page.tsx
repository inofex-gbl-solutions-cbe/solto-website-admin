'use client';
import { useState } from 'react';
import { Download, Eye } from 'lucide-react';
import SimpleList from '@/components/admin/SimpleList';
import ApplicationModal from '@/components/admin/ApplicationModal';
import { Status, useCan } from '@/components/admin/kit';
import { adminApi, dt, download } from '@/lib/api';

export default function Applications() {
  const can = useCan();
  const [view, setView] = useState<any>(null);
  return (
    <>
      <SimpleList title="Job applications" sub="Resumes are stored privately and opened only through authenticated downloads." path="/admin/applications"
        tabs={[['', 'All'], ['NEW', 'New'], ['SHORTLISTED', 'Shortlisted'], ['REJECTED', 'Rejected'], ['HIRED', 'Hired']]} exportPath="/admin/applications/export" module="careers"
        head={['Applied', 'Candidate', 'Job', 'Phone', 'Profile', 'Status', 'Resume']}
        row={(a, reload) => (
          <tr key={a.id}>
            <td className="td">{dt(a.createdAt)}</td><td className="td"><div className="font-medium">{a.fullName}</div><div className="text-xs text-muted">{a.email}</div></td>
            <td className="td">{a.job?.title}</td><td className="td">{a.phone}</td>
            <td className="td text-xs leading-5">
              <div>Exp: {a.totalExperience || '-'}</div>
              <div>CTC: {a.currentCtc || '-'} → {a.expectedCtc || '-'}</div>
              <div>Notice: {a.noticePeriod || '-'}</div>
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
