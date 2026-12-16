/**
 * Global site configuration — the single editable source for identity, socials,
 * the resume link, and the experience start constant. Nothing here is fetched at
 * runtime; everything is baked into the static bundle.
 */

export const SITE = {
  name: 'Gautam Rajeev Singh',
  shortName: 'GRS',
  domain: 'singhgautam.com',
  url: 'https://singhgautam.com',
  email: 'gautamsingh1997@gmail.com',
  role: 'Senior software engineer in backend and cloud infrastructure.',
  /** Hero status pill (design copy). */
  headline: 'Senior Software Engineer · HashiCorp (IBM)',
  description:
    'Gautam Rajeev Singh, senior software engineer at HashiCorp (IBM). Backend and cloud infrastructure with Python, Go, Kubernetes and Terraform, plus local-first apps.',
  /**
   * Experience start constant: 1 Oct 2019, 9:00 AM IST: the first engineering role
   * (the sales role before it is not counted, same as the resume). All experience math
   * (years, precise mode) derives from this. Bumping it shifts every derived
   * number across the site.
   */
  experienceStart: '2019-10-01T09:00:00+05:30',
  resumeUrl: '/Gautam-Rajeev-Singh-Resume.pdf',
} as const;

export interface SocialLink {
  name: string;
  url: string;
}

export const SOCIALS: SocialLink[] = [
  { name: 'GitHub', url: 'https://github.com/singhgautam7' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/singhgautam7' },
  { name: 'Medium', url: 'https://medium.com/@singhgautam7' },
  { name: 'Instagram', url: 'https://www.instagram.com/singhgautam7' },
  { name: 'YouTube', url: 'https://www.youtube.com/watch?v=g0OA1Le593c' },
];

/** Grouped skills shown in the Skills section and in Ask about me answers. */
export const SKILL_GROUPS = [
  { label: 'BACKEND', items: ['Python', 'Go', 'Django', 'Flask', 'DRF', 'PySpark'] },
  {
    label: 'DEVOPS / CLOUD',
    items: ['Kubernetes', 'Terraform', 'AWS', 'GCP', 'Azure', 'Docker', 'Datadog'],
  },
  { label: 'FRONTEND', items: ['Next.js', 'React', 'Redux Toolkit', 'TypeScript'] },
  { label: 'DATABASES', items: ['PostgreSQL', 'Redis', 'MongoDB', 'Firestore'] },
] as const;

/**
 * Build/deploy timestamp. Injected at build time via NEXT_PUBLIC_DEPLOYED_AT
 * (set in the `build` script) so it is inlined into the static bundle and does
 * NOT resolve to the visitor's clock. Falls back to a dev label.
 */
export const DEPLOYED_AT = process.env.NEXT_PUBLIC_DEPLOYED_AT ?? 'dev build';
