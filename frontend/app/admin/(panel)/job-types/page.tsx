'use client';
import ResourcePage from '@/components/admin/ResourcePage';

export default function Page() {
  return <ResourcePage title="Job types" sub="The job type master. Active types are offered in the Job type list when you add a job opening." noun="Job type" sortable path="/admin/job-types" module="masters" search toggleField="active"
    columns={[{ key: 'name', label: 'Job type', render: (r) => <b>{r.name}</b> }, { key: 'description', label: 'Description' }, { key: 'sortOrder', label: 'Order' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Job type name', required: true, placeholder: 'e.g. Full-time', help: 'Each name can be added only once.' },
      { key: 'sortOrder', label: 'Display order', type: 'number', placeholder: 'e.g. 1', help: 'Smaller numbers show first in the list.' },
      { key: 'description', label: 'Description (optional)', type: 'textarea' },
      { key: 'active', label: 'Active', type: 'toggle', help: 'Turn off to hide it from the job form without deleting it.' },
    ]} />;
}
