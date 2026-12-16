'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { ICONS, SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="Product categories" sub="Groups of the product and equipment catalogue. Each product picks one of these." noun="Category" path="/admin/product-categories" module="content" search sortable toggleField="active"
    where={{ page: 'Products', section: 'Products menu, category tiles and product pages', url: `${SITE_URL}/products` }}
    columns={[{ key: 'name', label: 'Category', render: (r) => <b>{r.name}</b> }, { key: 'summary', label: 'Summary', render: (r) => <span className="line-clamp-2 max-w-md text-slate-500">{r.summary}</span> }]}
    defaults={{ active: true, icon: 'Boxes', sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Category name', required: true, placeholder: 'e.g. Concrete Equipment' },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'summary', label: 'Short description', type: 'textarea', full: true },
      { key: 'image', label: 'Image (optional)', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
