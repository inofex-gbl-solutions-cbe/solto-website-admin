'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { img } from '@/lib/api';
import { Package } from 'lucide-react';
import { ICONS, SITE_URL } from '@/lib/contentIcons';
const KINDS: [string, string][] = [['PRODUCT', 'Product / equipment'], ['SERVICE', 'Service']];
const isService = (f: any) => f.kind === 'SERVICE';
export default function Page() {
  return <ResourcePage title="Products & services" sub="The product and equipment catalogue (with photos and technical specifications) and the services offered." noun="Item" path="/admin/offerings" module="content" search sortable toggleField="active"
    where={{ page: 'Products', section: 'Products menu, catalogue, product pages and services', url: `${SITE_URL}/products` }}
    filterKey="kind" filterOptions={KINDS}
    columns={[
      { key: 'title', label: 'Title', render: (r) => <span className="flex items-center gap-3">{r.image ? <img src={img(r.image)} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span title="No photo yet: add one in Edit > Photos & media" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-300 ring-1 ring-slate-900/[0.05]"><Package size={18} strokeWidth={1.6} /></span>}<span><b>{r.title}</b>{r.model && <span className="block text-xs text-muted">{r.model}</span>}</span></span> },
      { key: 'kind', label: 'Type', render: (r) => <span className="pill bg-slate-100 text-slate-600">{r.kind === 'PRODUCT' ? 'Product' : 'Service'}</span> },
      { key: 'category', label: 'Category', render: (r) => r.category || '-' },
      { key: 'featured', label: 'Featured', render: (r) => (r.featured ? <span className="pill bg-amber-50 text-amber-700">Featured</span> : '-') },
    ]}
    defaults={{ active: true, kind: 'PRODUCT', icon: 'Boxes', highlights: [], gallery: [], specs: [], applications: [], benefits: [], featured: false, sortOrder: 1 }}
    steps={[
      { title: 'Basics', hint: 'What it is and where it belongs.', keys: ['kind', 'title', 'model', 'category', 'icon', 'summary', 'body'] },
      { title: 'Photos & media', hint: 'Main photo, gallery, demo video and brochure.', keys: ['image', 'gallery', 'videoUrl', 'brochure'] },
      { title: 'Specifications', hint: 'Technical specifications, applications, benefits and key points.', keys: ['specs', 'applications', 'benefits', 'highlights'] },
      { title: 'Publish', hint: 'Where and in which order it shows.', keys: ['featured', 'sortOrder', 'active'] },
    ]}
    fields={[
      { key: 'kind', label: 'Type', type: 'select', required: true, options: KINDS },
      { key: 'title', label: 'Name', required: true, placeholder: 'e.g. Concrete Mixer 500 L' },
      { key: 'model', label: 'Model / code (optional)', placeholder: 'e.g. CM-500D', hideWhen: isService },
      { key: 'category', label: 'Category', source: { path: '/admin/product-categories', label: 'name', manage: '/admin/product-categories', noun: 'category' }, hideWhen: isService },
      { key: 'icon', label: 'Icon (used when there is no photo)', type: 'select', options: ICONS },
      { key: 'summary', label: 'Short description', type: 'textarea', required: true, full: true },
      { key: 'body', label: 'Full description (optional)', type: 'richtext', full: true, hideWhen: isService },
      { key: 'image', label: 'Main photo', type: 'image' },
      { key: 'gallery', label: 'More photos', type: 'images', hideWhen: isService },
      { key: 'videoUrl', label: 'Demo video link (YouTube or MP4, optional)', full: true, placeholder: 'https://youtu.be/…', hideWhen: isService },
      { key: 'brochure', label: 'Brochure / spec sheet (PDF, optional)', type: 'file', full: true, hideWhen: isService },
      { key: 'specs', label: 'Technical specifications', type: 'lines', full: true, placeholder: 'One per line as  Label | Value\nCapacity | 500 L\nPower | 7.5 HP diesel\nWeight | 850 kg', help: 'One specification per line: the label, a | and the value.', hideWhen: isService },
      { key: 'applications', label: 'Applications', type: 'lines', full: true, placeholder: 'One per line\nSlabs and foundations\nRoad works', hideWhen: isService },
      { key: 'benefits', label: 'Benefits', type: 'lines', full: true, placeholder: 'One per line\nFaster cycle times\nLow fuel use', hideWhen: isService },
      { key: 'highlights', label: 'Key points (optional)', type: 'tags', full: true },
      { key: 'featured', label: 'Feature on the home page', type: 'toggle' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
