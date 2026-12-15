'use client';
import ResourcePage from '@/components/admin/ResourcePage';

export default function Page() {
  return <ResourcePage title="Departments" sub="The department master. Active departments are offered in the Department list when you add a job opening." noun="Department" sortable path="/admin/departments" module="masters" search toggleField="active"
    columns={[{ key: 'name', label: 'Department', render: (r) => <b>{r.name}</b> }, { key: 'description', label: 'Description' }, { key: 'sortOrder', label: 'Order' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Department name', required: true, placeholder: 'e.g. Production', help: 'Each name can be added only once.' },
      { key: 'sortOrder', label: 'Display order', type: 'number', placeholder: 'e.g. 1', help: 'Smaller numbers show first in the list.' },
      { key: 'description', label: 'Description (optional)', type: 'textarea', placeholder: 'e.g. CNC machining, heading and threading lines.' },
      { key: 'active', label: 'Active', type: 'toggle', help: 'Turn off to hide it from the job form without deleting it.' },
    ]} />;
}
