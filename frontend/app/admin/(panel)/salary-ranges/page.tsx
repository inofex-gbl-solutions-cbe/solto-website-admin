'use client';
import ResourcePage from '@/components/admin/ResourcePage';

export default function Page() {
  return <ResourcePage title="Salary ranges" sub="The salary range master. Active values are offered in the Salary range list when you add a job opening." noun="Salary range" sortable path="/admin/salary-ranges" module="masters" search toggleField="active"
    columns={[{ key: 'name', label: 'Salary range', render: (r) => <b>{r.name}</b> }, { key: 'description', label: 'Description' }, { key: 'sortOrder', label: 'Order' }]}
    defaults={{ active: true, sortOrder: 1 }}
    fields={[
      { key: 'name', label: 'Salary range', required: true, placeholder: 'e.g. ₹3 - 5 LPA', help: 'Each value can be added only once.' },
      { key: 'sortOrder', label: 'Display order', type: 'number', placeholder: 'e.g. 1', help: 'Smaller numbers show first in the list.' },
      { key: 'description', label: 'Description (optional)', type: 'textarea' },
      { key: 'active', label: 'Active', type: 'toggle', help: 'Turn off to hide it from the job form without deleting it.' },
    ]} />;
}
