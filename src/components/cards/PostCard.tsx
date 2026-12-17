import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import type { Post } from '@/lib/content';
import s from './cards.module.css';

/** Blog post card. The title link covers the whole card. */
export function PostCard({ post }: { post: Post }) {
  return (
    <Card as="article" interactive data-vt className={s.root}>
      <div className={s.body}>
        <div className={s.meta}>
          <span>
            {post.displayDate} · {post.readingTime}
          </span>
          <Chip variant="tag">{post.kind}</Chip>
        </div>
        <h3 className={s.title}>
          <Link href={`/blog/${post.slug}/`} className={s.stretch}>
            {post.title}
          </Link>
        </h3>
        <p className={s.excerpt}>{post.tldr}</p>
        <div className={s.tags}>
          {post.tags.map((t) => (
            <Chip key={t} variant="tagFilled">
              #{t}
            </Chip>
          ))}
        </div>
      </div>
    </Card>
  );
}
