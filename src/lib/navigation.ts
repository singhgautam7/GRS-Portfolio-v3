'use client';

import { useCallback } from 'react';
import { Briefcase, Gamepad2, MessageCircle, PenLine, Route } from 'lucide-react';
import { useNavigate } from '@/components/chrome/PageTransitions';

/** Primary destinations: the one source for the top bar, the mobile tab bar and the footer. */
export const NAV = [
  { href: '/projects/', label: 'Projects', icon: Briefcase },
  { href: '/timeline/', label: 'Experience', icon: Route },
  { href: '/blog/', label: 'Writing', icon: PenLine },
  { href: '/playground/', label: 'Playground', icon: Gamepad2 },
  { href: '/askme/', label: 'Ask', icon: MessageCircle },
] as const;

/** Assistant `route` values that map to a landing-section id. */
const SECTION_BY_NAME: Record<string, string> = {
  Home: 'home',
  About: 'about',
  Skills: 'skills',
  Experience: 'experience',
  'Featured Projects': 'projects',
  Writing: 'writing',
  Now: 'now',
  Contact: 'contact',
};

/** Assistant `route` values that map to a dedicated page path. */
const PAGE_BY_NAME: Record<string, string> = {
  Projects: '/projects',
  Timeline: '/timeline',
  Blog: '/blog',
};

const REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth-scroll to a landing section. Sections carry `scroll-margin-top`, which clears the sticky bar. */
export function scrollToSection(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: REDUCED() ? 'auto' : 'smooth', block: 'start' });
}

export function useSiteNav() {
  const navigate = useNavigate();

  const goSection = useCallback(
    (id: string) => {
      if (window.location.pathname === '/') {
        if (id === 'home') {
          window.scrollTo({ top: 0, behavior: REDUCED() ? 'auto' : 'smooth' });
        } else {
          scrollToSection(id);
        }
        // pushState so Back returns to the previous section (skipped when nothing changes).
        const hash = id === 'home' ? '' : `#${id}`;
        if (window.location.hash !== hash) history.pushState(null, '', `/${hash}`);
      } else {
        navigate(id === 'home' ? '/' : `/#${id}`);
      }
    },
    [navigate],
  );

  const goPage = useCallback((path: string) => navigate(path), [navigate]);

  /**
   * Resolve an assistant `route` value: a named section, a named page, or a raw
   * internal path (starting with "/").
   */
  const goRouteValue = useCallback(
    (value: string) => {
      if (value.startsWith('/')) {
        const [path, hash] = value.split('#');
        if (path === '/' && hash) {
          goSection(hash);
        } else {
          navigate(value);
        }
        return;
      }
      if (SECTION_BY_NAME[value]) {
        goSection(SECTION_BY_NAME[value]);
      } else if (PAGE_BY_NAME[value]) {
        navigate(PAGE_BY_NAME[value]);
      }
    },
    [goSection, navigate],
  );

  return { goSection, goPage, goRouteValue };
}
