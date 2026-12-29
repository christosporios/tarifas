// Πλατεία Επταλόφου in Αμπελόκηποι, where Μεγάλου Αλεξάνδρου, Βενιζέλου and Χαλκίδη meet, measured on panoramas of 14 August 2026 (mapillary 2164716187792547, 28173883358891047, 2981305718889901, 1446301304025667, 1413224740668985, 4232490907000816) and photographs of 20 March 2024 (1200634964233727, 3101353386662433, 932508095183334).
// The day before the feast of 15 August some shops have their shutters down: they stand open here, as in March.
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, ground, says } from './draw.js';

const AT = [-1515, -2224], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const rail = (f, a, z, y, o = 1.1, col = 0xe8e8e4) => [f, a, z, y, 0.95, o, 'bars', col];

// ---- the low house of Εθνική Τράπεζα and the pharmacy
const CREAM = 0xe4dcc8, SLATE = 0x33373b, TEAL = 0x17788f, F = 4.3, TOP = 7.4;
const national = (g, w, h) => { ground(g, w, h, '#17788f'), says(g, 'ΕΘΝΙΚΗ', w * 0.4, h * 0.3, w * 0.56, 'plain', h * 0.36, '#eef4f5'), says(g, 'ΤΡΑΠΕΖΑ', w * 0.63, h * 0.7, w * 0.62, 'plain', h * 0.36, '#eef4f5'), (g.fillStyle = '#7fd3df'), g.beginPath(), g.ellipse(w * 0.17, h * 0.7, h * 0.24, h * 0.16, 0, 0, 7), g.fill(); };
const chemist = (g, w, h) => { ground(g, w, h, '#33373b'), (g.fillStyle = '#4fc04a'), g.fillRect(w * 0.06, h * 0.36, w * 0.075, h * 0.14), g.fillRect(w * 0.083, h * 0.26, w * 0.03, h * 0.34), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.56, h * 0.42, w * 0.76, 'round', h * 0.44, '#eceded'); };
const low = {
  name: 'ampelokipoi-alexandrou bank', at: AT, seed: 1069, levels: 2, gf: F, fh: TOP - F, back: 0, first: 9, paint: CREAM, worn: 0.25,
  ring: [[-10.2, -40.6, 1], [1.1, -38.4, 0], [0.7, -35.6, 0], [10.1, -34.5, 1], [8.9, -25, 0], [1.1, -26.2, 0], [0.3, -22.9, 1], [-6.7, -24.9, 1]],
  // X is the part that turns into Μεγάλου Αλεξάνδρου and closes the gap that the map has beside the next house
  frames: { W: { wall: 7 }, S: { wall: 6 }, X: { wall: 7, from: [-7.57, -5.58], to: [0, 0] }, N: { wall: 0 } },
  storeys: { 0: [[11.51, 'blind']], 6: [[7.28, 'blind']], 7: [[16.09, 'blind']] },
  plain: [['W', 0, null, -0.8, F, 0, 0xcfc8b8], ['S', 0, null, -0.8, F, 0, 0xcfc8b8], ['N', 0, null, -0.8, F, 0, CREAM], ['X', 0, null, -0.8, 8.3, 0.02, CREAM]],
  panes: [
    ['X', 3.1, 4.9, 0.1, 2.7, 0.06, BIG, OFFICE, 2], ['W', 0.7, 3.6, 0.1, 2.8, 0.06, BIG, OFFICE, 2], ['W', 4.3, 7.9, 0.3, 2.9, 0.06, BIG, OFFICE, 3], ['W', 10.3, 15.6, 0.2, 2.9, 0.06, BIG, PHARMACY, 3], ['S', 0.5, 2.2, 0.1, 2.8, 0.06, BIG, PHARMACY, 1],
    ...[1, 4.4, 8, 12].map((u) => ['W', u, u + 2.1, F + 0.2, F + 2.35, 0.05, BIG, 0, 2, 1]), ['X', 5.8, 8, F + 0.8, F + 2.3, 0.07, BIG, 0, 2, 1], ['X', 1, 2.8, F + 0.8, F + 2.3, 0.07, BIG, 0, 2, 1], ['S', 4, 5, F + 0.7, F + 2.1, 0.05, BIG, 0, 1, 1],
  ],
  boxes: [
    ['X', 0, 9.4, -0.8, 8.3, -7, 0, CREAM],
    // the wide eave with a line of tiles, and the long balcony that goes round the corner
    ['W', -0.6, 16.2, TOP + 0.35, TOP + 0.75, 0, 1.25, 0xe9e2d0], ['W', -0.6, 16.2, TOP + 0.75, TOP + 0.95, 0, 1.4, 0x8c3f38], ['X', 0, 10, TOP + 0.35, TOP + 0.75, 0, 0.8, 0xe9e2d0], ['X', 0, 10, TOP + 0.75, TOP + 0.95, 0, 0.95, 0x8c3f38], ['X', 5.4, 8.4, F + 2.5, F + 2.62, 0, 0.3, 0x8c3f38],
    ['W', -0.4, 16.07, F - 0.05, F + 0.2, 0, 1.25, 0xefe9da], ['X', 4.4, 9.7, F - 0.05, F + 0.2, 0, 1.05, 0xefe9da], ['W', -0.4, 9.6, F - 0.42, F - 0.2, 0, 1.1, 0xe4ddcc], ...[0.2, 3.7, 7.1, 10.9, 15.6].map((u) => ['W', u, u + 0.4, F + 0.2, TOP + 0.4, 0, 0.95, 0xe9e2d0]), ['S', 0, 3, F - 0.05, F + 0.2, 0, 0.9, 0xefe9da],
    ['W', 0, 8.7, 3, 3.9, 0, 0.2, TEAL], ['X', 0, 9.4, 3, 3.9, 0, 0.2, TEAL], ['X', 5.4, 8.7, 0, 3, 0, 0.12, TEAL], ['W', 9.6, 16.1, 3.05, F + 0.05, 0, 0.3, SLATE], ['S', -0.1, 3, 3.05, F + 0.05, 0, 0.3, SLATE], ['W', 9.6, 10.2, 0, 3.1, 0, 0.16, SLATE], ['W', 15.65, 16.07, 0, 3.1, 0, 0.16, SLATE], ['W', 8.7, 9.6, 0, 4, 0, 0.14, 0xe4ddcc], ['W', 3.7, 4.2, 0, 3, 0, 0.12, 0xe4ddcc], ['W', 0, 0.55, 0, 3, 0, 0.12, 0xe4ddcc],
    ['W', 5, 5.9, 4, 4.7, 1.25, 1.55, 0xdadad6], ['W', 7, 7.9, 4, 4.7, 1.25, 1.55, 0xdadad6],
    // the stairs beside the pharmacy
    ...up(9, (k) => [['S', 4.2 + 0.32 * k, 7.2, -0.3, 0.2 + 0.2 * k, 0, 1, 0xb5aea0]]),
    // the kiosk of ONE-STOP under its white tent
    ['W', 8.6, 11.2, -0.2, 2.6, 3, 5.4, 0x7d2050], ...up(5, (k) => [['W', 7.7 + 0.42 * k, 12.1 - 0.42 * k, 2.6 + 0.24 * k, 2.86 + 0.24 * k, 2.2 + 0.38 * k, 6.2 - 0.38 * k, 0xe9e6df]]),
  ],
  stops: [['X', 0, 9.4]],
  rails: [rail('W', -0.4, 16, F + 0.2, 1.2), rail('X', 4.4, 9.6, F + 0.2, 1), rail('S', 0, 3, F + 0.2, 0.85)],
  boards: [
    ['W', 0.5, 3.1, 3.03, 3.87, 0.24, 'national', 0.9], ['X', 0.3, 2.9, 3.03, 3.87, 0.24, 'national', 0.9], ['X', 5.6, 6.9, 0.1, 2.7, 0.15, 'atm', 0.8], ['X', 7.1, 8.4, 0.1, 2.7, 0.15, 'atm', 0.8], ['W', 10, 15.6, 3.1, 4.3, 0.34, 'chemist', 0.9],
    ['W', 8.7, 11.1, 0, 2.5, 5.43, 'kiosk', 0.4],
  ],
  pictures: {
    national: [260, 84, national], chemist: [560, 120, chemist], atm: [110, 220, (g, w, h) => { ground(g, w, h, '#17788f'), says(g, 'ΕΘΝΙΚΗ', w * 0.42, 24, 70, 'plain', 14, '#eef4f5'), says(g, 'ΤΡΑΠΕΖΑ', w * 0.55, 42, 76, 'plain', 14, '#eef4f5'), (g.fillStyle = '#cfd6da'), g.fillRect(16, 72, w - 32, 84), (g.fillStyle = '#2f4a78'), g.fillRect(24, 82, w - 48, 40), (g.fillStyle = '#2a2d30'), g.fillRect(24, 132, w - 48, 14); }],
    kiosk: [240, 250, (g, w, h) => { ground(g, w, h, '#7d2050'), (g.fillStyle = '#b3aca8'), g.fillRect(w * 0.26, 40, w * 0.48, h - 100), (g.fillStyle = 'rgba(0,0,0,.18)'); for (let y = 44; y < h - 62; y += 7) g.fillRect(w * 0.26, y, w * 0.48, 2); says(g, 'ONE-STOP', w / 2, 21, w * 0.6, 'round', 26, '#e8a23c'), (g.fillStyle = '#c0357a'), g.fillRect(0, h - 58, w, 58), says(g, 'Η έξυπνη στάση για κάθε υπηρεσία', w / 2, h - 42, w * 0.94, 'round', 15, '#f4e6ee'), says(g, 'ONE-STOP', w / 2, h - 18, w * 0.6, 'round', 24, '#e8a23c'); (g.fillStyle = '#e6c9d6'); for (let k = 0; k < 5; k++) g.fillRect(8, 56 + k * 24, 44 - 6 * (k % 3), 5), g.fillRect(w - 52, 56 + k * 24, 44 - 6 * ((k + 1) % 3), 5); }],
  },
  street: [['clear', 'W', 1, 4, 2.5, 'tree'], ['clear', 'W', 9, 4, 3.5, 'tree'], ['clear', 'W', 9, 4, 3, 'stuff'], ['orange', 'X', 3, 3, 0.9], ['plane', 'W', 14.6, 5, 1.05], ['bush', 'W', 12.8, 5, 0.7], ['bush', 'W', 14, 5.4, 0.7], ['bush', 'W', 15.6, 5.2, 0.7], ['cabinet', 'W', 15.8, 3.2]],
  glows: [['W', 2, 1.4, 3, 2.7, 2.3, 1.6], ['W', 13, 1.4, 4, 2.7, 2.4, 1.9]],
};

// ---- the white flats next to it, over alli4pet
const pets = (g, w, h) => {
  ground(g, w, h, '#4a4166'); const f = g.createLinearGradient(w * 0.2, 0, w * 0.75, 0); f.addColorStop(0, '#dfeaf0'), f.addColorStop(1, '#bfd6e0'), (g.fillStyle = f), g.fillRect(w * 0.19, 0, w * 0.55, h);
  says(g, 'alli', w * 0.37, h * 0.55, w * 0.17, 'round', h * 0.6, '#2a4a7a'), (g.fillStyle = '#d8402f'), g.fillRect(w * 0.45, h * 0.1, w * 0.1, h * 0.78), says(g, '4', w * 0.5, h * 0.52, w * 0.09, 'fat', h * 0.72, '#f6f2ee'), says(g, 'pet', w * 0.62, h * 0.55, w * 0.13, 'round', h * 0.6, '#2a4a7a');
  (g.fillStyle = '#eeb52f'), g.beginPath(), g.ellipse(w * 0.245, h * 0.5, 13, 9, 0, 0, 7), g.fill(), (g.fillStyle = '#d9c9b8'), g.beginPath(), g.arc(w * 0.06, h * 0.45, h * 0.3, 0, 7), g.fill(), (g.fillStyle = '#e8e2da'), g.beginPath(), g.arc(w * 0.13, h * 0.62, h * 0.24, 0, 7), g.fill(), (g.fillStyle = '#b9b3cc'); for (let k = 0; k < 4; k++) g.fillRect(w * 0.79, h * (0.2 + 0.17 * k), w * (0.16 - 0.03 * (k % 2)), h * 0.07);
};
const white = {
  name: 'ampelokipoi-alexandrou pet', at: [-1508, -2266], seed: 28909, levels: 5, gf: 4.3, fh: 3.05, back: 1, first: 1, paint: 0xe3e1da, worn: 0.15, slab: [0.45, 0xe9e8e3], flats: { rail: 'bars', iron: 0xe4e4e0, cloth: 0xe2ddd0, stripes: false },
  ring: [[-6.7, -23.6, 0], [8.5, -17.7, 0], [2.9, -2.5, 1], [-13.4, -7.2, 1]], frames: { W: { wall: 3 }, S: { wall: 2 } }, storeys: { 2: [[16.97, 'blind']], 3: [[17.72, 'flats', { deep: 1.5 }]] },
  plain: [['W', 0, null, -0.8, 4.3, 0, 0xd6d3ca], ['S', 0, null, -0.8, 4.3, 0, 0xe3e1da]],
  panes: [['W', 10.4, 16.6, 0.1, 2.8, 0.06, BIG, SMALL, 3], ['W', 5.6, 8.8, 0.2, 2.8, 0.06, BIG, SMALL, 2], ['W', 0.6, 4, 0.2, 2.8, 0.06, BIG, SMALL, 2], ['S', 3, 5, 9, 10.4, 0.06, BIG, 0, 2, 2]], boxes: [['W', 0, 17.7, 3.75, 4.3, 0, 1.3, 0xd3d0c7], ['W', 9, 9.4, 0, 3.8, 0, 0.12, 0xc6c2b8], ['W', 4.3, 5.3, 0, 3.8, 0, 0.12, 0xc6c2b8]],
  rails: [['S', 3, 5, 9, 1.4, 0.12, 'bars', 0xd6d6d2]], boards: [['W', 9.5, 17.5, 2.9, 3.7, 0.16, 'pets', 0.9], ['W', 5.4, 9, 2.9, 3.6, 0.14, 'dark', 0.1]], pictures: { pets: [560, 66, pets], dark: [180, 36, (g, w, h) => { ground(g, w, h, '#e4e4e2'), (g.fillStyle = '#33415a'); for (let k = 0; k < 6; k++) g.fillRect(16 + k * 25, h * 0.32, 18, h * 0.36); }] },
  street: [['clear', 'W', 12, 3, 3, 'tree'], ['orange', 'W', 17.4, 2.6, 0.85]], glows: [['W', 13.5, 1.4, 4, 2.6, 2.3, 1.7]],
};

// ---- SMASH behind its black louvres, and the white flats at the corner of the square that grow out of the same house
const BASE = 0xe4e1d9, SG = 4.4, SH = 3.65, FL = 4.2, FH = 3.05, fy = (k) => FL + FH * k, LN = 11.41, LE = 18.26, LW = 11.98;
const smash = (g, w, h) => { ground(g, w, h, '#8f8b88'); for (const [d, c] of [[0, '#5a1d30'], [-3, '#e8839a']]) says(g, 'SMASH', w / 2 - d, h * 0.42 + d, w * 0.5, 'fat', h * 0.6, c); g.strokeStyle = '#c23a55', (g.lineWidth = 2), g.strokeText('SMASH', w / 2 + 3, h * 0.42 - 3, w * 0.5), (g.fillStyle = '#d9d4d2'), g.fillRect(w * 0.42, h * 0.82, w * 0.16, h * 0.05); };
const louvre = (g, w, h) => { ground(g, w, h, '#1d1d20'), (g.fillStyle = '#34353a'); for (let x = 3; x < w; x += 9) g.fillRect(x, 0, 4, h); };
const flat = (f, a, z) => up(4, (k) => [[f, a, z, fy(k) - 0.15, fy(k) + 0.08, 0, 1.3, 0xefece4]]);
const corner = {
  name: 'ampelokipoi-alexandrou smash', at: AT, seed: 25634, levels: 3, gf: SG, fh: SH, back: 0, first: 9, paint: 0xe4e1d9, worn: 0.12,
  ring: [[-0.5, 14.4, 1], [9.5, 8.9, 1], [26.6, 15.3, 0], [20.9, 30, 0], [-1.9, 26.3, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, W: { wall: 4 }, B: { wall: 3 } }, storeys: { 0: [[LN, 'blind']], 1: [[LE, 'blind']], 3: [[23.1, 'blind']], 4: [[LW, 'blind']] },
  plain: [['N', 0, null, -0.8, SG, 0, 0x5a5755], ['E', 0, null, -0.8, SG, 0, 0x8f8a84], ['W', 0, null, -0.8, SG, 0, BASE]],
  panes: [
    ['N', 0.5, 2.6, 0.1, 2.9, 0.06, BIG, CAFE, 1], ['N', 3.2, 4.9, 0.1, 2.9, 0.06, BIG, CAFE, 1], ['E', 12.4, 17.6, 0.1, 2.9, 0.06, BIG, CAFE, 3], ['E', 1, 4.6, 0.2, 2.8, 0.06, BIG, SMALL, 2], ['E', 5.4, 9, 0.2, 2.8, 0.06, BIG, SMALL, 2],
    ['N', 6.3, 10.9, 1, 3, 0.07, BIG, CAFE, 3], ['W', 0.6, 5.6, 1, 3, 0.07, BIG, CAFE, 3], ['W', 6.4, 11.2, 0.2, 2.9, 0.07, BIG, CAFE, 3], ['N', 0.8, 3, SG + SH + 1, SG + SH + 2.5, 0.05, BIG, 0, 2, 2], ['N', 3.4, 4.8, SG + SH + 1, SG + SH + 2.5, 0.05, BIG, 0, 1, 2], ...[9.4, 12.6, 15.4].map((u) => ['E', u, u + 2, SG + SH + 1, SG + SH + 2.5, 0.05, BIG, 0, 2, 2]), ...[1.4, 5].flatMap((u) => [0, 1].map((k) => ['E', u, u + 2, SG + SH * k + 0.9, SG + SH * k + 2.5, 0.05, BIG, 0, 2, k + 1])),
    ...up(4, (k) => [['N', 6.6, 8, fy(k) + 0.1, fy(k) + 2.2, 0.08, BIG, 0, 1, k + 1], ['N', 9.4, 10.6, fy(k) + 0.9, fy(k) + 2.2, 0.08, BIG, 0, 1, k + 1], ['W', 1.4, 2.9, fy(k) + 0.1, fy(k) + 2.2, 0.08, BIG, 0, 1, k + 1], ['W', 5, 6.6, fy(k) + 0.9, fy(k) + 2.2, 0.08, BIG, 0, 1, k + 1], ['W', 8.8, 10.3, fy(k) + 0.1, fy(k) + 2.2, 0.08, BIG, 0, 1, k + 1]]),
  ],
  boxes: [
    // what of the flats rises above the lower half of the house
    ['N', 5.35, LN, 11.4, 16.35, -7, 0.02, BASE], ['W', 0, LW, 11.4, 16.35, -8, 0.02, BASE], ['N', 5.35, 5.6, 0, 16.35, 0, 0.15, 0xe6e3da], ['N', 5.3, LN + 0.4, 16.2, 16.5, -7, 0.9, 0xefece4], ['W', -0.4, LW, 16.2, 16.5, -8, 0.9, 0xefece4],
    ...flat('N', 5.8, LN + 0.55), ...flat('W', -0.55, 11.6), ['N', 5.35, LN, 0, 0.95, 0, 0.1, 0x2f9a80], ['W', 0, 6, 0, 0.95, 0, 0.1, 0x2f9a80], ['N', 5.35, LN, 3.2, 3.9, 0, 0.12, 0xe6e3da], ['W', 0, LW, 3.2, 3.9, 0, 0.12, 0xe6e3da],
    ['N', 0, 5.3, 3, SG, 0, 0.35, 0x8f8b88], ['E', 11.6, LE + 0.15, 3, SG, 0, 0.35, 0x8f8b88], ['N', 0, 5.3, SG, SG + 2.95, 0, 0.75, 0x1d1d20], ['E', 11.6, LE + 0.35, SG, SG + 2.95, 0, 0.75, 0x1d1d20], ['N', 0, 5.3, SG + 2.95, SG + 3.3, 0, 0.95, 0xa9a7a2], ['E', 9, LE + 0.4, SG + 2.95, SG + 3.3, 0, 0.95, 0xa9a7a2],
    ['N', 0, 5.3, 11.4, 11.75, 0, 1, 0xd5d2ca], ['E', 0, LE + 0.4, 11.4, 11.75, 0, 1, 0xd5d2ca], ['E', 0, 11.4, 3, 3.9, 0, 0.2, 0xb9b4aa], ['N', 2.65, 3.15, 0, 3, 0, 0.2, 0x3a3637], ['E', 11.6, 12.3, 0, 3, 0, 0.2, 0x3a3637],
  ],
  rails: [...up(4, (k) => [rail('N', 5.8, LN + 0.5, fy(k) + 0.08, 1.25, k ? 0xb9bdbb : 0x4a4c4e), rail('W', -0.5, 11.6, fy(k) + 0.08, 1.25, k ? 0xb9bdbb : 0x4a4c4e)]), ['N', 0, 5.3, 11.75, 0.7, 0.95, 'bars', 0x8fa3ad], ['E', 0, LE + 0.35, 11.75, 0.7, 0.95, 'bars', 0x8fa3ad], ['N', 0, 5.3, SG + 3.3, 0.5, 0.9, 'bars', 0x55585a], ['E', 9, LE + 0.35, SG + 3.3, 0.5, 0.9, 'bars', 0x55585a]],
  cloths: [['N', 5.7, 11.4, 3.3, 2.4, 0.9, 0xe3dccb, 0.12], ['W', 0.1, 5.8, 3.3, 2.4, 0.9, 0xe3dccb, 0.12], ['W', 6.2, 11.6, 3.3, 2, 0.8, 0xe3dccb, 0.12]],
  boards: [['N', 0.05, 5.25, 3.05, SG - 0.05, 0.38, 'smash', 0.8], ['E', 12.4, 17.6, 3.05, SG - 0.05, 0.38, 'smash', 0.8], ['N', 0.05, 5.25, SG + 0.05, SG + 2.9, 0.78, 'louvre'], ['E', 11.65, LE + 0.3, SG + 0.05, SG + 2.9, 0.78, 'louvre'], ['N', 0.6, 1.5, 0.2, 2.8, 0.09, 'print', 0.3], ['E', 16.4, 17.5, 0.2, 2.8, 0.09, 'print', 0.3]],
  pictures: { smash: [470, 118, smash], louvre: [260, 130, louvre], print: [100, 240, (g, w, h) => { ground(g, w, h, '#b93a40'), (g.fillStyle = '#f0e6e0'); for (let k = 0; k < 16; k++) g.fillRect(6 + ((k * 37) % 64), 8 + k * 14, 26, 8); (g.fillStyle = '#e8b13a'); for (let k = 0; k < 7; k++) g.beginPath(), g.arc(14 + ((k * 53) % 74), 24 + k * 32, 9, 0, 7), g.fill(); }] },
  street: [['clear', 'N', 3, 4, 3, 'tree'], ['clear', 'W', 3, 4, 3, 'tree'], ['orange', 'E', 8.5, 2.6, 1]], glows: [['N', 2.6, 1.6, 4, 2.8, 2.4, 1.9], ['E', 15, 1.6, 4, 2.8, 2.4, 1.9], ['N', 8.5, 1.6, 4, 2.6, 2.1, 1.5], ['W', 4, 1.6, 4, 2.6, 2.1, 1.5]],
};

// ---- the flats with red edges beside them
const red = {
  name: 'ampelokipoi-alexandrou red', at: AT, seed: 25637, levels: 5, gf: 4.1, fh: 3, back: 0, first: 1, paint: 0xd8d3c8, worn: 0.25, slab: [0.35, 0x9a3f38], flats: { rail: 'bars', iron: 0xe6e6e2, cloth: 0xe0dccf, stripes: false },
  ring: [[-2.6, 29.6, 0], [17, 30.7, 0], [16.4, 40.9, 0], [-3.2, 39.8, 1]], frames: { W: { wall: 3 } }, storeys: { 3: [[10.22, 'flats']] }, plain: [['W', 0, null, -0.8, 4.1, 0, 0x4a4643]],
  panes: [['W', 0.5, 4.8, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['W', 5.4, 9.7, 0.1, 2.8, 0.06, BIG, CAFE, 3]], boxes: [['W', 0, 10.2, 3.1, 4.1, 0, 0.3, 0x38342f], ['W', 4.9, 5.3, 0, 3.1, 0, 0.12, 0x6a625a]], cloths: [['W', 0.2, 10, 3.3, 2.6, 1, 0xe0dac8, 0.3]],
  street: [['clear', 'W', 5, 4, 3, 'tree']], glows: [['W', 5, 1.6, 5, 2.6, 2.2, 1.6]],
  boards: [], pictures: {},
};

// ---- the dark café under the great plane
const DARK = 0x2b2826;
const cafe = {
  name: 'ampelokipoi-alexandrou plane', at: AT, seed: 21394, levels: 4, gf: 4, fh: 3, back: 0, first: 1, paint: 0xd6ccb6, worn: 0.45, slab: [0.22, 0xcfc6b2], flats: { rail: 'bars', iron: 0x4a4038, cloth: 0x7a5540, stripes: false },
  ring: [[9.8, -1.8, 1], [-4.2, -8.4, 1], [-6.1, -20.3, 0], [13.2, -14.5, 0], [12.6, -11.5, 0]], frames: { S: { wall: 0 }, W: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[15.48, 'flats']], 1: [[12.05, 'flats']], 2: [[20.15, 'blind']] },
  plain: [['S', 0, null, -0.8, 4, 0, DARK], ['W', 0, null, -0.8, 4, 0, DARK], ['N', 0, null, -0.8, 4, 0, 0xb9b09c, 0.6]],
  panes: [['W', 0.8, 5.6, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['W', 6.4, 11.3, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['S', 0.8, 7, 0.1, 2.8, 0.06, BIG, CAFE, 4], ['S', 8, 14.6, 0.1, 2.8, 0.06, BIG, CAFE, 4]],
  boxes: [['W', -0.05, 12.2, 3, 4, 0, 0.4, 0x37332f], ['S', -0.2, 15.5, 3, 4, 0, 0.4, 0x37332f], ['W', 5.7, 6.3, 0, 3, 0, 0.14, 0x4a433c], ['S', 7.1, 7.9, 0, 3, 0, 0.14, 0x4a433c], ...[0.3, 4, 8, 11.6].map((u) => ['W', u, u + 0.1, -0.2, 2.5, 3.1, 3.2, 0x3a3835])],
  cloths: [['W', 0, 12, 3.3, 3.2, 0.8, 0x4a463f, 0.4], ['S', 0, 15.3, 3.3, 2.6, 0.8, 0x4a463f, 0.4]],
  street: [['clear', 'W', 6, 4, 6, 'tree'], ['clear', 'S', 4, 4, 5, 'tree'], ['plane', 'W', 8.4, 5.4, 1.75], ['bush', 'W', 3, 5.2, 0.6], ['bush', 'W', 4.6, 5.2, 0.6], ['bush', 'W', 11.2, 5, 0.6]], glows: [['W', 6, 2, 5, 2.6, 2.1, 1.3], ['S', 7, 2, 5, 2.6, 2.1, 1.3]],
  boards: [], pictures: {},
};
export const PORTRAITS = { '14_17': { 1069: low, 28909: white }, '14_18': { 25634: corner, 25637: red, 21394: cafe } };
