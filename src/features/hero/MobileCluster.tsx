'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { getInput } from '@/input';
import { usePrefs } from '@/features/keyboards/prefs';
import { layoutPad } from '@/features/keyboards/core/layouts';
import { PlaygroundLink } from './PlaygroundLink';
import s from './hero.module.css';

/** Presses go through the input layer as pointer input (sound when unmuted, never shortcuts). */
function press(code: string, key: string) {
  return {
    onPointerDown: () => getInput().synthetic(code, key, true, 'pointer'),
    onPointerUp: () => getInput().synthetic(code, key, false, 'pointer'),
    onPointerLeave: () => getInput().synthetic(code, key, false, 'pointer'),
  };
}

/** Accessible name and target of each pad key (the same actions PadKeyboard runs for taps). */
const KEYS: Record<string, { label: string; href: string }> = {
  KeyP: { label: 'Projects', href: '/projects/' },
  KeyE: { label: 'Experience', href: '/timeline/' },
  KeyW: { label: 'Writing', href: '/blog/' },
  KeyA: { label: 'Ask me', href: '/askme/' },
  KeyR: { label: 'Resume', href: '/resume/' },
  KeyC: { label: 'Contact', href: '/#contact' },
  Enter: { label: 'Open the playground', href: '/playground' },
};

/**
 * Mobile keypad, CSS version (4a / 7e): the keycaps drawn in the active keyboard's look through
 * [data-kb]. It is the fallback when WebGL is missing or still loading, and always the real,
 * focusable links and buttons; the 3D pad fades in over it and the rig's taps run the same actions.
 */
export function MobileCluster({ onAction }: { onAction: (code: string) => void }) {
  const { variant } = usePrefs();
  return (
    <div className={s.cluster} data-kb={variant}>
      {layoutPad().map((k) => {
        const code = k.code!;
        const { label, href } = KEYS[code]!;
        const wide = code === 'Enter';
        const cls = `${s.ck} ${wide ? s.ckC : s.ckA}`;
        const body: ReactNode = (
          <>
            <span className={s.ckLeg}>{k.main}</span>
            <span className={s.ckLabel}>{k.word}</span>
          </>
        );
        const common = { className: cls, 'aria-label': label, ...press(code, k.main === '↵' ? 'Enter' : k.main!.toLowerCase()) };
        if (wide) return <PlaygroundLink key={code} {...common}>{body}</PlaygroundLink>;
        if (code === 'KeyC')
          return (
            <a key={code} href={href} {...common} onClick={(e) => { e.preventDefault(); onAction(code); }}>
              {body}
            </a>
          );
        return (
          <Link key={code} href={href} {...common}>
            {body}
          </Link>
        );
      })}
    </div>
  );
}
