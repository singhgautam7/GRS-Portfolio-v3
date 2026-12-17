'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Check } from 'lucide-react';
import { getInput } from '@/input';
import type { SortOption } from '@/lib/filters/types';
import s from './filters.module.css';

/** Icon button + popover for choosing the sort (mobile). Animates open and closed. */
export function SortMenu<T>({
  sorts,
  active,
  onSort,
}: {
  sorts: SortOption<T>[];
  active: string;
  onSort: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    const offEscape = getInput().handle('escape', () => setOpen(false));
    return () => {
      document.removeEventListener('pointerdown', onDown);
      offEscape();
    };
  }, [open]);

  return (
    <div className={s.menuAnchor} ref={ref}>
      <button
        type="button"
        className={`${s.key} ${s.square}`}
        onClick={() => setOpen((o) => !o)}
        aria-label="Sort"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <ArrowUpDown size={16} aria-hidden />
      </button>
        {open && (
          <div role="menu" className={s.menu}>
            <div className={s.menuLabel}>{'// SORT'}</div>
            {sorts.map((o) => (
              <button
                key={o.id}
                type="button"
                role="menuitemradio"
                aria-checked={active === o.id}
                className={s.menuItem}
                onClick={() => {
                  onSort(o.id);
                  setOpen(false);
                }}
              >
                {o.label}
                {active === o.id && <Check size={14} aria-hidden />}
              </button>
            ))}
          </div>
        )}
    </div>
  );
}
