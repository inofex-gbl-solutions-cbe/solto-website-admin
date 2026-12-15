'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDownUp, ChevronDown, ChevronUp, Eye, FileText, GripVertical, Images, Loader2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { askConfirm } from '@/lib/confirm';
import { adminApi, img, upload } from '@/lib/api';
import { uploadImage } from '@/lib/image';
import RichText from './RichText';
import { htmlIsEmpty, looksLikeHtml, sanitizeHtml } from '@/lib/html';
import StepForm, { isMissing, type FormStep } from './StepForm';
import { RowAction, RowActions, WhereShown, DownloadBtn, Empty, ErrorNote, ImageInput, Lightbox, Loading, Modal, PageHeader, Pager, SearchBox, Table, Toggle, useCan, useList, L } from './kit';

export type Field = {
  key: string; label: string; type?: 'text' | 'textarea' | 'richtext' | 'number' | 'date' | 'datetime' | 'select' | 'image' | 'images' | 'toggle' | 'tags' | 'email' | 'ids' | 'file' | 'lines';
  /** file: accepted types for the picker (default PDF). */
  accept?: string;
  options?: [string, string][]; required?: boolean; full?: boolean; help?: string; step?: string; hideWhen?: (f: any) => boolean;
  /** Example text shown inside the empty box. */
  placeholder?: string;
  /** Dropdown filled from a master list: API path, the field used as value and label, and the admin page to manage it. */
  source?: { path: string; label: string; manage?: string; noun?: string };
};
export type Column = { key: string; label: string; render?: (row: any) => React.ReactNode };
export type ResourceConfig = {
  title: string; sub?: string; path: string; module: string; columns: Column[]; fields: Field[]; defaults?: any;
  search?: boolean; toggleField?: string; exportPath?: string; noun?: string; filterKey?: string; filterOptions?: [string, string][];
  beforeSave?: (f: any) => any; canCreate?: boolean; canDelete?: boolean;
  /** Which part of the public website this content shows on (rendered as a banner under the title). */
  where?: { page: string; section: string; url: string; note?: string; slot?: 0 | 1 | 2 | 3 };
  /** "Upload many images" button: each picked image becomes its own record. make() builds the record from the uploaded
   *  image (k = 0, 1, 2… in the order picked; next = the next free sortOrder). */
  bulkImages?: { label: string; make: (url: string, k: number, next: number) => any };
  /** Groups of field keys shown as numbered steps in the add / edit form (a review step is added at the end). */
  steps?: FormStep[];
  /** Live preview shown beside the form while it is filled in. */
  preview?: (form: any) => React.ReactNode;
  /** Show the list as a grid of cards instead of a table. */
  card?: (row: any) => React.ReactNode;
  /** Rows can be dragged (or moved with arrows) into a new display order, saved to sortOrder. */
  sortable?: boolean;
};

const toLocal = (v?: string) => (v ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

/** A list typed one item per line (kept as an array, empty lines dropped). */
function LinesInput({ v, set, placeholder }: { v?: string[]; set: (x: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState(() => (v || []).join('\n'));
  return <textarea rows={5} className="input font-mono text-[13px] leading-relaxed" placeholder={placeholder || 'One per line'} value={text}
    onChange={(e) => { setText(e.target.value); set(e.target.value.split('\n').map((x) => x.trim()).filter(Boolean)); }} />;
}

/** Upload one document (PDF by default) and keep its link; shows the current file with open and remove. */
function FileInput({ v, set, accept = 'application/pdf' }: { v?: string; set: (x: any) => void; accept?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  async function pick(file?: File) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { setErr('The file is larger than 20 MB.'); return; }
    setErr(''); setBusy(true);
    try { set(await upload(file)); } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  }
  return (
    <div>
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-gray-50/60 p-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-red-600 shadow-sm"><FileText size={18} /></span>
        <div className="min-w-0 flex-1 text-sm">
          {v ? <a href={img(v)} target="_blank" rel="noreferrer" className="block truncate font-medium text-gray-900 underline decoration-gray-300 underline-offset-2">{decodeURIComponent(String(v).split('/').pop() || 'File')}</a>
            : <span className="text-muted">No file yet. PDF up to 20 MB.</span>}
        </div>
        {v && <button type="button" className="btn-outline btn-sm" onClick={() => set('')}><Trash2 size={14} /> Remove</button>}
        <button type="button" className="btn-outline btn-sm" disabled={busy} onClick={() => ref.current?.click()}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} {v ? 'Replace' : 'Upload'}</button>
        <input ref={ref} type="file" hidden accept={accept} onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {err && <div className="mt-1 text-xs text-red-600">{err}</div>}
    </div>
  );
}

export function FieldInput({ f, form, setForm }: { f: Field; form: any; setForm: (v: any) => void }) {
  const v = form[f.key];
  const set = (x: any) => setForm({ ...form, [f.key]: x });
  if (f.type === 'image' || f.type === 'images') return <ImageInput label={f.label} multiple={f.type === 'images'} value={v} onChange={set} overlay={form.heading ? { heading: form.heading, sub: form.subHeading, button: form.buttonText } : undefined} />;
  if (f.type === 'toggle') return <label className="flex items-center gap-3 pt-5 text-sm"><Toggle checked={!!v} onChange={set} /> {f.label}</label>;
  return (
    <div>
      <L>{f.label}{f.required && <span className="ml-0.5 font-bold text-red-600">*</span>}</L>
      {f.type === 'richtext' ? <RichText value={v} onChange={set} />
        : f.type === 'textarea' ? <textarea rows={4} className="input" placeholder={f.placeholder} value={v ?? ''} onChange={(e) => set(e.target.value)} />
        : f.source ? <MasterSelect f={f} v={v} set={set} />
        : f.type === 'select' ? <select className="input" value={v ?? ''} onChange={(e) => set(e.target.value)}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        : f.type === 'file' ? <FileInput accept={f.accept} v={v} set={set} />
        : f.type === 'lines' ? <LinesInput v={v} set={set} placeholder={f.placeholder} />
        : f.type === 'tags' ? <input className="input" placeholder={f.placeholder || 'Type values separated by commas'} value={(v || []).join(', ')} onChange={(e) => set(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
        : f.type === 'ids' ? <input className="input" placeholder={f.placeholder || 'IDs separated by commas, e.g. 3, 7, 12'} value={(v || []).join(', ')} onChange={(e) => set(e.target.value.split(',').map((s) => +s.trim()).filter(Boolean))} />
        : f.type === 'datetime' ? <input type="datetime-local" className="input" value={toLocal(v)} onChange={(e) => set(e.target.value ? new Date(e.target.value).toISOString() : null)} />
        : f.type === 'date' ? <input type="date" className="input" value={v ? String(v).slice(0, 10) : ''} onChange={(e) => set(e.target.value || null)} />
        : <input type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : 'text'} step={f.step} className="input" placeholder={f.placeholder} value={v ?? ''} onChange={(e) => set(f.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value)} />}
      {f.help && <div className="mt-1 text-xs text-muted">{f.help}</div>}
    </div>
  );
}

/** Dropdown of active rows from a master list (e.g. departments). A "Type manually" switch swaps it for a free-text box;
 *  a saved value that is not in the master opens in manual mode so it is never lost. */
function MasterSelect({ f, v, set }: { f: Field; v: any; set: (x: any) => void }) {
  const src = f.source!;
  const [rows, setRows] = useState<string[] | null>(null);
  const [manual, setManual] = useState(false);
  const load = () => adminApi(`${src.path}?size=100`).then((r) => setRows((r.items || []).filter((x: any) => x.active !== false).map((x: any) => String(x[src.label])))).catch(() => setRows([]));
  useEffect(() => { load(); }, [src.path]); // eslint-disable-line react-hooks/exhaustive-deps
  const opts = rows || [];
  useEffect(() => { if (rows && v && !rows.includes(v)) setManual(true); }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const flip = () => { const m = !manual; setManual(m); if (!m && v && !opts.includes(v)) set(''); };
  return (
    <>
      {manual
        ? <input className="input" placeholder={f.placeholder || `Type the ${src.noun || 'value'}`} value={v ?? ''} onChange={(e) => set(e.target.value)} autoFocus={!v} />
        : <select className="input" value={v ?? ''} onChange={(e) => set(e.target.value)} onFocus={load}>
            <option value="">{rows === null ? 'Loading…' : opts.length ? `Choose a ${src.noun || 'value'}` : `No ${src.noun || 'value'}s yet: add one first`}</option>
            {opts.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>}
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer select-none items-center gap-2 text-xs text-slate-500">
          <button type="button" role="switch" aria-checked={manual} onClick={flip}
            className={`relative h-4 w-7 shrink-0 rounded-full transition ${manual ? 'bg-slate-900' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all ${manual ? 'left-[14px]' : 'left-0.5'}`} />
          </button>
          <span onClick={flip}>Type manually</span>
        </label>
        {!manual && src.manage && <a href={src.manage} target="_blank" rel="noreferrer" className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-slate-900">Manage list</a>}
      </div>
    </>
  );
}

/** Config-driven list + modal form for simple CMS-style resources. */
export default function ResourcePage(cfg: ResourceConfig) {
  const can = useCan();
  const list = useList(cfg.path, { ...(cfg.filterKey ? { [cfg.filterKey]: '' } : {}), ...(cfg.sortable ? { size: 100 } : {}) });
  const [order, setOrder] = useState<any[] | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const drag = useRef<number | null>(null);
  const [form, setForm] = useState<any>(null);
  const [view, setView] = useState<any>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const noun = cfg.noun || cfg.title.replace(/s$/, '');
  const [bulk, setBulk] = useState<{ done: number; total: number; failed: string[] } | null>(null);

  async function addMany(list0: FileList | null) {
    const files = Array.from(list0 || []);
    if (!files.length || !cfg.bulkImages) return;
    const next = (list.data?.items || []).reduce((m: number, r: any) => Math.max(m, +r.sortOrder || 0), 0) + 1;
    const failed: string[] = [];
    setBulk({ done: 0, total: files.length, failed });
    for (let k = 0; k < files.length; k++) {
      try {
        const url = await uploadImage(files[k]);
        await adminApi(cfg.path, { method: 'POST', body: { ...(cfg.defaults || {}), ...cfg.bulkImages.make(url, k, next) } });
      } catch (x: any) { failed.push(`${files[k].name}: ${x.message}`); }
      setBulk({ done: k + 1, total: files.length, failed: [...failed] });
    }
    list.load();
    if (!failed.length) setTimeout(() => setBulk(null), 2500);
  }

  async function save() {
    setErr('');
    const missing = cfg.fields.find((f) => isMissing(f, form));
    if (missing) { setErr(`${missing.label} is required`); return; }
    setBusy(true);
    try {
      const body = cfg.beforeSave ? cfg.beforeSave(form) : form;
      if (form.id) await adminApi(`${cfg.path}/${form.id}`, { method: 'PUT', body });
      else await adminApi(cfg.path, { method: 'POST', body });
      setForm(null); list.load();
    } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  async function toggle(row: any, v: boolean) {
    try { await adminApi(`${cfg.path}/${row.id}/toggle`, { method: 'PATCH', body: { field: cfg.toggleField, value: v } }); list.load(); } catch { /* error pop-up comes from the API client */ }
  }
  async function del(row: any) {
    if (!(await askConfirm({ title: `Delete this ${noun.toLowerCase()}?`, message: 'It will be removed permanently. This cannot be undone.' }))) return;
    try { await adminApi(`${cfg.path}/${row.id}`, { method: 'DELETE' }); list.load(); } catch { /* error pop-up comes from the API client */ }
  }

  const d = list.data;
  const canSort = !!cfg.sortable && can(cfg.module, 'edit') && !list.params.q && !(cfg.filterKey && list.params[cfg.filterKey]);
  const rows: any[] = order || d?.items || [];
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= rows.length) return;
    const next = [...rows]; const [r] = next.splice(from, 1); next.splice(to, 0, r); setOrder(next);
  };
  async function saveOrder() {
    setSavingOrder(true);
    try { await adminApi(`${cfg.path}/reorder`, { body: { ids: rows.map((r) => r.id) } }); setOrder(null); await list.load(); } catch { /* error pop-up comes from the API client */ } finally { setSavingOrder(false); }
  }
  return (
    <div>
      <PageHeader title={cfg.title} sub={cfg.sub}>
        {cfg.search && <SearchBox value={list.params.q || ''} onChange={(q) => list.set({ q })} />}
        {cfg.filterKey && (
          <select className="input w-auto" value={list.params[cfg.filterKey] || ''} onChange={(e) => list.set({ [cfg.filterKey!]: e.target.value })}>
            <option value="">All</option>{cfg.filterOptions!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        )}
        {cfg.exportPath && can(cfg.module, 'export') && <DownloadBtn path={cfg.exportPath} name={`${cfg.module}.csv`} />}
        {cfg.bulkImages && can(cfg.module, 'create') && (
          <label className={`btn-outline cursor-pointer ${bulk && bulk.done < bulk.total ? 'pointer-events-none opacity-60' : ''}`}>
            <Images size={16} /> {cfg.bulkImages.label}
            <input type="file" hidden multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { addMany(e.target.files); e.target.value = ''; }} />
          </label>
        )}
        {order && <><button className="btn-outline" onClick={() => setOrder(null)}>Undo</button><button className="btn-primary" disabled={savingOrder} onClick={saveOrder}><ArrowDownUp size={16} /> {savingOrder ? 'Saving…' : 'Save order'}</button></>}
        {cfg.canCreate !== false && can(cfg.module, 'create') && <button className="btn-primary" onClick={() => { setErr(''); setForm({ ...(cfg.defaults || {}), ...(cfg.sortable ? { sortOrder: (d?.total || 0) + 1 } : {}) }); }}><Plus size={16} /> Add {noun}</button>}
      </PageHeader>
      {cfg.where && <WhereShown {...cfg.where} />}
      {bulk && (
        <div className="card mb-4 p-4 text-sm">
          <div className="mb-2 flex justify-between font-medium"><span>{bulk.done < bulk.total ? 'Uploading images…' : `Added ${bulk.total - bulk.failed.length} of ${bulk.total}`}</span><span>{bulk.done} / {bulk.total}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(bulk.done / bulk.total) * 100}%` }} /></div>
          {bulk.failed.length > 0 && <ul className="mt-2 list-disc pl-5 text-xs text-red-600">{bulk.failed.map((m) => <li key={m}>{m}</li>)}</ul>}
          {bulk.done === bulk.total && bulk.failed.length > 0 && <button className="btn-outline btn-sm mt-2" onClick={() => setBulk(null)}>Dismiss</button>}
        </div>
      )}
      <ErrorNote msg={list.err} />
      <div className="card">
        {!d ? <Loading /> : d.items.length === 0 ? <Empty /> : cfg.card ? (
          <>
            <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {d.items.map((row: any) => (
                <div key={row.id} className="group flex flex-col rounded-2xl border border-line bg-gradient-to-b from-white to-gray-50/60 p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                  {cfg.card!(row)}
                  <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                    {cfg.toggleField && <label className="flex items-center gap-2 text-xs font-medium text-slate-600"><Toggle checked={!!row[cfg.toggleField]} disabled={!can(cfg.module, 'publish')} onChange={(v) => toggle(row, v)} /> {row[cfg.toggleField] ? 'Active' : 'Off'}</label>}
                    <div className="ml-auto">
                      <RowActions>
                        <RowAction kind="view" label="View details" onClick={() => setView(row)} />
                        {can(cfg.module, 'edit') && <RowAction kind="edit" label="Edit" onClick={() => { setErr(''); setForm({ ...row }); }} />}
                        {cfg.canDelete !== false && can(cfg.module, 'delete') && <RowAction kind="delete" label="Delete" onClick={() => del(row)} />}
                      </RowActions>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Pager page={d.page} size={d.size} total={d.total} onPage={list.setPage} />
          </>
        ) : (
          <>
            {canSort && rows.length > 1 && (
              <div className={`flex items-center gap-2 border-b border-line px-4 py-2.5 text-xs ${order ? 'bg-amber-50 font-semibold text-amber-800' : 'bg-gray-50/70 text-muted'}`}>
                <GripVertical size={14} /> {order ? 'Order changed. Press Save order to show it on the website, or Undo.' : 'Drag a row by its handle, or use the arrows, to change the order. Top row shows first.'}
              </div>
            )}
            <Table head={[...(canSort ? [''] : []), ...cfg.columns.map((c) => c.label), ...(cfg.toggleField ? ['Active'] : []), 'Actions']}>
              {rows.map((row: any, i: number) => (
                <tr key={row.id} draggable={canSort}
                  onDragStart={(e) => { drag.current = i; e.dataTransfer.effectAllowed = 'move'; }}
                  onDragOver={(e) => { if (drag.current === null) return; e.preventDefault(); setOver(i); }}
                  onDragLeave={() => setOver((o) => (o === i ? null : o))}
                  onDrop={(e) => { e.preventDefault(); if (drag.current !== null) move(drag.current, i); drag.current = null; setOver(null); }}
                  onDragEnd={() => { drag.current = null; setOver(null); }}
                  className={`${over === i ? 'bg-brand/5 outline outline-2 -outline-offset-2 outline-brand/40' : ''} ${canSort ? 'transition-colors' : ''}`}>
                  {canSort && (
                    <td className="td w-16">
                      <div className="flex items-center gap-1">
                        <span className="cursor-grab text-neutral-400 active:cursor-grabbing" title="Drag to move"><GripVertical size={18} /></span>
                        <span className="flex flex-col">
                          <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} className="rounded text-neutral-400 hover:text-brand disabled:opacity-25"><ChevronUp size={15} /></button>
                          <button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)} className="rounded text-neutral-400 hover:text-brand disabled:opacity-25"><ChevronDown size={15} /></button>
                        </span>
                      </div>
                    </td>
                  )}
                  {cfg.columns.map((c) => <td key={c.key} className="td">{cfg.sortable && c.key === 'sortOrder' ? <span className="inline-grid h-7 min-w-7 place-items-center rounded-full bg-gray-100 px-2 text-xs font-bold text-neutral-700">{(d.page - 1) * d.size + i + 1}</span> : c.render ? c.render(row) : String(row[c.key] ?? '-')}</td>)}
                  {cfg.toggleField && <td className="td"><Toggle checked={cfg.toggleField === 'status' ? row.status === 'PUBLISHED' : !!row[cfg.toggleField]} disabled={!can(cfg.module, 'publish')} onChange={(v) => toggle(row, cfg.toggleField === 'status' ? (v ? 'PUBLISHED' : 'DRAFT') as any : v)} /></td>}
                  <td className="td">
                    <RowActions>
                      <RowAction kind="view" label="View details" onClick={() => setView(row)} />
                      {can(cfg.module, 'edit') && <RowAction kind="edit" label="Edit" onClick={() => { setErr(''); setForm({ ...row }); }} />}
                      {cfg.canDelete !== false && can(cfg.module, 'delete') && <RowAction kind="delete" label="Delete" onClick={() => del(row)} />}
                    </RowActions>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager page={d.page} size={d.size} total={d.total} onPage={list.setPage} />
          </>
        )}
      </div>

      {view && (() => {
        const heading = view.title || view.name || view.heading || view.clientName || view.code || view.fullName || `${noun} #${view.id}`;
        const firstImg: string | undefined = (cfg.fields.map((f) => (f.type === 'image' ? view[f.key] : f.type === 'images' ? view[f.key]?.[0] : null)).find(Boolean)) || undefined;
        const live = cfg.toggleField ? (cfg.toggleField === 'status' ? view.status === 'PUBLISHED' : !!view[cfg.toggleField]) : null;
        return (
          <Modal title={`${noun} details`} onClose={() => setView(null)} wide>
            <div className="mb-5 flex items-center gap-4 rounded-2xl border border-line bg-gray-50 p-4">
              <Thumb src={firstImg} name={String(heading)} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-lg font-semibold">{heading}</div>
                {cfg.where && <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-neutral-600"><span className="font-semibold">Shown on:</span> {cfg.where.page} <span className="text-neutral-400">&rsaquo;</span> {cfg.where.section}</div>}
              </div>
              {live !== null && <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${live ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-neutral-500'}`}>{live ? 'Live' : 'Hidden'}</span>}
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              {cfg.fields.filter((f) => f.type !== 'toggle').map((f) => {
                const v = view[f.key];
                const imgs: string[] = f.type === 'image' ? (v ? [v] : []) : f.type === 'images' ? v || [] : [];
                const text = f.type === 'datetime' || f.type === 'date' ? (v ? new Date(v).toLocaleString('en-IN') : '-')
                  : Array.isArray(v) ? (v.length ? v.join(', ') : '-') : v === null || v === undefined || v === '' ? '-' : String(v);
                const wide = ['textarea', 'richtext', 'image', 'images'].includes(f.type || '');
                return (
                  <div key={f.key} className={`rounded-xl border border-line bg-white p-3 ${wide ? 'sm:col-span-2' : ''}`}>
                    <L>{f.label}</L>
                    {imgs.length ? <dd className="flex flex-wrap gap-2">{imgs.map((u) => <Thumb key={u} src={u} overlay={view.heading ? { heading: view.heading, sub: view.subHeading, button: view.buttonText } : undefined} />)}</dd>
                      : f.type === 'image' || f.type === 'images' ? <dd className="text-sm text-muted">No image</dd>
                      : f.type === 'richtext' ? (looksLikeHtml(String(v || '')) ? <dd className="rt-view text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(String(v)) }} /> : <dd className="whitespace-pre-line text-sm">{text}</dd>)
                      : <dd className={`whitespace-pre-line text-sm ${text === '-' ? 'text-muted' : 'font-medium'}`}>{text}</dd>}
                  </div>
                );
              })}
            </dl>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setView(null)}>Close</button>
              {can(cfg.module, 'edit') && <button className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold" onClick={() => { setErr(''); setForm({ ...view }); setView(null); }}><Pencil size={14} /> Edit</button>}
            </div>
          </Modal>
        );
      })()}

      {form && (
        <Modal title={`${form.id ? 'Edit' : 'Add new'} ${noun.toLowerCase()}`} onClose={() => setForm(null)} wide="xl" bare>
          {cfg.preview && <div className="border-b border-line bg-[radial-gradient(circle_at_top,#fff7ed,transparent_70%)] px-5 py-4"><div className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Live preview: how customers see it</div><div className="flex justify-center">{cfg.preview(form)}</div></div>}
          <StepForm fields={cfg.fields} steps={cfg.steps} form={form} setForm={setForm} noun={noun} where={cfg.where} busy={busy} err={err} onSave={save} onCancel={() => setForm(null)} />
        </Modal>
      )}
    </div>
  );
}

/** List thumbnail; click opens the full image (or the banner as visitors see it, when overlay is given). */
export function Thumb({ src, name, overlay }: { src?: string; name?: string; overlay?: { heading?: string; sub?: string; button?: string } }) {
  const [open, setOpen] = useState(false);
  if (!src) return <div className="grid h-10 w-14 place-items-center rounded bg-brand-soft text-xs font-bold text-brand">{(name || '?').slice(0, 2).toUpperCase()}</div>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="Click to preview" className="block cursor-zoom-in"><img src={img(src)} alt="" className="h-10 w-14 rounded object-cover transition hover:ring-2 hover:ring-brand" /></button>
      {open && <Lightbox src={src} overlay={overlay} onClose={() => setOpen(false)} />}
    </>
  );
}
