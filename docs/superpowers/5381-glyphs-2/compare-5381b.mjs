// #5381 follow-up: how close each new drawing is to every drawing already in the drawer, and to each other, at 16px; and
// a PNG of the review page. Run from a checkout with node_modules, with this branch's files beside it:
//   node docs/superpowers/5381-glyphs-2/compare-5381b.mjs <tile-glyphs.json>
// <tile-glyphs.json> is the drawer's other drawings as [name, layers] pairs, in the drawing file's ink codes: the 61
// approved component drawings and every row tile on main but the two collection drawings these replace. The measure is
// slice 3's: each glyph rasterized at 16px, ink black on white, and the difference of two is the share of their ink
// that does not overlap (sum |a - b| over sum max(a, b), per pixel, in coverage).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DRAWINGS } from './build-5381b.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const approved = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const mine = DRAWINGS.map(([id, , , layers]) => [id, layers]);
const ink = { s: '', f: 'fill="#000" stroke="none"', g: 'opacity="0.4"', gd: 'opacity="0.5" stroke-dasharray="2 2.5"', gf: 'fill="#000" stroke="none" opacity="0.4"', k: '', kf: '' };
const svg = (layers) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${layers.filter(([k]) => k !== 'k' && k !== 'kf').map(([k, d]) => `<path d="${d}" ${ink[k]}/>`).join('')}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
const all = [...mine.map(([n, l]) => [n, l, true]), ...approved.map(([n, l]) => [n, l, false])];
const cov = await page.evaluate(async (items) => Promise.all(items.map(([, s]) => new Promise((done) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 16, 16); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, 16, 16).data; const out = [];
    for (let i = 0; i < d.length; i += 4) out.push(1 - d[i] / 255);
    done(out);
  };
  img.src = `data:image/svg+xml;base64,${btoa(s)}`;
}))), all.map(([n, l]) => [n, svg(l)]));
const diff = (a, b) => { let num = 0, den = 0; for (let i = 0; i < a.length; i++) { num += Math.abs(a[i] - b[i]); den += Math.max(a[i], b[i]); } return den ? num / den : 0; };
const pairs = [];
for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < all.length; j++) pairs.push([all[i][0], all[j][0], diff(cov[i], cov[j])]);
pairs.sort((a, b) => a[2] - b[2]);
const lines = ['| # | Pair | Difference |', '|---|---|---|', ...pairs.slice(0, 10).map(([a, b, d], k) => `| ${k + 1} | ${a} · ${b} | ${Math.round(d * 100)}% |`)];
const nearest = mine.map(([n], i) => { const p = pairs.filter(([a, b]) => a === n || b === n)[0]; return `- ${n}: nearest ${p[0] === n ? p[1] : p[0]}, ${Math.round(p[2] * 100)}%`; });
writeFileSync(join(HERE, 'closest-5381b.md'), `# #5381 follow-up: the closest pairs at 16px\n\nEach new drawing against the drawer's ${approved.length} other drawings and the other ${mine.length - 1} new ones (the measure is in compare-5381b.mjs).\n\n${lines.join('\n')}\n\nEach new drawing's nearest:\n\n${nearest.join('\n')}\n`);
console.log(lines.join('\n')); console.log(nearest.join('\n'));

await page.setViewportSize({ width: 1400, height: 900 });
await page.goto(`file://${join(HERE, 'glyphs-5381b.html')}`);
await page.screenshot({ path: join(HERE, 'glyphs-5381b.png'), fullPage: true });
await browser.close();
