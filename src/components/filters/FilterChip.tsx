import s from './filters.module.css';

/** A single filter chip: label, optional global count, pressed state. */
export function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={s.key}>
      {label}
      {count !== undefined && <span className={s.count}>{count}</span>}
    </button>
  );
}
