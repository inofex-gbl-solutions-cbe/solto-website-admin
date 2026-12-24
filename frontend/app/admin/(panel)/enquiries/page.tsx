'use client';
import { useState } from 'react';
import { Building2, CalendarDays, CircleDot, Hash, Mail, MapPin, MessageCircle, MessageSquareText, Package, Phone, Tag, Trash2, User } from 'lucide-react';
import SimpleList from '@/components/admin/SimpleList';
import { Modal, RowAction, RowActions, Status, useCan, L } from '@/components/admin/kit';
import { askConfirm } from '@/lib/confirm';
import { adminApi, dt } from '@/lib/api';
import { useOpenParam } from '@/lib/useOpenParam';
import { NewDot, unreadRow, useMarkRead } from '@/lib/useMarkRead';

/** The website contact form sends the company as a first line: "Company: <name>\n\n<message>". */
function split(message: string) {
  const m = /^Company:\s*(.+?)\s*\n\n([\s\S]*)$/.exec(message || '');
  return m ? { company: m[1], body: m[2] } : { company: '', body: message || '' };
}
/** Enquiry types sent by the websites' forms. */
const TYPES: Record<string, [string, string]> = {
  GENERAL: ['General', 'bg-slate-100 text-slate-600'],
  PRODUCT: ['Product enquiry', 'bg-sky-50 text-sky-700'],
  BULK: ['Bulk order', 'bg-amber-50 text-amber-700'],
  DEALER: ['Dealer / distributor', 'bg-violet-50 text-violet-700'],
  QUOTE: ['Quotation', 'bg-emerald-50 text-emerald-700'],
};
const TypePill = ({ t }: { t?: string }) => { const [l, c] = TYPES[t || 'GENERAL'] || TYPES.GENERAL; return <span className={`pill whitespace-nowrap ${c}`}>{l}</span>; };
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
  const [type, setType] = useState('');
  const { isUnread, markRead } = useMarkRead('/admin/enquiries');
  /** Opening an enquiry marks it read: the menu count drops and the row stops being highlighted. */
  const open = (e: any) => { setView(e); markRead(e); };
  useOpenParam('/admin/enquiries', open);
  const [version, setVersion] = useState(0); // bumps to refresh the list after a change made in the modal

  async function setStatus(e: any, status: string, reload?: () => void) {
    await adminApi(`/admin/enquiries/${e.id}`, { method: 'PUT', body: { status } });
    window.dispatchEvent(new Event('badges-refresh'));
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
      <SimpleList key={`${version}-${type}`} initial={type ? { type } : undefined} title="Enquiries" sub="Product, bulk order, dealer, quotation and contact enquiries from the website, with status tracking." path="/admin/enquiries" tabs={[['', 'All'], ['NEW', 'New'], ['IN_PROGRESS', 'In progress'], ['RESOLVED', 'Resolved']]}
        exportPath="/admin/enquiries/export" module="enquiries" head={['Date', 'Name', 'Type', 'Company', 'Product / subject', 'Message', 'Status', 'Actions']}
        extra={<select className="input w-auto py-2 text-sm" value={type} onChange={(e) => setType(e.target.value)} aria-label="Enquiry type">
          <option value="">All types</option>{Object.entries(TYPES).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>}
        row={(e, reload) => {
          const sp = split(e.message); const company = e.company || sp.company, body = sp.body;
          return (
            <tr key={e.id} className={isUnread(e) ? unreadRow : ''}>
              <td className="td"><span className="flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={13} className="text-muted" />{dt(e.createdAt)}</span></td>
              <td className="td"><div className="flex items-center gap-1.5 font-medium"><User size={13} className="text-muted" /><span className="unread-name">{e.name}</span>{isUnread(e) && <NewDot />}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Mail size={11} />{e.email}</div>
                {e.phone && <div className="flex items-center gap-1 text-xs text-muted"><Phone size={11} />{e.phone}</div>}</td>
              <td className="td"><TypePill t={e.type} /></td>
              <td className="td">{company ? <span className="flex items-center gap-1.5"><Building2 size={13} className="text-muted" />{company}</span> : '-'}</td>
              <td className="td">{e.product ? <span className="flex items-center gap-1.5"><Package size={13} className="shrink-0 text-muted" />{e.product}{e.quantity && <span className="text-xs text-muted">× {e.quantity}</span>}</span> : e.subject ? <span className="flex items-center gap-1.5"><Tag size={13} className="shrink-0 text-muted" />{e.subject}</span> : '-'}</td><td className="td max-w-xs truncate" title={body}>{body}</td>
              <td className="td">{can('enquiries', 'edit') ? (
                <select className="input w-auto py-1 text-xs" value={e.status} onChange={(x) => setStatus(e, x.target.value, reload)}>
                  <option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select>) : <Status s={e.status} />}</td>
              <td className="td"><RowActions>
                <RowAction kind="view" label="View enquiry" onClick={() => open(e)} />
                {can('enquiries', 'delete') && <RowAction kind="delete" label="Delete enquiry" onClick={() => remove(e, reload)} />}
              </RowActions></td>
            </tr>
          );
        }} />

      {view && (() => {
        const sp = split(view.message); const company = view.company || sp.company, body = sp.body;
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
              <TypePill t={view.type} /><Status s={view.status} />
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Item icon={User} label="Name">{view.name}</Item>
              <Item icon={CalendarDays} label="Received">{dt(view.createdAt)}</Item>
              <Item icon={Mail} label="Email"><a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`mailto:${view.email}`}>{view.email}</a></Item>
              <Item icon={Phone} label="Phone">{view.phone && <a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`tel:${view.phone}`}>{view.phone}</a>}</Item>
              <Item icon={Building2} label="Company">{company}</Item>
              <Item icon={MapPin} label="City">{view.city}</Item>
              {(view.product || view.quantity) && <><Item icon={Package} label="Product">{view.product}</Item><Item icon={Hash} label="Quantity">{view.quantity}</Item></>}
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
