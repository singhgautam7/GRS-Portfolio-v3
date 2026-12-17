import { posts } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function GET() {
  const items = posts
    .map((p) => {
      const link = `${SITE.url}/blog/${p.slug}/`;
      return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.tldr)}</description>${p.tags.map((t) => `<category>${esc(t)}</category>`).join('')}</item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(SITE.name)}: blog</title><link>${SITE.url}/blog/</link><description>Case studies and notes on the systems ${esc(SITE.name)} builds.</description><language>en</language><atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
