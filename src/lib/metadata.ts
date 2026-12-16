import type { Metadata } from 'next';
import { SITE } from './site';

export const DEFAULT_OG = '/og/og-default.png';
export const FEED_TYPES = { 'application/rss+xml': '/feed.xml' };

/** `/projects/` -> `/og/og-projects.png` (scripts/generate-og.ts); the landing page uses the default. */
const routeImage = (path: string) => {
  const route = path.split('/')[1];
  return route ? `/og/og-${route}.png` : DEFAULT_OG;
};

/**
 * Complete metadata for one route. Next merges `openGraph` / `twitter` shallowly, so a page that only
 * sets title + description would share the landing's link preview; this fills every field.
 * `path` needs its trailing slash (next.config `trailingSlash`).
 */
export function pageMetadata({
  title,
  description,
  path,
  image = routeImage(path),
  openGraph,
}: {
  title: string;
  description: string;
  path: `/${string}`;
  /** Defaults to the route's image, `/og/og-<first path segment>.png`. */
  image?: string;
  /** Extra Open Graph fields, e.g. article dates. */
  openGraph?: Metadata['openGraph'];
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: `${title}, ${SITE.name}` }];
  return {
    title,
    description,
    alternates: { canonical: path, types: FEED_TYPES },
    openGraph: {
      type: 'website',
      siteName: SITE.name,
      locale: 'en_US',
      title,
      description,
      url: path,
      images,
      ...openGraph,
    } as Metadata['openGraph'],
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
