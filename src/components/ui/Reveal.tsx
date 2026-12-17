'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties, ElementType, ReactNode } from 'react';

/**
 * Lifts a block into view once, when it reaches the viewport. `index` staggers siblings (capped, so
 * long lists never lag). Without JS, or with reduced motion, the content is simply visible: the
 * hidden state lives in globals.css behind html[data-theme], which only the inline script sets.
 * `eager` content (the first screen) is never hidden, so it paints before any JS runs.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  index = 0,
  eager = false,
  className = '',
  style,
}: {
  children: ReactNode;
  as?: ElementType;
  index?: number;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.revealed) return;
    const io = new IntersectionObserver(
      ([e]) => {
        // Already scrolled past (anchor jumps, restored scroll) counts as seen.
        if (!e || !(e.isIntersecting || e.boundingClientRect.top < 0)) return;
        el.dataset.revealed = '1';
        io.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} data-revealed={eager ? '1' : undefined} className={`grs-reveal ${className}`} style={{ '--reveal-i': Math.min(index, 5), ...style } as CSSProperties}>
      {children}
    </Tag>
  );
}
