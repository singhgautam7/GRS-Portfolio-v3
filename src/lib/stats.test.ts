import { describe, expect, it } from 'bun:test';
import { readdirSync } from 'node:fs';
import { computeStats } from './stats';

// Count source files on disk so the test tracks content/ without manual edits.
const onDisk = (dir: string) => readdirSync(`content/${dir}`).filter((f) => !f.startsWith('.')).length;

describe('computeStats', () => {
  const s = computeStats(new Date('2027-03-10T12:00:00+05:30'));

  it('counts every project folder in content/', () => {
    expect(s.projectCount).toBe(onDisk('projects'));
  });
  it('counts every role in content/', () => {
    expect(s.roleCount).toBe(onDisk('jobs'));
  });
  it('counts every post in content/', () => {
    expect(s.postCount).toBe(onDisk('posts'));
  });
  it('derives PyPI packages and shipped apps as subsets of projects', () => {
    expect(s.pypiPackages).toBeGreaterThan(0);
    expect(s.appsShipped).toBeGreaterThan(0);
    expect(s.pypiPackages + s.appsShipped).toBeLessThanOrEqual(s.projectCount);
  });
  it('exposes a 7+ experience label', () => {
    expect(s.experienceLabel).toBe('7+');
  });
});
