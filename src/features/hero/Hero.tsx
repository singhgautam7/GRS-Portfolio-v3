import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Keycap2D, ModKey } from '@/components/ui/Keycap2D';
import { HeroKeyboard } from '@/features/keyboards/HeroKeyboard';
import { PadKeyboard } from '@/features/keyboards/PadKeyboard';
import { Selector, MobileSelector } from '@/features/keyboards/selector/Selector';
import { SITE } from '@/lib/site';
import { stats } from '@/lib/stats';
import { CountUp } from './CountUp';
import { HintLine } from './HintLine';
import { PlaygroundLink } from './PlaygroundLink';
import s from './hero.module.css';

/**
 * Hero (design 2a / 4a). Headline, copy, CTAs and KPIs are server-rendered HTML (the LCP);
 * the keyboard is a decorative island behind them. Phones and tablets get the 3D keypad instead.
 */
export function Hero() {
  const kpis = [
    { n: stats.experienceLabel, l: 'years' },
    { n: String(stats.appsShipped), l: 'apps shipped' },
    { n: String(stats.pypiPackages), l: 'PyPI packages' },
    { n: String(stats.projectCount), l: 'projects' },
  ];
  return (
    <section className={s.hero} data-hero aria-labelledby="hero-title">
      <HeroKeyboard />
      <div className={s.left} data-hero-text>
        <span className={s.pill}>
          <span className={s.live} aria-hidden />
          {SITE.headline}
        </span>
        <h1 id="hero-title" className={s.title}>
          <span className={s.line}>I build systems</span> <span className={s.line}>that stay up.</span>
        </h1>
        <p className={s.lead}>
          I&apos;m {SITE.name}. {stats.experienceLabel} years building backends and cloud infrastructure with Python, Go, Kubernetes and Terraform. Local-first apps by night.
        </p>
        <div className={s.ctas}>
          <Button href="#projects" variant="primary" size="lg">
            View projects <span className={s.mono}>→</span>
          </Button>
          <PlaygroundLink className={s.playBtn}>
            <span>Try the playground</span>
            <span className={s.keys} data-kbd-hint aria-hidden>
              <Keycap2D size="lg">
                <ModKey />
              </Keycap2D>
              <Keycap2D size="lg" tone="accent">
                ↵
              </Keycap2D>
            </span>
          </PlaygroundLink>
          <a href="/resume/" className={s.resumeLink}>
            <FileText size={16} />
            Resume
          </a>
        </div>
        <dl className={s.kpis}>
          {kpis.map((k) => (
            <div key={k.l} className={s.kpi}>
              <dt className={s.kpiL}>{k.l}</dt>
              <dd className={s.kpiN}>
                <CountUp value={k.n} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <HintLine />
      <div className={s.selector}>
        <Selector />
      </div>
      <div className={s.mobileKeys}>
        <PadKeyboard />
        <MobileSelector />
      </div>
    </section>
  );
}
