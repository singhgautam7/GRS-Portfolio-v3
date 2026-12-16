import { Playground } from '@/features/playground/ui/Playground';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'System design playground',
  description:
    'Push traffic through load balancers, servers, caches and databases you can scale, break and fix. No system-design knowledge needed.',
  path: '/playground/',
});

/** Its own route: the engine, scene and UI never ship in the landing bundle. */
export default function PlaygroundPage() {
  return <Playground />;
}
