'use client';

import { useSyncExternalStore } from 'react';

/** Full 3D board only on wide, hover-capable screens; everything else gets the 3D macropad. */
export const DESKTOP_QUERY = '(min-width: 1024px) and (hover: hover)';

/** True when three.js may run at all: no saveData, WebGL2 present. */
export function webglOK(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const subscribe = (fn: () => void) => {
  const mq = matchMedia(DESKTOP_QUERY);
  mq.addEventListener('change', fn);
  return () => mq.removeEventListener('change', fn);
};
/** Live viewport class (switches without a reload); false on the server and first client pass. */
export const useDesktop = () =>
  useSyncExternalStore(subscribe, () => matchMedia(DESKTOP_QUERY).matches, () => false);
