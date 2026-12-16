"""
Builds the starter PDFs for Website content > Brochures & downloads from a website's live content:
  <out>/company-brochure.pdf   (profile, strengths, capabilities, facilities, industries, quality, contact)
  <out>/product-catalogue.pdf  (every published product, grouped by category, with specifications)

Usage (needs reportlab):
  python scripts/make-downloads.py <site-key|main> <out-dir> <accent-hex>
  python scripts/make-downloads.py construction assets/downloads/construction "#d9520b"
  python scripts/make-downloads.py main assets/downloads/main "#d32a1b"

The backend adds these files once per workspace on start (seed-samples.ts > ensureSampleDownloads).
Re-run this after the products change, then replace the files in the admin.
"""
import io, json, os, sys, urllib.request
from datetime import date
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Table, TableStyle,
                                KeepTogether, NextPageTemplate, PageBreak)

API = 'https://solto-website-admin.onrender.com/api/public'
site, out, accent = sys.argv[1], sys.argv[2], colors.HexColor(sys.argv[3] if len(sys.argv) > 3 else '#1d4ed8')
q = '' if site == 'main' else f'?site={site}'


def get(path):
    with urllib.request.urlopen(API + path + q, timeout=120) as r:
        return json.loads(r.read().decode('utf-8'))


def image(url):
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            data = r.read()
        try:  # keep the PDF small: a logo never needs more than ~600 px
            from PIL import Image
            im = Image.open(io.BytesIO(data)); im.thumbnail((600, 600))
            buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); data = buf.getvalue()
        except Exception:
            pass
        return ImageReader(io.BytesIO(data))
    except Exception:
        return None


c, w = get('/content'), get('/website-settings')
name = w.get('companyName') or 'Company'
p, contact = c['profile'], c['contact']
logo = image(w['logo']) if w.get('logo') else None
INK, STEEL, MIST, HAIR = colors.HexColor('#16181c'), colors.HexColor('#5b616e'), colors.HexColor('#f3f4f6'), colors.HexColor('#e5e7eb')
W, H = A4
M = 18 * mm

S = {
    'h1': ParagraphStyle('h1', fontName='Helvetica-Bold', fontSize=20, leading=25, textColor=INK, spaceAfter=4),
    'eyebrow': ParagraphStyle('eb', fontName='Helvetica-Bold', fontSize=8.5, leading=11, textColor=accent, spaceAfter=3),
    'h2': ParagraphStyle('h2', fontName='Helvetica-Bold', fontSize=12.5, leading=16, textColor=INK, spaceAfter=3),
    'body': ParagraphStyle('b', fontName='Helvetica', fontSize=9.6, leading=14, textColor=STEEL),
    'lead': ParagraphStyle('l', fontName='Helvetica', fontSize=11, leading=16.5, textColor=STEEL),
    'small': ParagraphStyle('s', fontName='Helvetica', fontSize=8.6, leading=12, textColor=STEEL),
    'cell': ParagraphStyle('c', fontName='Helvetica', fontSize=8.8, leading=12, textColor=INK),
    'cellb': ParagraphStyle('cb', fontName='Helvetica-Bold', fontSize=8.8, leading=12, textColor=INK),
    'stat': ParagraphStyle('st', fontName='Helvetica-Bold', fontSize=15, leading=18, textColor=accent),
}
esc = lambda t: (t or '').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
pair = lambda line: [x.strip() for x in (line.split('|', 1) + [''])[:2]]


def section(eyebrow, title, intro=None):
    out = [Spacer(1, 6 * mm), Paragraph(esc(eyebrow).upper(), S['eyebrow']), Paragraph(esc(title), S['h1'])]
    if intro: out.append(Paragraph(esc(intro), S['body']))
    out.append(Spacer(1, 4 * mm))
    return out


def cards(items, cols=2):
    """items: list of (title, text, [bullets]) shown as a grid of light cards, edge to edge with the text."""
    gap = 4 * mm
    cw = (W - 2 * M - (cols - 1) * gap) / cols
    cells = []
    for t, txt, bullets in items:
        inner = [Paragraph(esc(t), S['h2'])]
        if txt: inner.append(Paragraph(esc(txt), S['body']))
        for b in bullets or []:
            inner.append(Paragraph(f'<font color="#{accent.hexval()[2:]}">&#8226;</font>&nbsp; {esc(b)}', S['small']))
        cells.append(inner)
    out = []
    for i in range(0, len(cells), cols):
        r = cells[i:i + cols]; r += [''] * (cols - len(r))
        row, widths = [], []
        for j, x in enumerate(r):
            if j: row.append(''); widths.append(gap)
            row.append(x); widths.append(cw)
        t = Table([row], colWidths=widths, hAlign='LEFT')
        t.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 10), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
                               ('TOPPADDING', (0, 0), (-1, -1), 9), ('BOTTOMPADDING', (0, 0), (-1, -1), 10)] +
                              [('BACKGROUND', (2 * j, 0), (2 * j, 0), MIST) for j, x in enumerate(r) if x]))
        out += [t, Spacer(1, gap)]
    return out


def part(head, body):
    """A section heading kept on the same page as the start of its content."""
    return [KeepTogether(head + body[:2])] + body[2:]


def contact_block():
    rows = [[Paragraph('Address', S['cellb']), Paragraph(esc(contact.get('address')), S['cell'])]] if contact.get('address') else []
    for label, key in (('Email', 'email'), ('Phone', 'phone'), ('WhatsApp', 'whatsapp')):
        if contact.get(key): rows.append([Paragraph(label, S['cellb']), Paragraph(esc(contact[key]), S['cell'])])
    if not rows: return []
    t = Table(rows, colWidths=[32 * mm, W - 2 * M - 32 * mm], hAlign='LEFT')
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.5, HAIR), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6), ('LEFTPADDING', (0, 0), (-1, -1), 0)]))
    return [t]


def build(file, doc_title, cover_text, story):
    def cover(cv, _doc):
        cv.saveState()
        cv.setFillColor(INK); cv.rect(0, 0, W, H, stroke=0, fill=1)
        cv.setFillColor(accent); cv.rect(0, H * 0.36, 9 * mm, H * 0.3, stroke=0, fill=1)
        if logo:
            iw, ih = logo.getSize(); h = 22 * mm; wd = min(70 * mm, h * iw / ih)
            cv.setFillColor(colors.white); cv.roundRect(M - 4 * mm, H - M - h - 4 * mm, wd + 8 * mm, h + 8 * mm, 4 * mm, stroke=0, fill=1)
            cv.drawImage(logo, M, H - M - h, wd, h, preserveAspectRatio=True, mask='auto')
        cv.setFillColor(colors.HexColor('#9ca3af')); cv.setFont('Helvetica-Bold', 10)
        cv.drawString(M + 6 * mm, H * 0.62, name.upper())
        cv.setFillColor(colors.white); cv.setFont('Helvetica-Bold', 34)
        y = H * 0.62 - 16 * mm
        for line in doc_title.split('\n'):
            cv.drawString(M + 6 * mm, y, line); y -= 13 * mm
        para = Paragraph(esc(cover_text), ParagraphStyle('cv', parent=S['lead'], textColor=colors.HexColor('#d1d5db')))
        _, ph = para.wrap(W - 2 * M - 30 * mm, 60 * mm); para.drawOn(cv, M + 6 * mm, y - ph - 2 * mm)
        cv.setFillColor(colors.HexColor('#9ca3af')); cv.setFont('Helvetica', 9)
        foot = '   ·   '.join(x for x in (contact.get('email'), contact.get('phone')) if x)
        cv.drawString(M, M, foot); cv.drawRightString(W - M, M, f'Edition {date.today():%B %Y}')
        cv.restoreState()

    def page(cv, doc):
        cv.saveState()
        cv.setFillColor(accent); cv.rect(0, H - 4 * mm, W, 4 * mm, stroke=0, fill=1)
        cv.setFont('Helvetica-Bold', 8.5); cv.setFillColor(INK); cv.drawString(M, H - 12 * mm, name)
        cv.setFont('Helvetica', 8.5); cv.setFillColor(STEEL); cv.drawRightString(W - M, H - 12 * mm, doc_title.replace('\n', ' '))
        cv.setStrokeColor(HAIR); cv.line(M, 14 * mm, W - M, 14 * mm)
        cv.drawString(M, 9 * mm, contact.get('email') or ''); cv.drawRightString(W - M, 9 * mm, str(doc.page - 1))
        cv.restoreState()

    os.makedirs(out, exist_ok=True)
    doc = BaseDocTemplate(os.path.join(out, file), pagesize=A4, title=f'{name} – {doc_title.replace(chr(10), " ")}', author=name)
    doc.addPageTemplates([PageTemplate('cover', [Frame(0, 0, W, H)], onPage=cover),
                          PageTemplate('page', [Frame(M, 18 * mm, W - 2 * M, H - 36 * mm)], onPage=page)])
    doc.build([NextPageTemplate('page'), PageBreak()] + story)
    print('wrote', os.path.join(out, file))


# ---------------- Company brochure ----------------
b = []
b += section('About us', p.get('heroTitle') or name)
for t in (p.get('overview'), p.get('history')):
    if t: b += [Paragraph(esc(t), S['lead']), Spacer(1, 3 * mm)]
stats = [pair(s) for s in p.get('stats') or []]
if stats:
    cw = (W - 2 * M) / len(stats)
    t = Table([[Paragraph(esc(a), S['stat']) for a, _ in stats], [Paragraph(esc(x), S['small']) for _, x in stats]], colWidths=[cw] * len(stats))
    t.setStyle(TableStyle([('LINEABOVE', (0, 0), (-1, 0), 1.2, accent), ('TOPPADDING', (0, 0), (-1, 0), 8), ('LEFTPADDING', (0, 0), (-1, -1), 0)]))
    b += [Spacer(1, 3 * mm), t]
vm = [(k, p.get(k.lower()), []) for k in ('Vision', 'Mission') if p.get(k.lower())]
if vm: b += [Spacer(1, 4 * mm)] + cards(vm)
if p.get('values'): b += part(section('Why choose us', 'What we stand for'), cards([(a, x, []) for a, x in map(pair, p['values'])]))
if c.get('capabilities'): b += part(section('Capabilities', 'What we do'), cards([(x['title'], x.get('summary'), x.get('highlights')) for x in c['capabilities']]))
services = [o for o in c.get('offerings', []) if o['kind'] == 'SERVICE']
if services: b += part(section('Services', 'How we support you'), cards([(o['title'], o.get('summary'), o.get('highlights')) for o in services], 3))
if c.get('facilities'):
    b += part(section('Infrastructure', 'Our facilities'), cards([(f['name'], f.get('summary'), [' – '.join(x for x in pair(s) if x) for s in f.get('specs') or []]) for f in c['facilities']]))
if c.get('industries'): b += part(section('Industries', 'Where our products are used'), cards([(i['name'], i.get('summary'), []) for i in c['industries']], 3))
if p.get('qualityPolicy') or p.get('qualityPoints'):
    pts = p.get('qualityPoints') or []
    b += part(section('Quality', 'Our commitment to quality', p.get('qualityPolicy')), cards([(x, '', []) for x in pts], 3))
b += part(section('Contact', 'Talk to us', 'For prices, availability, bulk orders or dealer enquiries, contact our team.'), contact_block())
build('company-brochure.pdf', 'Company\nBrochure', p.get('overview') or p.get('tagline') or '', b)

# ---------------- Product catalogue ----------------
products = [o for o in c.get('offerings', []) if o['kind'] == 'PRODUCT']
cats = [x['name'] for x in c.get('productCategories', [])]
cats += sorted({o.get('category') or 'Other products' for o in products} - set(cats))
k = []
# contents
rows = [[Paragraph(esc(cat), S['cellb']), Paragraph(esc(', '.join(o['title'] for o in products if (o.get('category') or 'Other products') == cat)), S['cell'])]
        for cat in cats if any((o.get('category') or 'Other products') == cat for o in products)]
k += section('Catalogue', 'Product range', f'{len(products)} products in {len(rows)} categories. Specifications are typical; contact us for the exact model, capacity and price for your requirement.')
if rows:
    t = Table(rows, colWidths=[55 * mm, W - 2 * M - 55 * mm])
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.5, HAIR), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 6),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 6), ('LEFTPADDING', (0, 0), (-1, -1), 0)]))
    k.append(t)
summaries = {x['name']: x.get('summary') for x in c.get('productCategories', [])}
for cat in cats:
    items = [o for o in products if (o.get('category') or 'Other products') == cat]
    if not items: continue
    head = section('Category', cat, summaries.get(cat))
    first = True
    for o in items:
        blk = [Paragraph(esc(o['title']) + (f' <font size="9" color="#5b616e">· Model {esc(o["model"])}</font>' if o.get('model') else ''), S['h2'])]
        if o.get('summary'): blk.append(Paragraph(esc(o['summary']), S['body']))
        specs = [pair(s) for s in o.get('specs') or []]
        if specs:
            t = Table([[Paragraph(esc(a), S['cellb']), Paragraph(esc(x), S['cell'])] for a, x in specs], colWidths=[50 * mm, W - 2 * M - 50 * mm])
            t.setStyle(TableStyle([('ROWBACKGROUNDS', (0, 0), (-1, -1), [MIST, colors.white]), ('TOPPADDING', (0, 0), (-1, -1), 4),
                                   ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('LEFTPADDING', (0, 0), (-1, -1), 6)]))
            blk += [Spacer(1, 2 * mm), t]
        extra = [(l, o.get(f)) for l, f in (('Applications', 'applications'), ('Benefits', 'benefits')) if o.get(f)]
        for l, v in extra: blk.append(Paragraph(f'<b>{l}:</b> {esc(", ".join(v))}', S['small']))
        blk.append(Spacer(1, 6 * mm))
        k.append(KeepTogether((head if first else []) + blk))
        first = False
k += part(section('Enquiries', 'Request a quotation', 'Send us the product, quantity and delivery location and we will reply with price and availability.'), contact_block())
build('product-catalogue.pdf', 'Product\nCatalogue', p.get('tagline') or '', k)
