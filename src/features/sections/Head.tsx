import type { ReactNode } from 'react';
import { Keycap2D } from '@/components/ui/Keycap2D';
import { Reveal } from '@/components/ui/Reveal';
import { SectionMarker } from '@/components/ui/SectionMarker';
import s from './sections.module.css';

/** Marker (with the G-chord keycaps) + h2 + optional actions, revealed as one block. */
export function Head({
  index,
  label,
  chord,
  right,
  live,
  id,
  title,
  actions,
}: {
  index: string;
  label: string;
  /** Second key of the "G x" chord shown in the marker. */
  chord?: string;
  right?: ReactNode;
  live?: boolean;
  id: string;
  title: string;
  actions?: ReactNode;
}) {
  return (
    <Reveal className={s.head}>
      <SectionMarker
        index={index}
        label={label}
        live={live}
        right={
          chord ? (
            <span className={s.chord} data-kbd-hint aria-hidden>
              <Keycap2D size="sm">G</Keycap2D>
              <Keycap2D size="sm">{chord}</Keycap2D>
            </span>
          ) : (
            right
          )
        }
      />
      <div className={s.titleRow}>
        <h2 id={id} className={s.h2}>
          {title}
        </h2>
        {actions && <div className={s.actions}>{actions}</div>}
      </div>
    </Reveal>
  );
}
