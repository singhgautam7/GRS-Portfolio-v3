'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Page } from '@/components/ui/Page';
import { MDXContent } from './MDXContent';
import '@/components/blog/blog.css';
import s from './reader.module.css';

export interface TocItem {
  title: string;
  url: string;
}

export interface PostNeighbour {
  slug: string;
  title: string;
}

export interface PostReaderProps {
  title: string;
  displayDate: string;
  readingTime: string;
  kind: string;
  tags: string[];
  tldr: string;
  body: string;
  toc: TocItem[];
  prev?: PostNeighbour;
  next?: PostNeighbour;
  related: PostNeighbour[];
  /** The project this post is about, if any. */
  project?: { slug: string; title: string };
}

export function PostReader({
  title,
  displayDate,
  readingTime,
  kind,
  tags,
  tldr,
  body,
  toc,
  prev,
  next,
  related,
  project,
}: PostReaderProps) {
  const [active, setActive] = useState(toc[0]?.url.replace('#', '') ?? '');
  const [bar, setBar] = useState({ y: 0, h: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);

  // Scroll-spy over the rendered headings; the threshold is the headings' own scroll margin.
  useEffect(() => {
    if (toc.length === 0) return;
    const ids = toc.map((t) => t.url.replace('#', ''));
    const onScroll = () => {
      let current = ids[0] ?? '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).scrollMarginTop) + 2) current = id;
      }
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [toc]);

  // The sliding bar follows the active entry.
  useLayoutEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el) setBar({ y: el.offsetTop, h: el.offsetHeight });
  }, [active, toc]);

  const seen = new Set<string>();
  const more = [
    ...(project ? [{ key: `project-${project.slug}`, href: `/projects/${project.slug}/`, hint: 'The project', title: project.title }] : []),
    ...(prev ? [{ key: prev.slug, href: `/blog/${prev.slug}/`, hint: 'Older post', title: prev.title }] : []),
    ...(next ? [{ key: next.slug, href: `/blog/${next.slug}/`, hint: 'Newer post', title: next.title }] : []),
    ...related.map((r) => ({ key: r.slug, href: `/blog/${r.slug}/`, hint: 'Related post', title: r.title })),
  ].filter((m) => !seen.has(m.key) && seen.add(m.key));

  return (
    <>
      <div className={s.progress} aria-hidden />
      <Page
        back={{ href: '/blog/', label: 'All writing' }}
        marker={kind}
        title={title}
        lead={tldr}
        next={{ href: '/playground/', label: 'System design playground' }}
        aside={
          <div className={s.meta}>
            <span>
              {displayDate} · {readingTime}
            </span>
            {tags.map((t) => (
              <Chip key={t} variant="tag">
                #{t}
              </Chip>
            ))}
          </div>
        }
      >
        <div className={s.layout}>
          <article className={`${s.article} grs-prose`}>
            <MDXContent code={body} />
          </article>

          {toc.length > 0 && (
            <nav className={s.toc} aria-label="On this page">
              <div className={s.tocLabel}>{'// ON THIS PAGE'}</div>
              <div className={s.tocList} ref={listRef}>
                <span className={s.tocBar} style={{ transform: `translateY(${bar.y}px)`, height: bar.h }} aria-hidden />
                {toc.map((t) => (
                  <a
                    key={t.url}
                    href={t.url}
                    className={s.tocLink}
                    aria-current={active === t.url.replace('#', '') ? 'true' : undefined}
                  >
                    {t.title}
                  </a>
                ))}
              </div>
            </nav>
          )}
        </div>

        {more.length > 0 && (
          <section className={s.more}>
            <h2>Keep going</h2>
            <ul className={s.moreGrid}>
              {more.map((m) => (
                <li key={m.key}>
                  <Card as={Link} href={m.href} interactive data-vt className={s.moreCard}>
                    <span className={s.moreHint}>{m.hint}</span>
                    <span className={s.moreTitle}>{m.title}</span>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Page>
    </>
  );
}
