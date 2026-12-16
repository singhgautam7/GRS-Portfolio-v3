import type { Project } from '@/lib/content';
import s from './cards.module.css';

/** Small stable hash, so every slug always gets the same fallback. */
const hash = (str: string) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** "AI Reader" -> "AR", "Kuber" -> "KU". */
function initials(title: string): string {
  const words = title.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const out = words.length > 1 ? words[0]![0]! + words[1]![0]! : (words[0] ?? title).slice(0, 2);
  return out.toUpperCase();
}

/**
 * The picture for a project: its screenshot when it has one, otherwise a keycap with the project's
 * initials among a few blank ones, laid out per slug (no randomness, so server and client agree).
 */
export function ProjectCover({ project, sizes = '(max-width: 640px) 100vw, 420px' }: { project: Pick<Project, 'slug' | 'title' | 'cover'>; sizes?: string }) {
  if (project.cover) {
    return (
      <div className={s.cover} data-vt-cover>
        {/* Static export: next/image would need its optimizer, so a plain <img> with its size. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} srcSet={`${project.cover.replace('/projects/', '/projects/800/')} 800w, ${project.cover} 1280w`} sizes={sizes} alt={`${project.title} screenshot`} width={1600} height={1000} loading="lazy" decoding="async" />
      </div>
    );
  }
  const h = hash(project.slug);
  return (
    <div className={s.cover} data-vt-cover data-layout={h % 4} data-tone={h % 3 === 0 ? 'accent' : 'plain'} aria-hidden>
      <span className={s.capSmall} />
      <span className={s.capSmall} />
      <span className={s.capSmall} />
      <span className={s.capSmall} />
      <span className={s.cap} style={{ '--tilt': `${(h % 5) - 2}deg` } as React.CSSProperties}>
        {initials(project.title)}
      </span>
    </div>
  );
}
