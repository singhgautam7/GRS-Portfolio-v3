import { describe, expect, test } from 'bun:test';
import { PAD_CODES, layoutFor, requiredCodes } from './core/layouts';
import { boardFrame } from './core/framing';
import { loadVariant } from './core/loaders';
import type { KeyboardRig } from './core/rig';
import { VARIANTS, isVariantId } from './variants';
import { DEFAULT_PREFS } from './prefs';
import type { OS } from '@/lib/platform';

const OSES: OS[] = ['mac', 'windows', 'linux'];

describe('keyboard variant contract', () => {
  test('six variants with chip, name and subtitle', () => {
    expect(VARIANTS.map((v) => v.id)).toEqual(['thk', 'tik', 'clk', 'pop', 'pew', '8bt']);
    for (const v of VARIANTS) expect(v.name && v.subtitle && v.chip).toBeTruthy();
  });

  for (const v of VARIANTS)
    test(`${v.id}: layout has every shortcut key on every OS, and the module implements the contract`, async () => {
      for (const os of OSES) {
        const codes = new Set(layoutFor(v.layout, os).map((k) => k.code));
        for (const c of requiredCodes(os)) expect(codes.has(c)).toBe(true);
      }
      const factory = await loadVariant(v.id);
      // Factories may read only the plain footprint data (pad, ext) before build time, so a stub is
      // enough to inspect the shape (checked for the pad too).
      const impl = factory({ pad: false, ext: { w: 16, d: 6.25 } } as KeyboardRig);
      const padImpl = factory({ pad: true, ext: { w: 4.36, d: 3.5 } } as KeyboardRig);
      expect(padImpl.cfg.foot[0]).toBeLessThan(impl.cfg.foot[0]);
      expect(typeof impl.body).toBe('function');
      expect(typeof impl.makeCap).toBe('function');
      expect(typeof impl.profile).toBe('function');
      expect(impl.cfg.travel).toBeGreaterThan(0);
      expect(['dom', 'paper', 'marquee', 'screen']).toContain(impl.cfg.trail);
      if (impl.cfg.trail !== 'dom') expect(typeof impl.print).toBe('function');
      // Disposal: the rig frees every geometry/material/texture of the variant group; variants with
      // their own timers or shared geometry implement dispose().
      if (v.id === 'pew' || v.id === 'pop') expect(typeof impl.dispose).toBe('function');
    });
});

describe('pad layout', () => {
  test('carries one key per action, each with a letter and a word, and a wide accent Enter', () => {
    const keys = layoutFor('pad', 'mac');
    expect(keys.map((k) => k.code).sort()).toEqual([...PAD_CODES].sort());
    for (const k of keys) expect(k.main && k.word).toBeTruthy();
    const enter = keys.find((k) => k.code === 'Enter')!;
    expect(enter.kind).toBe('accent');
    expect(enter.w).toBeGreaterThan(3);
  });
  test('keys do not overlap', () => {
    const ks = layoutFor('pad', 'windows');
    for (const a of ks) for (const b of ks) {
      if (a === b) continue;
      const dx = Math.abs(a.cx - b.cx) - (a.w + b.w) / 2, dz = Math.abs(a.cz - b.cz) - 0.9;
      expect(dx >= 0 || dz >= 0).toBe(true);
    }
  });
});

describe('hero board framing', () => {
  test('1440 keeps the design frame', () => {
    const f = boardFrame(1440, 900, 620);
    expect(f.dist).toBeCloseTo(49, 5);
    expect(f.ox).toBeCloseTo(-0.27, 5);
  });
  test('narrow heroes keep the board clear of the text column', () => {
    for (const [w, h] of [[1024, 700], [1100, 700], [1180, 737], [1280, 800]] as const) {
      const reserve = Math.max(40, (w - 1180) / 2) + 490;
      expect(boardFrame(w, h, reserve).left).toBeGreaterThanOrEqual(reserve - 0.5);
    }
  });
});

describe('selector persistence', () => {
  test('defaults: Mechanical, unmuted', () => {
    expect(DEFAULT_PREFS).toEqual({ variant: 'thk', muted: false });
  });
  test('variant ids validate', () => {
    expect(isVariantId('8bt')).toBe(true);
    expect(isVariantId('qwerty')).toBe(false);
  });
});
