'use client';

import { ProjectCard } from '@/components/cards/ProjectCard';
import { ArchiveView } from '@/components/filters/ArchiveView';
import { projects } from '@/lib/content';
import { projectsArchiveConfig } from '@/lib/filters/projectsConfig';

/** Client island: filter state and animated results. The page shell stays on the server. */
export function ProjectsClient() {
  return (
    <ArchiveView
      items={projects}
      config={projectsArchiveConfig}
      layout="grid"
      renderItem={(p) => <ProjectCard project={p} />}
    />
  );
}
