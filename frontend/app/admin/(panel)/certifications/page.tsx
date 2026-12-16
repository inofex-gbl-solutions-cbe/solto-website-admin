'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { SITE_URL } from '@/lib/contentIcons';
import { dt } from '@/lib/api';
const KINDS: [string, string][] = [['CERTIFICATION', 'Certification'], ['APPROVAL', 'Approval / registration'], ['COMPLIANCE', 'Compliance information']];
export default function Page() {
  return <ResourcePage title="Certifications & compliance" sub="Quality certifications, approvals and compliance information. Only entries switched to Published (approved for publication) appear on the website." noun="Entry" path="/admin/certifications" module="content" search sortable toggleField="published"
    where={{ page: 'About', section: 'Quality & certifications', url: `${SITE_URL}/about-bgr#quality` }}
    filterKey="kind" filterOptions={KINDS}
    columns={[{ key: 'name', label: 'Name', render: (r) => <b>{r.name}</b> }, { key: 'kind', label: 'Type', render: (r) => KINDS.find(([k]) => k === r.kind)?.[1] }, { key: 'issuer', label: 'Issued by' }, { key: 'validTill', label: 'Valid till', render: (r) => (r.validTill ? dt(r.validTill) : '-') }]}
    defaults={{ published: false, kind: 'CERTIFICATION', sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Name', required: true, placeholder: 'e.g. ISO 9001:2015' },
      { key: 'kind', label: 'Type', type: 'select', options: KINDS },
      { key: 'issuer', label: 'Issued by' },
      { key: 'certNo', label: 'Certificate / registration no.' },
      { key: 'validTill', label: 'Valid till', type: 'date' },
      { key: 'scope', label: 'Scope / details', type: 'textarea', full: true },
      { key: 'image', label: 'Certificate image or logo', type: 'image' },
      { key: 'published', label: 'Published (approved for publication)', type: 'toggle' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
    ]} />;
}
