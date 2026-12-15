// Promise-based confirmation pop-up for the admin (replaces the browser's confirm() box).
export type ConfirmOpts = { title?: string; message: string; confirmText?: string; cancelText?: string; tone?: 'danger' | 'default' };

export function askConfirm(opts: ConfirmOpts): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  return new Promise((resolve) => {
    const ev = new CustomEvent('admin-confirm', { detail: { opts, resolve }, cancelable: true });
    // no host mounted (should not happen inside the admin shell): fall back to the browser box
    if (window.dispatchEvent(ev)) resolve(window.confirm(opts.message));
  });
}
