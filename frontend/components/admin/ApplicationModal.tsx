'use client';
import { useEffect, useState } from 'react';
import { Banknote, Briefcase, CalendarDays, Download, ExternalLink, FileText, Hourglass, Link2, Mail, MessageSquareText, Phone, TrendingUp } from 'lucide-react';
import { Modal, Status } from './kit';
import { dt, download, fetchBlob } from '@/lib/api';

const ext = (p?: string) => (p && p.includes('.') ? p.slice(p.lastIndexOf('.')).toLowerCase() : '');

function Item({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line/80 bg-white p-3.5 transition hover:border-slate-300">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Icon size={16} /></span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-400">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-gray-900">{children || '-'}</dd>
      </div>
    </div>
  );
}

/** Candidate details + inline resume preview (PDF previews in the page; DOC/DOCX can only be downloaded). */
export default function ApplicationModal({ app, onClose }: { app: any; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const resumeExt = ext(app.resumePath);
  const canPreview = resumeExt === '.pdf';
  const safeName = String(app.fullName || 'candidate').replace(/\s+/g, '_');

  useEffect(() => {
    if (!canPreview) return;
    let objectUrl: string | null = null;
    let live = true;
    fetchBlob('admin', `/admin/applications/${app.id}/resume`)
      .then((b) => { if (!live) return; objectUrl = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); setUrl(objectUrl); })
      .catch((e) => live && setErr(e.message));
    return () => { live = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [app.id, canPreview]);

  const link = app.portfolioLink && (/^https?:\/\//i.test(app.portfolioLink) ? app.portfolioLink : `https://${app.portfolioLink}`);

  return (
    <Modal title={`Application: ${app.fullName}`} onClose={onClose} wide>
      <div className="mb-5 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-slate-900 text-xl font-semibold text-white">{String(app.fullName || '?').trim().charAt(0).toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-semibold text-gray-900">{app.fullName}</div>
          <div className="flex items-center gap-1.5 text-sm text-muted"><Briefcase size={14} /> {app.job?.title || '-'}</div>
        </div>
        <Status s={app.status} />
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <Item icon={CalendarDays} label="Applied on">{dt(app.createdAt)}</Item>
        <Item icon={Mail} label="Email"><a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`mailto:${app.email}`}>{app.email}</a></Item>
        <Item icon={Phone} label="Phone"><a className="text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={`tel:${app.phone}`}>{app.phone}</a></Item>
        <Item icon={TrendingUp} label="Total experience">{app.totalExperience}</Item>
        <Item icon={Hourglass} label="Notice period">{app.noticePeriod}</Item>
        <Item icon={Banknote} label="Current salary (CTC)">{app.currentCtc}</Item>
        <Item icon={Banknote} label="Expected salary (CTC)">{app.expectedCtc}</Item>
        <Item icon={Link2} label="Portfolio link">{link && <a className="inline-flex items-center gap-1 text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900" href={link} target="_blank" rel="noopener noreferrer">{app.portfolioLink} <ExternalLink size={12} /></a>}</Item>
        {app.coverNote && (
          <div className="sm:col-span-2 rounded-xl border border-line bg-white p-3">
            <dt className="mb-2 flex items-center gap-2 text-xs text-slate-400"><MessageSquareText size={15} className="text-slate-400" /> Note from candidate</dt>
            <dd className="whitespace-pre-line rounded-lg bg-gray-50 p-3 text-sm">{app.coverNote}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-outline btn-sm" onClick={() => download('admin', `/admin/applications/${app.id}/resume`, `${safeName}_resume${resumeExt}`)}><Download size={14} /> Download resume</button>
        {app.portfolioPath && <button className="btn-outline btn-sm" onClick={() => download('admin', `/admin/applications/${app.id}/portfolio`, `${safeName}_portfolio${ext(app.portfolioPath)}`)}><Download size={14} /> Download portfolio</button>}
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900"><FileText size={16} className="text-slate-400" /> Resume preview</div>
        {canPreview ? (
          err ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</div>
            : url ? <iframe title="Resume preview" src={url} className="h-[70vh] w-full rounded-lg border border-line" />
            : <div className="relative grid h-56 place-items-center overflow-hidden rounded-xl border border-line bg-slate-50/60">
                {/* page-shaped placeholder while the PDF loads */}
                <div aria-hidden className="absolute inset-x-10 top-6 space-y-2.5 opacity-60">{[90, 70, 80, 55, 85, 60].map((w, i) => <div key={i} className="h-2.5 animate-pulse rounded-full bg-slate-200" style={{ width: `${w}%` }} />)}</div>
                <div className="relative flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] text-slate-600 shadow-sm"><span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /> Loading resume preview…</div>
              </div>
        ) : (
          <div className="grid h-40 place-items-center rounded-lg border border-dashed border-line text-center text-sm text-muted">
            <div><FileText className="mx-auto mb-2" size={28} />Preview is available for PDF files only.<br />This resume is a {resumeExt.replace('.', '').toUpperCase() || 'document'} file - use Download resume.</div>
          </div>
        )}
      </div>
    </Modal>
  );
}
