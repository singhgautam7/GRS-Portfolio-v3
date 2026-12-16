import type { MetadataRoute } from 'next';
import { posts, projects } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

const url = (path: string) => `${SITE.url}${path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ['/', '/projects/', '/timeline/', '/resume/', '/blog/', '/askme/', '/playground/'].map((path) => ({
    url: url(path),
    priority: path === '/' ? 1 : 0.7,
  }));
  const projectRoutes = projects.map((p) => ({ url: url(`/projects/${p.slug}/`), lastModified: new Date(p.date), priority: 0.6 }));
  const postRoutes = posts.map((p) => ({ url: url(`/blog/${p.slug}/`), lastModified: new Date(p.date), priority: 0.6 }));
  return [...staticRoutes, ...projectRoutes, ...postRoutes];
}
