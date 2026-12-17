'use client';

import { useSyncExternalStore } from 'react';

/** The viewports that get the bottom tab bar instead of the top-bar links (mirrors chrome.module.css). */
const QUERY = '(max-width: 1023px), (hover: none) and (pointer: coarse)';

export const isCompact = () => typeof matchMedia !== 'undefined' && matchMedia(QUERY).matches;

function subscribe(cb: () => void) {
  const mq = matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

export const useCompact = () => useSyncExternalStore(subscribe, isCompact, () => false);
