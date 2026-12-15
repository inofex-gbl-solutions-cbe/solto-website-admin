'use client';
import { useEffect, useRef } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Heading2, Link2, Eraser, Undo2, Redo2 } from 'lucide-react';
import { sanitizeHtml, looksLikeHtml } from '@/lib/html';

type Cmd = { icon: any; title: string; run: () => void };

/** Small WYSIWYG editor (bold, italic, underline, headings, lists, link). Emits sanitized HTML. */
export default function RichText({ value, onChange, rows = 8 }: { value?: string; onChange: (html: string) => void; rows?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<string>('');

  // push external value into the editor only when it differs from what the user just typed (keeps the caret stable)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const v = value || '';
    if (v === last.current) return;
    el.innerHTML = looksLikeHtml(v) ? sanitizeHtml(v) : v.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!)).replace(/\n/g, '<br>');
    last.current = v;
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const clean = sanitizeHtml(el.innerHTML);
    last.current = clean;
    onChange(clean);
  };
  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };

  const cmds: (Cmd | 'sep')[] = [
    { icon: Bold, title: 'Bold', run: () => exec('bold') },
    { icon: Italic, title: 'Italic', run: () => exec('italic') },
    { icon: Underline, title: 'Underline', run: () => exec('underline') },
    'sep',
    { icon: Heading2, title: 'Heading', run: () => exec('formatBlock', 'H3') },
    { icon: List, title: 'Bullet list', run: () => exec('insertUnorderedList') },
    { icon: ListOrdered, title: 'Numbered list', run: () => exec('insertOrderedList') },
    'sep',
    { icon: Link2, title: 'Link', run: () => { const u = window.prompt('Link URL (https://…)'); if (u) exec('createLink', u); } },
    { icon: Eraser, title: 'Clear formatting', run: () => { exec('removeFormat'); exec('formatBlock', 'P'); } },
    'sep',
    { icon: Undo2, title: 'Undo', run: () => exec('undo') },
    { icon: Redo2, title: 'Redo', run: () => exec('redo') },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white focus-within:ring-2 focus-within:ring-black/10">
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-gray-50 px-2 py-1.5">
        {cmds.map((c, i) => c === 'sep'
          ? <span key={i} className="mx-1 h-5 w-px bg-gray-300" />
          : <button key={c.title} type="button" title={c.title} aria-label={c.title} onMouseDown={(e) => e.preventDefault()} onClick={c.run}
              className="grid h-8 w-8 place-items-center rounded text-gray-700 hover:bg-gray-200"><c.icon size={16} /></button>)}
      </div>
      <div ref={ref} contentEditable suppressContentEditableWarning onInput={emit} onBlur={emit}
        onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }}
        className="rt-body px-3 py-2 text-sm outline-none" style={{ minHeight: `${rows * 1.5}rem` }} />
      <style>{`.rt-body ul{list-style:disc;padding-left:1.4rem;margin:.4rem 0}.rt-body ol{list-style:decimal;padding-left:1.4rem;margin:.4rem 0}.rt-body h3{font-size:1.05rem;font-weight:700;margin:.6rem 0 .3rem}.rt-body a{color:#2563eb;text-decoration:underline}.rt-body p{margin:.3rem 0}`}</style>
    </div>
  );
}
