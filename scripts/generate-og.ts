/**
 * Build-time link preview generation (1200x630, dark mode) with satori + resvg, writing static PNGs
 * to public/og/: the landing page, one image per route, one per blog post, one per project.
 * Colours are parsed from the dark block of src/styles/tokens.css. Fonts are the site's families
 * (Host Grotesk, Martian Mono, Young Serif); the bundled files are woff2, which satori cannot read,
 * so the same families are fetched once as ttf from the fontsource CDN and cached under .cache/fonts.
 * The landing image composites the real keyboard poster (public/posters/thk-dark.webp) via sharp.
 * If fonts cannot be fetched (offline) generation is skipped with a warning so the build never breaks.
 */
import { cloneElement, createElement as h, type ReactElement } from 'react';
import { mkdir, readdir, readFile, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';
import { posts, projects } from '../.velite/index.js';

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, 'public', 'og');
const CACHE_DIR = join(ROOT, '.cache', 'fonts');

// ---------- tokens (dark block of tokens.css) ----------

async function darkTokens(): Promise<Record<string, string>> {
  const css = await readFile(join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
  const block = css.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1] ?? '';
  const vars: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[m[1]!] = m[2]!.trim();
  const resolve = (v: string): string => v.replace(/var\(--([\w-]+)\)/g, (_, n) => resolve(vars[n] ?? ''));
  return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, resolve(v)]));
}

const T = await darkTokens();
const tok = (k: string) => {
  const v = T[k];
  if (!v) throw new Error(`token --${k} missing in tokens.css dark block`);
  return v;
};
const C = {
  bg: tok('bg'),
  surface: tok('surface'),
  surface2: tok('surface-2'),
  sunk: tok('surface-sunk'),
  line: tok('line'),
  line2: tok('line-2'),
  ink: tok('ink'),
  ink2: tok('ink-2'),
  ink3: tok('ink-3'),
  accent: tok('accent'),
  accentInk: tok('accent-ink'),
  accentSoft: tok('accent-soft'),
  cap: tok('kb-cap'),
  case: tok('kb-case'),
  legend: tok('kb-legend'),
};

// ---------- fonts ----------

interface FontSpec {
  file: string;
  family: 'Host Grotesk' | 'Martian Mono' | 'Young Serif';
  weight: 400 | 500 | 600;
  url: string;
}
const cdn = (slug: string, w: number) =>
  `https://cdn.jsdelivr.net/fontsource/fonts/${slug}@latest/latin-${w}-normal.ttf`;
const FONTS: FontSpec[] = [
  { file: 'host-grotesk-400', family: 'Host Grotesk', weight: 400, url: cdn('host-grotesk', 400) },
  { file: 'host-grotesk-600', family: 'Host Grotesk', weight: 600, url: cdn('host-grotesk', 600) },
  { file: 'martian-mono-400', family: 'Martian Mono', weight: 400, url: cdn('martian-mono', 400) },
  { file: 'martian-mono-500', family: 'Martian Mono', weight: 500, url: cdn('martian-mono', 500) },
  { file: 'young-serif-400', family: 'Young Serif', weight: 400, url: cdn('young-serif', 400) },
];

async function exists(p: string): Promise<boolean> {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function loadFont(spec: FontSpec) {
  const cached = join(CACHE_DIR, `${spec.file}.ttf`);
  let data: Buffer;
  if (await exists(cached)) data = await readFile(cached);
  else {
    const res = await fetch(spec.url);
    if (!res.ok) throw new Error(`font fetch ${spec.url} -> ${res.status}`);
    data = Buffer.from(await res.arrayBuffer());
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(cached, data);
  }
  return { name: spec.family, data, weight: spec.weight, style: 'normal' as const };
}

// ---------- building blocks ----------

type El = ReactElement;
const sans = 'Host Grotesk';
const mono = 'Martian Mono';
const serif = 'Young Serif';

const div = (style: Record<string, unknown>, ...children: (El | string | null)[]) =>
  h('div', { style: { display: 'flex', ...style } }, ...children);

/** A flat keycap seen from the front: dark base, lit top face, legend. */
function keycap(size: number, legend: string, opts: { accent?: boolean; fontSize?: number } = {}) {
  const face = opts.accent
    ? `linear-gradient(180deg, ${C.accent}, ${C.accent})`
    : `linear-gradient(180deg, ${C.surface2}, ${C.cap})`;
  const lift = Math.round(size * 0.1);
  const radius = Math.round(size * 0.22);
  return div(
    {
      width: size,
      height: size + lift,
      borderRadius: radius,
      background: opts.accent ? '#1FA85A' : C.case,
      alignItems: 'flex-start',
    },
    div(
      {
        width: size,
        height: size,
        borderRadius: radius,
        background: face,
        border: `2px solid ${opts.accent ? C.accent : C.line2}`,
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: mono,
        fontWeight: 500,
        fontSize: opts.fontSize ?? Math.round(size * 0.46),
        color: opts.accent ? C.accentInk : C.legend,
        letterSpacing: -2,
      },
      legend,
    ),
  );
}

function brand() {
  return div(
    { alignItems: 'center', gap: 16 },
    keycap(44, 'G', { accent: true, fontSize: 24 }),
    div({ fontFamily: serif, fontSize: 30, color: C.ink, letterSpacing: -0.5 }, 'Gautam Rajeev Singh'),
  );
}

function chip(text: string) {
  return div(
    {
      fontFamily: mono,
      fontSize: 18,
      color: C.ink2,
      background: C.surface2,
      border: `1px solid ${C.line2}`,
      borderRadius: 10,
      padding: '9px 16px',
    },
    text,
  );
}

function frame(content: El, aside?: El) {
  return div(
    {
      width: 1200,
      height: 630,
      position: 'relative',
      background: C.bg,
      overflow: 'hidden',
      fontFamily: sans,
    },
    div({
      position: 'absolute',
      right: -180,
      bottom: -240,
      width: 900,
      height: 900,
      borderRadius: 9999,
      background: `radial-gradient(circle, ${C.accentSoft}, rgba(0,0,0,0) 62%)`,
    }),
    aside ?? null,
    div({ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', padding: '56px 72px' }, content),
  );
}

const footer = (path: string) =>
  div({ fontFamily: mono, fontSize: 20, color: C.ink3, letterSpacing: 0 }, `singhgautam.com${path}`);

// ---------- SVG motifs (right side of the route images) ----------

const svg = (children: El[], w = 460, hgt = 460) =>
  h('svg', { width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}`, xmlns: 'http://www.w3.org/2000/svg' }, ...children);
const rect = (x: number, y: number, w: number, hh: number, fill: string, r = 0, stroke?: string) =>
  h('rect', { x, y, width: w, height: hh, rx: r, fill, ...(stroke ? { stroke, strokeWidth: 2 } : {}) });
const poly = (pts: number[][], fill: string, stroke = C.line2) =>
  h('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke, strokeWidth: 2, strokeLinejoin: 'round' });

function cube(cx: number, cy: number, top: string, hot = false) {
  const w = 62, hh = 36, d = 64;
  const side = hot ? '#1FA85A' : C.cap;
  const side2 = hot ? '#168045' : C.sunk;
  const stroke = hot ? C.accent : C.line2;
  return h(
    'g',
    {},
    poly([[cx - w, cy], [cx, cy + hh], [cx, cy + hh + d], [cx - w, cy + d]], side, stroke),
    poly([[cx + w, cy], [cx, cy + hh], [cx, cy + hh + d], [cx + w, cy + d]], side2, stroke),
    poly([[cx, cy - hh], [cx + w, cy], [cx, cy + hh], [cx - w, cy]], top, stroke),
  );
}

type RouteKey = 'projects' | 'timeline' | 'resume' | 'blog' | 'askme' | 'playground';

const motifs: Record<RouteKey, () => El> = {
  playground: () =>
    svg([
      h('path', { d: 'M230 112 L130 190 M230 112 L330 190 M130 250 L230 330 M330 250 L230 330', stroke: C.accent, strokeWidth: 3, strokeDasharray: '8 8', fill: 'none' }),
      cube(230, 70, C.accent, true),
      cube(110, 190, C.surface2),
      cube(350, 190, C.surface2),
      cube(230, 310, C.surface2),
    ]),
  projects: () =>
    svg(
      [0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => {
          const hot = r === 1 && c === 1;
          return rect(20 + c * 144, 20 + r * 144, 128, 128, hot ? C.accent : C.cap, 26, hot ? C.accent : C.line2);
        }),
      ),
    ),
  timeline: () =>
    svg([
      rect(59, 20, 4, 420, C.line2, 2),
      ...[0, 1, 2, 3].flatMap((i) => {
        const y = 50 + i * 110;
        const hot = i === 0;
        return [
          h('circle', { cx: 61, cy: y, r: 16, fill: hot ? C.accent : C.cap, stroke: hot ? C.accent : C.line2, strokeWidth: 3 }),
          rect(110, y - 34, 300 - i * 50, 68, C.cap, 16, hot ? C.accent : C.line2),
          rect(134, y - 8, 140 - i * 20, 16, hot ? C.accent : C.ink3, 8),
        ];
      }),
    ]),
  resume: () =>
    svg([
      rect(60, 10, 340, 440, C.cap, 28, C.line2),
      rect(100, 56, 180, 28, C.accent, 14),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => rect(100, 126 + i * 40, i % 3 === 2 ? 90 : 150, 14, C.ink3, 7)),
      ...[0, 1, 2, 3].map((i) => rect(290, 126 + i * 72, 70, 50, C.surface2, 12, C.line2)),
    ]),
  blog: () =>
    svg([
      rect(60, 10, 340, 440, C.cap, 28, C.line2),
      rect(100, 56, 200, 28, C.accent, 14),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => rect(100, 126 + i * 40, i % 3 === 2 ? 150 : 260, 14, C.ink3, 7)),
    ]),
  askme: () =>
    svg([
      rect(20, 40, 300, 100, C.cap, 30, C.line2),
      rect(52, 80, 180, 16, C.ink3, 8),
      rect(140, 170, 300, 100, C.accent, 30),
      rect(172, 210, 200, 16, C.accentInk, 8),
      rect(20, 300, 340, 100, C.cap, 30, C.line2),
      rect(52, 340, 220, 16, C.ink3, 8),
    ]),
};

// ---------- templates ----------

const ROUTES: Record<RouteKey, { kicker: string; title: string; sub: string; path: string; size?: number }> = {
  projects: { kicker: 'Projects', title: 'Things I have built', sub: 'Products, client work, open source and experiments.', path: '/projects', size: 88 },
  timeline: { kicker: 'Timeline', title: 'Timeline', sub: 'Roles, launches and writing since 2019.', path: '/timeline' },
  resume: { kicker: 'Resume', title: 'Resume', sub: 'Backend, data and cloud engineering since 2019.', path: '/resume' },
  blog: { kicker: 'Blog', title: 'Blog', sub: 'Case studies and notes on the systems I build.', path: '/blog' },
  askme: { kicker: 'Ask me', title: 'Ask me anything', sub: 'Quick answers about my work and experience.', path: '/askme', size: 88 },
  playground: { kicker: 'Playground', title: 'System design playground', sub: 'Scale, break and fix a system. No theory needed.', path: '/playground', size: 80 },
};

function routeTemplate(key: RouteKey) {
  const r = ROUTES[key];
  return frame(
    div(
      { flexDirection: 'column', justifyContent: 'space-between', height: '100%', width: '100%' },
      brand(),
      div(
        { flexDirection: 'column', maxWidth: 590 },
        div({ fontFamily: mono, fontSize: 22, color: C.accent, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 22 }, r.kicker),
        div({ fontWeight: 600, fontSize: r.size ?? 112, color: C.ink, lineHeight: 1.02, letterSpacing: -4 }, r.title),
        div({ fontSize: 30, color: C.ink2, lineHeight: 1.3, marginTop: 26 }, r.sub),
      ),
      footer(r.path),
    ),
    div({ position: 'absolute', right: 64, top: 85 }, motifs[key]()),
  );
}

async function keyboardAside(): Promise<El> {
  const png = await sharp(join(ROOT, 'public', 'posters', 'thk-dark.webp'))
    .extract({ left: 600, top: 230, width: 840, height: 470 })
    .png()
    .toBuffer();
  return h('img', {
    src: `data:image/png;base64,${png.toString('base64')}`,
    width: 840,
    height: 470,
    style: { position: 'absolute', left: 560, top: 240 },
  });
}

function defaultTemplate(aside: El) {
  return frame(
    div(
      { flexDirection: 'column', justifyContent: 'space-between', height: '100%', width: '100%' },
      brand(),
      div(
        { flexDirection: 'column', maxWidth: 560 },
        div({ fontSize: 84, fontWeight: 600, color: C.ink, lineHeight: 1.02, letterSpacing: -3.5 }, 'I build systems that stay up.'),
        div({ fontSize: 28, color: C.ink2, lineHeight: 1.3, marginTop: 28 }, 'Software engineer · backend and cloud infrastructure'),
      ),
      footer(''),
    ),
    aside,
  );
}

const initials = (title: string) => {
  const w = title.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w.slice(0, 2).map((x) => x.charAt(0)).join('') : (w[0] ?? 'G').slice(0, 2)).toUpperCase();
};

const titleSize = (t: string) => (t.length > 40 ? 52 : t.length > 22 ? 62 : 76);

function entryTemplate(o: { kicker: string; title: string; excerpt: string; chips: string[]; path: string; art: El }) {
  return frame(
    div(
      { flexDirection: 'column', justifyContent: 'space-between', height: '100%', width: '100%' },
      div({ alignItems: 'center', justifyContent: 'space-between', width: '100%' }, brand(), div({ flex: 1, justifyContent: 'flex-end' }, footer(o.path))),
      div(
        { flexDirection: 'column', maxWidth: 640 },
        div({ fontFamily: mono, fontSize: 20, color: C.accent, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 20 }, o.kicker),
        div({ fontWeight: 600, fontSize: titleSize(o.title), color: C.ink, lineHeight: 1.04, letterSpacing: -2.5, lineClamp: 2 }, o.title),
        div({ fontSize: 26, color: C.ink2, lineHeight: 1.35, marginTop: 20, lineClamp: 3 }, o.excerpt),
      ),
      div({ alignItems: 'center', gap: 10 }, ...o.chips.slice(0, 4).map(chip)),
    ),
    div({ position: 'absolute', right: 72, top: 170, alignItems: 'center', justifyContent: 'center' }, o.art),
  );
}

async function coverArt(cover: string): Promise<El | null> {
  const file = join(ROOT, 'public', cover);
  if (!(await exists(file))) return null;
  const png = await sharp(file).resize(380, 280, { fit: 'cover', position: 'top' }).png().toBuffer();
  return div(
    { borderRadius: 20, border: `2px solid ${C.line2}`, overflow: 'hidden', width: 384, height: 284 },
    h('img', { src: `data:image/png;base64,${png.toString('base64')}`, width: 380, height: 280 }),
  );
}

const oneLine = (s: string) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > 130 ? `${t.slice(0, 127).replace(/\s\S*$/, '')}...` : t;
};

// ---------- run ----------

async function render(el: El, fonts: Awaited<ReturnType<typeof loadFont>>[], name: string) {
  const out = join(OUT_DIR, name);
  const s = await satori(el, { width: 1200, height: 630, fonts });
  await writeFile(out, new Resvg(s, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
  console.log(`  og: public/og/${name}`);
}

/** Card-sized copies of the project covers (public/projects/800/), for srcset. Committed. */
async function smallCovers() {
  const dir = join(ROOT, 'public', 'projects');
  await mkdir(join(dir, '800'), { recursive: true });
  for (const f of (await readdir(dir)).filter((n) => n.endsWith('.webp'))) {
    await sharp(join(dir, f)).resize(800).webp({ quality: 80 }).toFile(join(dir, '800', f));
  }
}

async function main() {
  await smallCovers();
  await mkdir(OUT_DIR, { recursive: true });
  let fonts: Awaited<ReturnType<typeof loadFont>>[];
  try {
    fonts = await Promise.all(FONTS.map(loadFont));
  } catch (err) {
    console.warn(`[og] skipped (fonts unavailable): ${(err as Error).message}`);
    return;
  }

  await render(defaultTemplate(await keyboardAside()), fonts, 'og-default.png');
  for (const key of Object.keys(ROUTES) as RouteKey[]) await render(routeTemplate(key), fonts, `og-${key}.png`);

  for (const p of posts) {
    await render(
      entryTemplate({
        kicker: p.kind,
        title: p.title,
        excerpt: oneLine(p.tldr),
        chips: [...p.tags.map((t) => `#${t}`), `${p.metadata.readingTime} min read`],
        path: `/blog/${p.slug}`,
        art: cloneElement(motifs.blog() as ReactElement<{ width: number; height: number }>, { width: 330, height: 330 }),
      }),
      fonts,
      `og-${p.slug}.png`,
    );
  }
  for (const p of projects) {
    const art = (p.cover ? await coverArt(p.cover) : null) ?? keycap(220, initials(p.title), { accent: true });
    await render(
      entryTemplate({ kicker: `${p.type} project`, title: p.title, excerpt: oneLine(p.excerpt), chips: p.tech, path: `/projects/${p.slug}`, art }),
      fonts,
      `og-project-${p.slug}.png`,
    );
  }
  console.log(`[og] generated ${1 + Object.keys(ROUTES).length + posts.length + projects.length} images`);
}

main().catch((err) => {
  console.warn(`[og] generation failed: ${(err as Error).message}`);
});
