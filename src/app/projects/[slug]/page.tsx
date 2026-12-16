import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { ProjectCard } from '@/components/cards/ProjectCard';
import { ProjectCover } from '@/components/cards/ProjectCover';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Page } from '@/components/ui/Page';
import { caseStudyFor, getProject, nextProject, projects, relatedProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { SITE } from '@/lib/site';
import Link from 'next/link';
import s from './project.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: `${project.excerpt} A ${project.type.toLowerCase()} project by ${SITE.name}.`,
    path: `/projects/${project.slug}/`,
    image: `/og/og-project-${project.slug}.png`,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = nextProject(project.slug);
  const related = relatedProjects(project);
  const caseStudy = caseStudyFor(project);
  const url = `${SITE.url}/projects/${project.slug}/`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': project.github ? 'SoftwareSourceCode' : 'CreativeWork',
        name: project.title,
        description: project.excerpt,
        url,
        image: `${SITE.url}/og/og-project-${project.slug}.png`,
        dateCreated: project.date,
        keywords: project.tech.join(', '),
        author: { '@type': 'Person', name: SITE.name, url: SITE.url },
        ...(project.github && { codeRepository: project.github }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE.url}/projects/` },
          { '@type': 'ListItem', position: 3, name: project.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Page
        back={{ href: '/projects/', label: 'All projects' }}
        marker={project.type}
        title={project.title}
        lead={project.excerpt}
        next={{ href: `/projects/${next.slug}/`, label: next.title }}
        aside={
          <div className={s.meta}>
            <Chip variant="tag">{project.type}</Chip>
            <span className={s.year}>{project.year}</span>
            {(project.external || project.github) && (
              <div className={s.actions}>
                {project.external && (
                  <Button
                    href={project.external}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="accent"
                    size="md"
                  >
                    Live <ArrowUpRight size={16} aria-hidden />
                  </Button>
                )}
                {project.github && (
                  <Button
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="md"
                  >
                    Code <ArrowUpRight size={16} aria-hidden />
                  </Button>
                )}
              </div>
            )}
          </div>
        }
      >
        <div className={s.layout}>
          <div className={s.frame}>
            <ProjectCover project={project} sizes="(max-width: 1200px) 100vw, 1200px" />
          </div>

          <div className={s.body}>
            {project.summary && project.summary !== project.excerpt && (
              <section className={s.section}>
                <h2>About</h2>
                <p className={s.text}>{project.summary}</p>
              </section>
            )}
            {project.points.length > 0 && (
              <section className={s.section}>
                <h2>What I built</h2>
                <ul className={s.points}>
                  {project.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <aside className={s.side}>
            {project.tech.length > 0 && (
              <section className={s.section}>
                <h2>Built with</h2>
                <div className={s.tech}>
                  {project.tech.map((t) => (
                    <Chip key={t} variant="tagFilled">
                      {t}
                    </Chip>
                  ))}
                </div>
              </section>
            )}
            {caseStudy && (
              <Card
                as={Link}
                href={`/blog/${caseStudy.slug}/`}
                interactive
                data-vt
                className={s.caseStudy}
              >
                <span>Case study</span>
                <span>{caseStudy.title}</span>
              </Card>
            )}
          </aside>
        </div>

        {related.length > 0 && (
          <section className={s.related}>
            <h2>Related projects</h2>
            <ul className={s.relatedGrid}>
              {related.map((p) => (
                <li key={p.slug}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </Page>
    </>
  );
}
