// #5381 follow-up (owner answers 2026-12-15, comment 7758644134 on #5381): the collection tiles redrawn so each reads as
// its value type first and collection second (Q5381.1), drawings of their own for string and boolean collections
// (Q5381.3 B), and a mode tile to compare with the `layers` stand-in a Clean up mode row draws today (Q5381.5, open).
// Run: node build-5381b.mjs (writes glyphs-5381b.html beside it and prints each drawing's digest).
// Drawing language: the slice 3 file's own, as `../5381-glyphs/build-5381.mjs` on `claude/5381-glyph-drawings` used it:
// 24 grid, 1.5 stroke, round caps and joins, currentColor, the context faint at 40%. Ink codes: s stroke · f fill ·
// g ghost stroke (context, 40%) · gf ghost fill. The helpers are that file's, number for number, plus a circle.
//
// THE SECOND PASS (owner, 2026-12-16, PR comment 7772217682 on #5452): the drawn directions are dropped. Each collection
// tile is its value type's obvious mark, drawn alone with no card corner: a switch, a palette, "Tt", "123". The marks are
// Tabler's (vendored for the studio chrome), but a tile cannot take a vendored path as it is: the tile gate reads absolute
// M L H V A Z only, and Tabler writes relative commands and, in the palette, three cubic curves. So each is Tabler's
// geometry rewritten in absolute commands at the tile's 1.5 stroke: toggle-left, number-123 and text-size exactly; the
// palette with its three curves as two elliptical arcs. `TABLER` keeps each source as published, for the review page.
// "Tt" is text-size, not typography: Tabler's typography is a serifed A, and the owner's mark is "Tt".
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const n = (v) => +v.toFixed(3);
const R = (x, y, w, h, r) => `M${n(x + r)} ${y}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}Z`;
const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
const P = (...p) => 'M' + p.reduce((a, v, i) => a + (i % 2 ? ` ${v}` : (i ? 'L' : '') + v), '');
const C = (cx, cy, r) => `M${n(cx - r)} ${cy}A${r} ${r} 0 1 0 ${n(cx + r)} ${cy}A${r} ${r} 0 1 0 ${n(cx - r)} ${cy}Z`;

// [id, the row it draws, what it replaces, layers, note]
export const DRAWINGS = [
  ['color-collection', 'A color collection, and its values', 'the first pass\'s two swatches',
    [['s', 'M12 21A9 9 0 0 1 12 3A9 8 0 0 1 21 11A4.5 4 0 0 1 16.5 15H14A2 2 0 0 0 13 18.75A1.3 1.3 0 0 1 12 21'], ['s', C(8.5, 10.5, 1)], ['s', C(12.5, 7.5, 1)], ['s', C(16.5, 10.5, 1)]],
    'A palette: the values are colors. Tabler palette, its curves drawn as arcs.'],
  ['number-collection', 'A number collection, and its values', 'the first pass\'s number sign',
    [['s', 'M3 10L5 8V16'], ['s', 'M9 8H12A1 1 0 0 1 13 9V11A1 1 0 0 1 12 12H10A1 1 0 0 0 9 13V15A1 1 0 0 0 10 16H13'], ['s', 'M17 8H19.5A1.5 1.5 0 0 1 21 9.5V10.5A1.5 1.5 0 0 1 19.5 12H18H19.5A1.5 1.5 0 0 1 21 13.5V14.5A1.5 1.5 0 0 1 19.5 16H17']],
    '"123": the values are numbers. Tabler number-123.'],
  ['string-collection', 'A string collection, and its values', 'the first pass\'s opening quotes',
    [['s', 'M3 7V5H16V7'], ['s', 'M10 5V19'], ['s', 'M12 19H8'], ['s', 'M15 13V12H21V13'], ['s', 'M18 12V19'], ['s', 'M17 19H19']],
    '"Tt": the values are text (a font family, a cut, an easing curve). Tabler text-size.'],
  ['boolean-collection', 'A boolean collection, and its values', 'the first pass\'s check over a cross',
    [['s', 'M2 12A6 6 0 0 1 8 6H16A6 6 0 0 1 22 12A6 6 0 0 1 16 18H8A6 6 0 0 1 2 12'], ['s', C(8, 12, 2)]],
    'A switch: the values are on or off. Tabler toggle-left.'],
  ['mode', 'A Clean up mode row (for comparison)', 'Tabler stack-2 (layers), the chrome\'s stand-in',
    [['g', R(3, 4, 18, 16, 2)], ['s', R(9, 4, 6, 16, 1.5)]],
    'One column of a collection in full ink, the rest faint: a mode is one column of values.'],
];

/** The chrome's `layers` stand-in, vendored Tabler stack-2, drawn beside the mode tile for comparison. Not a drawing. */
/** Each collection mark's Tabler source, as published (relative commands, 2 stroke): shown beside the tile, not a drawing. */
const TABLER = {
  'color-collection': ['palette', ['M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25', 'M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0', 'M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0', 'M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0']],
  'number-collection': ['number-123', ['M3 10l2 -2v8', 'M9 8h3a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 0 -1 1v2a1 1 0 0 0 1 1h3', 'M17 8h2.5a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1 -1.5 1.5h-1.5h1.5a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1 -1.5 1.5h-2.5']],
  'string-collection': ['text-size', ['M3 7v-2h13v2', 'M10 5v14', 'M12 19h-4', 'M15 13v-1h6v1', 'M18 12v7', 'M17 19h2']],
  'boolean-collection': ['toggle-left', ['M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M2 12a6 6 0 0 1 6 -6h8a6 6 0 0 1 6 6a6 6 0 0 1 -6 6h-8a6 6 0 0 1 -6 -6']],
};
const tablerSvg = (ds, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join('')}</svg>`;

const LAYERS = [['s', 'M12 4L4 8L12 12L20 8L12 4'], ['s', 'M4 12L12 16L20 12'], ['s', 'M4 16L12 20L20 16']];

/** The digest `lint-tile-glyphs.ts` holds a drawing to: sha256 over the JSON of the layers in this file's ink codes, first 16 hex. */
export const digest = (layers) => createHash('sha256').update(JSON.stringify(layers)).digest('hex').slice(0, 16);

const svg = (layers, size) => {
  const ink = { s: '', f: 'fill="currentColor" stroke="none"', g: 'opacity="0.4"', gf: 'fill="currentColor" stroke="none" opacity="0.4"' };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${layers.map(([k, d]) => `<path d="${d}" ${ink[k]}/>`).join('')}</svg>`;
};
const tile = (layers, size) => `<span class="tile" style="width:${Math.round(size * 1.5)}px;height:${Math.round(size * 1.5)}px">${svg(layers, size)}</span>`;
const sizes = (layers) => `<div class="sizes">${[16, 20, 24].map((s) => `<div class="pair"><div class="light">${tile(layers, s)}</div><div class="dark">${tile(layers, s)}</div><span>${s}px</span></div>`).join('')}</div>`;
const card = ([id, row, was, layers, note]) => `<section class="card"><div class="big">${svg(layers, 72)}</div><div class="meta"><h3>${id}</h3><p class="row">${row}</p><p class="was">Replaces: ${was}</p><p class="note">${note}</p>${sizes(layers)}${TABLER[id] ? `<p class="was">Source: Tabler ${TABLER[id][0]}, as published</p><div class="src">${tablerSvg(TABLER[id][1], 36)}</div>` : ''}<code>${digest(layers)}</code></div></section>`;
const stand = `<section class="card stand"><div class="big">${svg(LAYERS, 72)}</div><div class="meta"><h3>layers (today)</h3><p class="row">The stand-in a Clean up mode row draws now</p><p class="note">The chrome's generic layers glyph, not a tile drawing. Shown for comparison with the mode tile; no digest.</p>${sizes(LAYERS)}</div></section>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = `<!doctype html><meta charset="utf-8"><title>#5381 collection and mode tiles</title><style>
body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#1a1a1a;background:#fff}h1{font-size:18px}h2{font-size:15px;margin:24px 0 8px}h3{margin:0 0 4px;font:600 14px ui-monospace,monospace}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}.card{display:flex;gap:16px;border:1px solid #ddd;border-radius:8px;padding:16px}.stand{border-style:dashed}
.big{color:#1a1a1a}.src{color:#888;margin:4px 0}.meta p{margin:2px 0}.row{font-weight:600}.was,.note{color:#555}.sizes{display:flex;gap:12px;margin:8px 0}.pair{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;color:#666}
.tile{display:inline-flex;align-items:center;justify-content:center;border-radius:6px}.light .tile{background:#f2f2f2;color:#3d3d3d}.dark .tile{background:#2c2c2c;color:#d6d6d6}code{font-size:11px;color:#888}
</style><h1>#5381 follow-up, second pass: collection tiles as their type's mark, and a mode tile</h1><p>Each at 72px, then as a Queue tile (a 16px glyph in its 24px tile, light and dark) at 16, 20 and 24px. The code under each is the digest the gate holds it to.</p>
<h2>Collections: the value type's mark, alone</h2><div class="grid">${DRAWINGS.slice(0, 4).map(card).join('')}</div>
<h2>A mode, beside today's stand-in</h2><div class="grid">${card(DRAWINGS[4])}${stand}</div>`;
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'glyphs-5381b.html'), html);
  for (const [id, , , layers] of DRAWINGS) console.log(`${id.padEnd(20)} ${digest(layers)}`);
}
