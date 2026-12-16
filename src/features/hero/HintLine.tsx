'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { getInput } from '@/input';
import { Keycap2D, ModKey } from '@/components/ui/Keycap2D';
import s from './hero.module.css';

const subscribe = (fn: () => void) => getInput().subscribe(fn);
const realSeen = () => getInput().getState().realSeen;

/**
 * OS-aware invitation that becomes "There you go." after the first real input. Also tells the input
 * layer when the hero is the thing on screen, with or without WebGL, on every device.
 */
export function HintLine() {
  const real = useSyncExternalStore(subscribe, realSeen, () => false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = ref.current?.closest('[data-hero]');
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => getInput().set({ heroInView: !!e?.isIntersecting }), { rootMargin: '-50% 0px' });
    io.observe(hero);
    return () => {
      io.disconnect();
      getInput().set({ heroInView: false });
    };
  }, []);
  return (
    <div ref={ref} className={s.hint} data-kbd-hint aria-hidden>
      {real ? (
        <span className={s.hintOn}>
          <span className={s.hintDot} />
          There you go.
        </span>
      ) : (
        <span className={s.hintOff}>
          Go on, press a key. Hold{' '}
          <Keycap2D>
            <ModKey />
          </Keycap2D>{' '}
          to see what it can do.
        </span>
      )}
    </div>
  );
}
