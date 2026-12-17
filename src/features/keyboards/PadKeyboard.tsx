'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getInput } from '@/input';
import { getOS } from '@/lib/platform';
import { useChrome } from '@/components/chrome/ChromeContext';
import { useNavigate } from '@/components/chrome/PageTransitions';
import { useSiteNav } from '@/lib/navigation';
import { MobileCluster } from '@/features/hero/MobileCluster';
import { usePrefs, getPrefs } from './prefs';
import { setKeyboardBridge } from './bridge';
import { useDesktop, webglOK } from './media';
import type { KeyboardRig } from './core/rig';
import s from '@/features/hero/hero.module.css';

/**
 * The phone/tablet hero keypad. The CSS keys (MobileCluster: real links and buttons, always in the
 * DOM) show first and stay as the accessible layer; once the 3D rig is up, the canvas crossfades
 * in over the same box. Taps on the canvas run the same actions as the links.
 */
export function PadKeyboard() {
  const { variant } = usePrefs();
  const desktop = useDesktop();
  const { goPlayground } = useChrome();
  const navigate = useNavigate();
  const { goSection } = useSiteNav();
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const rig = useRef<KeyboardRig | null>(null);
  const [live, setLive] = useState(false);

  /** What each pad key does (the CSS keys call the same function). */
  const run = useCallback(
    (code: string) => {
      switch (code) {
        case 'KeyP': return navigate('/projects/');
        case 'KeyE': return navigate('/timeline/');
        case 'KeyW': return navigate('/blog/');
        case 'KeyA': return navigate('/askme/');
        case 'KeyR': return navigate('/resume/');
        case 'KeyC': return goSection('contact');
        case 'Enter': return goPlayground();
      }
    },
    [navigate, goSection, goPlayground],
  );
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  }, [run]);

  useEffect(() => {
    const el = host.current, bx = box.current;
    if (desktop || !el || !webglOK()) return; // the full board takes over / stay on the CSS keys
    let cancelled = false, started = false;
    const start = async () => {
      if (started) return;
      started = true;
      const { KeyboardRig } = await import('./core/rig');
      if (cancelled) return;
      const r = new KeyboardRig({ container: el, input: getInput(), os: getOS(), variant: getPrefs().variant, autoplay: true, pad: true, onTap: (c) => runRef.current(c) });
      rig.current = r;
      await r.start();
      if (cancelled) return;
      setKeyboardBridge({ keyRect: (c) => r.keyRect(c), enterPlayground: async () => {} });
      setLive(true);
    };
    // After the headline has painted: when idle, or at once on the first touch.
    const idle = window.requestIdleCallback ? window.requestIdleCallback(() => void start(), { timeout: 2500 }) : (setTimeout(() => void start(), 300) as unknown as number);
    const onTouch = () => void start();
    bx?.addEventListener('pointerdown', onTouch, { once: true, passive: true });
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      clearTimeout(idle);
      bx?.removeEventListener('pointerdown', onTouch);
      setKeyboardBridge(null);
      rig.current?.dispose();
      rig.current = null;
      setLive(false);
    };
  }, [desktop]);

  useEffect(() => {
    rig.current?.setVariant(variant);
  }, [variant]);

  return (
    <div ref={box} className={s.padBox} data-live={live}>
      <MobileCluster onAction={run} />
      <div ref={host} className={s.padCanvas} data-kb={variant} aria-hidden />
    </div>
  );
}
