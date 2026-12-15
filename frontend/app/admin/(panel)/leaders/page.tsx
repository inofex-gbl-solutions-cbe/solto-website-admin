'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { SITE_URL } from '@/lib/contentIcons';
const GROUPS: [string, string][] = [['LEADERSHIP', 'Leadership'], ['TEAM', 'Team']];
export default function Page() {
  return <ResourcePage title="Leadership & team" sub="People shown on the About page." noun="Person" path="/admin/leaders" module="content" search sortable toggleField="active"
    where={{ page: 'About', section: 'Leadership & team', url: `${SITE_URL}/about#leadership` }}
    columns={[{ key: 'name', label: 'Name', render: (r) => <b>{r.name}</b> }, { key: 'designation', label: 'Designation' }, { key: 'group', label: 'Group', render: (r) => (r.group === 'TEAM' ? 'Team' : 'Leadership') }]}
    defaults={{ active: true, group: 'LEADERSHIP', sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Full name', required: true },
      { key: 'designation', label: 'Designation', required: true, placeholder: 'e.g. Managing Director' },
      { key: 'group', label: 'Group', type: 'select', options: GROUPS },
      { key: 'linkedin', label: 'LinkedIn link (optional)' },
      { key: 'bio', label: 'Short bio', type: 'textarea', full: true },
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
