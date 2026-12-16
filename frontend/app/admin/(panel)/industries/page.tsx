'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { ICONS, SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="Industries served" sub="Sectors Solto works with, shown on the home page and the Industries page." noun="Industry" path="/admin/industries" module="content" search sortable toggleField="active"
    where={{ page: 'About', section: 'Industries we serve', url: `${SITE_URL}/about-bgr#industries` }}
    columns={[{ key: 'name', label: 'Industry', render: (r) => <b>{r.name}</b> }, { key: 'summary', label: 'Summary', render: (r) => <span className="line-clamp-2 max-w-md text-slate-500">{r.summary}</span> }]}
    defaults={{ active: true, icon: 'Factory', sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Industry name', required: true, placeholder: 'e.g. Defence' },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'summary', label: 'Short description', type: 'textarea', required: true, full: true },
      { key: 'image', label: 'Image (optional)', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
