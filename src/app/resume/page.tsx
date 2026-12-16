import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Page } from '@/components/ui/Page';
import { Reveal } from '@/components/ui/Reveal';
import { certifications, getProject, jobs, rawTimelineEntries } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { SITE, SOCIALS } from '@/lib/site';
import { stats } from '@/lib/stats';
import s from './resume.module.css';

export const metadata = pageMetadata({
  title: 'Resume',
  description: `Resume of ${SITE.name}: ${stats.experienceLabel} years of backend, data and cloud engineering. Read it here or download the PDF.`,
  path: '/resume/',
});

/** The skills exactly as the PDF groups them (the landing shows a shorter list). */
const SKILLS = [
  { label: 'Languages', items: ['Python (primary)', 'Go', 'JavaScript', 'TypeScript', 'Bash'] },
  { label: 'Backend', items: ['Django', 'Flask', 'DRF', 'Pandas', 'PySpark'] },
  { label: 'Cloud and DevOps', items: ['GCP', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD'] },
  { label: 'Data and messaging', items: ['PostgreSQL', 'Redis', 'Firestore', 'MongoDB', 'Pub/Sub'] },
  { label: 'Applied ML', items: ['LLM APIs', 'Prompt design', 'RAG', 'Web Speech API'] },
  { label: 'Frontend', items: ['React', 'Redux Toolkit'] },
  { label: 'Also', items: ['gRPC', 'Protobuf', 'Cadence', 'Datadog', 'Sentry', 'Twilio', 'JWT'] },
];

/** Same as the PDF: engineering roles only, so the sales job stays on the timeline. */
const roles = jobs.filter((j) => j.slug !== 'byjus');
const work = ['comcen', 'healthpotli', 'telelanguage'].map(getProject).filter((p) => !!p);
const degree = rawTimelineEntries.find((e) => e.title.startsWith('B.E.'));
const links = SOCIALS.filter((l) => l.name === 'GitHub' || l.name === 'LinkedIn');

export default function ResumePage() {
  return (
    <Page
      marker="Resume"
      title="Gautam Rajeev"
      accent="Singh"
      lead={`Python backend engineer with ${stats.experienceLabel} years building distributed systems, REST APIs and data pipelines across GCP, AWS and Azure. Now at HashiCorp (IBM) on Vault Dedicated, working with Go and Cadence.`}
      next={{ href: '/projects/', label: 'Projects' }}
      aside={
        <div className={s.actions}>
          <Button href={SITE.resumeUrl} download variant="accent" size="md">
            <Download size={17} aria-hidden /> Download PDF
          </Button>
          <Button href={SITE.resumeUrl} target="_blank" rel="noopener" size="md">
            Open PDF <ArrowUpRight size={17} aria-hidden />
          </Button>
        </div>
      }
    >
      <Card className={s.sheet}>
        <div className={s.main}>
          <section aria-labelledby="r-exp">
            <h2 id="r-exp" className={s.heading}>
              Experience
            </h2>
            {roles.map((j, i) => (
              <Reveal key={j.slug} index={i ? 0 : 1} eager={!i} className={s.role}>
                <p className={s.when} data-now={j.current || undefined}>
                  {j.range.split(/ (?=to )/).map((part) => (
                    <span key={part}>{part} </span>
                  ))}
                </p>
                <div>
                  <h3 className={s.title}>{j.title}</h3>
                  <p className={s.org}>{j.company}</p>
                  <ul className={s.points}>
                    {j.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </section>

          <section aria-labelledby="r-work">
            <h2 id="r-work" className={s.heading}>
              Notable projects
            </h2>
            <ul className={s.work}>
              {work.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}/`} className={s.workLink}>
                    <span className={s.title}>{p.title}</span>
                    <span className={s.workText}>{p.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className={s.side} aria-label="Contact, skills and education">
          <section>
            <h2 className={s.heading}>Contact</h2>
            <ul className={s.plain}>
              <li>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
              {links.map((l) => (
                <li key={l.name}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.name}
                  </a>
                </li>
              ))}
              <li>Bengaluru, India</li>
            </ul>
          </section>
          <section>
            <h2 className={s.heading}>Skills</h2>
            {SKILLS.map((g) => (
              <div key={g.label} className={s.group}>
                <h3 className={s.groupLabel}>{g.label}</h3>
                <div className={s.chips}>
                  {g.items.map((it) => (
                    <Chip key={it} variant="cap">
                      {it}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </section>
          <section>
            <h2 className={s.heading}>Certifications</h2>
            <ul className={s.plain}>
              {certifications.map((c) => (
                <li key={c.slug}>
                  <span className={s.strong}>{c.title}</span>
                  <br />
                  {c.issuer}, {new Date(c.date).getFullYear()}
                </li>
              ))}
            </ul>
          </section>
          {degree && (
            <section>
              <h2 className={s.heading}>Education</h2>
              <p className={s.plain}>
                <span className={s.strong}>{degree.title}</span>
                <br />
                {degree.org}, {degree.displayDate}
              </p>
            </section>
          )}
        </aside>
      </Card>
    </Page>
  );
}
