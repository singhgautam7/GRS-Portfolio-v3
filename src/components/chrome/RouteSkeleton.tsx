import page from '@/components/ui/ui.module.css';
import s from './routeSkeleton.module.css';

const B = ({ w, h }: { w: string; h: number }) => <span className={s.block} style={{ width: w, height: h }} />;

/**
 * Shown the moment a link is clicked and the next page is not ready yet. Same shell and measures as
 * `<Page>`, so the real page lands where its outline already is.
 */
export function RouteSkeleton({ path }: { path: string }) {
  const grid = path === '/projects' || path === '/blog';
  return (
    <div className={s.root} role="status" data-route-skeleton>
      <span className="sr-only">Loading page</span>
      <div className={page.page} aria-hidden>
        <div className={s.head} data-vt-target>
          <B w="96px" h={14} />
          <B w="min(100%, 420px)" h={46} />
          <B w="min(100%, 560px)" h={18} />
          <B w="min(72%, 400px)" h={18} />
        </div>
        {grid ? (
          <div className={s.grid}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={s.card}>
                <span className={`${s.block} ${s.cover}`} />
                <B w="55%" h={18} />
                <B w="100%" h={12} />
                <B w="80%" h={12} />
              </div>
            ))}
          </div>
        ) : (
          <div className={s.lines}>
            <span className={`${s.block} ${s.panel}`} />
            {['92%', '100%', '84%', '60%'].map((w) => (
              <B key={w} w={w} h={14} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
