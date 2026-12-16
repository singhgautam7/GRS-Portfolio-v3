import { Page } from '@/components/ui/Page';
import { pageMetadata } from '@/lib/metadata';
import { BlogClient } from './BlogClient';

export const metadata = pageMetadata({
  title: 'Writing',
  description: 'Deep dives on systems and the things Gautam Rajeev Singh builds on weekends.',
  path: '/blog/',
});

export default function BlogPage() {
  return (
    <Page
      marker="Writing"
      title="The"
      accent="blog"
      lead="Deep dives on systems and the things I build on weekends."
      next={{ href: '/playground/', label: 'System design playground' }}
    >
      <BlogClient />
    </Page>
  );
}
