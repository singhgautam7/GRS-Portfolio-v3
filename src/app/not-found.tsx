import type { Metadata } from 'next';
import { NotFoundClient } from '@/components/chrome/NotFoundClient';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'That page does not exist. Head home, search the site or ask a question.',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return <NotFoundClient />;
}
