'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import s from './Pagination.module.css';

/** Page-number pagination with prev/next. Renders nothing for a single page. */
export function Pagination({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (p: number) => void;
}) {
  if (pageCount <= 1) return null;

  const go = (p: number) => {
    onPage(Math.min(pageCount, Math.max(1, p)));
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <nav aria-label="Pagination" className={s.nav}>
      <button type="button" className={s.key} onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page">
        <ChevronLeft size={16} aria-hidden />
      </button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
        <button key={p} type="button" className={s.key} onClick={() => go(p)} aria-current={p === page}>
          {p}
        </button>
      ))}
      <button
        type="button"
        className={s.key}
        onClick={() => go(page + 1)}
        disabled={page === pageCount}
        aria-label="Next page"
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </nav>
  );
}
