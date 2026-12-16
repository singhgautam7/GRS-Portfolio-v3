'use client';

import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { Pagination } from '@/components/ui/Pagination';
import { FilterBar } from './FilterBar';
import { FilterPanel } from './FilterPanel';
import { useArchiveFilters } from '@/lib/filters/useArchiveFilters';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import { dur, ease } from '@/lib/tokens';
import type { ArchiveConfig } from '@/lib/filters/types';
import s from './filters.module.css';

/** Items glide from where they were to where they land when the list changes; new ones fade in. */
function useGlide() {
  const list = useRef<HTMLUListElement>(null);
  const was = useRef<Map<string, { x: number; y: number }> | null>(null);
  useLayoutEffect(() => {
    const before = was.current;
    const now = new Map<string, { x: number; y: number }>();
    const calm = prefersReducedMotion();
    for (const el of list.current?.children ?? []) {
      const { offsetLeft: x, offsetTop: y, dataset } = el as HTMLElement;
      now.set(dataset.slug!, { x, y });
      const from = before?.get(dataset.slug!);
      if (!before || calm || (from && from.x === x && from.y === y)) continue;
      const start = from ? { transform: `translate(${from.x - x}px, ${from.y - y}px)` } : { opacity: 0 };
      el.animate([start, {}], { duration: dur.base, easing: `cubic-bezier(${ease.out.join(',')})` });
    }
    was.current = now;
  });
  return list;
}

/** With this few items there is nothing to search, filter or sort. */
const CONTROLS_MIN = 4;
/** Items that can be on screen at once on arrival: shown straight away, the rest rise in on scroll. */
const EAGER = 6;

/**
 * A filtered + sorted + paginated archive: the filter bar, the facet panel, the results (grid or
 * list), an empty state and pagination. Filtering, sorting and paging animate the list; items glide
 * to their new place and fade in or out. Pages supply the items, a config and a per-item renderer.
 */
export function ArchiveView<T extends { slug: string }>({
  items,
  config,
  layout,
  renderItem,
}: {
  items: T[];
  config: ArchiveConfig<T>;
  layout: 'grid' | 'list';
  renderItem: (item: T) => ReactNode;
}) {
  const f = useArchiveFilters(items, config);
  const list = useGlide();
  const controls = items.length >= CONTROLS_MIN;

  return (
    <>
      {controls && (
        <div className={s.wrap}>
          <FilterBar
            search={f.search}
            onSearch={f.setSearch}
            placeholder={f.searchPlaceholder}
            panelOpen={f.panelOpen}
            onTogglePanel={() => f.setPanelOpen(!f.panelOpen)}
            activeCount={f.activeCount}
            filteredCount={f.filteredCount}
            total={f.total}
            sorts={f.sorts}
            sortId={f.sortId}
            onSort={f.setSortId}
          />
          <FilterPanel
            open={f.panelOpen}
            groups={f.groups}
            activeCount={f.activeCount}
            onToggle={f.toggle}
            onClearGroup={f.clearGroup}
            onClearAll={f.clearAll}
          />
        </div>
      )}

      {f.results.length > 0 ? (
        <ul ref={list} className={layout === 'grid' ? s.grid : s.list}>
          {f.results.map((item, i) => (
            <li key={item.slug} data-slug={item.slug} className={s.cell}>
              <Reveal index={i} eager={i < EAGER} className={s.cell}>
                {renderItem(item)}
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.empty}>{`// no ${f.noun}s match those filters`}</div>
      )}

      <Pagination page={f.page} pageCount={f.pageCount} onPage={f.setPage} />
    </>
  );
}
