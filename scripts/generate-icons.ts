/**
 * Build-time icon generation from the site mark: a dark keycap with a neon violet G, colours parsed
 * from the dark block of src/styles/tokens.css. The G is a stroked path, so no font is involved.
 * Writes src/app/icon.svg, apple-icon.png (180), favicon.ico (48/32/16) and, for the web manifest,
 * public/icons/icon-{192,512}.png and icon-maskable-{192,512}.png.
 * Run with `bun run icons`; the outputs are committed.
 */
import { Resvg } from '@resvg/resvg-js';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();

async function darkTokens(): Promise<Record<string, string>> {
  const css = await readFile(join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
  const block = css.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1] ?? '';
  const vars: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[m[1]!] = m[2]!.trim();
  return vars;
}

/** 64x64 mark. `bleed` fills the whole square with the page colour and shrinks the keycap into the maskable safe zone. */
function mark(t: Record<string, string | undefined>, bleed: boolean): string {
  const key = `
    <rect width="64" height="64" rx="14" fill="${t['kb-case']}"/>
    <rect x="4" y="3" width="56" height="51" rx="11" fill="${t['kb-cap']}" stroke="${t.line}" stroke-width="1"/>
    <path d="M42.7 21 A13 13 0 1 0 45 30 H33" fill="none" stroke="${t.accent}" stroke-width="7" stroke-linejoin="miter"/>`;
  const body = bleed
    ? `<rect width="64" height="64" fill="${t.bg}"/><g transform="translate(10.4 10.4) scale(.675)">${key}</g>`
    : key;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
}

const png = (svg: string, size: number) =>
  Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng());

/** Minimal ICO container embedding PNG images. */
function buildIco(images: Array<{ size: number; png: Buffer }>): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, png: data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size, 0);
    e.writeUInt8(size, 1);
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

const t = await darkTokens();
for (const k of ['bg', 'line', 'accent', 'kb-case', 'kb-cap']) if (!t[k]) throw new Error(`token --${k} missing in tokens.css dark block`);
const any = mark(t, false);
const bleed = mark(t, true);
const out = join(ROOT, 'public', 'icons');
await mkdir(out, { recursive: true });

await writeFile(join(ROOT, 'src', 'app', 'icon.svg'), any);
await writeFile(join(ROOT, 'src', 'app', 'apple-icon.png'), png(bleed, 180));
await writeFile(join(ROOT, 'src', 'app', 'favicon.ico'), buildIco([48, 32, 16].map((size) => ({ size, png: png(any, size) }))));
for (const size of [192, 512]) {
  await writeFile(join(out, `icon-${size}.png`), png(any, size));
  await writeFile(join(out, `icon-maskable-${size}.png`), png(bleed, size));
}
console.log('[icons] generated icon.svg, apple-icon.png, favicon.ico, public/icons/*');
