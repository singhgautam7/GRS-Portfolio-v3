import type { ComponentPropsWithoutRef, ElementType } from 'react';
import s from './ui.module.css';

/**
 * The only card surface. `interactive` gives it the site's key-press motion: it lifts on hover and
 * bottoms out on press. Add `data-vt` when a click opens a page the card should morph into.
 */
export function Card<T extends ElementType = 'div'>({
  as,
  interactive = false,
  className,
  ...rest
}: { as?: T; interactive?: boolean; className?: string } & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className'>) {
  const Tag: ElementType = as ?? 'div';
  return <Tag {...rest} className={className ? `${s.card} ${className}` : s.card} data-interactive={interactive || undefined} />;
}
