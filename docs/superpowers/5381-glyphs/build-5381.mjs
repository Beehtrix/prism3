// #5381 (part of #4992): the Queue tiles for the rows no approved drawing covers. Drawings for the owner's approval.
// Run: node build-5381.mjs (writes glyphs-5381.html beside it and prints each drawing's digest).
// Drawing language: the slice 3 file's own (`docs/superpowers/5198-glyphs/build.mjs` on `claude/5198-glyph-drawings`,
// approved 2026-12-14): 24 grid, 1.5 stroke, round caps and joins, currentColor, the context faint at 40%.
// Layer kinds, as that file names them: s stroke · f fill · g ghost stroke (context, 40%) · gd ghost dashed · gf ghost
// fill · k knock-out stroke · kf knock-out fill. The helpers are that file's, number for number.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const n = (v) => +v.toFixed(3);
const R = (x, y, w, h, r) => `M${n(x + r)} ${y}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}Z`;
const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
const P = (...p) => 'M' + p.reduce((a, v, i) => a + (i % 2 ? ` ${v}` : (i ? 'L' : '') + v), '');
const plus = (cx, cy, h) => L(cx, cy - h, cx, cy + h) + L(cx - h, cy, cx + h, cy);

// [id, the row it draws, what it replaces, layers, note]
export const DRAWINGS = [
  ['setup', 'Set up file (the Queue, the run)', 'Tabler stack-2 (layers)',
    [['s', 'M14 3H7A2 2 0 0 0 5 5V19A2 2 0 0 0 7 21H17A2 2 0 0 0 19 19V8Z'], ['s', P(14, 3, 14, 8, 19, 8)], ['s', plus(12, 14.5, 3)]],
    'A page with its corner turned, and a plus: the file gets its pages.'],
  ['color-collection', 'A color collection, and its values (the slide-over, Clean up)', 'Tabler palette',
    [['s', R(3, 4, 18, 16, 2)], ['f', R(6, 7, 4, 4, 1)], ['s', L(13, 9, 18, 9)], ['gf', R(6, 13, 4, 4, 1)], ['s', L(13, 15, 16, 15)]],
    'A collection is a frame of rows. A color one: a swatch and a name per row, the second swatch faint, another color.'],
  ['number-collection', 'Any other collection, and its values (number, string, boolean)', 'Tabler hash',
    [['s', R(3, 4, 18, 16, 2)], ['s', L(6, 9, 13, 9)], ['s', L(6, 15.5, 18, 15.5)], ['s', L(6, 12.5, 6, 15.5) + L(10, 14, 10, 15.5) + L(14, 12.5, 14, 15.5) + L(18, 14, 18, 15.5)]],
    'The same frame, a name over a ruler: a measured value.'],
  ['paint-style', 'Color styles (paint)', 'Tabler palette',
    [['f', 'M12 3L17.5 10.5A6.8 6.8 0 1 1 6.5 10.5Z']],
    'A drop of paint.'],
  ['effect-style', 'Effect styles', 'Tabler stack-2 (layers)',
    [['gf', R(7, 7, 14, 14, 3)], ['f', R(3, 3, 14, 14, 3)]],
    'A card and its shadow, the shadow faint.'],
  ['grid-style', 'Grid styles', 'Tabler stack-2 (layers)',
    [['s', R(3, 3, 18, 18, 2)], ['gf', R(6, 6, 3, 12, 1)], ['gf', R(10.5, 6, 3, 12, 1)], ['gf', R(15, 6, 3, 12, 1)]],
    'A frame and its three columns, faint, as a layout grid draws them.'],
  ['animation-style', 'Animation styles', 'Tabler stack-2 (layers)',
    [['g', P(4, 4, 4, 20, 20, 20)], ['s', 'M4 20A8 8 0 0 0 12 12A8 8 0 0 1 20 4']],
    'An ease-in-out curve over faint axes.'],
];

/** The digest `lint-tile-glyphs.ts` holds a drawing to: sha256 over the JSON of the layers in this file's ink codes, first 16 hex. */
export const digest = (layers) => createHash('sha256').update(JSON.stringify(layers)).digest('hex').slice(0, 16);

const svg = (layers, size) => {
  const ink = { s: '', f: 'fill="currentColor" stroke="none"', g: 'opacity="0.4"', gd: 'opacity="0.5" stroke-dasharray="2 2.5"', gf: 'fill="currentColor" stroke="none" opacity="0.4"' };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${layers.map(([k, d]) => `<path d="${d}" ${ink[k]}/>`).join('')}</svg>`;
};
const tile = (layers, size) => `<span class="tile" style="width:${Math.round(size * 1.5)}px;height:${Math.round(size * 1.5)}px">${svg(layers, size)}</span>`;
const card = ([id, row, was, layers, note]) => `<section class="card"><div class="big">${svg(layers, 72)}</div><div class="meta"><h3>${id}</h3><p class="row">${row}</p><p class="was">Replaces: ${was}</p><p class="note">${note}</p><div class="sizes">${[16, 20, 24].map((s) => `<div class="pair"><div class="light">${tile(layers, s)}</div><div class="dark">${tile(layers, s)}</div><span>${s}px</span></div>`).join('')}</div><code>${digest(layers)}</code></div></section>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = `<!doctype html><meta charset="utf-8"><title>#5381 tile drawings</title><style>
body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#1a1a1a;background:#fff}h1{font-size:18px}h3{margin:0 0 4px;font:600 14px ui-monospace,monospace}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}.card{display:flex;gap:16px;border:1px solid #ddd;border-radius:8px;padding:16px}
.big{color:#1a1a1a}.meta p{margin:2px 0}.row{font-weight:600}.was,.note{color:#555}.sizes{display:flex;gap:12px;margin:8px 0}.pair{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;color:#666}
.tile{display:inline-flex;align-items:center;justify-content:center;border-radius:6px}.light .tile{background:#f2f2f2;color:#3d3d3d}.dark .tile{background:#2c2c2c;color:#d6d6d6}code{font-size:11px;color:#888}
</style><h1>#5381: Queue tiles for the rows no approved drawing covers</h1><p>Seven drawings, for approval. Each at 72px, then as a Queue tile (a 16px glyph in its 24px tile, light and dark) at 16, 20 and 24px. The code under each is the digest the gate holds it to.</p><div class="grid">${DRAWINGS.map(card).join('')}</div>`;
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'glyphs-5381.html'), html);
  for (const [id, , , layers] of DRAWINGS) console.log(`${id.padEnd(18)} ${digest(layers)}`);
}
