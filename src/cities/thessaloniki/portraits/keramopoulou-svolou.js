// Σβώλου, Κεραμοπούλου and Πατριάρχου Ιωακείμ behind Αγία Σοφία, measured on panoramas of 4 May 2026, a Monday, and 11 August 2026, a Tuesday (mapillary 1822250552484066, 1080096327775403, 1325335072710120, 966248902430299, 1932047454099480, 1638621140584664, 1415664733738895, 1423348283182850, 27763771276649531).
import { BIG, CAFE, CLOTHES, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [588, -5], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const put = (p, ...doors) => { for (const d of doors) p.boxes.push(...d.boxes), p.panes.push(...d.panes); return p; };
/** Paint of a shutter that says nothing: fat rounded shapes with an outline, one over the other. */
const paint = (back, cols, seed) => [360, 200, (g, w, h) => {
  ground(g, w, h, back); let q = seed; const dice = () => (q = (q * 16807) % 2147483647) / 2147483647;
  cols.forEach(([col, edge], n) => { for (let k = 0; k < 6; k++) { const x = w * (0.1 + 0.16 * k) + 14 * dice(), y = h * (0.32 + 0.3 * n) + 12 * dice(); g.beginPath(), g.moveTo(x - 26, y + 30); for (let j = 0; j < 5; j++) g.quadraticCurveTo(x - 34 + 70 * dice(), y - 46 + 92 * dice(), x - 22 + 50 * dice(), y - 34 + 70 * dice()); g.closePath(), (g.lineJoin = 'round'), (g.lineWidth = 8), (g.strokeStyle = edge), g.stroke(), (g.fillStyle = col), g.fill(); } });
  (g.fillStyle = 'rgba(0,0,0,.16)'); for (let y = 6; y < h; y += 8) g.fillRect(0, y, w, 1.6);
}];

// ---- white flats in a grid of concrete, over the café with the green awnings
const WHITE = 0xe9e7e1, BEAM = 0xf3f1ec, GREEN = 0x1f5a48, COAL = 0x3c3a38;
const C0 = 4.3, CH = 3.07;
const cafe = put({
  name: 'keramopoulou-svolou cafe', at: AT, seed: 10445, levels: 8, gf: C0, fh: CH, back: 0, first: 9, paint: WHITE, worn: 0.15,
  ring: [[24.8, -6, 2], [23.9, -4.7, 2], [34.7, 3.1, 2], [24.1, 17.6, 1], [3.2, 2.7, 1], [14.8, -14.1, 0]], frames: { S: { wall: 3 }, W: { wall: 4 } }, storeys: { 3: [[25.67, 'blind']], 4: [[20.42, 'blind']] },
  plain: [['S', 0, null, -0.8, C0, 0, 0xcfcbc2], ['W', 0, null, -0.8, C0, 0, 0xcfcbc2]],
  panes: [
    ...up(7, (k) => { const y = C0 + CH * k + 0.12; return [['S', 1, 2.6], ['S', 4.6, 6.4], ['S', 8.4, 10], ['S', 12.4, 14.2], ['S', 16.2, 17.8], ['S', 20, 21.8], ['S', 23.4, 24.8], ['W', 1.2, 3], ['W', 4.6, 6.2], ['W', 8.4, 10.8], ['W', 13, 14.6], ['W', 16.4, 18.6]].map(([f, a, z], n) => [f, a, z, y, y + 2.25, 0.05, BIG, (2 * n + k) % 3 ? OFFICE : 0, 2, k + 1]); }),
    ['S', 0.5, 4.2, 0.7, 3, 0.06, BIG, CAFE, 3], ['S', 4.9, 8.6, 0.7, 3, 0.06, BIG, CAFE, 3], ['W', 13.8, 19.6, 0.7, 3, 0.06, BIG, CAFE, 3], ['W', 8.3, 11, 0.1, 3, 0.06, BIG, CAFE, 2], ['S', 12.6, 15.6, 0.1, 3, 0.06, BIG, SMALL, 2], ['S', 16.2, 18.7, 0.1, 3, 0.06, BIG, SMALL, 2], ['S', 19.4, 24.8, 0.1, 3, 0.06, BIG, CLOTHES, 3],
  ],
  boxes: [
    // balconies between fins from top to bottom
    ...up(7, (k) => [['S', 0, 25.67, C0 + CH * k - 0.12, C0 + CH * k + 0.12, 0, 1.15, BEAM], ['W', 0.2, 6.6, C0 + CH * k - 0.12, C0 + CH * k + 0.12, 0, 1.15, BEAM], ['W', 7.6, 20.42, C0 + CH * k - 0.12, C0 + CH * k + 0.12, 0, 1.15, BEAM]]),
    ...[0, 3.6, 7.3, 11, 14.8, 18.6, 22.3, 25.42].map((u) => ['S', u, u + 0.22, C0, C0 + CH * 7, 0, 1.2, BEAM]), ...[0, 7.6, 20.2].map((u) => ['W', u, u + 0.24, C0, C0 + CH * 7, 0, 1.2, BEAM]), ['W', 6.6, 7.6, -0.8, C0 + CH * 7 + 0.6, 0, 0.5, BEAM], ['S', 0, 25.67, C0 + CH * 7 - 0.1, C0 + CH * 7 + 0.3, 0, 1.3, BEAM], ['W', 0, 20.42, C0 + CH * 7 - 0.1, C0 + CH * 7 + 0.3, 0, 1.3, BEAM],
    // the front of the café, dark, with a bar of wood under its windows
    ['S', 0, 9.2, 3, 4.1, 0, 0.25, COAL], ['W', 8, 20.42, 3, 4.1, 0, 0.25, COAL], ...[['S', 0, 0.5], ['S', 4.2, 4.9], ['S', 8.6, 9.2], ['W', 7.8, 8.3], ['W', 11, 11.5], ['W', 13.2, 13.8], ['W', 19.6, 20.42]].map(([f, a, z]) => [f, a, z, -0.8, 3, 0, 0.25, 0x575350]), ...[['S', 0.5, 4.2], ['S', 4.9, 8.6], ['W', 13.8, 19.6]].flatMap(([f, a, z]) => [[f, a, z, -0.8, 0.7, 0, 0.14, 0x2b2826], [f, a, z, 0.95, 1.07, 0.1, 0.42, 0x7a4a2c]]),
    ['S', 12, 25.67, 3, 3.9, 0, 0.3, 0x2c2c2e], ...[12, 15.6, 18.7, 24.9].map((u) => ['S', u, u + 0.6, -0.8, 3, 0, 0.18, 0xbdb8ad]),
  ],
  rails: up(7, (k) => [['S', 0.2, 25.5, C0 + CH * k + 0.12, 0.95, 1.12, 'bars', 0xdedcd6], ['W', 0.4, 6.6, C0 + CH * k + 0.12, 0.95, 1.12, 'bars', 0xdedcd6], ['W', 7.8, 20.3, C0 + CH * k + 0.12, 0.95, 1.12, 'bars', 0xdedcd6]]),
  cloths: [['S', 0.1, 4.5, 3.75, 1.7, 0.7, GREEN, 0.27], ['S', 4.7, 9.1, 3.75, 1.7, 0.7, GREEN, 0.27], ['W', 8.1, 14.1, 3.75, 1.7, 0.7, GREEN, 0.27], ['W', 14.3, 20.3, 3.75, 1.7, 0.7, GREEN, 0.27]],
  boards: [...[['S', 1.4], ['S', 6], ['W', 9.4], ['W', 15.6]].map(([f, u]) => [f, u, u + 2, 2.84, 3.04, 1.99, 'beer', 0.1]), ['S', 16.4, 18.4, 3.15, 3.75, 0.32, 'yellow', 0.6]],
  pictures: { beer: plate(220, 24, '#1f5a48', [['Heineken', 0.52, 'round', 21, '#f0f3ee']]), yellow: [200, 60, (g, w, h) => { ground(g, w, h, '#1d1c1d'), (g.fillStyle = '#eebb22'); for (let k = 0; k < 7; k++) g.fillRect(16 + k * 25, h * 0.26, 17, h * (k % 3 ? 0.42 : 0.5)); }] },
  street: [['bush', 'W', 3, 2.4, 1.2], ['thicket', 'W', 5.4, 2.6, 1]],
  glows: [['S', 3, 1.4, 3.2, 2.4, 1.8, 1.2], ['S', 8.4, 1.4, 3.2, 2.4, 1.8, 1.2], ['W', 16.6, 1.4, 3.2, 2.4, 1.8, 1.2]],
}, entrance('S', 9.5, 11.7, 3, { wood: 0x54575a, glass: 0.05, light: 0.5, jamb: 0xd9d5cc }), entrance('W', 11.5, 13.2, 3, { wood: 0x2e2622, glass: 0.05, light: 0.5, jamb: null }));

// ---- ochre flats with the yellow shop at the corner
const OCHRE = 0xe2c69c, RED = 0x8f4a37;
const GOLD = 0xe9b91c, O0 = 4.4, OH = 3.05;
const ochre = put({
  name: 'keramopoulou-svolou ochre', at: AT, seed: 9420, levels: 7, gf: O0, fh: OH, back: 0, first: 9, paint: OCHRE, worn: 0.25,
  ring: [[-5.8, 44.3, 2], [-12.8, 38.3, 0], [-17, 33.8, 1], [-4.6, 17.2, 1], [7.9, 26.1, 0]], frames: { K: { wall: 2 }, S: { wall: 3 } }, storeys: { 2: [[20.72, 'blind']], 3: [[15.35, 'blind']] },
  plain: [['S', 0, null, -0.8, O0, 0, 0xcfa873], ['K', 0, null, -0.8, O0, 0, 0xcfa873]],
  panes: [
    ...up(6, (k) => { const y = O0 + OH * k; return [['S', 1.4, 3, 0.15], ['S', 4.4, 6, 0.15], ['S', 8.3, 9.3, 0.95], ['S', 9.7, 10.7, 0.95], ['S', 12.6, 14.2, 0.15], ['K', 1.4, 3, 0.15], ['K', 5, 6.6, 0.15], ['K', 8.2, 9.6, 0.15], ['K', 12.4, 13.8, 0.95], ['K', 17, 18.4, 0.95]].map(([f, a, z, sill], n) => [f, a, z, y + sill, y + 2.35, 0.05, BIG, (n + 2 * k) % 3 ? OFFICE : 0, 2, k + 1]); }),
    ['S', 2.8, 4.8, 0.1, 2.8, 0.05, BIG, SMALL, 1], ['S', 5.3, 7.5, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['S', 11.7, 13.4, 0.1, 2.7, 0.05, BIG, 14, 2], ['K', 0.4, 2.2, 1, 2.7, 0.05, BIG, 14, 1], ['K', 4.4, 10.2, 1.25, 2.75, 0.05, BIG, 14, 4],
  ],
  boxes: [
    ...up(6, (k) => { const y = O0 + OH * k; return [['S', 0.6, 7, y - 0.12, y + 0.1, 0, 1.1, 0xeeebe4], ['S', 11.7, 15.35, y - 0.12, y + 0.1, 0, 1.1, 0xeeebe4], ['K', -1.1, 10.6, y - 0.12, y + 0.1, 0, 1.1, 0xeeebe4], ['S', 0.6, 7, y + 0.1, y + 0.6, 1.02, 1.1, 0xeeebe4], ['S', 11.7, 16.4, y + 0.1, y + 0.6, 1.02, 1.1, 0xeeebe4], ['K', -1.1, 10.6, y + 0.1, y + 0.6, 1.02, 1.1, 0xeeebe4], ['S', 8.1, 10.9, y + 0.72, y + 0.86, 0, 0.16, RED], ['S', 8.1, 10.9, y + 2.42, y + 2.55, 0, 0.12, RED]]; }),
    ['S', 0, 15.35, O0 + OH * 6 - 0.05, O0 + OH * 6 + 0.25, 0, 0.7, RED], ['K', 0, 20.72, O0 + OH * 6 - 0.05, O0 + OH * 6 + 0.25, 0, 0.7, RED],
    ['S', 0.4, 2.3, 0, 2.7, 0, 0.1, 0x9a9da0], ...[[0, 0.4], [2.3, 2.8], [4.8, 5.3], [7.5, 8]].map(([a, z]) => ['S', a, z, -0.8, 3, 0, 0.18, 0xd8d0bd]), ['S', 0, 8, 3, 3.75, 0, 0.18, 0xd8d0bd], ['S', 2.8, 2.95, 0, 2.8, 0.03, 0.16, 0xe08a2c], ['S', 7.35, 7.5, 0, 2.8, 0.03, 0.16, 0xe08a2c],
    // the yellow shop at the corner
    ['S', 11.3, 15.35, 2.75, 3.95, 0, 0.35, 0x1c1b1a], ['K', 0, 3.8, 2.75, 3.95, 0, 0.35, 0x1c1b1a], ['K', 3.8, 17.4, 2.75, 3.95, 0, 0.35, GOLD], ['S', 11.3, 11.7, -0.8, 2.75, 0, 0.3, GOLD], ['S', 13.4, 15.35, -0.8, 2.75, 0, 0.3, 0x1c1b1a], ['K', 0, 0.4, -0.8, 2.75, 0, 0.3, 0x1c1b1a], ['K', 0.4, 2.2, -0.8, 1, 0, 0.3, 0x1c1b1a], ['K', 2.2, 4.4, -0.8, 2.75, 0, 0.3, 0x1c1b1a], ['K', 4.4, 10.2, -0.8, 1.25, 0, 0.3, 0x2a2927], ['K', 10.2, 17.4, -0.8, 2.75, 0, 0.3, GOLD], ['S', 11.3, 15.35, 3.95, 4.08, 0, 0.42, GOLD], ['K', 0, 17.4, 3.95, 4.08, 0, 0.42, 0x1c1b1a], ['K', 4.3, 4.45, 0, 1.3, 0.28, 0.34, GOLD], ['K', 10.1, 10.25, 0, 1.3, 0.28, 0.34, GOLD],
  ],
  rails: up(6, (k) => { const y = O0 + OH * k + 0.6; return [['S', 0.6, 7, y, 0.45, 1.06, 'bars', 0x8d8a84], ['S', 11.7, 15.35, y, 0.45, 1.06, 'bars', 0x8d8a84], ['K', 0, 10.6, y, 0.45, 1.06, 'bars', 0x8d8a84]]; }),
  boards: [['S', 11.5, 13.3, 2.95, 3.75, 0.37, 'open', 0.6], ['S', 13.5, 15.3, 2.8, 3.9, 0.37, 'yes', 0.8], ['K', 0.2, 3.6, 2.8, 3.9, 0.37, 'yes', 0.8], ['K', 5, 10, 2.9, 3.8, 0.37, 'shop', 0.6], ['K', 6, 8.6, 0.1, 1.2, 0.32, 'rings', 0.2], ['K', 11.4, 13.4, 0.6, 2.5, 0.32, 'rings', 0.2], ['S', 3.6, 6.8, 3.05, 3.7, 0.2, 'orange', 0.3]],
  pictures: {
    open: [180, 80, (g, w, h) => { ground(g, w, h, '#1c1b1a'), says(g, 'open', w * 0.4, h * 0.32, w * 0.6, 'round', 32, '#f4f1ea'), says(g, '24 hours', w * 0.52, h * 0.72, w * 0.8, 'round', 30, '#f4f1ea'); }],
    yes: [260, 110, (g, w, h) => { ground(g, w, h, '#1c1b1a'); [['Y', 0.24, '#2f7fd6'], ['E', 0.42, '#2f7fd6'], ['S', 0.59, '#d8342f'], ['!', 0.74, '#57b947']].forEach(([s, x, col]) => says(g, s, w * x, h * 0.4, w * 0.2, 'fat', 66, col)), says(g, 'S T O R E S', w * 0.5, h * 0.85, w * 0.62, 'plain', 18, '#f4f1ea'); }],
    shop: [500, 90, (g, w, h) => { ground(g, w, h, '#e9b91c'), (g.fillStyle = '#1c1b1a'), g.fillRect(w * 0.04, h * 0.08, w * 0.92, h * 0.84), says(g, 'coffee and SHOP', w / 2, h * 0.52, w * 0.84, 'plain', 50, '#f4f1ea'); }],
    rings: [220, 100, (g, w, h) => { ground(g, w, h, '#1f1e1d'), (g.lineWidth = 6); ['#2f7fd6', '#d8342f', '#57b947', '#e9b91c', '#f0f0ec', '#8d57b9'].forEach((c, k) => { (g.strokeStyle = c), g.beginPath(), g.arc(w / 2 + 19 * Math.cos(k * 1.047), h * 0.4 + 17 * Math.sin(k * 1.047), 14, 0, 7), g.stroke(); }), says(g, 'YES! STORES', w / 2, h * 0.86, w * 0.7, 'plain', 18, '#f4f1ea'); }],
    orange: [330, 66, (g, w, h) => { ground(g, w, h, '#4a3527'), (g.fillStyle = '#e58a2a'), g.beginPath(), g.moveTo(w * 0.5, h), g.lineTo(w * 0.12, h * 0.08), g.lineTo(w * 0.88, h * 0.08), g.fill(), (g.strokeStyle = '#6b4fa0'), (g.lineWidth = 7), g.beginPath(), g.arc(w * 0.5, h * 0.46, 15, 0, 5.4), g.stroke(); }],
  },
  glows: [['S', 13, 1.2, 3, 2.5, 2, 1], ['K', 3, 1.2, 3, 2.5, 2, 1], ['S', 4, 1.2, 2.8, 2.2, 1.8, 1.4]],
}, entrance('S', 8.3, 10.8, 3, { wood: 0x8a5a30, glass: 0.05, light: 0.5, jamb: 0xc79e6b }));

// ---- cream flats on the little square
const CREAM = 0xe6d9ac;
const Q0 = 4.6, QH = 3.04;
const square = put({
  name: 'keramopoulou-svolou square', street: [['planter', 'A', 1, 2, 0], ['planter', 'B', 19, 2.2, 0], ['planter', 'B', 15.8, 1.6, 0]], at: AT, seed: 9427, levels: 9, gf: Q0, fh: QH, back: 0, first: 9, paint: CREAM, worn: 0.25,
  ring: [[42.8, -14.4, 2], [36.5, -6.3, 2], [40.9, -3.3, 2], [37.6, 0.4, 2], [29.4, -4.5, 2], [28.2, -3.8, 2], [24.8, -6, 0], [14.8, -14.1, 1], [21, -23.2, 1], [41.4, -26.1, 0]], frames: { A: { wall: 7 }, B: { wall: 8 } }, storeys: { 7: [[11.01, 'blind']], 8: [[20.61, 'blind']] },
  plain: [['A', 0, null, -0.8, Q0, 0, 0xb9ad86], ['B', 0, null, -0.8, Q0, 0, 0xb9ad86]],
  panes: [...up(8, (k) => { const y = Q0 + QH * k; return [['A', 3, 4.8, 0.15], ['A', 7.6, 9.6, 0.15], ['A', 0.5, 1.4, 0.95], ['B', 2, 3.8, 0.15], ['B', 6.4, 8.2, 0.15], ['B', 10.6, 12.4, 0.15], ['B', 16.4, 17.8, 0.95]].map(([f, a, z, sill], n) => [f, a, z, y + sill, y + 2.35, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1]); }), ['B', 6.4, 9.8, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['B', 10.7, 14.6, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['B', 17.3, 20, 0.1, 2.8, 0.05, BIG, SMALL, 2]],
  boxes: [
    ...up(8, (k) => { const y = Q0 + QH * k; return [['A', 2, 11, y - 0.12, y + 0.1, 0, 1.15, 0xd6cda9], ['B', 0.3, 14, y - 0.12, y + 0.1, 0, 1.15, 0xd6cda9]]; }), ['A', 0, 11.01, 28.9, 29.2, 0, 0.8, 0xd6cda9], ['B', 0, 20.61, 28.9, 29.2, 0, 0.8, 0xd6cda9],
    ['A', 0, 11.01, 3, 4.2, 0, 0.35, 0x4b4d4f], ...[4, 7.6, 10.7].map((u) => ['A', u, u + 0.3, -0.8, 3, 0, 0.3, 0x3f4143]), ['A', 7.9, 8.3, -0.8, 3, 0, 0.3, 0x3f4143], ['B', 5.6, 15, 2.85, 3.7, 0, 0.25, 0xc9cac6], ...[[5.6, 6.4], [9.8, 10.7], [14.6, 15]].map(([a, z]) => ['B', a, z, -0.8, 2.85, 0, 0.2, 0x9aa09f]), ['B', 0, 2.2, -0.8, 3.8, 0, 0.12, 0xa08e74], ['B', 16.6, 20.61, 2.9, 3.6, 0, 0.3, 0x47423a], ['B', 16.6, 17.2, -0.8, 3, 0, 0.2, 0xb9ad86], ['B', 20.1, 20.61, -0.8, 3, 0, 0.2, 0xb9ad86],
  ],
  rails: up(8, (k) => { const y = Q0 + QH * k + 0.1; return [['A', 2, 11, y, 0.95, 1.12, 'bars', 0x9a9484], ['B', 0.3, 14, y, 0.95, 1.12, 'bars', 0x9a9484]]; }),
  cloths: [['A', 2.3, 10.8, 4, 1.8, 0.8, 0x6b6c6c, 0.36], ['B', 16.7, 18.6, 3.5, 1.2, 0.6, 0x9c3a34, 0.32], ['B', 18.8, 20.6, 3.5, 1.2, 0.6, 0x1f7a52, 0.32]],
  // a café that had moved out: paper behind its panes, on a Monday in May
  boards: [['A', 4.3, 7.6, 0, 3, 0.06, 'paper'], ['A', 8.3, 10.7, 0, 3, 0.06, 'paper'], ['B', 6, 14.6, 2.9, 3.65, 0.27, 'levanta', 0.3], ['B', 2.4, 5.4, 0, 3, 0.06, 'lattice']],
  pictures: {
    paper: [260, 230, (g, w, h) => { ground(g, w, h, '#4b4d4f'), (g.fillStyle = '#b5aa8e'), g.fillRect(w * 0.06, h * 0.08, w * 0.88, h * 0.38), (g.fillStyle = '#c4baa0'), g.fillRect(w * 0.5, h * 0.12, w * 0.4, h * 0.3), (g.fillStyle = '#5d6063'), g.fillRect(w * 0.06, h * 0.5, w * 0.88, h * 0.46), (g.fillStyle = '#35373a'), g.fillRect(w * 0.49, 0, 6, h), g.fillRect(0, h * 0.47, w, 6); }],
    levanta: [600, 54, (g, w, h) => { ground(g, w, h, '#c9cac6'), says(g, 'Λεβάντα', w * 0.52, h * 0.52, w * 0.24, 'lady', 40, '#4a4c50'), (g.strokeStyle = '#7a5aa0'), (g.lineWidth = 3), g.beginPath(), g.arc(w * 0.37, h * 0.5, 13, 1, 5.5), g.stroke(), (g.fillStyle = '#8f918f'); for (const x of [0.04, 0.7]) g.fillRect(w * x, h * 0.36, w * 0.25, 4), g.fillRect(w * (x + 0.04), h * 0.58, w * 0.17, 4); }],
    lattice: [200, 200, (g, w, h) => { ground(g, w, h, '#3b3834'), (g.strokeStyle = '#8b8579'), (g.lineWidth = 2.5); for (let k = -10; k < 20; k++) g.beginPath(), g.moveTo(k * 16, 0), g.lineTo(k * 16 + 130, h), g.moveTo(k * 16 + 130, 0), g.lineTo(k * 16, h), g.stroke(); }],
  },
  glows: [['B', 10, 1.2, 3, 2.2, 1.8, 1.3], ['B', 18.5, 1.2, 3, 2.2, 1.8, 1.3]],
}, entrance('A', 2.1, 3.8, 3, { wood: 0x4c3b2a, glass: 0.05, light: 0.5, jamb: 0xcdbf93 }));

// ---- the old cinema
const PLATE = 0xf2f0ea;
const E0 = 5.2, EH = 2.95;
const cinema = {
  name: 'keramopoulou-svolou cinema', at: AT, seed: 31567, levels: 8, gf: E0, fh: EH, back: 0, first: 9, paint: 0xe2dfd8, worn: 0.35,
  ring: [[0.4, -36.3, 1], [-16.7, -47.7, 1], [-0.1, -71, 0], [11.5, -62.8, 2], [12.5, -62.4, 2], [5.4, -52.7, 2], [8.5, -51.1, 0]], frames: { W: { wall: 0 }, N: { wall: 1 } }, storeys: { 0: [[20.55, 'blind']], 1: [[28.66, 'flats']] }, flats: { rail: 'bars', iron: 0x8a7a78, cloth: 0xc9b9a0, stripes: false },
  plain: [['W', 0, null, -0.8, E0, 0, 0xb9b5ac, 0.6], ['N', 0, null, -0.8, E0, 0, 0xb9b5ac, 0.6]],
  panes: [...up(7, (k) => { const y = E0 + EH * k; return [['W', 1, 2.8, 0.15], ['W', 4.6, 6.4, 0.15], ['W', 8.2, 10, 0.15], ['W', 11.4, 13, 0.15], ['W', 15.2, 16.2, 1], ['W', 17.4, 18.4, 1]].map(([f, a, z, sill], n) => [f, a, z, y + sill, y + 2.3, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1]); }), ['W', 0.4, 2.8, 1.6, 3.1, 0.05, BIG, OFFICE, 2], ['N', 1.4, 5.6, 0.1, 3, 0.05, BIG, SMALL, 3], ['N', 8, 13, 0.1, 3, 0.05, BIG, SMALL, 3], ['N', 17, 22, 0.1, 3, 0.05, BIG, SMALL, 3]],
  boxes: [
    ...up(7, (k) => { const y = E0 + EH * k; return k ? [['W', 0, 14.2, y - 0.12, y + 0.1, 0, 1.2, 0xe9e6df], ['W', 0, 14.2, y + 0.1, y + 0.45, 1.12, 1.2, 0xe9e6df]] : []; }), ['W', 14.2, 20.55, E0, E0 + EH * 7 + 0.9, 0, 0.25, 0xf4f2ed],
    ...up(7, (k) => [['W', 15.2, 16.2, E0 + EH * k + 1, E0 + EH * k + 2.3, 0.25, 0.28, 0x4a4f54], ['W', 17.4, 18.4, E0 + EH * k + 1, E0 + EH * k + 2.3, 0.25, 0.28, 0x4a4f54]]),
    // the white canopy with the name
    ['W', 5, 20.4, 3.4, 4.8, 0, 1.6, PLATE], ['W', 5, 20.4, 3.32, 3.4, 0, 1.5, 0x8d8982], ...[5, 8.3, 13.9, 19.2].map((u) => ['W', u, u + 0.5, -0.8, 3.4, 0, 0.2, 0xd2cec4]), ['W', 0, 5, 4.75, 5.1, 0, 1.2, PLATE],
  ],
  rails: up(6, (k) => [['W', 0, 14.2, E0 + EH * (k + 1) + 0.45, 0.55, 1.16, 'bars', 0x9a6f6c]]).concat([['W', 5, 20.4, 4.8, 0.75, 1.56, 'bars', 0x8a4f48], ['W', 0, 5, 5.1, 0.95, 1.16, 'bars', 0x8a4f48]]),
  cloths: [['W', 14.6, 18.6, 8, 1.3, 0.7, 0xd9d2c2, 0.26]],
  boards: [['W', 9.6, 15.8, 3.45, 4.95, 1.63, 'name'], ['W', 5.5, 8.3, -0.1, 3.3, 0.06, 'one'], ['W', 8.8, 13.9, -0.1, 3.3, 0.06, 'two'], ['W', 14.4, 19.2, -0.1, 3.3, 0.06, 'three'], ['W', 0.2, 3, -0.1, 1.5, 0.06, 'four'], ['W', 6.2, 10.6, 5.95, 6.7, 0.3, 'home', 0.1]],
  pictures: {
    // letters of the seventies in an oval of tube, dark on white and without light now
    name: [600, 150, (g, w, h) => { ground(g, w, h, '#f2f0ea'), (g.strokeStyle = '#3a2226'), (g.lineWidth = 9), (g.lineJoin = 'round'); const r = h * 0.4; g.beginPath(), g.arc(12 + r, h / 2, r, Math.PI / 2, Math.PI * 1.5), g.lineTo(w - 12 - r, h / 2 - r), g.arc(w - 12 - r, h / 2, r, -Math.PI / 2, Math.PI / 2), g.closePath(), g.stroke(), says(g, 'ΘΕΑΤΡΟ', w / 2, h * 0.24, w * 0.4, 'tech', 24, '#3a2226'), says(g, 'ΕΓΝΑΤΙΑ', w / 2, h * 0.6, w * 0.8, 'tech', 86, '#3a2226'); }],
    home: plate(440, 74, '#e9eef2', [['ΕΛΛΗΝΙΚΟ', 0.28, 'plain', 27, '#2c3e63'], ['ΠΑΙΔΙΚΟ ΧΩΡΙΟ', 0.7, 'plain', 30, '#2c3e63']]),
    one: paint('#8fb0a4', [['#d8b82c', '#5a3a1c'], ['#3f9aa0', '#173a40']], 77), two: paint('#c4c1b9', [['#3f93cf', '#15263f'], ['#2f7fc0', '#e9eef2']], 1234), three: paint('#3f8f63', [['#c22f63', '#2a1420'], ['#d8487c', '#2a1420']], 991), four: paint('#c9c4c8', [['#8a6aa8', '#3a2c4a']], 41),
  },
  glows: [['N', 4, 1.2, 2.6, 1.8, 1.5, 1.1]],
};

put(cinema, entrance('W', 3.3, 4.8, 3.2, { wood: 0x24302b, glass: 0.6, light: 0.5, jamb: 0xb9b5ac }));

// ---- cream flats with two small shops, next to the ochre ones
const shops = put({
  name: 'keramopoulou-svolou shops', at: AT, seed: 9419, levels: 8, gf: 4.5, fh: 3.04, back: 0, first: 1, paint: 0xe5d8b8, slab: [0.22, 0xe9e2ce], worn: 0.25, flats: { rail: 'ornate', iron: 0x4a463f, cloth: false, stripes: false },
  ring: [[-1.7, 49.7, 2], [-8.9, 44.4, 0], [6.8, 23.6, 1], [14.3, 28.9, 0]], frames: { S: { wall: 2 } }, storeys: { 2: [[9.18, 'flats']] },
  plain: [['S', 0, null, -0.8, 4.5, 0, 0xe0d4b6]],
  panes: [['S', 0.9, 1.6, 0.1, 2.7, 0.05, BIG, CAFE, 1], ['S', 2.5, 4.1, 0.4, 2.7, 0.05, BIG, CAFE, 1], ['S', 4.9, 6.8, 0.4, 2.7, 0.05, BIG, CLOTHES, 1]],
  boxes: [['S', 0, 9.18, 4.05, 4.4, 0, 0.7, 0xd5caad], ...up(6, (k) => [[2, 2.45], [4.15, 4.55]].map(([a, z]) => ['S', a, z, k ? 0.5 * k + 0.04 : -0.8, 0.5 * (k + 1), 0, 0.12, 0xece1c6])), ['S', 4.55, 4.9, -0.8, 3, 0, 0.2, 0x1f4a35], ['S', 6.8, 7.15, -0.8, 3, 0, 0.2, 0x1f4a35], ['S', 4.55, 7.15, 2.7, 3.2, 0, 0.2, 0x1f4a35], ['S', 4.9, 6.8, -0.8, 0.4, 0, 0.2, 0x1f4a35]],
  cloths: [['S', 0.6, 3.9, 3.7, 1.2, 0.6, 0x23272b], ['S', 4.4, 7.3, 3.8, 1.1, 0.7, 0x4a3a34, 0.1]],
  boards: [['S', 2.95, 3.65, 2, 2.65, 0.08, 'round', 0.3]], pictures: { round: [70, 65, (g, w, h) => { ground(g, w, h, '#5b6264'), (g.fillStyle = '#17191a'), g.beginPath(), g.arc(w / 2, h / 2, h * 0.46, 0, 7), g.fill(), (g.fillStyle = '#e9e6de'), g.fillRect(w * 0.26, h * 0.42, w * 0.48, h * 0.14); }] },
  street: [['planter', 'S', 0.7, 1, 0]],
  glows: [['S', 3.3, 1.1, 2.4, 2.2, 1.8, 1.3], ['S', 5.8, 1.1, 2.4, 2.2, 1.7, 1.4]],
}, entrance('S', 7.5, 8.9, 2.9, { wood: 0x6f675a, glass: 0.05, light: 0.5, jamb: 0xece1c6 }));

export const PORTRAITS = { '23_26': { 10445: cafe, 9427: square, 31567: cinema }, '23_27': { 9420: ochre, 9419: shops } };
