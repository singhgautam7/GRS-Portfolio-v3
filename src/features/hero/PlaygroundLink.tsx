'use client';

import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import { useChrome } from '@/components/chrome/ChromeContext';

/** A real link to /playground; with JS it plays the ⌘↵ transition first. */
export function PlaygroundLink({ onClick, ...rest }: Omit<ComponentPropsWithoutRef<typeof Link>, 'href'>) {
  const { goPlayground } = useChrome();
  return (
    <Link
      {...rest}
      href="/playground"
      onClick={(e) => {
        onClick?.(e);
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        goPlayground();
      }}
    />
  );
}
