'use client';

import { X } from 'lucide-react';
import { FilterGroup } from './FilterGroup';
import type { ResolvedGroup } from '@/lib/filters/useArchiveFilters';
import s from './filters.module.css';

/** The collapsible facet panel: one row per filter group, plus a clear-all. */
export function FilterPanel<T>({
  open,
  groups,
  activeCount,
  onToggle,
  onClearGroup,
  onClearAll,
}: {
  open: boolean;
  groups: ResolvedGroup<T>[];
  activeCount: number;
  onToggle: (groupId: string, value: string) => void;
  onClearGroup: (groupId: string) => void;
  onClearAll: () => void;
}) {
  return (
    <div className={s.panelWrap} data-open={open} inert={!open}>
      <div className={s.panelClip}>
          <div className={s.panel}>
            {groups.map((g) => (
              <FilterGroup
                key={g.config.id}
                group={g}
                onToggle={(v) => onToggle(g.config.id, v)}
                onClear={() => onClearGroup(g.config.id)}
              />
            ))}
            {activeCount > 0 && (
              <div>
                <button type="button" onClick={onClearAll} className={s.key}>
                  <X size={13} aria-hidden /> Clear all
                </button>
              </div>
            )}
          </div>
      </div>
    </div>
  );
}
