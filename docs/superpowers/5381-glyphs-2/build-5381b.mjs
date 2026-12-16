// #5381 follow-up (owner answers 2026-12-15, comment 7758644134 on #5381): the collection tiles redrawn so each reads as
// its value type first and collection second (Q5381.1), drawings of their own for string and boolean collections
// (Q5381.3 B), and a mode tile to compare with the `layers` stand-in a Clean up mode row draws today (Q5381.5, open).
// Run: node build-5381b.mjs (writes glyphs-5381b.html beside it and prints each drawing's digest).
// Drawing language: the slice 3 file's own, as `../5381-glyphs/build-5381.mjs` on `claude/5381-glyph-drawings` used it:
// 24 grid, 1.5 stroke, round caps and joins, currentColor, the context faint at 40%. Ink codes: s stroke · f fill ·
// g ghost stroke (context, 40%) · gf ghost fill. The helpers are that file's, number for number, plus a circle.
//
// THE FAMILY. A collection tile is its value type's mark in full ink, lower left, with one faint card corner behind it,
// upper right: the mark says what the values are, the corner says there is a set of them. The corner is the same path
// in all four, so the four read as one family and differ only by their mark.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const n = (v) => +v.toFixed(3);
const R = (x, y, w, h, r) => `M${n(x + r)} ${y}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}Z`;
const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
const P = (...p) => 'M' + p.reduce((a, v, i) => a + (i % 2 ? ` ${v}` : (i ? 'L' : '') + v), '');
const C = (cx, cy, r) => `M${n(cx - r)} ${cy}A${r} ${r} 0 1 0 ${n(cx + r)} ${cy}A${r} ${r} 0 1 0 ${n(cx - r)} ${cy}Z`;

/** The collection's faint card corner, behind the mark. */
const CARD = ['g', 'M9 3H19A2 2 0 0 1 21 5V15'];

// [id, the row it draws, what it replaces, layers, note]
export const DRAWINGS = [
  ['color-collection', 'A color collection, and its values', '#5438\'s drawing (a frame of swatch rows)',
    [CARD, ['f', R(3, 10, 7.5, 9, 2)], ['s', R(11.5, 10, 6, 9, 2)]],
    'Two swatches, one filled: the values are colors. Behind them, faint, the corner of the set.'],
  ['number-collection', 'A number collection, and its values', '#5438\'s drawing (a name over a ruler)',
    [CARD, ['s', L(9, 7, 7, 21) + L(14.5, 7, 12.5, 21) + L(4, 11.5, 16.5, 11.5) + L(3.5, 16.5, 16, 16.5)]],
    'A number sign: the values are numbers. The set\'s corner behind it.'],
  ['string-collection', 'A string collection, and its values', 'the number collection\'s drawing',
    [CARD, ['f', C(6.5, 16, 2.5)], ['s', 'M4 16A6 6 0 0 1 8.5 9'], ['f', C(13.5, 16, 2.5)], ['s', 'M11 16A6 6 0 0 1 15.5 9']],
    'Opening quotes: the values are text (a font family, a cut, an easing curve). The set\'s corner behind them.'],
  ['boolean-collection', 'A boolean collection, and its values', 'the number collection\'s drawing',
    [CARD, ['s', P(3.5, 10.5, 6.5, 13.5, 12, 7.5)], ['s', L(4, 15.5, 9.5, 21) + L(9.5, 15.5, 4, 21)]],
    'A check over a cross, true and false: the values are on or off. The set\'s corner behind them.'],
  ['mode', 'A Clean up mode row (for comparison)', 'Tabler stack-2 (layers), the chrome\'s stand-in',
    [['g', R(3, 4, 18, 16, 2)], ['s', R(9, 4, 6, 16, 1.5)]],
    'One column of a collection in full ink, the rest faint: a mode is one column of values.'],
];

/** The chrome's `layers` stand-in, vendored Tabler stack-2, drawn beside the mode tile for comparison. Not a drawing. */
const LAYERS = [['s', 'M12 4L4 8L12 12L20 8L12 4'], ['s', 'M4 12L12 16L20 12'], ['s', 'M4 16L12 20L20 16']];

/** The digest `lint-tile-glyphs.ts` holds a drawing to: sha256 over the JSON of the layers in this file's ink codes, first 16 hex. */
export const digest = (layers) => createHash('sha256').update(JSON.stringify(layers)).digest('hex').slice(0, 16);

const svg = (layers, size) => {
  const ink = { s: '', f: 'fill="currentColor" stroke="none"', g: 'opacity="0.4"', gf: 'fill="currentColor" stroke="none" opacity="0.4"' };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${layers.map(([k, d]) => `<path d="${d}" ${ink[k]}/>`).join('')}</svg>`;
};
const tile = (layers, size) => `<span class="tile" style="width:${Math.round(size * 1.5)}px;height:${Math.round(size * 1.5)}px">${svg(layers, size)}</span>`;
const sizes = (layers) => `<div class="sizes">${[16, 20, 24].map((s) => `<div class="pair"><div class="light">${tile(layers, s)}</div><div class="dark">${tile(layers, s)}</div><span>${s}px</span></div>`).join('')}</div>`;
const card = ([id, row, was, layers, note]) => `<section class="card"><div class="big">${svg(layers, 72)}</div><div class="meta"><h3>${id}</h3><p class="row">${row}</p><p class="was">Replaces: ${was}</p><p class="note">${note}</p>${sizes(layers)}<code>${digest(layers)}</code></div></section>`;
const stand = `<section class="card stand"><div class="big">${svg(LAYERS, 72)}</div><div class="meta"><h3>layers (today)</h3><p class="row">The stand-in a Clean up mode row draws now</p><p class="note">The chrome's generic layers glyph, not a tile drawing. Shown for comparison with the mode tile; no digest.</p>${sizes(LAYERS)}</div></section>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = `<!doctype html><meta charset="utf-8"><title>#5381 collection and mode tiles</title><style>
body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#1a1a1a;background:#fff}h1{font-size:18px}h2{font-size:15px;margin:24px 0 8px}h3{margin:0 0 4px;font:600 14px ui-monospace,monospace}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}.card{display:flex;gap:16px;border:1px solid #ddd;border-radius:8px;padding:16px}.stand{border-style:dashed}
.big{color:#1a1a1a}.meta p{margin:2px 0}.row{font-weight:600}.was,.note{color:#555}.sizes{display:flex;gap:12px;margin:8px 0}.pair{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;color:#666}
.tile{display:inline-flex;align-items:center;justify-content:center;border-radius:6px}.light .tile{background:#f2f2f2;color:#3d3d3d}.dark .tile{background:#2c2c2c;color:#d6d6d6}code{font-size:11px;color:#888}
</style><h1>#5381 follow-up: collection tiles by value type, and a mode tile</h1><p>Each at 72px, then as a Queue tile (a 16px glyph in its 24px tile, light and dark) at 16, 20 and 24px. The code under each is the digest the gate holds it to.</p>
<h2>Collections: the value type first, the set second</h2><div class="grid">${DRAWINGS.slice(0, 4).map(card).join('')}</div>
<h2>A mode, beside today's stand-in</h2><div class="grid">${card(DRAWINGS[4])}${stand}</div>`;
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'glyphs-5381b.html'), html);
  for (const [id, , , layers] of DRAWINGS) console.log(`${id.padEnd(20)} ${digest(layers)}`);
}
