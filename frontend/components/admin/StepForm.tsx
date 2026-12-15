'use client';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Info, MapPin, Pencil, Save } from 'lucide-react';
import { img } from '@/lib/api';
import { htmlIsEmpty } from '@/lib/html';
import { Toggle } from './kit';
import type { Field } from './ResourcePage';
import { FieldInput } from './ResourcePage';

export type FormStep = { title: string; hint?: string; keys: string[] };

/** A required field with no usable value. */
export function isMissing(f: Field, form: any) {
  if (!f.required || f.hideWhen?.(form) || f.type === 'toggle') return false;
  const v = form[f.key];
  if (f.type === 'richtext') return htmlIsEmpty(v);
  return v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0);
}

const MEDIA = ['image', 'images', 'textarea', 'richtext'];
const LATER = ['toggle', 'date', 'datetime'];
const isLater = (f: Field) => LATER.includes(f.type || '') || /^(sortOrder|seoTitle|metaDescription|status)$/.test(f.key);

/** Splits fields into steps when a page does not list its own: details, then content & images, then settings. */
function autoSteps(fields: Field[], noun: string): FormStep[] {
  const basic = fields.filter((f) => !MEDIA.includes(f.type || '') && !isLater(f));
  const media = fields.filter((f) => MEDIA.includes(f.type || ''));
  const later = fields.filter((f) => !basic.includes(f) && !media.includes(f));
  return [
    { title: 'Basic details', hint: `The main information about this ${noun.toLowerCase()}.`, keys: basic.map((f) => f.key) },
    { title: media.some((f) => f.type?.startsWith('image')) ? 'Images & text' : 'Description', hint: 'What visitors read and see.', keys: media.map((f) => f.key) },
    { title: 'Display settings', hint: 'When and where it shows, and in what order.', keys: later.map((f) => f.key) },
  ].filter((s) => s.keys.length);
}

function show(f: Field, v: any): string {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '';
  if (f.type === 'select') return f.options?.find(([k]) => String(k) === String(v))?.[1] || String(v);
  if (f.type === 'datetime' || f.type === 'date') return new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', ...(f.type === 'datetime' ? { timeStyle: 'short' } : {}) });
  if (f.type === 'richtext' || f.type === 'textarea') return String(v).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

/** Guided add / edit form: numbered steps with hints, a check of required fields on each step, and a review before saving. */
export default function StepForm({ fields, steps: given, form, setForm, noun, where, busy, err, onSave, onCancel }: {
  fields: Field[]; steps?: FormStep[]; form: any; setForm: (v: any) => void; noun: string;
  where?: { page: string; section: string }; busy: boolean; err: string; onSave: () => void; onCancel: () => void;
}) {
  const editing = !!form.id;
  const steps = useMemo(() => {
    const base = given?.length ? given : autoSteps(fields, noun);
    const listed = new Set(base.flatMap((s) => s.keys));
    const rest = fields.filter((f) => !listed.has(f.key)).map((f) => f.key);
    const all = rest.length ? [...base.slice(0, -1), { ...base[base.length - 1], keys: [...base[base.length - 1].keys, ...rest] }] : base;
    return [...all, { title: 'Review & save', hint: 'Check everything once. Click Change to fix anything.', keys: [] }];
  }, [given, fields, noun]);
  const [at, setAt] = useState(0);
  const [stepErr, setStepErr] = useState('');
  const last = steps.length - 1;
  const byKey = (k: string) => fields.find((f) => f.key === k)!;
  const visible = (s: FormStep) => s.keys.map(byKey).filter((f) => f && !f.hideWhen?.(form));
  const gaps = (i: number) => visible(steps[i]).filter((f) => isMissing(f, form));
  const allGaps = steps.flatMap((_, i) => gaps(i).map((f) => ({ f, i })));
  const required = fields.filter((f) => f.required && f.type !== 'toggle' && !f.hideWhen?.(form));
  const filled = required.length - allGaps.length;

  const go = (i: number) => { setStepErr(''); setAt(i); document.getElementById('step-top')?.scrollIntoView({ block: 'nearest' }); };
  const next = () => { const g = gaps(at); if (g.length) { setStepErr(`Please fill in: ${g.map((f) => f.label.replace(/\s*\(.*\)$/, '')).join(', ')}`); return; } go(at + 1); };
  const jump = (i: number) => {
    if (editing || i <= at) return go(i);
    for (let k = at; k < i; k++) if (gaps(k).length) { setAt(k); setStepErr(`Please fill in: ${gaps(k).map((f) => f.label.replace(/\s*\(.*\)$/, '')).join(', ')}`); return; }
    go(i);
  };
  const save = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (at < last && !editing) return next();
    if (allGaps.length) { setAt(allGaps[0].i); setStepErr(`Please fill in: ${allGaps.map(({ f }) => f.label.replace(/\s*\(.*\)$/, '')).join(', ')}`); return; }
    onSave();
  };

  const step = steps[at];
  const doneStep = (i: number) => i < at || (editing && !gaps(i).length && i !== last);

  return (
    <form onSubmit={save} className="flex min-h-[60vh] flex-col md:flex-row">
      {/* steps rail */}
      <aside className="shrink-0 border-b border-line bg-gradient-to-b from-gray-50 to-white p-4 md:w-60 md:border-b-0 md:border-r md:p-5">
        <div className="mb-3 hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:block">{editing ? 'Sections' : `${steps.length} easy steps`}</div>
        <ol className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-1 [&::-webkit-scrollbar]:hidden">
          {steps.map((s, i) => {
            const on = i === at, done = doneStep(i);
            return (
              <li key={s.title} className="shrink-0">
                <button type="button" onClick={() => jump(i)} className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${on ? 'nav-active' : 'hover:bg-gray-100'}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${on ? 'bg-brand text-white shadow-[0_4px_10px_rgba(216,38,27,.3)]' : done ? 'bg-green-500 text-white' : 'border border-slate-300 bg-white text-slate-500'}`}>{done && !on ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
                  <span className="min-w-0"><span className={`block whitespace-nowrap text-sm ${on ? 'font-semibold' : 'font-medium text-slate-700'}`}>{s.title}</span>{gaps(i).length > 0 && i < at && <span className="block text-[11px] font-medium text-amber-600">Needs attention</span>}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 hidden md:block">
          <div className="mb-1 flex justify-between text-[11px] text-slate-500"><span>Required fields</span><span>{filled}/{required.length}</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full transition-all ${allGaps.length ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${required.length ? (filled / required.length) * 100 : 100}%` }} /></div>
        </div>
      </aside>

      {/* current step */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div id="step-top" className="flex-1 p-5 sm:p-6">
          <div className="mb-5">
            <div className="text-xs font-semibold text-brand">Step {at + 1} of {steps.length}</div>
            <h4 className="mt-0.5 text-lg font-bold">{step.title}</h4>
            {step.hint && <p className="mt-0.5 text-sm text-muted">{step.hint}</p>}
          </div>

          {at === 0 && !editing && (
            <div className="mb-5 flex gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-sm text-sky-900">
              <Info size={17} className="mt-0.5 shrink-0 text-sky-600" />
              <div>Fill in each step and click <b>Next</b>. Fields marked <b className="text-red-600">*</b> are required, the rest are optional. You can check everything before saving.
                {where && <div className="mt-1 flex items-center gap-1 text-xs text-sky-800"><MapPin size={12} /> Shows on the website: <b>{where.page}</b> › {where.section}</div>}
              </div>
            </div>
          )}

          {at < last ? (
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              {visible(step).map((f) => (
                <div key={f.key} className={f.full || f.type === 'toggle' || ['textarea', 'richtext', 'image', 'images', 'tags'].includes(f.type || '') ? 'sm:col-span-2' : ''}>
                  {f.type === 'toggle'
                    ? <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${form[f.key] ? 'border-brand/30 bg-brand/[0.04]' : 'border-line hover:bg-gray-50'}`}>
                        <Toggle checked={!!form[f.key]} onChange={(v) => setForm({ ...form, [f.key]: v })} />
                        <span className="min-w-0"><span className="block text-sm font-semibold">{f.label}</span>{f.help && <span className="block text-xs text-muted">{f.help}</span>}</span>
                      </label>
                    : <div className={stepErr && isMissing(f, form) ? '[&_.input]:border-red-400 [&_.input]:ring-2 [&_.input]:ring-red-100' : ''}><FieldInput f={f} form={form} setForm={setForm} /></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {allGaps.length > 0
                ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><b>Still needed:</b> {allGaps.map(({ f }) => f.label.replace(/\s*\(.*\)$/, '')).join(', ')}</div>
                : <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800"><ClipboardCheck size={17} /> Everything required is filled in. Click <b>{editing ? 'Save changes' : `Create ${noun.toLowerCase()}`}</b> to finish.</div>}
              {steps.slice(0, -1).map((s, i) => (
                <div key={s.title} className="rounded-xl border border-line">
                  <div className="flex items-center justify-between border-b border-line bg-gray-50/70 px-4 py-2">
                    <span className="text-sm font-semibold">{i + 1}. {s.title}</span>
                    <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline" onClick={() => go(i)}><Pencil size={12} /> Change</button>
                  </div>
                  <dl className="grid gap-x-6 gap-y-2.5 p-4 sm:grid-cols-2">
                    {visible(s).map((f) => {
                      const v = form[f.key];
                      const pics: string[] = f.type === 'image' ? (v ? [v] : []) : f.type === 'images' ? v || [] : [];
                      const text = f.type === 'toggle' ? (v ? 'Yes' : 'No') : show(f, v);
                      return (
                        <div key={f.key} className={['textarea', 'richtext', 'image', 'images'].includes(f.type || '') ? 'sm:col-span-2' : ''}>
                          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{f.label.replace(/\s*\(.*\)$/, '')}</dt>
                          <dd className="mt-0.5 text-sm">
                            {pics.length ? <span className="flex flex-wrap gap-2">{pics.map((u) => <img key={u} src={img(u)} alt="" className="h-14 w-20 rounded-lg border border-line object-cover" />)}</span>
                              : text ? <span className="line-clamp-2 font-medium">{text}</span>
                              : isMissing(f, form) ? <span className="font-semibold text-amber-600">Required, not filled</span>
                              : <span className="text-slate-400">Not set</span>}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* footer */}
        <div className="sticky bottom-0 border-t border-line bg-white/95 px-5 py-3 backdrop-blur sm:px-6">
          {(stepErr || err) && <div className="mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{stepErr || err}</div>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>
            <div className="flex-1" />
            {at > 0 && <button type="button" className="btn-outline" onClick={() => go(at - 1)}><ArrowLeft size={15} /> Back</button>}
            {editing && at < last && <button type="button" className="btn-outline" disabled={busy} onClick={() => save()}><Save size={15} /> {busy ? 'Saving...' : 'Save changes'}</button>}
            {at < last
              ? <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={next}>Next <ArrowRight size={15} /></button>
              : <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={busy}><Save size={15} /> {busy ? 'Saving...' : editing ? 'Save changes' : `Create ${noun.toLowerCase()}`}</button>}
          </div>
        </div>
      </div>
    </form>
  );
}
