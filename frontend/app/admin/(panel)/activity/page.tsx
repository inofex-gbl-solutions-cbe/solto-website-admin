'use client';
import SimpleList from '@/components/admin/SimpleList';

export default function Activity() {
  return (
    <SimpleList title="Activity log" sub="Who changed what and when." path="/admin/activity" head={['When', 'User', 'Action', 'Record', 'IP']}
      row={(l) => (
        <tr key={l.id}><td className="td whitespace-nowrap">{new Date(l.createdAt).toLocaleString('en-IN')}</td><td className="td">{l.userName || '-'}</td><td className="td">{l.action}</td>
          <td className="td text-muted">{l.entity ? `${l.entity} #${l.entityId}` : '-'}</td><td className="td text-xs text-muted">{l.ip}</td></tr>
      )} />
  );
}
