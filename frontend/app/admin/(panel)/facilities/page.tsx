'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="Facilities & infrastructure" sub="Facilities shown on the About and Quality pages." noun="Facility" path="/admin/facilities" module="content" search sortable toggleField="active"
    where={{ page: 'About', section: 'Infrastructure', url: `${SITE_URL}/about-bgr#infrastructure` }}
    columns={[{ key: 'name', label: 'Facility', render: (r) => <b>{r.name}</b> }, { key: 'summary', label: 'Summary', render: (r) => <span className="line-clamp-2 max-w-md text-slate-500">{r.summary}</span> }]}
    defaults={{ active: true, specs: [], sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Facility name', required: true },
      { key: 'summary', label: 'Description', type: 'textarea', required: true, full: true },
      { key: 'specs', label: 'Equipment / key points', type: 'tags', full: true },
      { key: 'image', label: 'Photo', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
