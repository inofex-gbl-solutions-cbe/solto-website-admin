'use client';
import ResourcePage from '@/components/admin/ResourcePage';

export default function Page() {
  return <ResourcePage title="Locations" sub="The location master. Active locations are offered in the Location list when you add a job opening." noun="Location" sortable path="/admin/locations" module="masters" search toggleField="active"
    columns={[{ key: 'name', label: 'Location', render: (r) => <b>{r.name}</b> }, { key: 'description', label: 'Description' }, { key: 'sortOrder', label: 'Order' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Location name', required: true, placeholder: 'e.g. Coimbatore, Tamil Nadu', help: 'Each name can be added only once.' },
      { key: 'sortOrder', label: 'Display order', type: 'number', placeholder: 'e.g. 1', help: 'Smaller numbers show first in the list.' },
      { key: 'description', label: 'Description (optional)', type: 'textarea' },
      { key: 'active', label: 'Active', type: 'toggle', help: 'Turn off to hide it from the job form without deleting it.' },
    ]} />;
}
