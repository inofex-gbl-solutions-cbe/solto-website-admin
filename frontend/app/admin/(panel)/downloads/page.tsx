'use client';
import { FileText } from 'lucide-react';
import ResourcePage from '@/components/admin/ResourcePage';
import { img } from '@/lib/api';
import { SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="Brochures & downloads" sub="Company brochures and product catalogues (PDF) visitors can download from the website." noun="Download" path="/admin/downloads" module="content" search sortable toggleField="active"
    where={{ page: 'Downloads', section: 'Brochure and catalogue list', url: `${SITE_URL}/downloads` }}
    columns={[
      { key: 'title', label: 'Title', render: (r) => <b>{r.title}</b> },
      { key: 'category', label: 'Category' },
      { key: 'file', label: 'File', render: (r) => r.file ? <a className="inline-flex items-center gap-1.5 text-sm underline decoration-gray-300 underline-offset-2" href={img(r.file)} target="_blank" rel="noreferrer"><FileText size={14} className="text-red-600" /> Open PDF</a> : <span className="text-xs text-amber-700">No file yet</span> },
    ]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'title', label: 'Title', required: true, placeholder: 'e.g. Company Brochure 2026' },
      { key: 'category', label: 'Category', source: { path: '/admin/product-categories', label: 'name', manage: '/admin/product-categories', noun: 'category' }, help: 'Optional. Leave empty for a company-wide brochure.' },
      { key: 'summary', label: 'Short description', type: 'textarea', full: true },
      { key: 'file', label: 'PDF file', type: 'file', required: true, full: true },
      { key: 'cover', label: 'Cover image (optional)', type: 'image' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'active', label: 'Show on website', type: 'toggle' },
    ]} />;
}
