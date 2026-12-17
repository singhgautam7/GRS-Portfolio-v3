'use client';

import { useCallback, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import { RouteSkeleton } from './RouteSkeleton';

type VTDocument = Document & {
  startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> };
};

const VT_NAME = 'page-card';
/** A card's morph waits this long for its page, then grows into the skeleton (shown by CSS) instead. */
const MORPH_WAIT_MS = 150;
/** Content in view on arrival shows at once for this long; later reveals animate as usual. */
const ARRIVING_MS = 400;

const strip = (p: string) => p.replace(/\/+$/, '');

let routeCommitted: (() => void) | null = null;
let arrivingTimer: ReturnType<typeof setTimeout> | undefined;
/** Path being opened, from the click until its page is on screen. */
let pending: string | null = null;
const listeners = new Set<() => void>();
const setPending = (path: string | null) => {
  if (pending === path) return;
  pending = path;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const usePending = () => useSyncExternalStore(subscribe, () => pending, () => null);

/** The path the visitor sees: the one being opened while it loads, else the current one. */
export function useShownPath() {
  const pathname = usePathname();
  return usePending() ?? pathname;
}

/** Pushes the route; resolves when its page is on screen, or after MORPH_WAIT_MS. */
const pushRoute = (push: () => void, path: string) =>
  new Promise<void>((resolve) => {
    routeCommitted?.(); // a newer click replaces one that is still loading
    setTimeout(resolve, MORPH_WAIT_MS);
    routeCommitted = () => setTimeout(resolve, 0); // let Next reset the scroll position first
    setPending(path);
    push();
  });

/** Client navigation with the site's page transition. `from` is the card that grows into the page. */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (href: string, from?: HTMLElement | null) => {
      const doc = document as VTDocument;
      const path = strip(new URL(href, location.href).pathname);
      const push = () => router.push(href);
      if (path === strip(location.pathname)) {
        setPending(null); // also cancels a page that was still loading
        push();
        return;
      }
      // Only a card morphs. Everything else swaps cleanly (no two pages dissolving through each other)
      // and the bar stays live, so its highlight glides while the page loads.
      if (!from || !doc.startViewTransition || prefersReducedMotion()) {
        void pushRoute(push, path);
        return;
      }
      // A card's cover grows into the next page's cover; a card without one, into its title block.
      const cover = from.querySelector<HTMLElement>('[data-vt-cover]');
      const source = cover ?? from;
      source.style.viewTransitionName = VT_NAME;
      let target: HTMLElement | null = null;
      const vt = doc.startViewTransition(async () => {
        await pushRoute(push, path);
        source.style.viewTransitionName = '';
        const next = document.querySelector('[data-route-skeleton]') ?? document;
        target = (cover && next.querySelector<HTMLElement>('main [data-vt-cover]')) || next.querySelector<HTMLElement>('[data-vt-target]');
        if (target) target.style.viewTransitionName = VT_NAME;
      });
      // Skipped transitions reject; the navigation itself still happened.
      void vt.finished
        .catch(() => {})
        .then(() => {
          if (target) target.style.viewTransitionName = '';
        });
    },
    [router],
  );
}

/** The path an ordinary click on this link would open inside the site, or null. */
const internalLink = (target: EventTarget | null) => {
  const a = (target as Element | null)?.closest?.('a');
  if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return null;
  if (strip(a.pathname) === strip(location.pathname)) return null; // hash links and no-ops stay native
  if (/\.[a-z0-9]+$/i.test(a.pathname)) return null; // files (feed.xml, images)
  return a;
};

/**
 * Gives every internal link the page transition, an early fetch on hover, touch or focus, and a
 * skeleton while its page loads, so links stay plain <a>/<Link>. Mounted once.
 */
export function PageTransitions() {
  const pathname = usePathname();
  const navigate = useNavigate();
  const router = useRouter();
  const opening = usePending();

  useEffect(() => {
    const cancel = () => setPending(null); // Back while a page was still loading
    window.addEventListener('popstate', cancel);
    return () => window.removeEventListener('popstate', cancel);
  }, []);

  useLayoutEffect(() => {
    setPending(null);
    if (!routeCommitted) return; // first load or Back
    routeCommitted();
    routeCommitted = null;
    document.documentElement.dataset.arriving = '';
    clearTimeout(arrivingTimer);
    arrivingTimer = setTimeout(() => delete document.documentElement.dataset.arriving, ARRIVING_MS);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = internalLink(e.target);
      if (!a) return;
      e.preventDefault();
      navigate(a.pathname + a.search + a.hash, a.closest<HTMLElement>('[data-vt]'));
    };
    // Capture: runs before React's own handlers, so next/link sees defaultPrevented and stands down.
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [navigate]);

  useEffect(() => {
    const onIntent = (e: Event) => {
      const a = internalLink(e.target);
      if (a) router.prefetch(a.pathname);
    };
    const events = ['pointerover', 'touchstart', 'focusin'] as const;
    events.forEach((n) => window.addEventListener(n, onIntent, { passive: true }));
    return () => events.forEach((n) => window.removeEventListener(n, onIntent));
  }, [router]);

  return opening !== null && opening !== strip(pathname) ? <RouteSkeleton path={opening} /> : null;
}
