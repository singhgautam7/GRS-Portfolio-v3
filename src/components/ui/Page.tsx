import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionMarker } from './SectionMarker';
import s from './ui.module.css';

interface PageLink {
  href: string;
  label: string;
}

/**
 * The one shell for every page that is not the landing, Ask or the playground: width, padding,
 * back link, title block and the "next" link at the end. `data-vt-target` is where a clicked card
 * morphs to (see PageTransitions).
 */
export function Page({
  marker,
  title,
  accent,
  lead,
  back = { href: '/', label: 'Back to home' },
  aside,
  next,
  children,
}: {
  marker: string;
  title: string;
  /** Trailing part of the title, in the accent colour. */
  accent?: string;
  lead?: ReactNode;
  back?: PageLink;
  /** Extra content inside the title block (tags, meta, actions). */
  aside?: ReactNode;
  next?: PageLink;
  children: ReactNode;
}) {
  return (
    <main id="main" tabIndex={-1} className={s.page}>
      <Link href={back.href} className={s.pageBack}>
        <ArrowLeft size={14} aria-hidden /> {back.label}
      </Link>
      <header className={s.pageHead} data-vt-target>
        <SectionMarker label={marker} />
        <h1 className={s.pageTitle}>
          {title}
          {accent && <span className={s.pageAccent}> {accent}</span>}
        </h1>
        {lead && <p className={s.pageLead}>{lead}</p>}
        {aside}
      </header>
      {children}
      {next && (
        <Link href={next.href} className={`${s.card} ${s.pageNext}`} data-interactive>
          <span className={s.pageNextHint}>Next</span>
          <span className={s.pageNextLabel}>
            {next.label} <ArrowRight size={20} aria-hidden />
          </span>
        </Link>
      )}
    </main>
  );
}
