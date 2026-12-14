// Run: node build.mjs (writes glyphs-5198.html beside it). Builds glyphs-5198.html: one drawn glyph per component def, plus Theme and Docs tiles.
// Drawing language: the drawer's own (dom.ts drawn()): 24 grid, 1.5 stroke, round caps/joins, currentColor.
// Layer kinds: s stroke · f fill · g ghost stroke (context, 40%) · gd ghost dashed · gf ghost fill · k knock-out stroke · kf knock-out fill.
import { writeFileSync } from 'node:fs';

const n = (v) => +v.toFixed(3);
const R = (x, y, w, h, r) => `M${n(x + r)} ${y}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}Z`;
const C = (cx, cy, r) => `M${n(cx - r)} ${cy}A${r} ${r} 0 1 0 ${n(cx + r)} ${cy}A${r} ${r} 0 1 0 ${n(cx - r)} ${cy}Z`;
const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
const P = (...p) => 'M' + p.reduce((a, v, i) => a + (i % 2 ? ` ${v}` : (i ? 'L' : '') + v), '');
const plus = (cx, cy, h) => L(cx, cy - h, cx, cy + h) + L(cx - h, cy, cx + h, cy);
const chevR = (x, cy, h = 2.5) => P(x, cy - h, x + h, cy, x, cy + h);
const chevD = (cx, y, h = 2.5) => P(cx - h, y, cx, y + h, cx + h, y);

// [id, family, layers, note?]  note starting with "!" is a weak flag.
const G = [
  // Theme (the Queue's first row)
  ['theme', 'Theme', [['s', C(12, 12, 8)], ['f', 'M12 4A8 8 0 0 1 12 20Z']], 'The Theme row. A split disc: the mode pair.'],

  // Form controls: actions
  ['button', 'Form controls', [['s', R(3, 8, 18, 8, 2)], ['s', L(9, 12, 15, 12)]]],
  ['icon-button', 'Form controls', [['s', R(5, 5, 14, 14, 3)], ['s', plus(12, 12, 3)]]],
  ['flush-icon-button', 'Form controls', [['gd', R(4, 4, 16, 16, 3)], ['s', plus(12, 12, 4.5)]], 'The container is dashed ghost: the hit area without a fill.'],
  ['toggle-button', 'Form controls', [['f', R(3, 8, 18, 8, 2)], ['k', P(9.5, 12, 11.25, 13.75, 14.5, 10.25)]], 'A filled button with a check: it stays pressed.'],
  ['button-group', 'Form controls', [['s', R(2, 8, 9, 8, 2)], ['f', R(13, 8, 9, 8, 2)]]],
  ['segmented-control', 'Form controls', [['s', R(2, 7, 20, 10, 5)], ['f', R(4.5, 9.5, 8, 5, 2.5)]]],
  ['sign-in-button', 'Form controls', [['s', 'M14 4H18A2 2 0 0 1 20 6V18A2 2 0 0 1 18 20H14'], ['s', L(4, 12, 14, 12)], ['s', P(10, 8, 14, 12, 10, 16)]]],
  ['wallet-button', 'Form controls', [['s', R(3, 6, 18, 13, 2)], ['s', R(15, 10, 6, 5, 1.5)], ['f', C(17.5, 12.5, 0.75)]]],
  // Form controls: choice
  ['checkbox-control', 'Form controls', [['s', R(5, 5, 14, 14, 2.5)], ['s', P(8.5, 12, 11, 14.5, 15.5, 9.5)]]],
  ['checkbox-row', 'Form controls', [['f', R(3, 8, 8, 8, 2)], ['k', P(5, 12, 6.5, 13.5, 9, 10.5)], ['s', L(14, 12, 21, 12)]], 'Box filled so the 5px check survives at 16px.'],
  ['checkbox-group', 'Form controls', [['f', R(3, 4.5, 6, 6, 1.5)], ['s', L(12, 7.5, 21, 7.5)], ['s', R(3, 13.5, 6, 6, 1.5)], ['s', L(12, 16.5, 19, 16.5)]]],
  ['radio-control', 'Form controls', [['s', C(12, 12, 7)], ['f', C(12, 12, 3)]]],
  ['radio-row', 'Form controls', [['s', C(7, 12, 4)], ['f', C(7, 12, 1.75)], ['s', L(14, 12, 21, 12)]]],
  ['radio-group', 'Form controls', [['s', C(6, 7.5, 3)], ['f', C(6, 7.5, 1.25)], ['s', L(12, 7.5, 21, 7.5)], ['s', C(6, 16.5, 3)], ['s', L(12, 16.5, 19, 16.5)]]],
  ['switch-control', 'Form controls', [['s', R(3, 7, 18, 10, 5)], ['f', C(16, 12, 3)]]],
  ['switch-row', 'Form controls', [['s', L(3, 12, 9, 12)], ['s', R(12, 8, 10, 8, 4)], ['f', C(18, 12, 2)]], 'Label leads, switch trails, as the def does.'],
  ['tag', 'Form controls', [['s', R(3, 8, 18, 8, 4)], ['s', L(7, 12, 12, 12)], ['s', L(15, 10.5, 18, 13.5) + L(18, 10.5, 15, 13.5)]]],
  ['tag-group', 'Form controls', [['s', R(2, 4.5, 11, 6, 3)], ['s', R(15, 4.5, 7, 6, 3)], ['s', R(2, 13.5, 8, 6, 3)], ['s', R(12, 13.5, 10, 6, 3)]]],
  // Form controls: text entry
  ['text-field', 'Form controls', [['s', R(3, 7, 18, 10, 2)], ['s', L(7, 10, 7, 14)]], '!Shares its box with Password field and Select: the closest trio on the page, 17 to 18% apart at 16px. Only the caret, the dots and the chevron separate them.'],
  ['textarea', 'Form controls', [['s', R(3, 4, 18, 16, 2)], ['s', L(7, 8.5, 17, 8.5)], ['s', L(7, 12.5, 13, 12.5)], ['s', L(14.5, 17.5, 17.5, 14.5)]]],
  ['password-field', 'Form controls', [['s', R(3, 7, 18, 10, 2)], ['f', C(8, 12, 1.25)], ['f', C(12, 12, 1.25)], ['f', C(16, 12, 1.25)]]],
  ['search-field', 'Form controls', [['s', R(2, 7, 20, 10, 5)], ['s', C(8.5, 11.5, 2.25)], ['s', L(10.2, 13.2, 12, 15)]]],
  ['card-number-field', 'Form controls', [['s', R(3, 5, 18, 14, 2)], ['s', L(3, 9.5, 21, 9.5)], ['s', L(7, 15, 10, 15)]], 'Drawn as the card, not the field: the field shape is taken five times over.'],
  ['code-input', 'Form controls', [['g', R(2, 6, 5, 12, 1.5)], ['s', R(9.5, 6, 5, 12, 1.5)], ['f', C(12, 12, 1.25)], ['g', R(17, 6, 5, 12, 1.5)]], 'The def is one cell, so one cell is full ink and its neighbors ghost.'],
  ['select', 'Form controls', [['s', R(3, 7, 18, 10, 2)], ['s', chevD(16, 11, 2)]]],
  ['slider', 'Form controls', [['g', L(3, 12, 21, 12)], ['s', L(3, 12, 7, 12)], ['f', C(11, 12, 3.5)]], 'The def is the thumb: the thumb is full ink, the track mostly ghost.'],
  ['counter', 'Form controls', [['s', C(5.5, 12, 3.5)], ['s', L(4, 12, 7, 12)], ['s', L(12, 9.5, 12, 14.5)], ['s', C(18.5, 12, 3.5)], ['s', plus(18.5, 12, 1.5)]]],
  ['field-label', 'Form controls', [['s', L(3, 9, 12, 9)], ['s', L(16, 7, 16, 11) + L(14.27, 8, 17.73, 10) + L(14.27, 10, 17.73, 8)], ['g', R(3, 14, 18, 6, 2)]], '!The required asterisk carries it; at 16px it reads as a blob.'],
  ['field-message', 'Form controls', [['g', R(3, 3, 18, 8, 2)], ['f', C(5, 16.5, 1.75)], ['s', L(9, 16.5, 20, 16.5)]], '!The status dot plus a line: close to list-item at 16px.'],

  // Navigation
  ['link', 'Navigation', [['s', L(9, 15, 15, 9)], ['s', 'M11 6L11.463 5.464A5 5 0 0 1 18.534 12.536L18 13'], ['s', 'M13 18L12.603 18.534A5.068 5.068 0 0 1 5.476 18.534A4.972 4.972 0 0 1 5.476 11.463L6 11']]],
  ['breadcrumbs', 'Navigation', [['s', L(3, 12, 8, 12)], ['s', chevR(10.5, 12, 3)], ['s', L(16, 12, 21, 12)]]],
  ['breadcrumb-item', 'Navigation', [['g', chevR(2.5, 12, 2.5)], ['s', L(8, 12, 16, 12)], ['g', chevR(19.5, 12, 2.5)]]],
  ['breadcrumb-separator', 'Navigation', [['g', L(2, 12, 7, 12)], ['s', chevR(10.5, 12, 3.5)], ['g', L(17, 12, 22, 12)]]],
  ['nav-item', 'Navigation', [['f', R(6, 8.5, 12, 2.5, 1.25)], ['f', R(5, 16, 14, 2, 1)]], '!Same bar as Tab (the def says so on purpose); only the bold label separates them.'],
  ['page-nav', 'Navigation', [['s', L(3, 10, 7, 10)], ['s', L(10, 10, 14, 10)], ['s', L(17, 10, 21, 10)], ['f', R(9.5, 13.5, 5, 2, 1)]], '!A row of tabs with the bar under the middle one: reads as tabs.'],
  ['tab', 'Navigation', [['g', L(2, 10, 5, 10)], ['s', L(9, 10, 15, 10)], ['f', R(8.5, 13.5, 7, 2, 1)], ['g', L(19, 10, 22, 10)]]],
  ['tabs', 'Navigation', [['s', L(3, 5.5, 7, 5.5)], ['s', L(10, 5.5, 14, 5.5)], ['s', L(17, 5.5, 21, 5.5)], ['f', R(2.5, 8, 5, 2, 1)], ['s', R(3, 13, 18, 8, 2)]], 'Tabs carry their panel, so they part from Page nav.'],
  ['pagination', 'Navigation', [['g', P(5, 9, 2.5, 12, 5, 15)], ['s', R(8, 6, 8, 12, 2)], ['s', L(12, 9.5, 12, 14.5)], ['g', P(19, 9, 21.5, 12, 19, 15)]]],
  ['steps', 'Navigation', [['f', C(4.5, 12, 2.5)], ['s', L(7.5, 12, 9, 12)], ['s', C(12, 12, 2.5)], ['s', L(15, 12, 16.5, 12)], ['s', C(19.5, 12, 2.5)]]],
  ['step-item', 'Navigation', [['f', C(6, 9, 3)], ['s', L(11, 9, 21, 9)], ['s', L(3, 16.5, 10, 16.5)]], 'Disc, the line to the next step, and the step name under it.'],
  ['menu', 'Navigation', [['g', R(2, 3, 20, 18, 2)], ['g', L(5.5, 7.5, 14, 7.5)], ['s', P(5, 12, 6.5, 13.5, 9, 10.5)], ['s', L(11.5, 12, 15.5, 12)], ['s', chevR(17.75, 12, 2)], ['g', L(5.5, 16.5, 12, 16.5)]], 'The def is one action, so one row is full ink inside a ghost menu.'],
  ['accordion', 'Navigation', [['s', L(3, 6, 13, 6)], ['s', chevD(18, 5, 2)], ['s', L(3, 10.5, 21, 10.5)], ['s', L(3, 15, 18, 15)], ['s', L(3, 19, 12, 19)]]],
  ['accordion-indicator', 'Navigation', [['s', chevD(6.5, 10, 3.5)], ['s', plus(17, 12, 4)]], '!The two indicator glyphs side by side. Reads as two icons, not one part.'],

  // Feedback
  ['badge', 'Feedback', [['f', R(5, 9, 14, 6, 3)], ['kf', R(8.25, 11.25, 7.5, 1.5, 0.75)]]],
  ['banner', 'Feedback', [['g', L(2, 3.5, 14, 3.5)], ['s', R(2, 7, 20, 10, 2)], ['f', C(6, 12, 1.5)], ['s', L(9.5, 12, 18, 12)], ['g', L(2, 20.5, 17, 20.5)]], 'Ghost page lines above and below: the banner sits in the flow.'],
  ['toast', 'Feedback', [['g', L(4, 5, 20, 5)], ['g', L(4, 9, 15, 9)], ['s', R(4, 13, 16, 7, 2)], ['f', C(7.5, 16.5, 1.25)], ['s', L(10.5, 16.5, 16.5, 16.5)]]],
  ['progress', 'Feedback', [['s', R(3, 10.5, 18, 3, 1.5)], ['f', R(3, 10.5, 10, 3, 1.5)]]],
  ['spinner', 'Feedback', [['g', C(12, 12, 8)], ['s', 'M12 4A8 8 0 0 1 20 12']]],
  ['skeleton', 'Feedback', [['gf', C(6.5, 8, 3.5)], ['gf', R(12, 5.5, 9, 2.5, 1.25)], ['gf', R(12, 9.5, 6, 2.5, 1.25)], ['gf', R(3, 14.5, 18, 2.5, 1.25)], ['gf', R(3, 18.5, 12, 2.5, 1.25)]], 'All ghost fill: the only glyph with no full ink, which is the point.'],

  // Overlays
  ['dialog', 'Overlays', [['gf', R(2, 3, 20, 18, 2)], ['f', R(5.5, 6.5, 13, 11, 2)], ['kf', R(8, 9, 6, 1.5, 0.75)], ['kf', R(12.5, 13, 3.5, 2, 1)]], 'A solid panel on a ghost scrim.'],
  ['popover', 'Overlays', [['g', R(2, 16, 8, 5, 1.5)], ['s', R(6, 3, 16, 10, 2)], ['s', L(9, 6.5, 18, 6.5)], ['s', L(9, 9.5, 15, 9.5)]]],
  ['tooltip', 'Overlays', [['s', 'M6 3H18A2 2 0 0 1 20 5V9A2 2 0 0 1 18 11H13.5L12 13L10.5 11H6A2 2 0 0 1 4 9V5A2 2 0 0 1 6 3Z'], ['s', L(8, 7, 16, 7)], ['g', R(8, 16, 8, 5, 1.5)]]],

  // Media
  ['avatar', 'Media', [['s', C(12, 12, 9)], ['s', C(12, 10, 3)], ['s', 'M6.5 18.2A6.5 6.5 0 0 1 17.5 18.2']]],
  ['image', 'Media', [['s', R(3, 4, 18, 16, 2)], ['s', P(3, 16, 8, 11, 13, 16, 15, 14, 20.414, 19.414)], ['s', C(15.5, 8.5, 1.5)]]],
  ['icon', 'Media', [['s', 'M12 17.75L5.828 20.995L7.007 14.122L2.007 9.255L8.907 8.255L11.993 2.002L15.079 8.255L21.979 9.255L16.979 14.122L18.158 20.995Z']]],
  ['provider-logo', 'Media', [['s', C(9.5, 12, 5)], ['s', C(14.5, 12, 5)]], 'A generic mark: no provider is named or drawn.'],
  ['veil', 'Media', [['s', R(3, 4, 18, 16, 2)], ['g', P(3, 13, 8, 8.5, 13, 13)], ['f', 'M3 13H21V18A2 2 0 0 1 19 20H5A2 2 0 0 1 3 18Z'], ['kf', R(6, 15.75, 9, 1.5, 0.75)]], '!A solid lower half with text knocked out. Solid, not a fade.'],

  // Layout
  ['divider', 'Layout', [['g', L(3, 6, 15, 6)], ['s', L(2, 12, 22, 12)], ['g', L(3, 18, 17, 18)]]],
  ['list', 'Layout', [['f', C(4.5, 6, 1.25)], ['s', L(8.5, 6, 20, 6)], ['f', C(4.5, 12, 1.25)], ['s', L(8.5, 12, 18, 12)], ['f', C(4.5, 18, 1.25)], ['s', L(8.5, 18, 20, 18)]]],
  ['list-item', 'Layout', [['f', C(4.5, 7, 1.25)], ['s', L(8.5, 7, 20, 7)], ['s', L(8.5, 11.5, 16, 11.5)], ['g', C(4.5, 17.5, 1.25)], ['g', L(8.5, 17.5, 19, 17.5)]], 'Text that wraps under itself, and a ghost next item.'],
  ['focus-ring', 'Layout', [['s', R(2.5, 6, 19, 12, 4)], ['g', R(5.5, 9, 13, 6, 2)]], '!A ring around a ghost control: close to button at 16px.'],

  // Docs (the Queue's last rows)
  ['usage-panels', 'Docs', [['s', R(3, 4, 18, 16, 2)], ['s', R(6, 7.5, 7, 4, 1.5)], ['s', L(6, 15, 18, 15)], ['s', L(6, 17.5, 13, 17.5)]], 'Usage panels: a frame showing a component, then its notes.'],
  ['style-guides', 'Docs', [['s', R(4, 3, 16, 18, 2)], ['f', R(7, 6, 3, 3, 0.75)], ['f', R(10.5, 6, 3, 3, 0.75)], ['gf', R(14, 6, 3, 3, 0.75)], ['s', L(7, 13, 17, 13)], ['s', L(7, 16.5, 13, 16.5)]], 'Style guides: swatches over type lines.'],
];

// Second variants for the hardest six.
const V = {
  'nav-item': [[['f', R(3, 7, 2, 10, 1)], ['s', R(8, 9.5, 5, 5, 1.25)], ['f', R(15, 11, 6, 2.5, 1.25)]], 'Side-nav reading: a leading bar, an icon, a bold label. Breaks from Tab, but the def puts the bar below.'],
  'page-nav': [[['g', R(2, 2.5, 20, 19, 2)], ['s', L(5, 7, 8, 7)], ['s', L(10.5, 7, 13.5, 7)], ['s', L(16, 7, 19, 7)], ['f', R(10, 9.5, 4, 2, 1)], ['g', L(5, 15, 19, 15)], ['g', L(5, 18.5, 14, 18.5)]], 'The nav row at the top of a ghost page, not over a panel.'],
  'accordion-indicator': [[['g', R(2, 7, 20, 10, 2)], ['g', L(5, 12, 11, 12)], ['s', chevD(16.5, 10.5, 2.5)]], 'The chevron in a ghost header row: one part in place.'],
  'field-message': [[['g', R(3, 3, 18, 7, 2)], ['s', C(6, 16.5, 3)], ['s', L(6, 15, 6, 16.5)], ['f', C(6, 18.25, 0.6)], ['s', L(11.5, 16.5, 20, 16.5)]], 'A real status mark (!), larger, so it parts from List item.'],
  'veil': [[['s', R(3, 4, 18, 16, 2)], ['g', P(3, 13, 8, 8.5, 13, 13)], ['grad', 'M3 9H21V18A2 2 0 0 1 19 20H5A2 2 0 0 1 3 18Z'], ['kf', R(6, 15.75, 9, 1.5, 0.75)]], 'A real fade from the bottom edge (needs a gradient, one opacity ramp of currentColor).'],
  'focus-ring': [[['gd', R(2.5, 6, 19, 12, 4)], ['s', R(5.5, 9, 13, 6, 2)]], 'Swapped: the control solid, the ring dashed. Reads as focus, but the ring is the def.'],
};

const FAMILIES = ['Form controls', 'Navigation', 'Feedback', 'Overlays', 'Media', 'Layout'];

let uid = 0;
const svg = (layers, size) => {
  const id = `g${uid++}`;
  const knocks = layers.filter(([k]) => k === 'k' || k === 'kf');
  const mask = knocks.length
    ? `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/>${knocks.map(([k, d]) => k === 'k' ? `<path d="${d}" fill="none" stroke="#000" stroke-width="1.5"/>` : `<path d="${d}" fill="#000"/>`).join('')}</mask>` : '';
  const grad = layers.some(([k]) => k === 'grad') ? `<linearGradient id="${id}g" x1="0" y1="9" x2="0" y2="20" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient>` : '';
  const body = layers.filter(([k]) => k !== 'k' && k !== 'kf').map(([k, d]) => {
    switch (k) {
      case 's': return `<path d="${d}"/>`;
      case 'f': return `<path d="${d}" fill="currentColor" stroke="none"/>`;
      case 'g': return `<path d="${d}" opacity="0.4"/>`;
      case 'gd': return `<path d="${d}" opacity="0.5" stroke-dasharray="2 2.5"/>`;
      case 'gf': return `<path d="${d}" fill="currentColor" stroke="none" opacity="0.4"/>`;
      case 'grad': return `<path d="${d}" fill="url(#${id}g)" stroke="none"/>`;
    }
  }).join('');
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>${mask}${grad}</defs><g${mask ? ` mask="url(#${id}m)"` : ''}>${body}</g></svg>`;
};

// The real tile is 24px holding a 16px glyph (space-300, icon-xs). Larger sizes keep that 1.5 ratio and scale the 4px radius.
const tile = (layers, g) => `<span class="tile" style="width:${g * 1.5}px;height:${g * 1.5}px;border-radius:${4 * g / 16}px">${svg(layers, g)}</span>`;
const tiles = (layers) => [16, 20, 24].map((g) => `<span class="sz">${tile(layers, g)}<i>${g}</i></span>`).join('');
const label = (id) => ({ 'usage-panels': 'Usage panels', 'style-guides': 'Style guides', theme: 'Theme' }[id] ?? id);
const big = (layers) => `<span class="big">${svg(layers, 72)}</span>`;
const card = (id, layers, note, tag = '') => {
  const weak = note?.startsWith('!');
  return `<figure class="card${weak ? ' weak' : ''}" data-id="${id}${tag}"><figcaption><b>${label(id)}${tag ? ' <em>B</em>' : ''}</b>${weak ? '<span class="flag">weak</span>' : ''}</figcaption>
<div class="row">${big(layers)}<div class="modes"><div class="mode light">${tiles(layers)}</div><div class="mode dark">${tiles(layers)}</div></div></div>
${note ? `<p>${weak ? note.slice(1) : note}</p>` : ''}</figure>`;
};

// A few drawer rows, as the Queue lays them out, light and dark.
const qrow = (id, name, line2, word, held) => {
  const layers = G.find((g) => g[0] === id)[2];
  return `<div class="qrow${held ? ' held' : ''}">${tile(layers, 16)}<span class="qtext"><span class="qname">${name}</span><span class="q2">${line2}</span></span><span class="qword">${word}</span></div>`;
};
const queue = () => {
  const rows = [qrow('theme', 'Theme', '3 colors changed', 'Update'), qrow('button', 'Button', '2 sizes changed', 'Update'), qrow('checkbox-row', 'Checkbox row', 'Label spacing changed', 'Update'), qrow('tabs', 'Tabs', 'Hand-edited', 'Held', true), qrow('toast', 'Toast', 'New in this version', 'Add'), qrow('usage-panels', 'Usage panels', '4 panels changed', 'Update')].join('');
  return `<div class="queue"><div class="mode light qpanel">${rows}</div><div class="mode dark qpanel">${rows}</div></div>`;
};

const sections = [['Theme', G.filter((g) => g[1] === 'Theme')], ...FAMILIES.map((f) => [f, G.filter((g) => g[1] === f)]), ['Docs', G.filter((g) => g[1] === 'Docs')]];
const comps = G.filter((g) => !['Theme', 'Docs'].includes(g[1])).length;

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>#5198 slice 3: Queue glyphs, drawings for review</title>
<style>
:root { --l-bg:#ffffff; --l-fill:#f7f7f7; --l-icon:#67696b; --l-text:#0d0d0e; --l-text2:#67696b;
        --d-bg:#0d0d0e; --d-fill:#171718; --d-icon:#808284; --d-text:#f7f7f7; --d-text2:#808284; }
* { box-sizing: border-box; }
body { margin:0; padding:32px 40px 48px; width:1280px; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; background:#eceded; color:#0d0d0e; }
h1 { font-size:22px; margin:0 0 6px; } h2 { font-size:15px; margin:28px 0 10px; text-transform:none; letter-spacing:.01em; }
h2 small { font-weight:400; color:#67696b; }
.lede { color:#3b3d3f; max-width:1150px; margin:0 0 4px; } .lede code { font-size:12px; }
.grid { display:grid; grid-template-columns:repeat(4, 1fr); gap:10px; }
.card { margin:0; background:#fff; border:1px solid #dcdddd; border-radius:8px; padding:10px 12px 10px; }
.card.weak { border-color:#b06a00; box-shadow: inset 0 0 0 1px #b06a00; }
figcaption { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:13px; }
figcaption em { font-style:normal; font-size:11px; padding:0 5px; border-radius:3px; background:#0d0d0e; color:#fff; margin-left:4px; }
.flag { font-size:11px; color:#7a4a00; background:#fff1db; border-radius:3px; padding:0 6px; }
.row { display:flex; gap:10px; align-items:center; }
.big { display:inline-flex; width:84px; height:84px; flex:none; align-items:center; justify-content:center; color:#2a2c2e; border-radius:6px;
  background-color:#fafafa; background-image: linear-gradient(#e6e7e7 1px, transparent 1px), linear-gradient(90deg, #e6e7e7 1px, transparent 1px);
  background-size: 3px 3px; background-position: 6px 6px; }
.big svg { stroke-width:1.5; }
.modes { display:flex; flex-direction:column; gap:4px; flex:1; }
.mode { display:flex; align-items:flex-end; gap:10px; padding:6px 8px 4px; border-radius:6px; }
.mode.light { background:var(--l-bg); box-shadow: inset 0 0 0 1px #e9e9e9; } .mode.dark { background:var(--d-bg); }
.mode.light .tile { background:var(--l-fill); color:var(--l-icon); } .mode.dark .tile { background:var(--d-fill); color:var(--d-icon); }
.sz { display:inline-flex; flex-direction:column; align-items:center; gap:1px; } .sz i { font-style:normal; font-size:9px; color:#9a9c9e; }
.tile { flex:none; display:inline-flex; align-items:center; justify-content:center; }
.tile svg { display:block; }
.card p { margin:8px 0 0; font-size:11.5px; color:#4a4c4e; line-height:1.35; }
.queue { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.qpanel { flex-direction:column; align-items:stretch; gap:0; padding:8px 16px; }
.qrow { display:flex; align-items:flex-start; gap:12px; padding:8px 0; }
.qrow .tile { width:24px; height:24px; border-radius:4px; margin-top:4px; }
.qtext { display:flex; flex-direction:column; gap:4px; flex:1; padding-top:6px; }
.qname { font-size:0.875rem; line-height:1.2; } .q2 { font-size:0.6875rem; } .qword { font-size:0.75rem; min-height:32px; display:inline-flex; align-items:center; }
.light .qname { color:var(--l-text); } .light .q2, .light .qword { color:var(--l-text2); }
.dark .qname { color:var(--d-text); } .dark .q2, .dark .qword { color:var(--d-text2); }
.qrow.held > * { opacity:.5; }
.pairs { display:grid; grid-template-columns:repeat(2, 1fr); gap:10px; }
.pair { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
table.near { border-collapse:collapse; font-size:12px; background:#fff; border-radius:8px; overflow:hidden; }
table.near td, table.near th { padding:4px 10px; border-bottom:1px solid #eee; text-align:left; } table.near .t { display:inline-flex; vertical-align:middle; }
table.near .tile { background:var(--l-fill); color:var(--l-icon); width:24px; height:24px; border-radius:4px; }
.legend { display:flex; gap:18px; font-size:12px; color:#3b3d3f; margin:8px 0 0; flex-wrap:wrap; }
</style>
<body>
<h1>Queue glyphs: drawings for review <small style="font-weight:400;color:#67696b">#5198 slice 3 · not built</small></h1>
<p class="lede">One glyph per component def (${comps}), plus the Theme row and the two Docs rows. Drawn in the drawer's own icon language, the one <code>glyph()</code> renders: a 24 grid, a 1.5 stroke, round caps and joins, <code>currentColor</code>. Each card shows the drawing at 72px on its grid, then the real tile (24px holding a 16px glyph, <code>fill-1</code> under <code>icon-2</code>) and two larger tiles at the same 1.5 ratio, on the light and dark page.</p>
<p class="lede"><b>Convention:</b> the component itself is full ink, and the context it lives in is ghost ink at 40%. That keeps a control, its row and its group apart (a checkbox, a checkbox row, a checkbox group) without inventing shapes. Cards outlined in amber are the weak ones, and the hardest six have a <em style="font-style:normal;font-size:11px;padding:0 5px;border-radius:3px;background:#0d0d0e;color:#fff">B</em> variant at the end.</p>
<div class="legend"><span>Sizes under each tile are the glyph's px; tiles are 24, 30, 36.</span><span>Text: system UI font, not the chrome font.</span><span>Building needs <code>drawn()</code> to take a fill, a ghost and a knock-out per path; today it strokes every path.</span></div>

<h2>In the drawer <small>· six Queue rows with the 16px glyph, as the Queue lays them out (held row at 50%)</small></h2>
${queue()}

${sections.map(([name, gs]) => `<h2>${name} <small>· ${gs.length}</small></h2><div class="grid">${gs.map(([id, , l, note]) => card(id, l, note)).join('')}</div>`).join('\n')}

<h2>Second variants <small>· A (as drawn above) beside B, for the hardest six</small></h2>
<div class="pairs">${Object.entries(V).map(([id, [l, note]]) => { const g = G.find((x) => x[0] === id); return `<div class="pair">${card(id, g[2], g[3])}${card(id, l, note, '-b')}</div>`; }).join('')}</div>

<h2>Nearest pairs at 16px <small>· measured: each glyph rasterized at 16px, ink compared pixel by pixel, the ten closest pairs</small></h2>
<table class="near" id="near"><tr><th>#</th><th>Pair</th><th>Difference</th></tr></table>
<script>
const GLYPHS = ${JSON.stringify(G.map(([id]) => id))};
(async () => {
  const S = 32; const out = {};
  const cards = [...document.querySelectorAll('.grid .card')];
  for (const c of cards) {
    const svgEl = c.querySelector('.mode.light .sz:first-child svg').cloneNode(true);
    svgEl.setAttribute('width', S); svgEl.setAttribute('height', S); svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgEl.style.color = '#000';
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgEl.outerHTML.replaceAll('currentColor', '#000'));
    const img = new Image(); img.src = src; await img.decode();
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, S, S);
    const d = cx.getImageData(0, 0, S, S).data; const a = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) a[i] = d[i * 4 + 3] / 255;
    out[c.dataset.id] = a;
  }
  const ids = Object.keys(out); const pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const A = out[ids[i]], B = out[ids[j]]; let diff = 0, ink = 0;
    for (let k = 0; k < A.length; k++) { diff += Math.abs(A[k] - B[k]); ink += Math.max(A[k], B[k]); }
    pairs.push([diff / ink, ids[i], ids[j]]);
  }
  pairs.sort((x, y) => x[0] - y[0]);
  const t = document.getElementById('near');
  const tileOf = (id) => document.querySelector('.grid .card[data-id="' + id + '"] .mode.light .sz:first-child .tile').outerHTML;
  pairs.slice(0, 10).forEach(([v, a, b], i) => t.insertAdjacentHTML('beforeend', '<tr><td>' + (i + 1) + '</td><td><span class="t">' + tileOf(a) + '</span> ' + a + ' &nbsp;·&nbsp; <span class="t">' + tileOf(b) + '</span> ' + b + '</td><td>' + (v * 100).toFixed(0) + '%</td></tr>'));
  document.body.dataset.ready = '1';
  window.__pairs = pairs.slice(0, 15);
})();
</script>
</body></html>`;

writeFileSync(new URL('./glyphs-5198.html', import.meta.url), html);
console.log(`wrote ${G.length} glyphs (${comps} components) + ${Object.keys(V).length} variants`);
