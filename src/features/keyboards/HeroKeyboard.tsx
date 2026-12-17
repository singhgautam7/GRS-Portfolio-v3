'use client';

import { useEffect, useRef, useState } from 'react';
import { getInput } from '@/input';
import { getOS } from '@/lib/platform';
import { usePrefs, getPrefs } from './prefs';
import { setKeyboardBridge } from './bridge';
import { isVariantId } from './variants';
import { boardFrame } from './core/framing';
import { useDesktop, webglOK } from './media';
import type { VariantId } from './variants';
import type { KeyboardRig } from './core/rig';
import s from '@/features/hero/hero.module.css';

declare global {
  interface Window {
    /** Poster generation (scripts/generate-posters.ts): the rendered still, as a data URL. */
    __kbStill?: string;
  }
}

/** Px (from the hero's left edge) the text column needs kept clear: its left + the lead's width. */
const TEXT_CLEAR = 490;

/**
 * The hero keyboard island. A keycap loader shows where the board will sit while three.js and the
 * active variant chunk load (after the hero text paints), and again while a swapped-in variant's
 * chunk is still arriving. The static poster is only for no-WebGL / low-power devices (and no-JS).
 */
export function HeroKeyboard() {
  const { variant } = usePrefs();
  const desktop = useDesktop();
  const host = useRef<HTMLDivElement>(null);
  const rig = useRef<KeyboardRig | null>(null);
  // loading: 3D on its way (loader) · ready: canvas shown · poster: no WebGL / low power, for good.
  const [phase, setPhase] = useState<'loading' | 'ready' | 'poster'>('loading');
  const [loadingV, setLoadingV] = useState<VariantId | null>(null);

  // Where the board's left edge lands (the hint line and selector centre on it); also drives the rig.
  useEffect(() => {
    const el = host.current;
    const hero = el?.closest<HTMLElement>('[data-hero]');
    if (!desktop || !el || !hero) return;
    const reserve = () => {
      const t = hero.querySelector('[data-hero-text]');
      return t ? t.getBoundingClientRect().left - hero.getBoundingClientRect().left + TEXT_CLEAR : 0;
    };
    const place = () => hero.style.setProperty('--board-left', `${boardFrame(hero.clientWidth, hero.clientHeight, reserve()).left.toFixed(0)}px`);
    place();
    const ro = new ResizeObserver(place);
    ro.observe(hero);
    return () => ro.disconnect();
  }, [desktop]);

  useEffect(() => {
    const still = new URLSearchParams(location.search).get('kbStill');
    if (!desktop && !still) return;
    if (!webglOK() && !still) {
      setPhase('poster');
      return;
    }
    setPhase('loading');
    let cancelled = false;
    const start = async () => {
      const { KeyboardRig } = await import('./core/rig');
      if (cancelled || !host.current) return;
      const hero = host.current.closest<HTMLElement>('[data-hero]');
      const r = new KeyboardRig({
        container: host.current,
        input: getInput(),
        os: getOS(),
        variant: isVariantId(still) ? still : getPrefs().variant,
        autoplay: !still,
        still: !!still,
        onLoading: setLoadingV,
        reserve: () => {
          const t = hero?.querySelector('[data-hero-text]');
          return hero && t ? t.getBoundingClientRect().left - hero.getBoundingClientRect().left + TEXT_CLEAR : 0;
        },
      });
      rig.current = r;
      await r.start();
      if (cancelled) return;
      if (still) {
        window.__kbStill = r.canvas.toDataURL('image/webp', 0.9);
        return;
      }
      setKeyboardBridge({ keyRect: (c) => r.keyRect(c), enterPlayground: () => r.enterPlayground() });
      setPhase('ready');
    };
    const ric = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200));
    ric(() => void start());
    return () => {
      cancelled = true;
      setKeyboardBridge(null);
      rig.current?.dispose();
      rig.current = null;
    };
  }, [desktop]);

  useEffect(() => {
    rig.current?.setVariant(variant);
  }, [variant]);

  const loading = phase === 'loading' || !!loadingV;
  return (
    <div className={s.stage} data-phase={phase} data-loading={loading} aria-hidden>
      {phase === 'poster' && desktop && (
        <div className={s.posters}>
          {(['light', 'dark'] as const).map((m) => (
            // eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer
            <img key={m} src={`/posters/${variant}-${m}.webp`} alt="" data-theme-only={m} className={s.poster} decoding="async" />
          ))}
        </div>
      )}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element -- no-JS fallback; lazy so phones (stage hidden) never fetch it */}
        <img src={`/posters/${variant}-light.webp`} alt="" className={s.poster} loading="lazy" />
      </noscript>
      <div className={s.loader}>
        <span className={s.loaderKeys}>
          {['G', 'R', 'S'].map((k) => (
            <span key={k} className={s.loaderKey}>
              {k}
            </span>
          ))}
        </span>
        <span className={s.loaderText}>Loading keyboard</span>
      </div>
      <div ref={host} className={s.canvasHost} data-kb={variant} />
    </div>
  );
}
