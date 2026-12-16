import type { SortOption } from '@/lib/filters/types';
import s from './filters.module.css';

/** SORT label + segmented key buttons (Newest / Oldest / A-Z). */
export function SortControl<T>({
  sorts,
  active,
  onSort,
}: {
  sorts: SortOption<T>[];
  active: string;
  onSort: (id: string) => void;
}) {
  return (
    <div className={s.sortDesktop}>
      <span className={s.sortLabel}>SORT</span>
      <div className={s.sortKeys}>
        {sorts.map((o) => (
          <button key={o.id} type="button" className={s.key} onClick={() => onSort(o.id)} aria-pressed={active === o.id}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
