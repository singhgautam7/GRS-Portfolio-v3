'use client';

import { PostCard } from '@/components/cards/PostCard';
import { ArchiveView } from '@/components/filters/ArchiveView';
import { posts } from '@/lib/content';
import { postsArchiveConfig } from '@/lib/filters/postsConfig';

/** Client island: filter state and animated results. The page shell stays on the server. */
export function BlogClient() {
  return (
    <ArchiveView items={posts} config={postsArchiveConfig} layout="list" renderItem={(p) => <PostCard post={p} />} />
  );
}
