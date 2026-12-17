import { Page } from '@/components/ui/Page';
import { pageMetadata } from '@/lib/metadata';
import { ProjectsClient } from './ProjectsClient';

export const metadata = pageMetadata({
  title: 'Projects',
  description:
    'The full archive of projects by Gautam Rajeev Singh: products, client work, open source and experiments.',
  path: '/projects/',
});

export default function ProjectsPage() {
  return (
    <Page
      marker="Projects"
      title="Project"
      accent="archive"
      lead="Everything I have built that is worth showing. Products, client work, open-source packages and experiments."
      next={{ href: '/timeline/', label: 'Career timeline' }}
    >
      <ProjectsClient />
    </Page>
  );
}
