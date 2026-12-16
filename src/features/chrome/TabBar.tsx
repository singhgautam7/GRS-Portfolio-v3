'use client';

import Link from 'next/link';
import { useShownPath } from '@/components/chrome/PageTransitions';
import { NAV } from '@/lib/navigation';
import { isActive } from './isActive';
import s from './chrome.module.css';

/** Bottom tab bar for phones and tablets: the five destinations as pressable keycaps. */
export function TabBar() {
  const pathname = useShownPath();
  return (
    <nav className={s.tabbar} aria-label="Primary">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link key={href} href={href} className={s.tab} aria-current={active ? 'page' : undefined}>
            <Icon size={20} strokeWidth={2} aria-hidden />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
