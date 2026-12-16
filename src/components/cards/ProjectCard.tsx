import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import type { Project } from '@/lib/content';
import { ProjectCover } from './ProjectCover';
import s from './cards.module.css';

const MAX_TECH = 4;

/**
 * Project card for the landing and the archive. The title link covers the whole card; `live` and
 * `code` stay separate links above it.
 */
export function ProjectCard({ project }: { project: Project }) {
  const more = project.tech.length - MAX_TECH;
  return (
    <Card as="article" interactive data-vt className={s.root}>
      <ProjectCover project={project} />
      <div className={s.body}>
        <div className={s.meta}>
          <Chip variant="tag">{project.type}</Chip>
          <span>{project.year}</span>
        </div>
        <h3 className={s.title}>
          <Link href={`/projects/${project.slug}/`} className={s.stretch}>
            {project.title}
          </Link>
        </h3>
        <p className={s.excerpt}>{project.excerpt}</p>
        {project.tech.length > 0 && (
          <div className={s.tags}>
            {project.tech.slice(0, MAX_TECH).map((t) => (
              <Chip key={t} variant="tagFilled">
                {t}
              </Chip>
            ))}
            {more > 0 && <Chip variant="tag">+{more}</Chip>}
          </div>
        )}
        {(project.external || project.github) && (
          <div className={s.links}>
            {project.external && (
              <a href={project.external} target="_blank" rel="noopener noreferrer" className={s.link}>
                live <ArrowUpRight size={12} aria-hidden />
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className={s.link}>
                code <ArrowUpRight size={12} aria-hidden />
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
