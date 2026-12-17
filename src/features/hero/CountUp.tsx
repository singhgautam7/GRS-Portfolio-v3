'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import s from './hero.module.css';

const DURATION = 900;
const START_DELAY = 350; // lets the entrance stagger reach the stats first

/**
 * A stat that counts up once on load. The server renders the final value (no JS, no layout shift:
 * the real text keeps its width, the counter is laid over it), tabular figures keep digits steady.
 */
export function CountUp({ value }: { value: string }) {
  const [shown, setShown] = useState<string | null>(null);
  const done = useRef(false);

  useEffect(() => {
    const m = /^(\d+(?:\.(\d+))?)(.*)$/.exec(value);
    if (done.current || !m || prefersReducedMotion()) return;
    const end = parseFloat(m[1]!), dec = m[2]?.length ?? 0, tail = m[3]!;
    let raf = 0;
    const timer = setTimeout(() => {
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / DURATION);
        setShown((end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + tail);
        if (p < 1) raf = requestAnimationFrame(step);
        else {
          done.current = true;
          setShown(null);
        }
      };
      raf = requestAnimationFrame(step);
    }, START_DELAY);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span className={s.count} data-counting={shown !== null}>
      <span className={s.countFinal}>{value}</span>
      {shown !== null && (
        <span className={s.countLive} aria-hidden>
          {shown}
        </span>
      )}
    </span>
  );
}
