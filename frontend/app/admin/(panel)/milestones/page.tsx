'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="History milestones" sub="The company timeline on the About page." noun="Milestone" path="/admin/milestones" module="content" search sortable toggleField="active"
    where={{ page: 'About', section: 'Our journey', url: `${SITE_URL}/about-bgr#journey` }}
    columns={[{ key: 'year', label: 'Year', render: (r) => <b>{r.year}</b> }, { key: 'title', label: 'Milestone' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'year', label: 'Year', required: true, placeholder: 'e.g. 2019' },
      { key: 'title', label: 'Milestone', required: true },
      { key: 'description', label: 'Description', type: 'textarea', full: true },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
