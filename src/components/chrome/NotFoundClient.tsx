'use client';

import { useSyncExternalStore } from 'react';
import { Home, MessageCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Keycap2D, ModKey } from '@/components/ui/Keycap2D';
import { useChrome } from './ChromeContext';
import s from './notFound.module.css';

const noop = () => () => {};

/** Terminal-card 404: a faux `cd: No such file or directory` transcript + exits. */
export function NotFoundClient() {
  const { openPalette } = useChrome();
  // One static 404.html serves every bad URL, so the real path is only known after hydration.
  const badPath = useSyncExternalStore(noop, () => location.pathname, () => '/somewhere');

  return (
    <main id="main" tabIndex={-1} className={s.main}>
      <div className={s.wrap}>
        <Card className={s.term}>
          <div className={s.titlebar}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={s.dot} aria-hidden />
            ))}
            <h1 className={s.title}>grs@infra ~ 404</h1>
          </div>
          <div className={s.body}>
            <div>
              <span className={s.dim}>grs@infra:~$</span> cd <span className={s.ink}>{badPath}</span>
            </div>
            <div className={s.warn}>bash: cd: {badPath}: No such file or directory</div>
            <div className={s.gap}>
              <span className={s.dim}>grs@infra:~$</span> <span className={s.ink}>whereis page</span>
            </div>
            <div>
              page: <span className={s.hit}>not found</span>, but the good stuff is one command away.
            </div>
            <div className={`${s.gap} ${s.dim}`}># try one of these:</div>
          </div>
        </Card>
        <div className={s.actions}>
          <Button href="/" variant="accent" size="md">
            <Home size={16} aria-hidden /> Home
          </Button>
          <Button size="md" onClick={(e) => openPalette(e.currentTarget.getBoundingClientRect())}>
            <Search size={15} aria-hidden /> Search
            <span data-kbd-hint>
              <Keycap2D size="sm">
                <ModKey />
              </Keycap2D>{' '}
              <Keycap2D size="sm">K</Keycap2D>
            </span>
          </Button>
          <Button href="/askme/" size="md">
            <MessageCircle size={15} aria-hidden /> Ask me anything
          </Button>
        </div>
      </div>
    </main>
  );
}
