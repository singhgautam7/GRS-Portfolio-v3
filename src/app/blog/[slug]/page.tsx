import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { posts, getPost, relatedPosts, postNeighbours, projectForPost } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { PostReader } from '@/components/blog/PostReader';
import type { PostNeighbour } from '@/components/blog/PostReader';
import { SITE } from '@/lib/site';

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.tldr,
    path: `/blog/${post.slug}/`,
    image: `/og/og-${post.slug}.png`,
    openGraph: { type: 'article', publishedTime: post.date, authors: [SITE.name], tags: post.tags },
  });
}

const toNeighbour = (p: ReturnType<typeof getPost>): PostNeighbour | undefined =>
  p ? { slug: p.slug, title: p.title } : undefined;

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { prev, next } = postNeighbours(post.slug);
  const related = relatedPosts(post).map((p) => toNeighbour(p)!);

  const project = projectForPost(post);
  const url = `${SITE.url}/blog/${post.slug}/`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.tldr,
        image: `${SITE.url}/og/og-${post.slug}.png`,
        datePublished: post.date,
        dateModified: post.date, // posts have no separate edit date
        author: { '@type': 'Person', name: SITE.name, url: SITE.url },
        keywords: post.tags.join(', '),
        url,
        mainEntityOfPage: url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
          { '@type': 'ListItem', position: 2, name: 'Writing', item: `${SITE.url}/blog/` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PostReader
        title={post.title}
        displayDate={post.displayDate}
        readingTime={post.readingTime}
        kind={post.kind}
        tags={post.tags}
        tldr={post.tldr}
        body={post.body}
        toc={post.toc.map((t) => ({ title: t.title, url: t.url }))}
        prev={toNeighbour(prev)}
        next={toNeighbour(next)}
        related={related}
        project={project && { slug: project.slug, title: project.title }}
      />
    </>
  );
}
