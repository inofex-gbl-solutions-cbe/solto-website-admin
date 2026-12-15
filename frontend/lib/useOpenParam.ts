'use client';
import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { adminApi } from './api';
import { toast } from './toast';

/** Opens one record from ?open=<id> (notification links), then drops the parameter from the address. */
export function useOpenParam(path: string, onOpen: (row: any) => void) {
  const id = useSearchParams().get('open');
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!id) return;
    adminApi(`${path}/${encodeURIComponent(id)}`)
      .then(onOpen)
      .catch((e) => toast('error', e.message || 'Could not open it'))
      .finally(() => router.replace(pathname));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}
