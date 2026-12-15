'use client';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Info, MapPin, Pencil, Save } from 'lucide-react';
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
  const [stepErr, _setStepErr] = useState('');
  const [shake, setShake] = useState(0);
  /** Every new error message re-runs the shake on the fields that caused it. */
  const setStepErr = (m: string) => { _setStepErr(m); if (m) setShake((n) => n + 1); };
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

  const pct = required.length ? Math.round((filled / required.length) * 100) : 100;
  const clean = (l: string) => l.replace(/\s*\(.*\)$/, '');

  return (
    <form onSubmit={save} className="flex min-h-[64vh] flex-col md:flex-row">
      {/* steps rail: a quiet vertical timeline */}
      <aside className="shrink-0 border-b border-line/70 bg-[#fafafa] px-4 py-4 md:w-64 md:border-b-0 md:border-r md:px-6 md:py-7">
        <div className="mb-5 hidden text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 md:block">{editing ? 'Sections' : `${steps.length} steps`}</div>
        <ol className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-0 [&::-webkit-scrollbar]:hidden">
          {steps.map((s, i) => {
            const on = i === at, done = doneStep(i), warn = gaps(i).length > 0 && i < at;
            return (
              <li key={s.title} className="relative shrink-0 md:pb-6 md:last:pb-0">
                {i < last && <span aria-hidden className={`absolute left-[13px] top-8 hidden h-[calc(100%-28px)] w-px md:block ${done ? 'bg-slate-900/70' : 'bg-slate-200'}`} />}
                <button type="button" onClick={() => jump(i)} className="group flex w-full items-center gap-3 rounded-lg px-0 py-0.5 text-left">
                  <span className={`relative z-[1] grid h-[27px] w-[27px] shrink-0 place-items-center rounded-full text-[11px] font-semibold transition
                    ${on ? 'bg-slate-900 text-white ring-4 ring-slate-900/[0.07]' : done ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-400 group-hover:border-slate-400'}`}>
                    {done && !on ? <Check size={13} strokeWidth={2.75} /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={`block whitespace-nowrap text-[13.5px] transition ${on ? 'font-semibold text-slate-900' : done ? 'font-medium text-slate-700' : 'text-slate-500 group-hover:text-slate-700'}`}>{s.title}</span>
                    {warn && <span className="block text-[11px] font-medium text-amber-600">Needs attention</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-8 hidden md:block">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[11px] font-medium text-slate-500">Completion</span>
            <span className="text-[13px] font-semibold tabular-nums text-slate-900">{pct}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-slate-200/80"><div className={`h-full rounded-full transition-all duration-500 ${allGaps.length ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} /></div>
          <div className="mt-1.5 text-[11px] tabular-nums text-slate-400">{filled} of {required.length} required fields</div>
        </div>
      </aside>

      {/* current step */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <div id="step-top" className="flex-1 px-5 py-6 sm:px-9 sm:py-8">
          <div className="mb-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Step {at + 1} / {steps.length}</div>
            <h4 className="mt-1.5 text-[22px] font-semibold tracking-tight text-slate-900">{step.title}</h4>
            {step.hint && <p className="mt-1 text-sm text-slate-500">{step.hint}</p>}
          </div>

          {at === 0 && !editing && (
            <div className="mb-7 flex gap-3 rounded-xl bg-slate-50 p-4 text-[13px] leading-relaxed text-slate-600">
              <Info size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <div>Fill in each step and click <b className="font-semibold text-slate-800">Next</b>. Fields marked <b className="text-red-600">*</b> are required. You can review everything before saving.
                {where && <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} /> Shows on the website: <b className="font-medium text-slate-700">{where.page}</b> › {where.section}</div>}
              </div>
            </div>
          )}

          {at < last ? (
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              {visible(step).map((f) => (
                <div key={f.key} className={f.full || f.type === 'toggle' || ['textarea', 'richtext', 'image', 'images', 'tags'].includes(f.type || '') ? 'sm:col-span-2' : ''}>
                  {f.type === 'toggle'
                    ? <label className={`flex cursor-pointer items-center gap-4 rounded-xl border px-4 py-3.5 transition ${form[f.key] ? 'border-slate-300 bg-slate-50' : 'border-line hover:border-slate-300'}`}>
                        <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-900">{f.label}</span>{f.help && <span className="mt-0.5 block text-xs text-slate-500">{f.help}</span>}</span>
                        <Toggle checked={!!form[f.key]} onChange={(v) => setForm({ ...form, [f.key]: v })} />
                      </label>
                    : <div key={stepErr && isMissing(f, form) ? `e${shake}` : 'ok'} className={stepErr && isMissing(f, form) ? 'field-shake [&_.input]:border-red-400 [&_.input]:ring-2 [&_.input]:ring-red-100' : ''}><FieldInput f={f} form={form} setForm={setForm} /></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              {allGaps.length > 0
                ? <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-[13px] text-amber-900"><Info size={16} className="mt-0.5 shrink-0 text-amber-500" /><span><b className="font-semibold">Still needed:</b> {allGaps.map(({ f }) => clean(f.label)).join(', ')}</span></div>
                : <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/80 px-4 py-3 text-[13px] text-emerald-900"><span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white"><Check size={12} strokeWidth={3} /></span>All required fields are complete. Click <b className="font-semibold">{editing ? 'Save changes' : `Create ${noun.toLowerCase()}`}</b> to finish.</div>}
              <div className="divide-y divide-line/80 overflow-hidden rounded-2xl border border-line/80">
                {steps.slice(0, -1).map((s, i) => (
                  <section key={s.title} className="px-5 py-5 sm:px-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h5 className="flex items-center gap-2.5 text-[13px] font-semibold text-slate-900">
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-slate-100 text-[10.5px] font-semibold text-slate-500">{i + 1}</span>{s.title}
                      </h5>
                      <button type="button" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" onClick={() => go(i)}><Pencil size={12} /> Edit</button>
                    </div>
                    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                      {visible(s).map((f) => {
                        const v = form[f.key];
                        const pics: string[] = f.type === 'image' ? (v ? [v] : []) : f.type === 'images' ? v || [] : [];
                        const text = f.type === 'toggle' ? (v ? 'Yes' : 'No') : show(f, v);
                        return (
                          <div key={f.key} className={['textarea', 'richtext', 'image', 'images'].includes(f.type || '') ? 'sm:col-span-2' : ''}>
                            <dt className="text-xs text-slate-400">{clean(f.label)}</dt>
                            <dd className="mt-1 text-sm">
                              {pics.length ? <span className="flex flex-wrap gap-2">{pics.map((u) => <img key={u} src={img(u)} alt="" className="h-14 w-20 rounded-lg object-cover ring-1 ring-line" />)}</span>
                                : text ? <span className="line-clamp-3 font-medium leading-relaxed text-slate-900">{text}</span>
                                : isMissing(f, form) ? <span className="font-medium text-amber-600">Required</span>
                                : <span className="text-slate-300">—</span>}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="sticky bottom-0 border-t border-line/80 bg-white/90 px-5 py-4 backdrop-blur-md sm:px-9">
          {(stepErr || err) && <div key={`m${shake}`} className="field-shake mb-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">{stepErr || err}</div>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" onClick={onCancel}>Cancel</button>
            <div className="flex-1" />
            {at > 0 && <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50" onClick={() => go(at - 1)}><ArrowLeft size={15} /> Back</button>}
            {editing && at < last && <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50" disabled={busy} onClick={() => save()}><Save size={15} /> {busy ? 'Saving...' : 'Save changes'}</button>}
            {at < last
              ? <button type="button" className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800" onClick={next}>Continue <ArrowRight size={15} /></button>
              : <button type="submit" className="btn-primary inline-flex items-center gap-2 px-5 shadow-[0_6px_16px_-8px_rgba(216,38,27,.7)]" disabled={busy}><Save size={15} /> {busy ? 'Saving...' : editing ? 'Save changes' : `Create ${noun.toLowerCase()}`}</button>}
          </div>
        </div>
      </div>
    </form>
  );
}
