'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { ICONS, SITE_URL } from '@/lib/contentIcons';
const KINDS: [string, string][] = [['PRODUCT', 'Product'], ['SERVICE', 'Service']];
export default function Page() {
  return <ResourcePage title="Products & services" sub="What Solto supplies and the services it offers." noun="Item" path="/admin/offerings" module="content" search sortable toggleField="active"
    where={{ page: 'Products & Services', section: 'Product and service cards', url: `${SITE_URL}/products-services` }}
    filterKey="kind" filterOptions={KINDS}
    columns={[{ key: 'title', label: 'Title', render: (r) => <b>{r.title}</b> }, { key: 'kind', label: 'Type', render: (r) => <span className="pill bg-slate-100 text-slate-600">{r.kind === 'PRODUCT' ? 'Product' : 'Service'}</span> }, { key: 'summary', label: 'Summary', render: (r) => <span className="line-clamp-2 max-w-md text-slate-500">{r.summary}</span> }]}
    defaults={{ active: true, kind: 'SERVICE', icon: 'Cog', highlights: [], sortOrder: 1 }}
    fields={[
      { key: 'kind', label: 'Type', type: 'select', required: true, options: KINDS },
      { key: 'title', label: 'Title', required: true, placeholder: 'e.g. Reverse Engineering' },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'summary', label: 'Short description', type: 'textarea', required: true, full: true },
      { key: 'highlights', label: 'Key points (optional)', type: 'tags', full: true },
      { key: 'image', label: 'Image (optional)', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
