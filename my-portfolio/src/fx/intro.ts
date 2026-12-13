import { useSyncExternalStore } from 'react';

const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// The preloader plays once per browser session; the hero waits for it on that first view.
export const intro = {
  pending: !reduced && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('intro') !== '1',
  finish() {
    this.pending = false;
    sessionStorage.setItem('intro', '1');
  },
};

export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
