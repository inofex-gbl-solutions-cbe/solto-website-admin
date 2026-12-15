// Tiny allow-list HTML sanitizer for admin-authored rich text (job descriptions).
// Only basic formatting tags survive; every attribute is dropped except a safe href on <a>.
const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'P', 'BR', 'H2', 'H3', 'H4', 'A', 'DIV', 'SPAN']);
const RENAME: Record<string, string> = { DIV: 'P', SPAN: '' };

export function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined' || !html) return '';
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return (node.textContent || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const inner = Array.from(el.childNodes).map(walk).join('');
    const tag = el.tagName;
    if (!ALLOWED.has(tag)) return inner; // unwrap unknown tags (script/style content is dropped below)
    if (tag === 'SCRIPT' || tag === 'STYLE') return '';
    if (tag === 'BR') return '<br>';
    if (tag === 'A') {
      const href = (el.getAttribute('href') || '').trim();
      return /^(https?:|mailto:|tel:)/i.test(href) ? `<a href="${href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${inner}</a>` : inner;
    }
    const out = tag in RENAME ? RENAME[tag] : tag.toLowerCase();
    return out ? `<${out}>${inner}</${out}>` : inner;
  };
  return Array.from(doc.body.childNodes).map(walk).join('');
}

/** True when the HTML has no visible text (e.g. "<p><br></p>"). */
export function htmlIsEmpty(html?: string | null) {
  if (!html) return true;
  return !(html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim());
}

/** Old plain-text descriptions have no tags; keep their line breaks. */
export function looksLikeHtml(s: string) { return /<[a-z][\s\S]*>/i.test(s); }
