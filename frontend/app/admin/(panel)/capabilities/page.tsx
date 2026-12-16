'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { ICONS, SITE_URL } from '@/lib/contentIcons';
const CATS: [string, string][] = [['Defence & Aerospace', 'Defence & Aerospace'], ['Engineering', 'Engineering services'], ['Manufacturing', 'Manufacturing'], ['Automation', 'Automation & SPM']];
export default function Page() {
  return <ResourcePage title="Capabilities" sub="Defence & aerospace, engineering services, manufacturing, automation, jigs & fixtures and special purpose machines." noun="Capability" path="/admin/capabilities" module="content" search sortable toggleField="active"
    where={{ page: 'About', section: 'What we do (also the Manufacturing menu)', url: `${SITE_URL}/about-bgr#capabilities` }}
    filterKey="category" filterOptions={CATS}
    columns={[{ key: 'title', label: 'Capability', render: (r) => <b>{r.title}</b> }, { key: 'category', label: 'Category' }, { key: 'summary', label: 'Summary', render: (r) => <span className="line-clamp-2 max-w-md text-slate-500">{r.summary}</span> }]}
    defaults={{ active: true, category: 'Engineering', icon: 'Cog', highlights: [], sortOrder: 1 }}
    steps={[{ title: 'Basics', hint: 'Name, group and the short line on the card.', keys: ['title', 'category', 'icon', 'summary'] }, { title: 'Detail page', hint: 'What the detail page says.', keys: ['body', 'highlights', 'image'] }, { title: 'Display', hint: 'Order and visibility.', keys: ['sortOrder', 'active'] }]}
    fields={[
      { key: 'title', label: 'Title', required: true, placeholder: 'e.g. Special Purpose Machines' },
      { key: 'category', label: 'Category', type: 'select', required: true, options: CATS },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'summary', label: 'Short summary (card)', type: 'textarea', required: true, full: true },
      { key: 'body', label: 'Detail page text', type: 'richtext', full: true },
      { key: 'highlights', label: 'Key points', type: 'tags', full: true, placeholder: 'Comma separated, e.g. PLC control, Robotic cells' },
      { key: 'image', label: 'Image (optional)', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
