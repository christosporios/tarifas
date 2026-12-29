// The crossing of Τσιμισκή and Κομνηνών, measured on panoramas of August 2026 (mapillary 1533462861214064, 1363381771996541, 3187436418110412, 1039334052181265, 3981616998811027).
// Their places in the lists are up to 19 m off along the street; found again from the corners of the houses. They are of a Sunday: the shops with shutters down there are shown open.
import { BIG, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-17, -186], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
const letters = (w, h, back, text, face, size, col) => plate(w, h, back, [[text, 0.54, face, size, col]]);
const lace = [260, 30, (g, w, h) => { ground(g, w, h, '#33342f'), (g.strokeStyle = '#76786e'), (g.lineWidth = 2), g.beginPath(); for (let x = 0; x < w; x += 20) g.moveTo(x, 5), g.lineTo(x + 20, h - 5), g.moveTo(x + 20, 5), g.lineTo(x, h - 5); g.moveTo(0, 4), g.lineTo(w, 4), g.moveTo(0, h - 4), g.lineTo(w, h - 4), g.stroke(); }];
const IRON = 0x33342f, canopy = (f, a, z, y, o) => [[f, a, z, y, y + 0.4, o - 0.1, o, IRON], [f, a, z, y + 0.15, y + 0.25, 0, o - 0.1, 0x8f948a]];
const lacing = (f, a, z, y, o) => { const n = Math.max(1, Math.round((z - a) / 4)); return up(n, (k) => [[f, a + ((z - a) * k) / n, a + ((z - a) * (k + 1)) / n, y, y + 0.4, o + 0.02, 'lace']]); };
/** A window with a round top, for the two houses that have rows of them. */
const bow = (wall) => [80, 180, (g, w, h) => { ground(g, w, h, wall), (g.fillStyle = '#f6f3ea'), g.beginPath(), g.arc(w / 2, w / 2, w * 0.49, Math.PI, 0), g.lineTo(w * 0.99, h), g.lineTo(w * 0.01, h), g.fill(), (g.fillStyle = '#3c4a4e'), g.beginPath(), g.arc(w / 2, w / 2 + 3, w * 0.37, Math.PI, 0), g.lineTo(w * 0.87, h), g.lineTo(w * 0.13, h), g.fill(), (g.fillStyle = '#cfd2cc'), g.fillRect(w / 2 - 2, 14, 4, h), g.fillRect(w * 0.13, w / 2, w * 0.74, 4), g.fillRect(w * 0.13, h * 0.66, w * 0.74, 3); }];

// ---- Bershka: white fins, and a round corner with bands of windows
const FIN = 0xf6f6f3, LILAC = 0xe2d9d2, SLATE = 0x4b4946, bRing = [[-14.6, 7.9, 1], [-23.7, 18.4, 0], [-41.3, 4.6, 2], [-38.1, -0.6, 2], [-40.7, -1.9, 0], [-33.2, -12.3, 1], [-15.1, 1.9, 1]], BK = far(bRing, 0), BT = far(bRing, 5), BC = far(bRing, 6), G = 5, F = 3.6;
const finsT = up(11, (k) => [1.3 + 1.93 * k]), finsK = up(6, (k) => [0.3 + 2.2 * k]), HX = BC / 2;
const bershka = {
  name: 'tsimiski-komninon bershka', at: AT, seed: 232, levels: 6, gf: G, fh: F, back: 0, first: 9, paint: LILAC, ring: bRing, frames: { K: { wall: 0 }, T: { wall: 5 }, C: { wall: 6 } }, storeys: bare(bRing, 0, 5, 6),
  plain: [['K', 0, null, -0.8, G, 0, SLATE], ['T', 0, null, -0.8, G, 0, SLATE], ['C', 0, null, -0.8, G, 0, SLATE]],
  panes: [
    ...up(5, (k) => [...up(8, (n) => [['T', finsT[n + 1] + 0.62, finsT[n + 2] - 0.12, G + F * k + 0.85, G + F * k + 2.15, 0.04, BIG, OFFICE, 1, k + 1]]), ...up(4, (n) => [['K', finsK[n] + 0.75, finsK[n + 1] - 0.15, G + F * k + 0.85, G + F * k + 2.15, 0.04, BIG, OFFICE, 1, k + 1]])]),
    ['T', 1.8, 7.2, 0.15, 2.7, 0.05, BIG, CLOTHES, 3], ['T', 12.3, 15.4, 0.15, 2.7, 0.05, BIG, CLOTHES, 2], ['T', 16.2, 22.2, 0.15, 2.7, 0.05, BIG, CLOTHES, 3], ['K', 0.8, 5.4, 0.15, 2.7, 0.05, BIG, CLOTHES, 2], ['K', 6.4, 12, 0.15, 2.7, 0.05, BIG, CLOTHES, 3], ['C', 0.3, 1.6, 0.15, 2.9, 0.05, BIG, CLOTHES, 1], ['C', 1.8, 4.2, 0, 2.9, 0.05, DOOR], ['C', 4.4, 5.7, 0.15, 2.9, 0.05, BIG, CLOTHES, 1],
  ],
  rounds: [['C', HX, -0.8, 2.3, G, 24.2, LILAC, -70, 70, null], ...up(5, (k) => [['C', HX, -0.8, 2.34, G + F * k + 0.75, G + F * k + 2.2, 0x5f7683, -60, 60]]), ['C', HX, -1.2, 5.6, 4.42, 4.58, 0xa9b8ab, -58, 58]],
  boxes: [
    ...finsT.map((u) => ['T', u, u + 0.5, G, G + 5 * F + 0.5, 0, 0.55, FIN]), ...finsK.map((u) => ['K', u, u + 0.6, G, G + 5 * F + 0.5, 0, 0.55, FIN]), ['T', 0, 0.7, G, 23.8, 0, 0.3, FIN], ['K', 11.9, BK, G, 23.8, 0, 0.25, FIN], ['C', 0, 0.9, G, 23.8, 0, 0.25, FIN], ['C', BC - 0.9, BC, G, 23.8, 0, 0.25, FIN],
    ...up(5, (k) => [['T', 0.7, 21, G + F * k + 0.68, G + F * k + 0.83, 0, 0.1, 0xcfc7c0], ['K', 0.3, 11.9, G + F * k + 0.68, G + F * k + 0.83, 0, 0.1, 0xcfc7c0]]), ['K', 0, BK, 23, 23.5, -0.3, 0.2, FIN], ['T', 0, BT, 23, 23.5, -0.3, 0.2, FIN],
    // the storey that stands back, behind the round corner
    ['C', 0.4, BC - 0.4, 23, 26, -8, -1.2, LILAC], ['T', 0, 1.6, 23, 25.2, -6, -0.8, LILAC],
    // glass canopy
    ['T', 0, BT, 4.42, 4.58, 0, 2.6, 0xa9b8ab], ['K', 0, BK, 4.42, 4.58, 0, 2.6, 0xa9b8ab], ['T', 7.5, 11.9, 0, 2.75, 0, 0.12, 0x9a9c97], ['T', 7.3, 12.1, 2.85, 4.15, 0, 0.12, 0x1c1b1b],
  ],
  boards: [['T', 7.4, 12, 2.9, 4.1, 0.14, 'name', 0.8], ['C', 0.8, BC - 0.8, 3, 4.1, 0.06, 'nameC', 0.8], ['K', 0.8, 4.8, 3, 4.1, 0.06, 'nameC', 0.8], ['T', 8.6, 10.8, 0.4, 2.5, 0.14, 'b', 0.2], ['C', HX - 1.75, HX + 1.75, 12.75, 13.55, 1.62, 'alter', 0.15]],
  pictures: {
    name: letters(420, 110, '#1c1b1b', 'BERSHKA', 'plain', 74, '#f4f4f2'), nameC: letters(330, 88, '#4b4946', 'BERSHKA', 'plain', 60, '#f1f1ef'), alter: letters(370, 85, '#e2d9d2', 'ALTERLIFE', 'fat', 64, '#b08a00'),
    b: [150, 145, (g, w, h) => { ground(g, w, h, '#9a9c97'), (g.fillStyle = '#f3f3f1'), g.beginPath(), g.moveTo(w * 0.34, h * 0.16), g.quadraticCurveTo(w * 0.86, h * 0.1, w * 0.62, h * 0.48), g.quadraticCurveTo(w * 0.92, h * 0.92, w * 0.24, h * 0.8), g.quadraticCurveTo(w * 0.62, h * 0.72, w * 0.36, h * 0.52), g.quadraticCurveTo(w * 0.58, h * 0.3, w * 0.34, h * 0.16), g.fill(); }],
  },
  glows: [['T', 4.5, 1.4, 3, 2.8, 2, 1.7], ['T', 14, 1.4, 3, 2.4, 2, 1.7], ['T', 19, 1.4, 3, 2.8, 2, 1.7], ['K', 3, 1.4, 3, 2.6, 2, 1.7], ['K', 9, 1.4, 3, 2.8, 2, 1.7], ['C', HX, 1.5, 3, 2.6, 2, 1.8]],
};

// ---- Mango: white, with blue shutters
const CHALK = 0xf3f1ea, BLUE = 0x93b0c6, DARK = 0x2c2b2a, mRing = [[-18.5, -29.9, 0], [-2.7, -51.3, 2], [13.8, -30.6, 1], [4.7, -17.4, 1], [-0.3, -16.7, 1]], MK = far(mRing, 2), MC = far(mRing, 3), MT = far(mRing, 4);
const MW = [...[1.7, 5.4, 9.1, 12.8, 16.5, 20.2].map((u) => ['T', u]), ...[2.2, 5.9, 9.6, 13.4].map((u) => ['K', u]), ['C', MC / 2]];
const mango = {
  name: 'tsimiski-komninon mango', at: AT, seed: 28084, levels: 3, gf: 5.8, fh: 3.9, back: 0, first: 9, paint: CHALK, ring: mRing, frames: { K: { wall: 2 }, C: { wall: 3 }, T: { wall: 4 } }, storeys: bare(mRing, 2, 3, 4),
  plain: [['K', 0, null, -0.8, 5.8, 0, 0xe9e7e1], ['C', 0, null, -0.8, 5.8, 0, 0xe9e7e1], ['T', 0, null, -0.8, 5.8, 0, 0xe9e7e1]],
  panes: [
    ...MW.flatMap(([f, u]) => up(2, (k) => [[f, u - 0.45, u + 0.45, 6 + 3.9 * k, 8.5 + 3.9 * k, 0.05, BIG, OFFICE, 2, k + 1]])), ...up(2, (k) => [['C', 0.65, 1.2, 6.3 + 3.9 * k, 8.4 + 3.9 * k, 0.05, BIG, OFFICE, 1, k + 1], ['C', MC - 1.2, MC - 0.65, 6.3 + 3.9 * k, 8.4 + 3.9 * k, 0.05, BIG, OFFICE, 1, k + 1]]),
    ['T', 0.5, 3.9, 0.15, 3.3, 0.05, BIG, CLOTHES, 2], ['T', 4.6, 7.6, 0.15, 3.3, 0.05, BIG, CLOTHES, 2], ['T', 8.4, 11.3, 0.15, 3.3, 0.05, BIG, CLOTHES, 2], ['T', 12.2, 15.1, 0.15, 3.3, 0.05, BIG, SMALL, 2], ['T', 16, 18.3, 0.4, 3.2, 0.05, BIG, CLOTHES, 1], ['T', 19.4, 21.6, 0.4, 3, 0.05, BIG, CLOTHES, 1], ['C', 1.2, MC - 1.2, 0.1, 3, 0.05, BIG, CLOTHES, 2],
    ['K', 1.2, 3.3, 0.4, 3, 0.05, BIG, CLOTHES, 1], ['K', 4.8, 7.1, 0.4, 3, 0.05, BIG, CLOTHES, 1], ['K', 8.5, 10.8, 0.4, 3, 0.05, BIG, CLOTHES, 1], ['K', 12.3, 14.6, 0.4, 3, 0.05, BIG, SMALL, 1],
  ],
  boxes: [
    ...[['T', MT], ['C', MC], ['K', MK]].flatMap(([f, l]) => [[f, 0, l, 5.5, 5.85, 0, 0.3, 0xffffff], [f, 0, l, 12.7, 13, 0, 0.25, 0xffffff], [f, 0, l, 13.2, 13.7, 0, 0.95, 0xffffff]]), ...[1, 5, 9, 13, 17, 21].map((u) => ['T', u, u + 1, 13.7, 14.3, -0.6, 0.1, CHALK]), ...[1, 5.4, 9.8, 14].map((u) => ['K', u, u + 1, 13.7, 14.3, -0.6, 0.1, CHALK]), ...up(28, (k) => [['T', 0.3 + 0.8 * k, 0.5 + 0.8 * k, 13, 13.2, 0, 0.8, 0xe6e3da]]),
    ...MW.flatMap(([f, u]) => up(2, (k) => [[f, u - 0.95, u - 0.48, 6 + 3.9 * k, 8.5 + 3.9 * k, 0, 0.09, BLUE], [f, u + 0.48, u + 0.95, 6 + 3.9 * k, 8.5 + 3.9 * k, 0, 0.09, BLUE], [f, u - (f === 'C' ? 1.9 : 1.05), u + (f === 'C' ? 1.9 : 1.05), 5.8 + 3.9 * k, 6 + 3.9 * k, 0, 0.75, 0xffffff]])),
    // joints in the white stone of the ground floor
    ...up(7, (k) => [[15.3, 15.8], [18.5, 19.2], [21.8, MT]].map(([a, z]) => ['T', a, z, 0.62 * k, 0.62 * k + 0.56, 0, 0.08, 0xf4f3ee])), ...up(7, (k) => [[0, 1.05], [MC - 1.05, MC]].map(([a, z]) => ['C', a, z, 0.62 * k, 0.62 * k + 0.56, 0, 0.08, 0xf4f3ee])),
    ['T', 0, 7.9, 3.4, 5.4, 0, 0.1, DARK], ['T', 7.9, 11.6, 3.4, 5.4, 0, 0.1, 0x4a463f], ['T', 12, 15.2, 3.4, 4.7, 0, 0.12, 0x8a6a4c], ['T', 0, 0.4, -0.8, 3.4, 0, 0.12, DARK], ['T', 4, 4.5, -0.8, 3.4, 0, 0.12, DARK], ['T', 7.7, 8.3, -0.8, 3.4, 0, 0.12, 0xd9d6cd], ['T', 11.4, 12.1, -0.8, 5.4, 0, 0.14, 0xd9d6cd],
  ],
  rails: MW.flatMap(([f, u]) => up(2, (k) => [[f, u - (f === 'C' ? 1.85 : 1), u + (f === 'C' ? 1.85 : 1), 6 + 3.9 * k, 0.9, 0.72, 'ornate', 0x7d8a92]])),
  boards: [['T', 19.2, 21.8, 3.1, 3.75, 0.1, 'mango', 0.5], ['C', 1.1, MC - 1.1, 3.1, 3.75, 0.1, 'mango', 0.5], ['K', 1, 3.6, 3.1, 3.75, 0.1, 'mango', 0.5], ...[['T', 16, 18.3], ['T', 19.4, 21.6], ['C', 1.3, MC - 1.3], ['K', 1.2, 3.3], ['K', 4.8, 7.1], ['K', 8.5, 10.8], ['K', 12.3, 14.6]].map(([f, a, z]) => [f, a, z, 4.1, 5.1, 0.06, 'pale'])],
  pictures: { mango: letters(290, 72, '#f4f3ee', 'MANGO', 'thin', 62, '#2a2a2a'), pale: [100, 45, (g, w, h) => { ground(g, w, h, '#2d3132'), (g.fillStyle = '#a5b5b0'), g.fillRect(4, 4, w - 8, h - 8); }] },
  glows: [['T', 6, 1.4, 3, 3, 2, 1.6], ['T', 13.6, 1.4, 3, 2.2, 2, 1.4], ['T', 19, 1.4, 3, 2.6, 2, 1.7], ['K', 4, 1.4, 3, 2.6, 2, 1.7]],
};

// ---- H&M: two storeys of columns and arches under a storey of glass
const STONE = 0xd8d2ba, IVORY = 0xeeead9, SNOW = 0xffffff, hRing = [[7.9, 31.7, 2], [5.1, 29.6, 2], [-2.4, 39.7, 0], [-14.6, 30.7, 1], [-3.1, 15.3, 1], [2.5, 14.7, 1], [14.3, 23.2, 0]], HK = far(hRing, 3), HC = far(hRing, 4), HT = far(hRing, 5);
const arched = [...[0.75, 2.2, 3.65, 5.75, 7.25, 8.75, 11.3, 12.7].map((u) => ['T', u]), ...[1.4, 2.82, 4.24].map((u) => ['C', u]), ...[1.7, 3.1, 5.6, 7, 8.4, 10.9, 12.3, 13.7, 16.2, 17.6].map((u) => ['K', u])], shafts = [['T', 4.35], ['T', 9.6], ['T', 13.4], ['K', 0.25], ['K', 4], ['K', 9.25], ['K', 14.55], ['K', 18.35]];
const balcony = [['T', 0.1, 2.9], ['T', 6.4, 8.1], ['C', 0.5, HC - 0.5], ['K', 6.1, 7.9], ['K', 11.4, 13.2]];
const hm = {
  name: 'tsimiski-komninon hm', at: AT, seed: 32663, levels: 3, gf: 6, fh: 4.9, back: 0, first: 9, paint: IVORY, ring: hRing, frames: { K: { wall: 3 }, C: { wall: 4 }, T: { wall: 5 } }, storeys: bare(hRing, 3, 4, 5),
  plain: [['K', 0, null, -0.8, 6, 0, STONE], ['C', 0, null, -0.8, 6, 0, STONE], ['T', 0, null, -0.8, 6, 0, STONE]],
  panes: [
    ...arched.map(([f, u]) => [f, u - 0.45, u + 0.45, 6.9, 9.4, 0.05, BIG, OFFICE, 1, 1]),
    ['T', 0.3, 3.5, 0.3, 4, 0.05, BIG, CLOTHES, 3], ['T', 5.2, 8.8, 0.3, 4, 0.05, BIG, CLOTHES, 3], ['T', 10.7, 12.9, 0.3, 4, 0.05, BIG, CLOTHES, 2], ['C', 0.4, 1.5, 0.3, 4, 0.05, BIG, CLOTHES, 1], ['C', 1.9, 3.8, 0.1, 4, 0.05, BIG, CLOTHES, 2], ['C', 4.2, 5.3, 0.3, 4, 0.05, BIG, CLOTHES, 1], ['K', 1.2, 3.8, 0.3, 4, 0.05, BIG, CLOTHES, 2], ['K', 6, 9, 0.3, 4, 0.05, BIG, CLOTHES, 2], ['K', 11, 14, 0.3, 4, 0.05, BIG, CLOTHES, 2],
  ],
  rounds: [['C', HC / 2, -0.6, 3, 15.9, 18.6, 0xa9b9b6, -88, 88], ['C', HC / 2, -0.6, 3.06, 17.1, 17.25, 0x6f7a78, -88, 88], ['C', HC / 2, -0.6, 3.1, 18.55, 18.8, 0xe6e6e0, -88, 88], ['C', HC / 2, -1.9, 5.2, 4.55, 4.95, IRON, -48, 48]],
  boxes: [
    ...[['T', HT], ['C', HC], ['K', HK]].flatMap(([f, l]) => [[f, 0, l, 5.3, 6.1, 0, 0.3, IVORY], [f, 0, l, 9.75, 10.05, 0, 0.18, SNOW], [f, 0, l, 13.4, 13.9, 0, 0.25, SNOW], [f, 0, l, 14.3, 14.8, 0, 0.9, SNOW], [f, 0, l, 14.8, 15.8, -0.4, 0.2, IVORY]]), ...up(20, (k) => [['T', 0.2 + 0.74 * k, 0.45 + 0.74 * k, 14, 14.3, 0, 0.7, SNOW], ['K', 0.2 + 0.96 * k, 0.45 + 0.96 * k, 14, 14.3, 0, 0.7, SNOW]]),
    ...shafts.flatMap(([f, u]) => [[f, u, u + 0.7, 6.1, 7, 0, 0.36, SNOW], [f, u + 0.05, u + 0.65, 7, 12.8, 0, 0.26, SNOW], ...up(3, (k) => [[f, u + 0.12 + 0.18 * k, u + 0.2 + 0.18 * k, 7.1, 12.7, 0.26, 0.31, IVORY]]), [f, u - 0.05, u + 0.75, 12.8, 13.4, 0, 0.42, SNOW]]),
    ...balcony.flatMap(([f, a, z]) => [[f, a, z, 6.35, 6.6, 0, 0.85, SNOW], [f, a, z, 10.05, 10.3, 0, 0.75, SNOW]]), ...canopy('T', 0, HT, 4.5, 2.4), ...canopy('K', 0, HK, 4.5, 2.4),
    // the glass storey on the roof
    ['T', 0, 10.4, 15.8, 20.2, -8, -0.5, 0xe9e9e3], ['K', 6, HK, 15.8, 20.2, -8, -0.5, 0xe9e9e3], ['T', -0.2, 10.9, 20.2, 20.6, -8, 0, SNOW], ['K', 5.7, HK + 0.2, 20.2, 20.6, -8, 0, SNOW],
    ['C', 1.55, 1.85, 0, 4.1, 0, 0.14, DARK], ['C', 3.85, 4.15, 0, 4.1, 0, 0.14, DARK], ...[[3.8, 5], [9, 10.5], [13, HT]].flatMap(([a, z]) => up(6, (k) => [['T', a, z, 0.72 * k - 0.1, 0.72 * k + 0.56, 0, 0.1, STONE]])), ...[[0, 1], [4, 5.8], [9.2, 10.8], [14.2, HK]].flatMap(([a, z]) => up(6, (k) => [['K', a, z, 0.72 * k - 0.1, 0.72 * k + 0.56, 0, 0.1, STONE]])),
  ],
  rails: [...balcony.flatMap(([f, a, z]) => [[f, a + 0.05, z - 0.05, 6.6, 0.95, 0.8, 'ornate', 0x2b2c2b], [f, a + 0.05, z - 0.05, 10.3, 0.95, 0.7, 'ornate', 0x2b2c2b]]), ['T', 10.7, 13.2, 10.3, 0.9, 0.2, 'ornate', 0x2b2c2b]],
  boards: [
    ...arched.map(([f, u]) => [f, u - 0.6, u + 0.6, 10.3, 13.1, 0.06, 'bow']), ['C', 2, 3.7, 2.9, 3.9, 0.1, 'hm', 1], ['T', 6.4, 8.1, 2.9, 3.9, 0.1, 'hm', 0.9], ['K', 6.6, 8.3, 2.9, 3.9, 0.1, 'hm', 0.9], ...lacing('T', 0, HT, 4.5, 2.4), ...lacing('K', 0, HK, 4.5, 2.4),
    ['T', 0.2, 4.6, 16, 20.05, -0.46, 'glass'], ['T', 5.6, 10, 16, 20.05, -0.46, 'glass'], ['K', 6.4, 11.8, 16, 20.05, -0.46, 'glass'], ['K', 12.8, 18.4, 16, 20.05, -0.46, 'glass'],
  ],
  pictures: {
    lace, bow: bow('#eeead9'), hm: [170, 100, (g, w, h) => { ground(g, w, h, '#23272a'), g.save(), g.transform(1, 0, -0.18, 1, 14, 0), says(g, 'H&M', w / 2, h * 0.54, w * 0.85, 'brush', 96, '#e2232c'), g.restore(); }],
    glass: [250, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#c4d6dc'), f.addColorStop(0.35, '#86aebd'), f.addColorStop(0.45, '#c9cfc0'), f.addColorStop(1, '#bcc6b8'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#f1f1ec'), (g.lineWidth = 7); for (const x of [0.17, 0.5, 0.83]) g.beginPath(), g.arc(w * x, h * 0.2, 27, Math.PI, 0), g.stroke(); (g.fillStyle = '#55625f'); for (const x of [0, 0.333, 0.667, 0.985]) g.fillRect(w * x, 0, 4, h); for (const y of [0.32, 0.55, 0.77, 0.985]) g.fillRect(0, h * y, w, 4); }],
  },
  street: [['clear', 'T', 0.8, 4.2, 2.4], ['kiosk', 'T', 0.8, 3.2, 2.6]], glows: [['T', 2, 1.4, 3, 2.4, 2, 1.7], ['T', 7, 1.4, 3, 2.4, 2, 1.7], ['T', 11.8, 1.4, 3, 1.8, 2, 1.6], ['C', HC / 2, 1.4, 3, 2.4, 2, 1.8], ['K', 7.4, 1.4, 3, 2.4, 2, 1.7]],
};

// ---- the yellow house beside it, with swatch and its arched door
const YELLOW = 0xf1e3bd, yRing = [[29.2, 49.6, 2], [28.1, 48.8, 2], [17.4, 63.3, 2], [-0.9, 49.9, 2], [8.1, 37.6, 2], [5.2, 35.6, 0], [14.3, 23.2, 1], [36.7, 39.4, 0]], YT = far(yRing, 6), YB = up(7, (k) => [1.98 + 3.955 * k]);
const yellow = {
  name: 'tsimiski-komninon yellow', at: AT, seed: 32660, levels: 3, gf: 6.4, fh: 4.6, back: 0, first: 9, paint: YELLOW, worn: 0.1, ring: yRing, frames: { T: { wall: 6 } }, storeys: bare(yRing, 6), plain: [['T', 0, null, -0.8, 6.4, 0, 0xe6e0cd]],
  panes: [
    ...YB.flatMap((u) => up(2, (k) => [['T', u - 0.62, u + 0.62, 7.1 + 4.6 * k, 9.9 + 4.6 * k, 0.06, BIG, OFFICE, 2, k + 1]])), ...YB.flatMap((u, k) => (k === 3 ? [] : [['T', u - 1.4, u + 1.4, 4.5, 5.75, 0.05, BIG, OFFICE, 3, 0]])),
    ['T', YB[2] - 1.45, YB[2] + 1.45, 0.1, 3.1, 0.05, BIG, SMALL, 2], ['T', YB[4] - 1.5, YB[4] + 1.5, 0.4, 3.9, 0.05, BIG, SMALL, 1], ['T', YB[5] - 1.45, YB[5] + 1.45, 0.1, 3.9, 0.05, BIG, CLOTHES, 3], ['T', YB[6] - 1.45, YB[6] + 1.45, 0.1, 3.9, 0.05, BIG, CLOTHES, 2],
  ],
  boxes: [
    ...up(8, (k) => { const u = Math.min(Math.max(3.955 * k - 0.32, 0), YT - 0.64); return [['T', u, u + 0.64, -0.8, 1.2, 0, 0.3, 0xe9e5d8], ['T', u + 0.06, u + 0.58, 1.2, 4.1, 0, 0.2, 0xe9e5d8], ['T', u, u + 0.64, 6.4, 15.2, 0, 0.16, SNOW], ['T', u + 0.2, u + 0.44, 7, 10, 0.16, 0.2, 0xe3ddc8], ['T', u + 0.2, u + 0.44, 11.8, 14.6, 0.16, 0.2, 0xe3ddc8], ['T', u - 0.08, u + 0.72, 10.4, 11.2, 0, 0.3, SNOW], ['T', u - 0.08, u + 0.72, 14.7, 15.3, 0, 0.34, SNOW]]; }),
    ['T', 0, YT, 4.05, 4.4, 0, 0.22, 0xe9e5d8], ['T', 0, YT, 5.85, 6.2, 0, 0.3, 0xe9e5d8], ['T', 0, YT, 6.2, 6.45, 0, 0.5, SNOW], ['T', 0, YT, 15.3, 15.7, 0, 0.5, SNOW], ['T', 0, YT, 15.7, 16.1, 0, 0.85, SNOW],
    ...YB.flatMap((u, k) => [...up(2, (n) => [['T', u - 0.9, u - 0.65, 7 + 4.6 * n, 10 + 4.6 * n, 0, 0.12, SNOW], ['T', u + 0.65, u + 0.9, 7 + 4.6 * n, 10 + 4.6 * n, 0, 0.12, SNOW], ['T', u - 1.05, u + 1.05, 10 + 4.6 * n, 10.3 + 4.6 * n, 0, 0.3, SNOW]]), ['T', u - 1.2, u + 1.2, 11.1, 11.45, 0, 0.85, SNOW], ['T', u - 1.15, u + 1.15, 6.45, 6.75, 0, 0.7, SNOW], ...(k === 3 ? [] : [['T', u - 0.62, u - 0.4, 4.4, 5.85, 0, 0.18, SNOW], ['T', u + 0.4, u + 0.62, 4.4, 5.85, 0, 0.18, SNOW]])]),
    ['T', YB[2] - 1.55, YB[2] + 1.55, 3.15, 4.05, 0, 0.12, 0x18181a], ['T', YB[3] - 1.7, YB[3] - 1.15, -0.6, 5.8, 0, 0.4, 0xece7d8], ['T', YB[3] + 1.15, YB[3] + 1.7, -0.6, 5.8, 0, 0.4, 0xece7d8], ['T', YB[3] - 1.7, YB[3] + 1.7, 5.1, 5.85, 0, 0.42, 0xece7d8], ...canopy('T', YB[3] + 1.9, YT, 5.95, 2.4),
  ],
  rails: YB.flatMap((u) => [['T', u - 1.12, u + 1.12, 11.45, 0.95, 0.8, 'ornate', 0x2b2c2b], ['T', u - 1.1, u + 1.1, 6.75, 0.95, 0.66, 'ornate', 0x2b2c2b]]),
  boards: [['T', YB[0] - 1.5, YB[0] + 1.5, 0.1, 3.95, 0.07, 'rings', 0.45], ['T', YB[1] - 1.5, YB[1] + 1.5, 0.1, 3.95, 0.07, 'pink', 0.45], ['T', YB[2] - 1.5, YB[2] + 1.5, 3.2, 4, 0.14, 'swatch', 0.8], ['T', YB[3] - 1.15, YB[3] + 1.15, -0.1, 5.1, 0.06, 'gate', 0.08], ['T', YB[5] - 0.75, YB[5] + 0.75, 4.55, 5.55, 0.2, 'hm', 0.9], ...lacing('T', YB[3] + 1.9, YT, 5.95, 2.4)],
  pictures: {
    lace, swatch: [320, 85, (g, w, h) => { ground(g, w, h, '#18181a'), says(g, 'swatch', w * 0.46, h * 0.5, w * 0.6, 'round', 52, '#f4f4f2'), (g.fillStyle = '#e0272e'), g.fillRect(w * 0.83, h * 0.42, 20, 20), (g.fillStyle = '#ffffff'), g.fillRect(w * 0.83 + 8, h * 0.42 + 3, 4, 14), g.fillRect(w * 0.83 + 3, h * 0.42 + 8, 14, 4); }],
    hm: [140, 93, (g, w, h) => { ground(g, w, h, '#2b2f31'), g.save(), g.transform(1, 0, -0.18, 1, 12, 0), says(g, 'H&M', w / 2, h * 0.54, w * 0.85, 'brush', 84, '#e2232c'), g.restore(); }],
    // two windows with pink pictures of hands and rings; they change, so without the words
    rings: [200, 256, (g, w, h) => { ground(g, w, h, '#d6d2c8'), (g.fillStyle = '#e8a0ae'), g.fillRect(8, h * 0.36, w - 16, h * 0.6), (g.strokeStyle = '#c98a6a'), (g.lineWidth = 24), (g.lineCap = 'round'); for (const [x, y] of [[0.12, 0.5], [0.24, 0.44], [0.36, 0.46]]) g.beginPath(), g.moveTo(w * (x + 0.22), h * 0.9), g.lineTo(w * x, h * y), g.stroke(); (g.strokeStyle = '#e8d9a8'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.3, h * 0.66), g.lineTo(w * 0.42, h * 0.62), g.stroke(), (g.fillStyle = '#b86a7c'), g.fillRect(w * 0.7, h * 0.52, w * 0.18, 4), g.fillRect(w * 0.7, h * 0.56, w * 0.12, 4); }],
    pink: [200, 256, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#8f8d88'), f.addColorStop(0.4, '#d9b3ba'), f.addColorStop(1, '#e58fa3'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#f4e6d2'), (g.lineWidth = 9), g.beginPath(), g.arc(w * 0.38, h * 0.62, 30, 0, 7), g.moveTo(w * 0.8, h * 0.72), g.arc(w * 0.66, h * 0.72, 26, 0, 7), g.stroke(); }],
    gate: [180, 400, (g, w, h) => { ground(g, w, h, '#ece7d8'), (g.fillStyle = '#cfc8b4'), g.beginPath(), g.arc(w / 2, h * 0.24, w * 0.47, Math.PI, 0), g.lineTo(w * 0.97, h), g.lineTo(w * 0.03, h), g.fill(), (g.fillStyle = '#201f1d'), g.beginPath(), g.arc(w / 2, h * 0.24, w * 0.39, Math.PI, 0), g.lineTo(w * 0.89, h), g.lineTo(w * 0.11, h), g.fill(), (g.strokeStyle = '#6d6a60'), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.11, h * 0.3), g.lineTo(w * 0.89, h * 0.3), g.moveTo(w / 2, h * 0.3), g.lineTo(w / 2, h); for (const a of [0.25, 0.5, 0.75]) g.moveTo(w / 2, h * 0.24), g.lineTo(w / 2 - w * 0.38 * Math.cos(a * Math.PI), h * 0.24 - w * 0.38 * Math.sin(a * Math.PI)); g.stroke(); }],
  },
  glows: [['T', 4, 1.4, 3, 3, 2, 1.4], ['T', YB[2], 1.4, 3, 1.8, 2, 1.3], ['T', YB[4], 1.4, 3, 1.8, 2, 1.3], ['T', YB[5] + 2, 1.4, 3, 3, 2, 1.5]],
};

// ---- the brown house with Migato on its corner, IQOS, Parfois and Calzedonia; then the glass tower of the bank
const BROWN = 0x9c8d80, MUD = 0x857669, SHOPW = 0xf3f3f0, CLAY = 0xa39a8a, nRing = [[30.6, 5.3, 1], [16.2, -4.8, 1], [15.7, -9.8, 1], [19.7, -15.6, 1], [30, -24.2, 0], [39.2, -14.2, 2], [34.6, -11, 2], [38.6, -7.1, 0]], NT = far(nRing, 0), NC = far(nRing, 1), NK = far(nRing, 2), NL = far(nRing, 3), NWS = [...[1.5, 5, 8.6, 12.2, 15.6].map((u) => ['T', u, 0.7]), ['C', NC / 2, 0.95], ['K', 1.9, 0.7], ['K', 5.2, 0.7], ['L', 2.4, 0.7], ['L', 6.6, 0.7], ['L', 10.8, 0.7]];
const brown = {
  name: 'tsimiski-komninon brown', at: AT, seed: 30411, levels: 3, gf: 5, fh: 4.3, back: 0, first: 9, paint: BROWN, worn: 0.35, ring: nRing, frames: { T: { wall: 0 }, C: { wall: 1 }, K: { wall: 2 }, L: { wall: 3 } }, storeys: bare(nRing, 0, 1, 2, 3),
  plain: [['T', 0, null, -0.8, 5, 0, CLAY], ['C', 0, null, -0.8, 5, 0, SHOPW], ['K', 0, null, -0.8, 5, 0, SHOPW], ['L', 0, null, -0.8, 5, 0, 0x8f8478]],
  panes: [
    ...NWS.flatMap(([f, u, w]) => [[f, u - w, u + w, 6, 7.9, 0.05, BIG, OFFICE, 2, 1], [f, u - w, u + w, 10.1, 11.9, 0.05, BIG, OFFICE, 2, 2]]),
    ['T', 0.4, 2.2, 0.5, 2.9, 0.05, BIG, SMALL, 1], ['C', 1.2, NC - 1.2, 0.4, 3, 0.05, BIG, SMALL, 2], ['K', 1.1, 5.6, 0.4, 3, 0.05, BIG, SMALL, 3], ['T', 3.1, 6.7, 0.1, 3, 0.05, BIG, SMALL, 2], ['T', 7.5, 10.2, 0.3, 2.9, 0.05, BIG, SMALL, 1], ['T', 11.1, 13.4, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['T', 14, 17.2, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['L', 0.8, 4.2, 0.1, 3, 0.05, BIG, SMALL, 2], ['L', 5, 8.4, 0.1, 3, 0.05, BIG, SMALL, 2], ['L', 9.2, 12.6, 0.1, 3, 0.05, BIG, SMALL, 2],
  ],
  boxes: [
    // the white marquee round the corner
    ['T', 0, NT, 3.75, 4.55, 0, 1.9, SHOPW], ['C', -0.9, NC + 0.9, 3.75, 4.55, 0, 1.9, SHOPW], ['K', 0, NK, 3.75, 4.55, 0, 1.9, SHOPW],
    ...[['T', NT], ['C', NC], ['K', NK], ['L', NL]].flatMap(([f, l]) => [[f, 0, l, 13.1, 13.4, 0, 0.35, MUD], [f, 0, l, 13.4, 13.8, 0, 0.65, MUD], [f, 0, l, 13.8, 14.4, -0.3, 0.1, BROWN]]), ...[3.2, 6.8, 10.4, 13.9].map((u) => ['T', u, u + 0.3, 5, 13.1, 0, 0.1, MUD]),
    ...NWS.flatMap(([f, u, w]) => [[f, u - w - 0.15, u + w + 0.15, 5.75, 5.95, 0, 0.18, MUD], [f, u - w - 0.2, u + w + 0.2, 9.1, 9.3, 0, 0.5, MUD], [f, u - w - 0.2, u + w + 0.2, 9.3, 10, 0.36, 0.5, 0xb09a88]]),
    ['T', 2.5, 10.6, 3, 3.75, 0, 0.1, 0xb3a894], ['T', 2.4, 2.95, -0.8, 3.7, 0, 0.12, 0xb3a894], ['T', 6.8, 7.4, -0.8, 3.7, 0, 0.12, 0xb3a894], ['T', 10.3, 10.75, -0.8, 3.7, 0, 0.14, 0xe4dfcf], ['T', 10.8, 13.7, 2.75, 3.75, 0, 0.1, 0x3b3d3e], ['T', 13.6, NT, 2.75, 3.75, 0, 0.14, 0x141414], ['T', 13.5, 13.9, -0.8, 3.7, 0, 0.14, 0x141414], ['T', NT - 0.25, NT, -0.8, 3.7, 0, 0.14, 0x141414],
    ...[[4.2, 5.2], [6, 7], [13.2, 14.2]].map(([a, z]) => ['T', a, z, 4.6, 5.35, 0.3, 0.75, 0xdcdad2]), ['C', 1.4, 2.4, 4.6, 5.35, 0.3, 0.75, 0xdcdad2], ['C', 2.7, 3.7, 4.6, 5.35, 0.3, 0.75, 0xdcdad2],
  ],
  boards: [['C', 1.1, NC - 1.1, 3.05, 3.6, 0.07, 'migato', 0.7], ['T', 0.3, 2.3, 3, 3.5, 0.07, 'migato', 0.6], ['C', 0.2, 3, 3.85, 4.45, 1.92, 'edge', 0.3], ['T', 5.4, 7.6, 3.1, 3.65, 0.12, 'iqos', 0.6], ['T', 10.9, 13.6, 2.85, 3.6, 0.12, 'parfois', 0.8], ['T', 13.8, 17.3, 2.85, 3.65, 0.16, 'calze', 0.9], ...[['T', 0.05, 0.32], ['C', 0.45, 0.8], ['C', NC - 0.8, NC - 0.45], ['K', 0.4, 0.75]].map(([f, a, z]) => [f, a, z, 1.65, 2, 0.04, 'badge'])],
  pictures: {
    migato: letters(290, 60, '#e9e9e6', 'MIGATO', 'wide', 46, '#3a3a3a'), edge: letters(320, 68, '#f3f3f0', 'MIGATO', 'wide', 50, '#c9c9c4'), iqos: letters(230, 58, '#b3a894', 'IQOS', 'round', 50, '#46423b'), parfois: letters(290, 80, '#3b3d3e', 'PARFOIS', 'tight', 50, '#f0f0ee'), calze: letters(390, 88, '#141414', 'CALZEDONIA', 'plain', 56, '#f6f6f4'),
    badge: [40, 40, (g, w, h) => { ground(g, w, h, '#f3f3f0'), (g.fillStyle = '#6a6a68'), g.beginPath(), g.arc(w / 2, h / 2, 17, 0, 7), g.fill(), (g.fillStyle = '#d8d8d4'), g.fillRect(10, 18, 20, 4); }],
  },
  street: [['clear', 'T', 1.5, 3.5, 1.4, 'tree']], glows: [['T', 5, 1.4, 3, 2.2, 2, 1.6], ['T', 12.2, 1.4, 2.8, 1.6, 2, 1.6], ['T', 15.6, 1.4, 2.8, 1.8, 2, 1.8], ['C', NC / 2, 1.4, 3, 2, 2, 1.8]],
};
const SOOT = 0x34312f, tRing = [[45.3, 15.3, 1], [30.6, 5.3, 0], [38.6, -7.1, 2], [40.3, -5.7, 2], [53.7, -15.7, 2], [62, -12.8, 2], [50.7, 4.3, 2], [52.3, 5.9, 0]], TT = far(tRing, 0);
const curtain = (...t) => [300, 160, (g, w, h) => { ground(g, w, h, '#2a2725'), t.forEach((q, k) => { const x = 3 + k * 50, f = g.createLinearGradient(x, 0, x + 40, 90); f.addColorStop(0, `rgb(${92 * q},${110 * q},${132 * q})`), f.addColorStop(1, `rgb(${52 * q},${58 * q},${68 * q})`), (g.fillStyle = f), g.fillRect(x, 6, 45, 98), (g.fillStyle = '#3d3835'), g.fillRect(x, 110, 45, 46); }); }];
const tower = {
  name: 'tsimiski-komninon tower', at: AT, seed: 30409, levels: 8, gf: 4.8, fh: 3.25, back: 0, first: 9, paint: SOOT, ring: tRing, frames: { T: { wall: 0 } }, storeys: bare(tRing, 0), plain: [['T', 0, null, -0.8, 4.8, 0, 0x9a9184]],
  panes: [['T', 4.1, 5.9, 0.1, 2.4, 0.05, DOOR], ['T', 6.9, 9.3, 0.4, 2.4, 0.05, BIG, OFFICE, 2], ['T', 10.2, 12.7, 0.4, 2.4, 0.05, BIG, OFFICE, 2], ...[[1, 0], [4, 1], [2, 3], [5, 4], [0, 5]].map(([n, k]) => ['T', 0.2 + 2.97 * n, 1.45 + 2.97 * n, 5 + 3.25 * k + 1.1, 5 + 3.25 * k + 2.9, 0.1, BIG, OFFICE, 1, k + 1])],
  boxes: [['T', 0, TT, 3.3, 4.2, 0, 2, 0xe9e7e2], ['T', 0, 13.1, 2.5, 3.2, 0, 0.14, 0x24242c], ...[0, 3.3, 6.2, 9.5, 12.9].map((u) => ['T', u, u + 0.6, -0.8, 2.5, 0, 0.2, 0xaaa193]), ['T', TT - 0.5, TT, 4.2, 27.7, 0, 0.3, 0xd0cbc0], ['T', 0, TT, 27.3, 27.7, 0, 0.2, SOOT], ...[[12.5, 21], [13.6, 17.8], [11.6, 14.6], [13.2, 11.3], [12.9, 6.1]].map(([u, y]) => ['T', u, u + 0.9, y, y + 0.65, 0.08, 0.5, 0xdcdad2])],
  rails: [['T', 0.05, TT - 0.05, 4.2, 1, 1.9, 'bars', 0x4a4744]],
  boards: [...up(7, (k) => up(3, (n) => [['T', ((TT - 0.5) / 3) * n, ((TT - 0.5) / 3) * (n + 1), 4.85 + 3.25 * k, 8.05 + 3.25 * k, 0.05, ['cool', 'dim', 'grey'][(k * 2 + n) % 3]]])), ['T', 0.65, 3.25, 0, 2.45, 0.07, 'cash', 0.4], ['T', 9.6, 12, 2.6, 3.1, 0.16, 'euro', 0.7], ['T', 1.2, 3.4, 2.6, 3.1, 0.16, 'euro', 0.7], ['T', 13.7, 14.7, 0.5, 2.6, 0.06, 'names', 0.1], ['T', 14.9, 17.2, 0, 2.7, 0.06, 'way', 0.1]],
  pictures: {
    cool: curtain(1, 1.1, 0.9, 1.05, 1.2, 0.95), dim: curtain(0.8, 0.95, 1.15, 0.8, 0.9, 1), grey: curtain(1.1, 0.8, 0.85, 1.25, 0.9, 0.8), euro: letters(260, 54, '#24242c', 'EUROBANK', 'plain', 36, '#eceae6'),
    cash: [240, 225, (g, w, h) => { ground(g, w, h, '#7d1f24'), (g.fillStyle = '#23222a'), g.fillRect(10, 8, w - 20, h - 8); for (const x of [0.1, 0.56]) (g.fillStyle = '#c4c9d0'), g.fillRect(w * x, h * 0.32, w * 0.33, h * 0.4), (g.fillStyle = '#3a78c0'), g.fillRect(w * (x + 0.06), h * 0.38, w * 0.2, h * 0.14); (g.fillStyle = '#eceae6'), g.fillRect(w * 0.6, h * 0.14, w * 0.26, 8); }],
    names: [80, 165, (g, w, h) => { ground(g, w, h, '#8c8478'); for (let k = 0; k < 7; k++) (g.fillStyle = k % 3 === 2 ? '#32508a' : '#dcdad4'), g.fillRect(8, 8 + k * 22, w - 16, 15); }], way: [150, 175, (g, w, h) => { ground(g, w, h, '#2a2623'), (g.fillStyle = '#14110f'), g.fillRect(w * 0.22, h * 0.14, w * 0.56, h * 0.86), (g.fillStyle = '#ffe9c4'), g.fillRect(w * 0.42, h * 0.05, 24, 5); }],
  },
  glows: [['T', 5, 1.4, 2.6, 2.4, 1.8, 1.3], ['T', 10, 1.4, 2.6, 2.6, 1.8, 1.3]],
};

export const PORTRAITS = { '20_26': { 232: bershka, 28084: mango, 32663: hm }, '21_26': { 32660: yellow, 30411: brown, 30409: tower } };
