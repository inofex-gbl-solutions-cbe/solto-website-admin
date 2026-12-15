'use client';
import { useState } from 'react';
import { Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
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
              <td className="td">{dt(e.createdAt)}</td>
              <td className="td"><div className="font-medium">{e.name}</div><div className="text-xs text-muted">{e.email}{e.phone && ` · ${e.phone}`}</div></td>
              <td className="td">{company || '-'}</td>
              <td className="td">{e.subject || '-'}</td><td className="td max-w-xs truncate" title={body}>{body}</td>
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
            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div><dt className="label">Name</dt><dd>{view.name}</dd></div>
              <div><dt className="label">Received</dt><dd>{dt(view.createdAt)}</dd></div>
              <div><dt className="label">Email</dt><dd><a className="text-blue-600 underline" href={`mailto:${view.email}`}>{view.email}</a></dd></div>
              <div><dt className="label">Phone</dt><dd>{view.phone ? <a className="text-blue-600 underline" href={`tel:${view.phone}`}>{view.phone}</a> : '-'}</dd></div>
              <div><dt className="label">Company</dt><dd>{company || '-'}</dd></div>
              <div><dt className="label">Status</dt><dd>{can('enquiries', 'edit') ? (
                <select className="input w-auto py-1 text-xs" value={view.status} onChange={(x) => setStatus(view, x.target.value)}>
                  <option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select>) : <Status s={view.status} />}</dd></div>
              <div className="sm:col-span-2"><dt className="label">Subject / product interest</dt><dd>{view.subject || '-'}</dd></div>
              <div className="sm:col-span-2"><dt className="label">Message</dt><dd className="whitespace-pre-line rounded-lg bg-gray-50 p-3">{body}</dd></div>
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
