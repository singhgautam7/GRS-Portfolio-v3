'use client';

import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { SortControl } from './SortControl';
import { SortMenu } from './SortMenu';
import type { SortOption } from '@/lib/filters/types';
import s from './filters.module.css';

/**
 * Archive controls. On desktop: search, a Filters button, the filtered/total count, and a segmented
 * SORT control. On mobile: search with a compact filter button and a sort menu (no count).
 */
export function FilterBar<T>({
  search,
  onSearch,
  placeholder,
  panelOpen,
  onTogglePanel,
  activeCount,
  filteredCount,
  total,
  sorts,
  sortId,
  onSort,
}: {
  search: string;
  onSearch: (v: string) => void;
  placeholder: string;
  panelOpen: boolean;
  onTogglePanel: () => void;
  activeCount: number;
  filteredCount: number;
  total: number;
  sorts: SortOption<T>[];
  sortId: string;
  onSort: (id: string) => void;
}) {
  return (
    <div className={s.bar}>
      <label className={s.search}>
        <Search size={15} aria-hidden />
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      </label>

      <div className={s.mobile}>
        <button
          type="button"
          className={`${s.key} ${s.square}`}
          onClick={onTogglePanel}
          aria-label="Filters"
          aria-expanded={panelOpen}
        >
          <SlidersHorizontal size={16} aria-hidden />
          {activeCount > 0 && <span className={s.badge}>{activeCount}</span>}
        </button>
        <SortMenu sorts={sorts} active={sortId} onSort={onSort} />
      </div>

      <div className={s.desktop}>
        <button type="button" className={s.key} onClick={onTogglePanel} aria-expanded={panelOpen}>
          <SlidersHorizontal size={15} aria-hidden />
          Filters
          {activeCount > 0 && <span className={s.badge}>{activeCount}</span>}
          <ChevronDown size={15} className={s.chev} aria-hidden />
        </button>
        <span className={s.total}>
          {filteredCount} / {total}
        </span>
      </div>

      <SortControl sorts={sorts} active={sortId} onSort={onSort} />
    </div>
  );
}
