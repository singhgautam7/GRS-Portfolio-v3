import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PostCard } from '@/components/cards/PostCard';
import { ProjectCard } from '@/components/cards/ProjectCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Keycap2D, ModKey } from '@/components/ui/Keycap2D';
import { Reveal } from '@/components/ui/Reveal';
import { certifications, jobs, now, posts, projects } from '@/lib/content';
import { SITE, SKILL_GROUPS, SOCIALS } from '@/lib/site';
import { stats } from '@/lib/stats';
import { PlaygroundLink } from '@/features/hero/PlaygroundLink';
import { Experience } from './Experience';
import { CopyEmail } from './CopyEmail';
import { Head } from './Head';
import { TeaserScene } from './TeaserScene';
import s from './sections.module.css';

const DAY = 86_400_000;

export function Projects() {
  const featured = projects.filter((p) => p.featured).slice(0, 6);
  return (
    <section id="projects" className={s.section} aria-labelledby="proj-h">
      <Head
        index="01"
        label="Projects"
        chord="P"
        id="proj-h"
        title="A few things I’ve shipped."
        actions={
          <Link href="/projects/" className={s.more}>
            View all {projects.length} →
          </Link>
        }
      />
      <div className={s.grid3}>
        {featured.map((p, i) => (
          <Reveal key={p.slug} index={i + 1} className={s.cell}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function PlaygroundTeaser() {
  return (
    <section id="playground" className={s.section} aria-labelledby="pg-h">
      <Head index="02" label="Playground" right="NEW" id="pg-h" title="Push 10,000 requests a second through a system and see what breaks." />
      <Reveal index={1}>
        <Card interactive className={s.teaser}>
          <div className={s.teaserGrid}>
            <div className={s.teaserText}>
              <p className={s.teaserP}>
                Load balancers, servers, caches and databases you can scale, break and fix. No system-design knowledge needed.
              </p>
              <PlaygroundLink className={s.cta}>
                <span>Open the playground</span>
                <span className={s.ctaKeys} data-kbd-hint aria-hidden>
                  <Keycap2D size="lg">
                    <ModKey />
                  </Keycap2D>
                  <Keycap2D size="lg" tone="accent">
                    ↵
                  </Keycap2D>
                </span>
                <ArrowRight size={18} aria-hidden className={s.ctaArrow} />
              </PlaygroundLink>
            </div>
            <div className={s.teaserScene}>
              <div className={s.teaserInner}>
                <TeaserScene />
              </div>
              <span className={s.teaserCaption}>
                <span className={s.okDot} aria-hidden />
                live preview · 4,000 req/s · all healthy
              </span>
            </div>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}

export function ExperienceSection() {
  return (
    <section id="experience" className={s.section} aria-labelledby="exp-h">
      <Experience jobs={jobs} />
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className={s.section} aria-labelledby="skills-h">
      <Head index="04" label="Skills" id="skills-h" title="What I reach for." />
      <div className={s.grid4}>
        {SKILL_GROUPS.map((g, i) => (
          <Reveal key={g.label} index={i + 1} className={s.cell}>
            <Card className={s.pad}>
              <h3 className={s.labelAccent}>{g.label}</h3>
              <div className={s.tags}>
                {g.items.map((it) => (
                  <Chip key={it} variant="cap">
                    {it}
                  </Chip>
                ))}
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function About() {
  const cert = certifications.find((c) => c.title.includes('Data Engineer'));
  const lead = jobs.find((j) => j.slug === 'codenicely');
  const facts = [
    { label: 'ROLES HELD', value: String(stats.roleCount), sub: 'See the full timeline', href: '/timeline/' },
    cert && {
      label: 'CERTIFIED',
      value: 'GCP Data Engineer',
      sub: `${cert.issuer}, ${new Date(cert.date).getFullYear()}`,
      small: true,
    },
    lead && { label: 'LED', value: 'Team of 4', sub: lead.company, href: '/timeline/' },
    { label: 'HEALTHPOTLI', value: '50k+', sub: 'users on a healthcare platform I architected', href: '/projects/healthpotli/' },
  ].filter((f) => !!f);
  return (
    <section id="about" className={s.section} aria-labelledby="about-h">
      <Head index="05" label="About" chord="A" id="about-h" title="Infrastructure by day, small useful apps by night." />
      <div className={s.about}>
        <Reveal index={1} className={s.aboutText}>
          <p className={s.p}>
            At HashiCorp (IBM) I engineer and operate high-availability HVD clusters, and write the automation that keeps their cloud costs and manual work down. Before that: fintech, enterprise analytics and healthcare e-commerce.
          </p>
          <p className={s.p}>I care about practical results: less operational risk, better performance, and infrastructure safe enough that teams can ship without worrying about it.</p>
        </Reveal>
        <div className={s.facts}>
          {facts.map((f, i) => (
            <Reveal key={f.label} index={i + 2} className={s.cell}>
              <Card
                as={f.href ? Link : 'div'}
                {...(f.href ? { href: f.href } : {})}
                interactive={!!f.href}
                className={`${s.pad} ${s.fact}`}
              >
                <span className={s.label}>{f.label}</span>
                <span className={s.factValue} data-small={!!f.small}>
                  {f.value}
                </span>
                <span className={s.factSub}>{f.sub}</span>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Writing() {
  const shown = posts.slice(0, 2);
  return (
    <section id="writing" className={s.section} aria-labelledby="writing-h">
      <Head
        index="06"
        label="Writing"
        chord="W"
        id="writing-h"
        title="Notes and case studies."
        actions={
          <Link href="/blog/" className={s.more}>
            All posts →
          </Link>
        }
      />
      <div className={s.grid2}>
        {shown.map((p, i) => (
          <Reveal key={p.slug} index={i + 1} className={s.cell}>
            <PostCard post={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Now() {
  // Content older than 90 days (at build time) is not "live": no pulsing dot.
  const stale = !(Date.now() - Date.parse(now.lastUpdated) <= 90 * DAY);
  return (
    <section id="now" className={s.section} aria-labelledby="now-h">
      <Head
        index="07"
        label="Now"
        live={!stale}
        right={<span className={s.updated}>Updated {now.lastUpdated}</span>}
        id="now-h"
        title="What’s on my desk."
      />
      <div className={s.grid4}>
        {now.sections.map((n, i) => (
          <Reveal key={n.title} index={i + 1} className={s.cell}>
            <Card as={n.href ? Link : 'div'} {...(n.href ? { href: n.href } : {})} interactive={!!n.href} className={s.pad}>
              <h3 className={s.labelAccent}>{n.title}</h3>
              <p className={s.nowText}>{n.description}</p>
              <div className={s.tags}>
                {n.tags.map((t) => (
                  <Chip key={t} variant="tag">
                    {t}
                  </Chip>
                ))}
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className={s.section} aria-labelledby="contact-h">
      <Head index="08" label="Contact" chord="C" id="contact-h" title="Let’s build reliable systems." />
      <Reveal index={1}>
        <Card className={s.contact}>
          <span className={s.label}>EMAIL ME</span>
          <a href={`mailto:${SITE.email}`} className={s.email}>
            {SITE.email}
          </a>
          <CopyEmail />
          <div className={s.socials}>
            {SOCIALS.map((so) => (
              <Button key={so.name} href={so.url} target="_blank" rel="noopener noreferrer" variant="secondary" size="md">
                {so.name} <span aria-hidden>↗</span>
              </Button>
            ))}
          </div>
        </Card>
      </Reveal>
    </section>
  );
}

export function LandingSections() {
  return (
    <div className={s.wrap}>
      <Projects />
      <PlaygroundTeaser />
      <ExperienceSection />
      <Skills />
      <About />
      <Writing />
      <Now />
      <Contact />
    </div>
  );
}
