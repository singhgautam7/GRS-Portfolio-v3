import Link from 'next/link';
import { Page } from '@/components/ui/Page';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Reveal } from '@/components/ui/Reveal';
import { pageMetadata } from '@/lib/metadata';
import { timeline } from '@/lib/timeline';
import type { TimelineKind } from '@/lib/timeline';
import s from './timeline.module.css';

export const metadata = pageMetadata({
  title: 'Timeline',
  description: 'A chronological journey through the roles, projects and milestones of Gautam Rajeev Singh.',
  path: '/timeline/',
});

const KIND_LABEL: Record<TimelineKind, string> = {
  ROLE: 'Role',
  PROJECT: 'Project',
  CERT: 'Certification',
  LIFE: 'Milestone',
};

const FILTERS = [
  { id: 'career', label: 'Career' },
  { id: 'projects', label: 'Projects' },
  { id: 'all', label: 'Everything' },
];

export default function TimelinePage() {
  return (
    <Page
      marker="Timeline"
      title="Career"
      accent="timeline"
      lead="The roles, projects and certifications that got me here, newest first."
      next={{ href: '/blog/', label: 'Writing' }}
    >
      {/* CSS-only filter (:has on the checked radio): works before hydration and without JS. */}
      <fieldset className={s.filter}>
        <legend className="sr-only">Show</legend>
        {FILTERS.map(({ id, label }, i) => (
          <label key={id} className={s.filterKey}>
            <input type="radio" name="timeline" value={id} defaultChecked={i === 0} className="sr-only" />
            {label}
          </label>
        ))}
      </fieldset>

      <div className={s.track}>
        <span className={s.rail} aria-hidden />
        <span className={s.fill} aria-hidden />
        <ul className={s.items}>
          {timeline.map((ev, i) => (
            <Reveal key={ev.id} as="li" index={i % 6} eager={i < 3} className={`${s.item} ${ev.major ? s.major : ''} ${ev.kind === 'PROJECT' ? s.project : s.career}`}>
              <span className={s.node} data-kind={ev.kind} aria-hidden />
              <Card interactive={Boolean(ev.href)} data-vt={ev.href ? '' : undefined} className={s.card}>
                <div className={s.head}>
                  <span>{ev.displayDate}</span>
                  <Chip variant="tag">
                    <span className={s.chipDot}>
                      <span className={s.dot} data-kind={ev.kind} aria-hidden />
                      {KIND_LABEL[ev.kind]}
                    </span>
                  </Chip>
                </div>
                <h2 className={s.title}>
                  {ev.href ? (
                    <Link href={ev.href} className={s.stretch}>
                      {ev.title}
                    </Link>
                  ) : (
                    ev.title
                  )}
                </h2>
                <p className={s.org}>{ev.org}</p>
                {ev.major &&
                  (ev.points.length > 0 ? (
                    <ul className={s.points}>
                      {ev.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  ) : (
                    ev.desc && <p className={s.desc}>{ev.desc}</p>
                  ))}
              </Card>
            </Reveal>
          ))}
        </ul>
      </div>
    </Page>
  );
}
