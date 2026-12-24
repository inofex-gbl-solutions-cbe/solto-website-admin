'use client';
import { useState } from 'react';
import { adminApi } from './api';

/**
 * Unread tracking for enquiries and job applications. A row is unread while it is NEW and no admin has opened it
 * (readAt is null). Opening it marks it read on the server, refreshes the menu badge, and stops highlighting the row
 * at once (without reloading the list).
 */
export function useMarkRead(path: string) {
  const [read, setRead] = useState<Set<number>>(() => new Set());
  const isUnread = (r: any) => r?.status === 'NEW' && !r.readAt && !read.has(r.id);
  function markRead(r: any) {
    if (!isUnread(r)) return;
    setRead((s) => new Set(s).add(r.id));
    adminApi(`${path}/${r.id}/read`, { method: 'POST' })
      .then(() => window.dispatchEvent(new Event('badges-refresh')))
      .catch(() => setRead((s) => { const n = new Set(s); n.delete(r.id); return n; }));
  }
  return { isUnread, markRead };
}

/** Row classes for an unread row: tinted background and a brand-red bar on its left edge. */
export const unreadRow = 'bg-brand/[0.045] shadow-[inset_3px_0_0_var(--color-brand)] [&_.unread-name]:font-semibold';

/** Small "New" marker shown beside the name of an unread row. */
export function NewDot() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-brand" title="Not opened yet">
      <span className="h-1.5 w-1.5 rounded-full bg-brand" />New
    </span>
  );
}
