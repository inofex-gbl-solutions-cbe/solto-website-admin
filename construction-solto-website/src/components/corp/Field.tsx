/** Labelled form field with an error that shakes the input. */
export function Field({ label, error, required, children, full }: { label: string; error?: string; required?: boolean; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? 'sm:col-span-2' : ''}`}>
      <span className="mb-2 block text-[13px] font-medium text-ink">{label}{required && <span className="ml-0.5 text-brand">*</span>}</span>
      <div key={error ? `e-${error}` : 'ok'} className={error ? 'shake' : ''}>{children}</div>
      {error && <span className="mt-1.5 block text-[12.5px] font-medium text-brand">{error}</span>}
    </label>
  );
}
export const inputCls = (bad?: boolean) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-steel/60 focus:ring-4 ${bad ? 'border-brand/60 focus:ring-brand/10' : 'border-hair hover:border-ink/20 focus:border-ink/40 focus:ring-ink/5'}`;
