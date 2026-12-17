import { describe, expect, test } from 'bun:test';
import { CAL, TIERS, cachePrice, nodeP95 } from './calibration';
import { computeFlow, createSim, monthlyCost, resultLines, resultTitle } from './sim';
import { SCHEMA_VERSION } from './model';
import type { Graph, Health } from './model';
import { scenario } from '../scenarios';
import { fromHash, setupHash } from '../scenarios/share';
import { scoreLine } from '../ui/format';

const healthy: Health = { deadServers: [], cacheDownAt: null, primaryDownAt: null };
const graph = (o: Partial<Graph> = {}): Graph => ({ schemaVersion: SCHEMA_VERSION, cdn: false, app: { instances: 4, tier: 'M' }, cache: null, db: { replicas: 1 }, queue: null, ...o });
const run = (sim: ReturnType<typeof createSim>, seconds: number) => {
  for (let i = 0; i < seconds * CAL.tickHz; i++) sim.step();
  return sim.state;
};

describe('utilisation curve', () => {
  test('p95 grows as 1/(1-ρ) and is capped', () => {
    const a = nodeP95(10, 0), b = nodeP95(10, 0.5), c = nodeP95(10, 0.9);
    expect(b / a).toBeCloseTo(2, 5);
    expect(c / a).toBeCloseTo(10, 5);
    expect(nodeP95(10, 5)).toBeLessThanOrEqual(CAL.maxLatencyMs);
  });
  test('excess over app capacity is dropped', () => {
    const cap = 4 * TIERS.M.cap;
    const { out } = computeFlow(graph({ db: { replicas: 4 }, cache: { hitRatio: 0.95 } }), healthy, 0, cap * 1.5, 0);
    expect(out.nodes.app!.drops).toBeCloseTo(cap * 0.5, 3);
    expect(out.errorPct).toBeGreaterThan(30);
  });
});

describe('cache and replica maths', () => {
  test('cache serves hitRatio × reads; misses go to the DB', () => {
    const rps = 2000;
    const none = computeFlow(graph({ db: { replicas: 0 } }), healthy, 0, rps, 0).out;
    const cached = computeFlow(graph({ db: { replicas: 0 }, cache: { hitRatio: 0.8 } }), healthy, 0, rps, 0).out;
    const reads = rps * CAL.readShare, writes = rps - reads;
    expect(none.nodes.db!.util * CAL.db.cap).toBeCloseTo(reads + writes, 3);
    expect(cached.nodes.db!.util * CAL.db.cap).toBeCloseTo(reads * 0.2 + writes, 3);
  });
  test('reads spread across primary and replicas; writes only hit the primary', () => {
    const rps = 3000;
    const { out } = computeFlow(graph({ db: { replicas: 2 } }), healthy, 0, rps, 0);
    const reads = rps * CAL.readShare, writes = rps - reads;
    expect(out.nodes.replicas!.util * CAL.db.cap).toBeCloseTo(reads / 3, 3);
    expect(out.nodes.db!.util * CAL.db.cap).toBeCloseTo(reads / 3 + writes, 3);
  });
  test('CDN removes its hit share of static requests at the edge', () => {
    const { out } = computeFlow(graph({ cdn: true }), healthy, 0, 1000, 0);
    expect(out.edges['cdn-lb']!.flow).toBeCloseTo(1000 * (1 - CAL.staticShare * CAL.cdnHit), 5);
  });
  test('cost sums instance prices', () => {
    expect(monthlyCost(graph())).toBe(CAL.lb.price + 4 * TIERS.M.price + CAL.db.primaryPrice + CAL.db.replicaPrice);
  });
});

describe('queue backlog', () => {
  test('grows by (in − workerCap) × dt and drains when load falls', () => {
    const g = graph({ queue: { workers: 1 }, db: { replicas: 4 }, cache: { hitRatio: 0.9 }, app: { instances: 12, tier: 'XL' } });
    const rps = 10_000; // writes = 1000/s vs 400/s of workers
    const writes = rps * (1 - CAL.readShare);
    const one = computeFlow(g, healthy, 0, rps, 0);
    expect(one.backlog).toBeCloseTo((writes - CAL.worker.rate) / CAL.tickHz, 3);
    const drain = computeFlow(g, healthy, 0, 0, 100);
    expect(drain.backlog).toBeLessThan(100);
  });
});

describe('failures', () => {
  test('killed server drops its share until health-checked out, then traffic reroutes', () => {
    const sim = createSim(scenario('free'));
    sim.dispatch({ type: 'traffic', rps: 2000 });
    sim.dispatch({ type: 'fail', what: 'server' });
    const during = sim.step().out.errorPct;
    expect(during).toBeGreaterThan(10);
    run(sim, CAL.healthCheckS + 0.5);
    expect(sim.state.out.errorPct).toBeLessThan(1);
    run(sim, CAL.serverRestartS);
    expect(sim.state.health.deadServers).toHaveLength(0);
  });
  test('primary failure with a replica: promotion recovers; without: errors stay high', () => {
    const withReplica = createSim(scenario('db-down'));
    withReplica.dispatch({ type: 'replicas', n: 1 });
    run(withReplica, 26);
    expect(withReplica.state.out.errorPct).toBeGreaterThan(1);
    run(withReplica, 12);
    expect(withReplica.state.out.errorPct).toBeLessThan(1);
    expect(withReplica.state.goal.status).toBe('met');

    const without = createSim(scenario('db-down'));
    run(without, 60);
    expect(without.state.goal.status).toBe('failed');
  });
  test('cache offline sends every read to the database, then comes back', () => {
    const sim = createSim(scenario('viral'));
    const before = sim.step().out.nodes.db!.util;
    sim.dispatch({ type: 'fail', what: 'cache' });
    expect(sim.step().out.nodes.db!.util).toBeGreaterThan(before);
    run(sim, CAL.cacheRestoreS + 1);
    expect(sim.state.health.cacheDownAt).toBeNull();
  });
});

describe('scenarios', () => {
  test('viral: passes after scaling and holding 10k for 30s', () => {
    const sim = createSim(scenario('viral'));
    sim.dispatch({ type: 'traffic', rps: 10_000 });
    run(sim, 5);
    expect(sim.state.goal.status).not.toBe('met');
    sim.dispatch({ type: 'tier', tier: 'L' });
    sim.dispatch({ type: 'instances', n: 6 });
    sim.dispatch({ type: 'cacheHit', ratio: 0.85 });
    run(sim, 31);
    expect(sim.state.goal.status).toBe('met');
    expect(sim.state.playing).toBe(false);
    expect(resultLines(scenario('viral'), sim.state).join(' ')).toContain('6 L servers');
  });
  test('black friday: unscaled system fails during the burst; scaled passes', () => {
    const weak = createSim(scenario('black-friday'));
    run(weak, 30);
    expect(weak.state.goal.status).toBe('failed');
    expect(resultLines(scenario('black-friday'), weak.state)[0]).toContain('couldn’t keep up');

    const strong = createSim(scenario('black-friday'));
    strong.dispatch({ type: 'tier', tier: 'XL' });
    strong.dispatch({ type: 'instances', n: 4 });
    strong.dispatch({ type: 'replicas', n: 3 });
    strong.dispatch({ type: 'workers', n: 4 });
    run(strong, 81);
    expect(strong.state.goal.status).toBe('met');
  });
  test('black friday: the advice it gives on failure really works, and slow is not called dropped', () => {
    const go = (tier: 'M' | 'L', n: number) => {
      const sim = createSim(scenario('black-friday'));
      sim.dispatch({ type: 'tier', tier });
      sim.dispatch({ type: 'instances', n });
      return run(sim, 81);
    };
    expect(go('L', 6).goal.status).toBe('met');
    expect(go('M', 12).goal.status).toBe('met');
    const slow = go('M', 11);
    expect(slow.goal.status).toBe('failed');
    expect(resultTitle(scenario('black-friday'), slow)).toContain('too slowly');
  });
  test('a higher cache hit ratio costs more, steeply at the top', () => {
    expect(cachePrice(0.8)).toBe(CAL.cache.price);
    expect(cachePrice(0.95) - cachePrice(0.9)).toBeGreaterThan(cachePrice(0.9) - cachePrice(0.8));
    expect(monthlyCost(graph({ cache: { hitRatio: 0.95 } })) - monthlyCost(graph())).toBe(cachePrice(0.95));
  });
  test('traffic can be dragged in every scenario, but not below a burst or a failure', () => {
    const bf = createSim(scenario('black-friday'));
    bf.dispatch({ type: 'traffic', rps: 9000 });
    expect(run(bf, 2).rps).toBe(9000); // the script used to take the slider away
    bf.dispatch({ type: 'instances', n: 12 });
    expect(run(bf, 20).rps).toBe(15_000);
    expect(bf.dispatch({ type: 'traffic', rps: 0 }).rps).toBe(15_000);
    expect(bf.dispatch({ type: 'traffic', rps: 16_000 }).rps).toBe(16_000);
    expect(createSim(scenario('db-down')).dispatch({ type: 'traffic', rps: 0 }).rps).toBe(6000);
    expect(createSim(scenario('viral')).dispatch({ type: 'traffic', rps: 0 }).rps).toBe(0);
  });
  test('cache goes cold: two replicas win, one is too slow, none drops requests', () => {
    const go = (n: number) => {
      const sim = createSim(scenario('cache-down'));
      sim.dispatch({ type: 'replicas', n });
      return run(sim, 50);
    };
    expect(go(2).goal.status).toBe('met');
    expect(go(1).goal.status).toBe('failed');
    expect(resultTitle(scenario('cache-down'), go(1))).toContain('slow');
    expect(resultTitle(scenario('cache-down'), go(0))).toContain('drowned');
  });
  test('cache goes cold: taking the cache out around the failure does not dodge it', () => {
    const early = createSim(scenario('cache-down'));
    run(early, 5);
    early.dispatch({ type: 'fail', what: 'cache' }); // would be back 30s later, inside the window
    expect(run(early, 50).goal.status).toBe('failed');
    const swap = createSim(scenario('cache-down'));
    run(swap, 24);
    swap.dispatch({ type: 'toggle', node: 'cache' });
    run(swap, 2);
    swap.dispatch({ type: 'toggle', node: 'cache' });
    expect(run(swap, 30).goal.status).toBe('failed');
  });
  test('budget: the starting setup is healthy but too expensive; right-sizing wins', () => {
    const sim = createSim(scenario('budget'));
    expect(run(sim, 5).goal.checks).toEqual([false, true, true, true]);
    sim.dispatch({ type: 'tier', tier: 'M' });
    sim.dispatch({ type: 'instances', n: 8 });
    sim.dispatch({ type: 'replicas', n: 0 });
    expect(sim.dispatch({ type: 'cacheHit', ratio: 0.8 }).goal.checks).toEqual([true, true, true, true]); // live even when paused
    expect(run(sim, 31).goal.status).toBe('met');
  });
  test('a win is scored on the most it cost while the clock ran', () => {
    const sim = createSim(scenario('db-down'));
    sim.dispatch({ type: 'replicas', n: 1 });
    const asked = monthlyCost(sim.state.graph);
    const s = run(sim, 40);
    expect(s.goal.status).toBe('met');
    expect(monthlyCost(s.graph)).toBeLessThan(asked); // the failover used the replica up
    expect(monthlyCost(s.goal.setup!)).toBe(asked);
    expect(scoreLine(1855, null)).toBe('Solved for $1,855 a month. Can you beat it?');
    expect(scoreLine(1800, 1855)).toContain('$55 less');
    expect(scoreLine(1900, 1855)).toContain('Your best is $1,855');
  });
  test('share link: round-trips a setup, and a tampered one is clamped or ignored', () => {
    const g = graph({ cdn: true, app: { instances: 6, tier: 'L' }, cache: { hitRatio: 0.85 }, db: { replicas: 2 }, queue: { workers: 3 } });
    const back = fromHash(setupHash(scenario('free'), g, 9000))!;
    expect(back.graph).toEqual(g);
    expect(back.rps).toBe(9000);
    expect(fromHash(setupHash(scenario('free'), graph(), 0))).toMatchObject({ graph: graph(), rps: 0 });
    expect(fromHash('#free?app=99XL&hit=400&rep=77&wrk=0&rps=1e9')).toMatchObject({
      graph: { app: { instances: 12, tier: 'XL' }, cache: { hitRatio: 0.95 }, db: { replicas: 4 }, queue: { workers: 1 } },
      rps: scenario('free').rps,
    });
    expect(fromHash('#free?app=<b>')).toBe(scenario('free'));
    expect(fromHash('#viral')).toBe(scenario('viral'));
    expect(fromHash('#nope?app=4M')).toBeNull();
    expect(fromHash('#black-friday?app=4M&rps=0')!.rps).toBe(3000); // the script owns the traffic
  });
  test('free build has no goal', () => {
    const sim = createSim(scenario('free'));
    run(sim, 2);
    expect(sim.state.goal.status).toBe('none');
  });
});

describe('determinism', () => {
  test('same scenario, actions and seed give identical output', () => {
    const go = (seed: number) => {
      const sim = createSim(scenario('viral'), seed);
      sim.dispatch({ type: 'traffic', rps: 8000 });
      run(sim, 3);
      sim.dispatch({ type: 'fail', what: 'server' });
      run(sim, 5);
      return sim.state.history.map((h) => [h.p95, h.throughput, h.errorPct]);
    };
    expect(go(7)).toEqual(go(7));
    expect(go(7)).not.toEqual(go(8));
  });
  test('state carries a schema version', () => {
    expect(createSim(scenario('free')).state.schemaVersion).toBe(SCHEMA_VERSION);
  });
});
