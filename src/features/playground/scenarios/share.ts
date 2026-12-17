import { CAL } from '../engine/calibration';
import type { Tier } from '../engine/calibration';
import { SCHEMA_VERSION } from '../engine/model';
import type { Graph } from '../engine/model';
import { clampInt } from '../engine/sim';
import { SCENARIOS, isTimed } from './index';
import type { Scenario } from './index';

/**
 * Share links: the whole setup lives in the URL hash, so there is nothing to store or fetch.
 * `#free?cdn=1&app=6L&hit=85&rep=2&wrk=3&rps=9000`; a part that is missing is not in the setup.
 */
export function setupHash(sc: Scenario, g: Graph, rps: number): string {
  const q = new URLSearchParams();
  if (g.cdn) q.set('cdn', '1');
  q.set('app', `${g.app.instances}${g.app.tier}`);
  if (g.cache) q.set('hit', String(Math.round(g.cache.hitRatio * 100)));
  q.set('rep', String(g.db.replicas));
  if (g.queue) q.set('wrk', String(g.queue.workers));
  if (!isTimed(sc)) q.set('rps', String(rps)); // a timed scenario brings its own traffic
  return `#${sc.id}?${q}`;
}

/** The scenario a hash names, starting from the shared setup if it carries a valid one. Anyone can
 * edit a link, so every number is clamped and anything unreadable falls back to the scenario's own. */
export function fromHash(hash: string): Scenario | null {
  const [id, query] = hash.replace(/^#/, '').split('?');
  const sc = SCENARIOS.find((x) => x.id === id);
  if (!sc || !query) return sc ?? null;
  const q = new URLSearchParams(query);
  const app = /^(\d{1,2})(S|M|L|XL)$/.exec(q.get('app') ?? '');
  if (!app) return sc;
  const num = (k: string, fallback: number, min: number, max: number) => {
    const v = q.get(k);
    return v && /^\d+$/.test(v) ? clampInt(Number(v), min, max) : fallback;
  };
  const { instances, replicas, workers, hitRatio, rps } = CAL.max;
  const tier = app[2] as Tier;
  return {
    ...sc,
    graph: {
      schemaVersion: SCHEMA_VERSION,
      cdn: q.get('cdn') === '1',
      app: { instances: clampInt(Number(app[1]), 1, instances), tier },
      cache: q.has('hit') ? { hitRatio: num('hit', 80, 0, hitRatio * 100) / 100 } : null,
      db: { replicas: num('rep', 0, 0, replicas) },
      queue: q.has('wrk') ? { workers: num('wrk', 2, 1, workers) } : null,
    },
    rps: isTimed(sc) ? sc.rps : num('rps', sc.rps, 0, rps),
  };
}
