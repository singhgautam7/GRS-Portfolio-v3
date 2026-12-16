import { FilterChip } from './FilterChip';
import type { ResolvedGroup } from '@/lib/filters/useArchiveFilters';
import s from './filters.module.css';

/**
 * A labeled filter row: a mono group label and its option chips. Single-mode
 * groups get an explicit "All" chip; long lists scroll horizontally.
 */
export function FilterGroup<T>({
  group,
  onToggle,
  onClear,
}: {
  group: ResolvedGroup<T>;
  onToggle: (value: string) => void;
  onClear: () => void;
}) {
  const { config, options, selected, allActive, allCount } = group;
  const withCounts = config.withCounts !== false;

  return (
    <div className={s.group}>
      <span className={s.groupLabel}>{config.label}</span>
      <div className={s.options} data-scroll={config.scroll || undefined}>
        {config.hasAll && (
          <FilterChip label="All" count={withCounts ? allCount : undefined} active={allActive} onClick={onClear} />
        )}
        {options.map((opt) => (
          <FilterChip
            key={opt.value}
            label={opt.label}
            count={withCounts ? opt.count : undefined}
            active={selected.includes(opt.value)}
            onClick={() => onToggle(opt.value)}
          />
        ))}
      </div>
    </div>
  );
}
