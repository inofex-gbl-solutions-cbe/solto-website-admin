'use client';
import { useState } from 'react';
import { Building2, CalendarDays, CircleDot, Mail, MessageCircle, MessageSquareText, Phone, Tag, Trash2, User } from 'lucide-react';
import SimpleList from '@/components/admin/SimpleList';
import { Modal, RowAction, RowActions, Status, useCan, L } from '@/components/admin/kit';
import { askConfirm } from '@/lib/confirm';
import { adminApi, dt } from '@/lib/api';

/** The website contact form sends the company as a first line: "Company: <name>\n\n<message>". */
function split(message: string) {
  const m = /^Company:\s*(.+?)\s*\n\n([\s\S]*)$/.exec(message || '');
  return m ? { company: m[1], body: m[2] } : { company: '', body: message || '' };
}
const digits = (p?: string) => (p || '').replace(/\D/g, '');

/** One labelled detail with its icon (same look as the job application view). */
function Item({ icon: Icon, label, children, full }: { icon: React.ElementType; label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-line/80 bg-white p-3.5 transition hover:border-slate-300 ${full ? 'sm:col-span-2' : ''}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Icon size={16} /></span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-slate-400">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-gray-900">{children || '-'}</dd>
      </div>
    </div>
  );
}

export default function Enquiries() {
  const can = useCan();
  const [view, setView] = useState<any>(null);
  const [version, setVersion] = useState(0); // bumps to refresh the list after a change made in the modal

  async function setStatus(e: any, status: string, reload?: () => void) {
    await adminApi(`/admin/enquiries/${e.id}`, { method: 'PUT', body: { status } });
    if (view?.id === e.id) setView({ ...view, status });
    reload ? reload() : setVersion((v) => v + 1);
  }
  async function remove(e: any, reload?: () => void) {
    if (!(await askConfirm({ title: 'Delete enquiry?', message: `The enquiry from ${e.name} will be removed permanently.` }))) return;
    await adminApi(`/admin/enquiries/${e.id}`, { method: 'DELETE' });
    setView(null);
    reload ? reload() : setVersion((v) => v + 1);
  }

  return (
    <>
      <SimpleList key={version} title="Enquiries" sub="Messages sent from the website contact form, with status tracking." path="/admin/enquiries" tabs={[['', 'All'], ['NEW', 'New'], ['IN_PROGRESS', 'In progress'], ['RESOLVED', 'Resolved']]}
        exportPath="/admin/enquiries/export" module="enquiries" head={['Date', 'Name', 'Company', 'Subject', 'Message', 'Status', 'Actions']}
        row={(e, reload) => {
          const { company, body } = split(e.message);
          return (
            <tr key={e.id}>
              <td className="td"><span className="flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={13} className="text-muted" />{dt(e.createdAt)}</span></td>
              <td className="td"><div className="flex items-center gap-1.5 font-medium"><User size={13} className="text-muted" />{e.name}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Mail size={11} />{e.email}</div>
                {e.phone && <div className="flex items-center gap-1 text-xs text-muted"><Phone size={11} />{e.phone}</div>}</td>
              <td className="td">{company ? <span className="flex items-center gap-1.5"><Building2 size={13} className="text-muted" />{company}</span> : '-'}</td>
              <td className="td">{e.subject ? <span className="flex items-center gap-1.5"><Tag size={13} className="shrink-0 text-muted" />{e.subject}</span> : '-'}</td><td className="td max-w-xs truncate" title={body}>{body}</td>
              <td className="td">{can('enquiries', 'edit') ? (
                <select className="input w-auto py-1 text-xs" value={e.status} onChange={(x) => setStatus(e, x.target.value, reload)}>
                  <option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select>) : <Status s={e.status} />}</td>
              <td className="td"><RowActions>
                <RowAction kind="view" label="View enquiry" onClick={() => setView(e)} />
                {can('enquiries', 'delete') && <RowAction kind="delete" label="Delete enquiry" onClick={() => remove(e, reload)} />}
              </RowActions></td>
            </tr>
          );
        }} />

      {view && (() => {
        const { company, body } = split(view.message);
        const wa = digits(view.phone);
        const waNum = wa.length === 10 ? `91${wa}` : wa;
        return (
          <Modal title={view.subject || 'Enquiry'} onClose={() => setView(null)} wide>
            <div className="mb-5 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-slate-900 text-xl font-semibold text-white">{String(view.name || '?').trim().charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-lg font-semibold text-gray-900">{view.name}</div>
                <div className="flex items-center gap-1.5 text-sm text-muted"><Tag size={14} /> {view.subject || 'Enquiry'}</div>
              </div>
              <Status s={view.status} />
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Item icon={User} label="Name">{view.name}</Item>
              <Item icon={CalendarDays} label="Received">{dt(view.createdAt)}</Item>
              <Item icon={Mail} label="Email"><a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`mailto:${view.email}`}>{view.email}</a></Item>
              <Item icon={Phone} label="Phone">{view.phone && <a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`tel:${view.phone}`}>{view.phone}</a>}</Item>
              <Item icon={Building2} label="Company">{company}</Item>
              <Item icon={CircleDot} label="Status">{can('enquiries', 'edit') ? (
                <select className="input mt-1 w-auto py-1 text-xs" value={view.status} onChange={(x) => setStatus(view, x.target.value)}>
                  <option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select>) : <Status s={view.status} />}</Item>
              <Item icon={Tag} label="Subject / product interest" full>{view.subject}</Item>
              <div className="rounded-xl border border-line bg-white p-3 sm:col-span-2">
                <dt className="mb-2 flex items-center gap-2 text-xs text-slate-400"><MessageSquareText size={15} className="text-slate-400" /> Message</dt>
                <dd className="whitespace-pre-line rounded-lg bg-gray-50 p-3 text-sm">{body}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <a className="btn-primary btn-sm" href={`mailto:${view.email}?subject=${encodeURIComponent('Re: ' + (view.subject || 'Your enquiry'))}`}><Mail size={14} /> Reply by email</a>
              {view.phone && <a className="btn-outline btn-sm" href={`tel:${view.phone}`}><Phone size={14} /> Call</a>}
              {waNum && <a className="btn-outline btn-sm" href={`https://wa.me/${waNum}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> WhatsApp</a>}
              {can('enquiries', 'delete') && <button className="btn-danger btn-sm ml-auto" onClick={() => remove(view)}><Trash2 size={14} /> Delete</button>}
              <button className="btn-outline btn-sm" onClick={() => setView(null)}>Close</button>
            </div>
          </Modal>
        );
      })()}
    </>
  );
}
