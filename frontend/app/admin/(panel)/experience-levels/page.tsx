'use client';
import ResourcePage from '@/components/admin/ResourcePage';

export default function Page() {
  return <ResourcePage title="Experience levels" sub="The experience master. Active values are offered in the Experience level list when you add a job opening." noun="Experience level" sortable path="/admin/experience-levels" module="masters" search toggleField="active"
    columns={[{ key: 'name', label: 'Experience level', render: (r) => <b>{r.name}</b> }, { key: 'description', label: 'Description' }, { key: 'sortOrder', label: 'Order' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Experience level', required: true, placeholder: 'e.g. 2 - 5 years', help: 'Each value can be added only once.' },
      { key: 'sortOrder', label: 'Display order', type: 'number', placeholder: 'e.g. 1', help: 'Smaller numbers show first in the list.' },
      { key: 'description', label: 'Description (optional)', type: 'textarea' },
      { key: 'active', label: 'Active', type: 'toggle', help: 'Turn off to hide it from the job form without deleting it.' },
    ]} />;
}
