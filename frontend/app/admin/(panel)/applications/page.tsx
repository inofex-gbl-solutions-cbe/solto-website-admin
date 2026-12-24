'use client';
import { useState } from 'react';
import { Briefcase, CalendarDays, Download, Eye, Hourglass, Mail, Phone } from 'lucide-react';
import SimpleList from '@/components/admin/SimpleList';
import ApplicationModal from '@/components/admin/ApplicationModal';
import { Status, useCan } from '@/components/admin/kit';
import { adminApi, dt, download } from '@/lib/api';
import { useOpenParam } from '@/lib/useOpenParam';
import { NewDot, unreadRow, useMarkRead } from '@/lib/useMarkRead';

export default function Applications() {
  const can = useCan();
  const [view, setView] = useState<any>(null);
  const { isUnread, markRead } = useMarkRead('/admin/applications');
  /** Opening an application marks it read: the menu count drops and the row stops being highlighted. */
  const open = (a: any) => { setView(a); markRead(a); };
  useOpenParam('/admin/applications', open);
  return (
    <>
      <SimpleList title="Job applications" sub="Resumes are stored privately and opened only through authenticated downloads." path="/admin/applications"
        tabs={[['', 'All'], ['NEW', 'New'], ['SHORTLISTED', 'Shortlisted'], ['REJECTED', 'Rejected'], ['HIRED', 'Hired']]} exportPath="/admin/applications/export" module="careers"
        head={['Applied', 'Candidate', 'Job', 'Experience', 'CTC (now → expected)', 'Status', '']}
        row={(a, reload) => (
          <tr key={a.id} className={isUnread(a) ? unreadRow : ''}>
            <td className="td whitespace-nowrap py-2.5 text-[13px]"><span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-muted" />{dt(a.createdAt)}</span></td>
            <td className="td py-2.5">
              <div className="flex items-center gap-1.5 font-medium leading-5"><span className="unread-name">{a.fullName}</span>{isUnread(a) && <NewDot />}</div>
              <div className="flex flex-wrap items-center gap-x-3 text-xs leading-5 text-muted">
                <span className="flex items-center gap-1"><Mail size={11} />{a.email}</span>
                {a.phone && <span className="flex items-center gap-1 whitespace-nowrap"><Phone size={11} />{a.phone}</span>}
              </div>
            </td>
            <td className="td py-2.5"><span className="flex items-center gap-1.5"><Briefcase size={13} className="shrink-0 text-muted" />{a.job?.title || '-'}</span></td>
            <td className="td whitespace-nowrap py-2.5">
              <div className="leading-5">{a.totalExperience || '-'}</div>
              <div className="flex items-center gap-1 text-xs leading-5 text-muted"><Hourglass size={11} />Notice: {a.noticePeriod || '-'}</div>
            </td>
            <td className="td whitespace-nowrap py-2.5">{a.currentCtc || '-'} <span className="text-muted">→</span> {a.expectedCtc || '-'}</td>
            <td className="td py-2.5">{can('careers', 'edit') ? (
              <select aria-label={`Status of ${a.fullName}`} className="input w-auto py-1 text-xs" value={a.status} onChange={async (x) => { await adminApi(`/admin/applications/${a.id}`, { method: 'PUT', body: { status: x.target.value } }); reload(); window.dispatchEvent(new Event('badges-refresh')); }}>
                {['NEW', 'SHORTLISTED', 'REJECTED', 'HIRED'].map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}</select>) : <Status s={a.status} />}</td>
            <td className="td py-2.5"><div className="flex justify-end gap-1.5">
              <button className="btn-primary btn-sm" title="View the full application and cover note" onClick={() => open(a)}><Eye size={13} /> View</button>
              <button className="btn-outline btn-sm" title="Download resume" aria-label="Download resume" onClick={() => download('admin', `/admin/applications/${a.id}/resume`, `${a.fullName.replace(/\s+/g, '_')}_resume${a.resumePath.slice(a.resumePath.lastIndexOf('.'))}`)}><Download size={13} /></button>
            </div></td>
          </tr>
        )} />
      {view && <ApplicationModal app={view} onClose={() => setView(null)} />}
    </>
  );
}
