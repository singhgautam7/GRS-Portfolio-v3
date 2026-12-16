'use client';

import { useState } from 'react';
import s from './chrome.module.css';

/** Ink pill for confirmations ("Email copied"). Announced politely; slides in and out. */
export function Toast({ message }: { message: string | null }) {
  // Keep the last text mounted so the exit transition has something to show.
  const [last, setLast] = useState(message);
  if (message && message !== last) setLast(message);
  return (
    <div role="status" aria-live="polite">
      {last && (
        <div className={s.toast} data-open={!!message}>
          {message ?? last}
        </div>
      )}
    </div>
  );
}
