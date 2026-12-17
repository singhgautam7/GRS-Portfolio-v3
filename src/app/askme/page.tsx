import { AskPage } from '@/features/ask/AskPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Ask me anything',
  description: 'Quick answers about Gautam’s experience, work and projects, matched right in your browser.',
  path: '/askme/',
});

export default function Page() {
  return <AskPage />;
}
