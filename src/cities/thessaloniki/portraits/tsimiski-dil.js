// Τσιμισκή and Καρόλου Ντηλ, measured on panoramas of 2026 (mapillary 1730862251517408, 3966018327026055, 1641515157687093, 1052723034158099, 1421390129839559, 26902612116017499, 26505970289094659, 1344714834166411, 1483841753227262, 4730102333982099).
// August is of a Sunday: the shops are as on the Tuesday in May, when the corner that has its shutters down in August was open too.
import { BIG, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [220, -8], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const rows = (f, us, w, y, h, k, n = 2, o = 0.05) => us.map((u) => [f, u - w / 2, u + w / 2, y, y + h, o, BIG, OFFICE, n, k]);
/** A pillar of white courses. */
const courses = (f, a, z, top, col = 0xeae8e2) => up(Math.round(top / 0.62), (k) => [[f, a, z, 0.05 + 0.62 * k - (k ? 0 : 0.6), 0.61 + 0.62 * k, 0, 0.18, col]]);

// ---- adidas, in the arch of the round corner
const CHALK = 0xecebe6, y1 = (k) => 6 + 3.35 * k, LACE = 0x8b8e8c, INK = 0x26282a;
const CURVE = [['T', -0.4, 6.44], ['C', -0.45, 5], ['D', 0, 15.23]];
const adidas = {
  name: 'tsimiski-dil adidas', at: AT, seed: 26112, levels: 7, gf: 6, fh: 3.35, back: 0, first: 9, paint: CHALK, worn: 0.25,
  ring: [[4.6, -32.6, 2], [7.2, -30.6, 2], [8.7, -32.6, 0], [14.4, -28.2, 1], [4.6, -16.66, 1], [0.12, -16.16, 1], [-5, -20, 2]], frames: { D: { wall: 3 }, C: { wall: 4 }, T: { wall: 5 } }, storeys: { 3: [[15.12, 'blind']], 4: [[4.51, 'blind']], 5: [[6.4, 'blind']] },
  plain: [['T', 0, null, -0.8, 6, 0, 0xd9d6cc], ['C', 0, null, -0.8, 6, 0, 0xd9d6cc], ['D', 0, null, -0.8, 6, 0, 0xd9d6cc]],
  panes: [
    ['T', 0.7, 4.8, 0.3, 3.2, 0.05, BIG, CLOTHES, 2], ['T', 0.7, 4.8, 3.6, 4.8, 0.05, BIG, OFFICE, 2], ['C', 0.45, 4.05, 0.05, 2.75, 0.05, BIG, CLOTHES, 4], ['D', 0.8, 5.2, 0.2, 2.9, 0.05, BIG, CLOTHES, 3], ['D', 0.8, 5.2, 3.5, 4.8, 0.05, BIG, OFFICE, 3], ['D', 6.4, 7.7, 0, 2.7, 0.05, DOOR], ['D', 9.2, 13.8, 0.2, 2.9, 0.05, BIG, SMALL, 3], ['D', 9.2, 13.8, 3.5, 4.8, 0.05, BIG, OFFICE, 3],
    ...up(6, (k) => [...rows('T', [2.4], 1.3, y1(k) + 0.15, 2.4, k + 1), ...rows('T', [5.1], 0.6, y1(k) + 0.5, 1.8, k + 1, 1), ...rows('C', [2.25], 1.5, y1(k) + 0.15, 2.4, k + 1), ...rows('C', [0.5, 4], 0.45, y1(k) + 0.5, 1.8, k + 1, 1), ...rows('D', [4.2, 8.2, 12.2], 1.3, y1(k) + 0.15, 2.4, k + 1), ...rows('D', [1.6], 0.6, y1(k) + 0.5, 1.8, k + 1, 1)]),
  ],
  boxes: [
    ...courses('T', 0, 0.55, 5.6, 0xe0ddd3), ...courses('T', 4.95, 6.4, 5.6, 0xe0ddd3), ...courses('D', 0, 0.65, 5.6, 0xe0ddd3), ...courses('D', 5.35, 6.2, 5.6, 0xe0ddd3), ...courses('D', 8, 9, 5.6, 0xe0ddd3), ...courses('D', 14, 15.12, 5.6, 0xe0ddd3), ['D', 0.8, 5.2, 2.9, 3.4, 0, 0.1, 0x2b2c2e], ['T', 0.7, 4.8, 3.2, 3.6, 0, 0.1, 0xcfccc2],
    // the canopy of iron and dark glass
    ...CURVE.flatMap(([f, a, z]) => [[f, a - 0.2, z + 0.2, 5.75, 5.87, 0, 1.9, INK], [f, a - 0.2, z + 0.2, 5.87, 6.1, 1.82, 1.9, INK]]),
    // two storeys with flat pillars, and over them balconies that run round the corner
    ...[['T', 0.4], ['T', 3.9], ['C', 1], ['C', 3.1], ['D', 2.6], ['D', 6], ['D', 10], ['D', 14.2]].map(([f, u]) => [f, u, u + 0.45, 6, 12.6, 0, 0.16, 0xf5f4f0]),
    ...up(5, (k) => CURVE.map(([f, a, z]) => [f, a, z, y1(k + 2) - 0.25, y1(k + 2), 0, 1.15, 0xf3f1ec])), ...up(2, (k) => [['T', 1.5, 3.3, y1(k) - 0.02, y1(k) + 0.1, 0, 0.8, 0xe2e0d9], ['C', 1.2, 3.3, y1(k) - 0.02, y1(k) + 0.1, 0, 0.8, 0xe2e0d9], ...[4.2, 8.2, 12.2].map((u) => ['D', u - 1, u + 1, y1(k) - 0.02, y1(k) + 0.1, 0, 0.8, 0xe2e0d9])]),
  ],
  rails: [...up(4, (k) => CURVE.map(([f, a, z]) => [f, a, z, y1(k + 2), 0.95, 1.12, 'ornate', LACE])), ...up(2, (k) => [['T', 1.53, 3.27, y1(k) + 0.1, 0.9, 0.77, 'ornate', INK], ['C', 1.23, 3.27, y1(k) + 0.1, 0.9, 0.77, 'ornate', INK], ...[4.2, 8.2, 12.2].map((u) => ['D', u - 0.97, u + 0.97, y1(k) + 0.1, 0.9, 0.77, 'ornate', INK])])],
  boards: [['C', 0.2, 4.3, 2.75, 5.6, 0.07, 'arch', 0.35], ['D', 5.45, 6.1, 1.2, 1.9, 0.2, 'small', 0.3]],
  pictures: {
    arch: [390, 270, (g, w, h) => {
      ground(g, w, h, '#d9d6cc'), (g.fillStyle = '#efece4'), g.beginPath(), g.ellipse(w / 2, h, w * 0.5, h * 0.98, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#bdb8ab'), (g.lineWidth = 3), g.beginPath(), g.ellipse(w / 2, h, w * 0.49, h * 0.95, 0, Math.PI, 0), g.stroke();
      (g.fillStyle = '#2a2e31'), g.beginPath(), g.ellipse(w / 2, h, w * 0.42, h * 0.8, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#ffffff');
      for (const [x, long] of [[0.36, 0.17], [0.47, 0.3], [0.58, 0.43]]) g.beginPath(), g.moveTo(w * x, h * 0.86), g.lineTo(w * (x + 0.085), h * 0.86), g.lineTo(w * (x + 0.085 - long * 0.36), h * (0.86 - long)), g.lineTo(w * (x - long * 0.36), h * (0.86 - long + 0.06)), g.fill();
      (g.fillStyle = '#c9c6bc'), g.fillRect(w * 0.08, h * 0.93, w * 0.84, h * 0.07);
    }],
    small: [60, 66, (g, w, h) => { ground(g, w, h, '#1c1d1f'), (g.fillStyle = '#ffffff'); for (const [x, l] of [[10, 12], [24, 22], [38, 32]]) g.beginPath(), g.moveTo(x, 50), g.lineTo(x + 11, 50), g.lineTo(x + 11 - l * 0.45, 50 - l), g.lineTo(x - l * 0.45, 54 - l), g.fill(); }],
  },
  glows: [['C', 2.2, 1.3, 3, 2, 2, 1.8], ['T', 2.7, 1.3, 3, 2.2, 2, 1.8], ['D', 3, 1.3, 3, 2.4, 2, 1.7]],
};

// ---- the corner of Vildiridis, and pink woman
const y2 = (k) => 6.6 + 3.5 * k, CREAMY = 0xefebe0, OCHRE = 0xd2b06a;
const vildiridis = {
  name: 'tsimiski-dil vildiridis', at: AT, seed: 8435, levels: 6, gf: 6.6, fh: 3.5, back: 0, first: 9, paint: CREAMY,
  ring: [[32.3, -14.1, 2], [31.2, -12.8, 2], [35.5, -9.6, 0], [25, 3.7, 1], [15.7, -3.8, 1], [15.2, -5.4, 1], [15.7, -7.3, 1], [25.4, -19.2, 0]], frames: { T: { wall: 3 }, D: { wall: 6 } }, storeys: { 3: [[11.95, 'blind']], 4: [[1.68, 'blind']], 5: [[1.96, 'blind']], 6: [[15.35, 'blind']] },
  plain: [['T', 0, null, -0.8, 6.6, 0, 0xe8e5dc], ['D', 0, null, -0.8, 6.6, 0, 0xe8e5dc]],
  rounds: [
    ['T', 1.3, -2.5, 3.2, -0.8, 23.9, CREAMY, -100, 14], ['T', 1.3, -2.5, 3.26, 0.4, 3.2, 0, -84, -8, BIG, 3, CLOTHES, 0], ['T', 1.3, -2.5, 3.26, 3.8, 5.8, 0, -84, -8, BIG, 3, OFFICE, 0], ['T', 1.3, -2.5, 3.32, -0.8, 0.4, 0x2a2a2b, -100, 14],
    ...up(5, (k) => [['T', 1.3, -2.5, 3.26, y2(k) + 0.5, y2(k) + 2.7, 0, -72, -22, BIG, 3, OFFICE, k + 1], ['T', 1.3, -2.5, k ? 4 : 4.2, y2(k) - 0.25, y2(k), 0xf5f2ea, -100, 14]]), ['T', 1.3, -2.5, 4.1, y2(0), y2(0) + 0.85, 0xf2eee4, -95, 10], ['T', 1.3, -2.5, 3.8, 23.9, 24.2, 0xf5f2ea, -100, 14],
  ],
  panes: [
    ...[[2.5, 4.8], [5.6, 8]].flatMap(([a, z]) => [['T', a, z, 0.4, 3.2, 0.05, BIG, CLOTHES, 2], ['T', a, z, 3.8, 5.8, 0.05, BIG, OFFICE, 2]]), ['T', 8.9, 11.5, 0.2, 3.1, 0.05, BIG, CLOTHES, 3], ['T', 8.9, 11.5, 4.6, 5.9, 0.05, BIG, OFFICE, 2],
    ...[[0.7, 3.9], [4.8, 8], [10.6, 13.8]].flatMap(([a, z]) => [['D', a, z, 0.4, 3.2, 0.05, BIG, CLOTHES, 2], ['D', a, z, 3.8, 5.8, 0.05, BIG, OFFICE, 2]]), ['D', 8.7, 9.9, 0, 2.8, 0.05, DOOR],
    ...up(5, (k) => [...rows('T', [3.8, 10.2], 1.3, y2(k) + 0.1, 2.6, k + 1), ...rows('T', [6.9], 2, y2(k) + 0.1, 2.5, k + 1, 3, 0.09), ...rows('D', [2.4, 6.4, 10.4, 13.8], 1.3, y2(k) + 0.1, 2.6, k + 1)]),
  ],
  boxes: [
    ...[[4.9, 5.5], [8.1, 8.8], [11.55, 11.95], [2, 2.4]].flatMap(([a, z]) => [...courses('T', a, z, 6), ['T', a, z, -0.6, 0.55, 0.18, 0.21, 0x2a2a2b]]), ...[[0, 0.6], [4, 4.7], [8.1, 8.6], [10, 10.5], [13.9, 14.6]].flatMap(([a, z]) => [...courses('D', a, z, 6), ['D', a, z, -0.6, 0.55, 0.18, 0.21, 0x2a2a2b]]),
    ['T', 2, 11.95, 6.05, 6.4, 0, 0.3, 0xf5f2ea], ['D', 0, 15.35, 6.05, 6.4, 0, 0.3, 0xf5f2ea], ['T', 8.85, 11.55, 3.15, 4.5, 0, 0.1, 0xf2f0ea],
    // the ochre wall behind the balconies in the middle
    ...up(5, (k) => [['T', 5.3, 8.5, y2(k), y2(k) + 3, 0, 0.05, OCHRE], ['T', 5.2, 8.6, y2(k) - 0.22, y2(k), 0, 1.05, 0xf5f2ea], ...[3.8, 10.2].map((u) => ['T', u - 1, u + 1, y2(k) - 0.2, y2(k), 0, 0.85, 0xf5f2ea]), ...[2.4, 6.4, 10.4, 13.8].map((u) => ['D', u - 1, u + 1, y2(k) - 0.2, y2(k), 0, 0.85, 0xf5f2ea])]),
    ['T', 5.2, 8.6, 6.6, 7.4, 0.9, 1.05, 0xf2eee4], ...[4.85, 8.6].map((u) => ['T', u, u + 0.35, 6.6, 23.6, 0, 0.16, 0xf7f5ee]), ['T', 2, 11.95, 23.9, 24.25, 0, 0.6, 0xf5f2ea], ['D', 0, 15.35, 23.9, 24.25, 0, 0.6, 0xf5f2ea],
  ],
  rails: up(5, (k) => [...(k ? [['T', 5.23, 8.57, y2(k), 0.95, 1.02, 'ornate', INK]] : []), ...[3.8, 10.2].map((u) => ['T', u - 0.97, u + 0.97, y2(k), 0.95, 0.82, 'ornate', INK]), ...[2.4, 6.4, 10.4, 13.8].map((u) => ['D', u - 0.97, u + 0.97, y2(k), 0.95, 0.82, 'ornate', INK])]),
  boards: [['T', 8.9, 11.5, 3.45, 4.25, 0.12, 'pink', 1.1], ['T', 8.12, 8.78, 1.9, 2.25, 0.2, 'name'], ['T', 4.92, 5.48, 1.9, 2.25, 0.2, 'name']],
  pictures: { pink: plate(290, 86, '#f2f0ea', [['pink woman', 0.52, 'fat', 50, '#e0267c']]), name: plate(90, 46, '#efeee9', [['Vildiridis', 0.55, 'didot', 20, '#2a2a2b']]) },
  glows: [['T', 3.7, 1.3, 3, 2, 2, 1.7], ['T', 6.8, 1.3, 3, 2, 2, 1.7], ['T', 10.2, 1.3, 3, 1.8, 2, 2], ['D', 2.3, 1.3, 3, 2, 2, 1.6]],
};
const flats = {
  name: 'tsimiski-dil flats', at: AT, seed: 8437, levels: 8, gf: 5.4, fh: 3, back: 1, first: 1, paint: 0xcfcbc2, worn: 0.3, flats: { rail: 'bars', iron: 0x4c4c4a, cloth: false },
  ring: [[35.5, -9.6, 2], [45.8, -1.6, 0], [35.3, 11.7, 1], [25, 3.7, 0]], frames: { T: { wall: 2 } }, storeys: { 2: [[0.6, 'blind'], [12.4, 'flats'], [13.04, 'blind']] },
  plain: [['T', 0, null, -0.8, 5.4, 0, 0x5a5855]],
  panes: [['T', 0.8, 3.4, 0.1, 3.1, 0.05, BIG, CLOTHES, 2], ['T', 3.6, 6.4, 0.1, 3.1, 0.05, BIG, CLOTHES, 2], ['T', 7.4, 8.7, 0, 2.7, 0.05, DOOR], ['T', 9.4, 12.3, 0.1, 3.1, 0.05, BIG, SMALL, 2]],
  boxes: [['T', 6.6, 7.1, -0.4, 5, 0, 0.2, 0xe4e2dc], ['T', 8.9, 9.2, -0.4, 5, 0, 0.2, 0xe4e2dc], ['T', 12.45, 13.04, -0.4, 26, 0, 0.3, 0xe9e7e1], ['T', 0.6, 6.5, 3.2, 4.4, 0, 0.1, 0x6e6d69], ['T', 9.2, 12.4, 3.2, 4.4, 0, 0.1, 0xb9b6ae]],
  boards: [['T', 3.6, 5.6, 3.4, 4.2, 0.12, 'gold', 0.3]],
  // the rest of the golden name is behind a tree in every picture
  pictures: { gold: [200, 80, (g, w, h) => { ground(g, w, h, '#6e6d69'), says(g, 'M', w * 0.5, h * 0.52, w * 0.4, 'wide', 56, '#ead9ae'); }] },
  glows: [['T', 3.6, 1.3, 3, 3, 2, 1.7], ['T', 10.8, 1.3, 3, 2, 2, 1.5]],
};

// ---- the house with the dome, over BSB
const STRAW = 0xe8d8ad, IVORY = 0xf1eee6, y3 = (k) => 5.5 + 3.75 * k, B1 = 17.3;
const arc = (r, y0, y1, col, a = -14, z = 104) => ['T', B1, -2.4, r, y0, y1, col, a, z];
const PIL = [['T', 0.1], ['T', 3], ['T', 9.6], ['T', 14.3], ['D', 2.4], ['D', 5.6], ['D', 10.2], ['D', 12.5]], HIGH = 5.5 + 15;
const dome = {
  name: 'tsimiski-dil dome', at: AT, seed: 21577, levels: 5, gf: 5.5, fh: 3.75, back: 0, first: 9, paint: STRAW,
  ring: [[0.4, 17.4, 1], [13.6, 27.5, 0], [3, 40.6, 0], [-12.3, 28.4, 1], [-4.4, 18.2, 1], [-2.4, 16.9, 1]], frames: { T: { wall: 0 }, D: { wall: 3 } }, storeys: { 0: [[16.62, 'blind']], 3: [[12.9, 'blind']], 4: [[2.39, 'blind']], 5: [[2.84, 'blind']] },
  plain: [['T', 0, null, -0.8, 5.5, 0, 0xe6e3da], ['D', 0, null, -0.8, 5.5, 0, 0xe6e3da]],
  rounds: [
    arc(3, -0.8, 5.5, 0xe6e3da), arc(3, 5.5, HIGH, STRAW), ['T', B1, -2.4, 3.06, 0.1, 3.3, 0, 6, 42, BIG, 2, CLOTHES, 0], ['T', B1, -2.4, 3.06, 0.1, 3.3, 0, 50, 88, BIG, 2, CLOTHES, 0], ['T', B1, -2.4, 5.4, 4.95, 5.2, 0x25282a, -14, 104], arc(3.12, 3.4, 4, 0xefece4, 4, 86),
    ...up(4, (k) => [['T', B1, -2.4, 3.06, y3(k) + 0.6, y3(k) + 2.9, 0, 12, 78, BIG, 3, OFFICE, k + 1]]), arc(3.7, y3(2) - 0.35, y3(2), IVORY), arc(3.6, y3(3) - 0.25, y3(3), IVORY), arc(3.8, y3(1) - 0.2, y3(1), IVORY, 10, 80),
    // the drum above the roof and its cap of zinc
    ['T', B1, -2.4, 3.1, HIGH, HIGH + 1.9, IVORY, 0, 360], ['T', B1, -2.4, 3.5, HIGH + 1.9, HIGH + 2.2, IVORY, 0, 360], ...[[3.2, 2.2, 2.7], [2.95, 2.7, 3.2], [2.5, 3.2, 3.6], [1.8, 3.6, 3.9], [0.9, 3.9, 4.1]].map(([r, a, z]) => ['T', B1, -2.4, r, HIGH + a, HIGH + z, 0x90938f, 0, 360]),
  ],
  panes: [
    ['T', 0.5, 2.8, 0.15, 2.9, 0.05, BIG, SMALL, 2], ['T', 5.4, 7, 0, 3, 0.05, DOOR], ['T', 7.9, 9.9, 0.1, 3.2, 0.05, BIG, CLOTHES, 2], ['T', 10.7, 13, 0.1, 3.2, 0.05, BIG, CLOTHES, 2], ['D', 0.6, 1.5, 0.2, 3.3, 0.05, BIG, CLOTHES, 1], ['D', 2.6, 5.2, 0.2, 3.3, 0.05, BIG, CLOTHES, 2], ['D', 6.1, 8.8, 0.2, 3.3, 0.05, BIG, CLOTHES, 2], ['D', 9.7, 12.4, 0.2, 3.3, 0.05, BIG, CLOTHES, 2],
    ...up(4, (k) => [...rows('T', k === 3 ? [4.5, 6.4, 8.3] : [1.7, 4.5, 6.4, 8.3, 11.2], 1.05, y3(k) + 0.5, 2.3, k + 1), ...rows('D', k === 3 ? [7, 8.6] : [4.1, 7, 8.6, 11.4], 1.05, y3(k) + 0.5, 2.3, k + 1)]),
  ],
  boxes: [
    ...[[0, 0.4], [2.9, 3.4], [4.7, 5.2], [7.1, 7.7], [10, 10.6], [13.05, 13.6], [14.7, 15.5]].flatMap(([a, z]) => courses('T', a, z, 4.4)), ...[[1.6, 2.4], [5.35, 6], [8.95, 9.6], [12.45, 12.9]].flatMap(([a, z]) => courses('D', a, z, 4.4)), ['T', 0, 15.5, 3.4, 3.95, 0, 0.12, 0xefece4], ['D', 0.8, 12.9, 3.4, 3.95, 0, 0.12, 0xefece4], ['T', 3.4, 4.7, 0, 3.4, 0, 0.05, 0x1f1d1e],
    ...[[3.5, 4.6], [7.8, 9.9], [10.7, 13]].map(([a, z]) => ['T', a, z, 4, 4.75, 0, 0.05, 0x8a6048]), ...[[2.6, 5.2], [6.1, 8.8], [9.7, 12.4]].map(([a, z]) => ['D', a, z, 4, 4.75, 0, 0.05, 0x9a694c]),
    // the canopy of black iron, wide, all round
    ['T', -0.3, B1, 4.95, 5.2, 0, 3, 0x25282a], ['D', -0.4, 13.1, 4.95, 5.2, 0, 3, 0x25282a],
    // stone courses on two storeys, then a cornice, columns, loggias and an attic
    ...up(2, (k) => [0.45, 1.05, 1.65, 2.25, 2.85, 3.45].flatMap((d) => [['T', 0, 15.4, y3(k) + d, y3(k) + d + 0.05, 0, 0.02, 0xbfae82], ['D', 1.4, 12.9, y3(k) + d, y3(k) + d + 0.05, 0, 0.02, 0xbfae82]])), ...PIL.map(([f, u]) => [f, u, u + 0.5, 5.5, 20, 0, 0.2, IVORY]),
    ...[y3(2), y3(3)].flatMap((y, n) => [['T', 0, 15.6, y - 0.35, y, 0, 0.7 - 0.2 * n, IVORY], ['D', 1, 12.9, y - 0.35, y, 0, 0.7 - 0.2 * n, IVORY]]), ['T', 0, 15.6, 20.2, 20.55, 0, 0.8, IVORY], ['D', 1, 12.9, 20.2, 20.55, 0, 0.8, IVORY], ['T', 3, 10, 20.55, 21.5, -0.5, 0.1, IVORY], ['D', 5.5, 10.6, 20.55, 21.5, -0.5, 0.1, IVORY],
    ...up(4, (k) => [['T', 1.1, 2.3], ['T', 5.6, 7.2], ['T', 10.4, 12], ['D', 3.3, 4.9], ['D', 6.3, 9.3], ['D', 10.8, 12.1]].map(([f, a, z]) => [f, a, z, y3(k) + 0.32, y3(k) + 0.5, 0, 0.75, IVORY])),
  ],
  rails: up(4, (k) => [['T', 1.1, 2.3], ['T', 5.6, 7.2], ['T', 10.4, 12], ['D', 3.3, 4.9], ['D', 6.3, 9.3], ['D', 10.8, 12.1]].map(([f, a, z]) => [f, a + 0.03, z - 0.03, y3(k) + 0.5, 0.8, 0.72, 'ornate', 0xd7d3c8])),
  boards: [['T', 0.45, 2.85, 3, 3.9, 0.14, 'sakellaris', 0.3], ['T', 10.9, 12.6, 3.42, 3.92, 0.14, 'bsb', 0.4], ['D', 3.2, 4.6, 3.42, 3.92, 0.14, 'bsb', 0.4], ['D', 6.8, 8.2, 3.42, 3.92, 0.14, 'bsb', 0.4], ['D', 10.4, 11.8, 3.42, 3.92, 0.14, 'bsb', 0.4], ['T', 1, 2.6, 16.9, 19.4, 0.04, 'loggia'], ['T', 10.3, 12.2, 16.9, 19.4, 0.04, 'loggia'], ['D', 3.2, 5, 16.9, 19.4, 0.04, 'loggia'], ['D', 10.8, 12.3, 16.9, 19.4, 0.04, 'loggia']],
  pictures: {
    sakellaris: plate(270, 100, '#e6e3da', [['SAKELLARIS', 0.4, 'thin', 38, '#8d8b86'], ['ANATOMIC', 0.78, 'plain', 18, '#8d8b86']]), bsb: plate(170, 56, '#efece4', [['BSB', 0.54, 'plain', 42, '#26272a']]),
    loggia: [90, 120, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#3b3227'), f.addColorStop(1, '#8d7a56'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#e9e4d6'); for (let k = 0; k < 7; k++) g.fillRect(3 + 13 * k, h * 0.78, 7, h * 0.22); g.fillRect(0, h * 0.75, w, 5); }],
  },
  street: [['clear', 'T', 10, 3.8, 2, 'stuff'], ['kiosk', 'T', 10, 4.1, 2.8]],
  glows: [['T', 1.7, 1.3, 3, 1.8, 2, 1.7], ['T', 8.9, 1.3, 3, 1.8, 2, 1.7], ['T', 11.8, 1.3, 3, 1.8, 2, 1.7], ['D', 3.9, 1.3, 3, 2, 2, 1.8], ['D', 7.4, 1.3, 3, 2, 2, 1.8], ['D', 11, 1.3, 3, 2, 2, 1.7]],
};
const y4 = (k) => 5.9 + 3.1 * k, SHELL = 0xeadfc6;
const nef = {
  name: 'tsimiski-dil nef', at: AT, seed: 3156, levels: 9, gf: 5.9, fh: 3.1, back: 1, first: 9, paint: 0xe9e2d2,
  ring: [[0.4, 38.5, 2], [-10.2, 51.7, 0], [-22.9, 41.6, 1], [-12.3, 28.4, 0]], frames: { D: { wall: 2 } }, storeys: { 2: [[16.94, 'blind']] },
  plain: [['D', 0, null, -0.8, 5.9, 0, 0x55554f]],
  panes: [['D', 0.8, 6.1, 0.15, 3.7, 0.05, BIG, CLOTHES, 4], ['D', 7.6, 9.2, 0, 2.8, 0.05, DOOR], ['D', 11, 16.2, 0.15, 3.6, 0.05, BIG, SMALL, 4], ...up(8, (k) => rows('D', [1.9, 4.9, 8.4, 12, 15], 1.7, y4(k) + 0.05, 2.35, k + 1))],
  boxes: [...up(8, (k) => [['D', 0, 16.94, y4(k) - 0.3, y4(k), 0, 1.6, SHELL], ['D', 0, 16.94, y4(k), y4(k) + 0.28, 1.45, 1.6, SHELL], ['D', 8.2, 8.3, y4(k), y4(k) + 1.8, 0, 1.4, 0xf1ead9]]), ['D', 0, 16.94, 4.9, 5.35, 0, 2.6, 0xe6dcc6], ['D', 6.4, 7.3, -0.4, 4.6, 0, 0.12, 0xa3957f], ['D', 9.5, 10.4, -0.4, 4.6, 0, 0.12, 0xa3957f], ['D', 10.6, 16.6, 3.7, 4.8, 0, 0.15, 0x242426]],
  rails: up(8, (k) => [['D', 0, 16.94, y4(k) + 0.28, 0.7, 1.55, 'bars', 0xf3ecdc]]),
  boards: [['D', 2.4, 4.4, 3, 4.5, 0.12, 'napoleone', 0.5], ['D', 11.6, 15, 3.85, 4.6, 0.18, 'nef', 0.8], ['D', 7.3, 9.5, 3, 4.6, 0.08, 'lattice'], ['D', 11.1, 12.6, 1.7, 3.3, 0.09, 'hotel', 0.2]],
  pictures: {
    napoleone: [230, 170, (g, w, h) => { ground(g, w, h, '#232425'), says(g, 'NAPOLEONE', w / 2, h * 0.72, w * 0.88, 'didot', 36, '#ecebe7'), says(g, 'N', w / 2, h * 0.36, 40, 'didot', 36, '#ecebe7'), (g.strokeStyle = '#ecebe7'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h * 0.36, 28, -0.9, Math.PI + 0.9), g.stroke(); }],
    nef: plate(370, 80, '#d9542b', [['NEF-NEF', 0.54, 'wide', 48, '#ffffff']]), hotel: [150, 160, (g, w, h) => { ground(g, w, h, '#3a3632'); for (const [t, y, s] of [['making', 0.1, 18], ['HOTEL', 0.27, 34], ['rooms', 0.43, 18], ['feel like', 0.6, 22], ['home', 0.8, 34]]) says(g, t, w / 2, h * y, w * 0.8, 'plain', s, '#efece6'); }],
    lattice: [150, 110, (g, w, h) => { ground(g, w, h, '#5c5448'), (g.strokeStyle = '#d8ccb4'), (g.lineWidth = 3), g.beginPath(); for (let k = 0; k < 12; k++) for (const y of [0, h / 2]) g.moveTo(k * 13, y), g.lineTo(k * 13 + 13, y + h / 2), g.moveTo(k * 13 + 13, y), g.lineTo(k * 13, y + h / 2); g.stroke(); }],
  },
  glows: [['D', 3.4, 1.3, 3, 2.8, 2, 1.9], ['D', 13.6, 1.3, 3, 2.8, 2, 1.9]],
};

// ---- attica, without windows
const PANEL = 0xddd7cc, JOINT = 0xc4beb2, MARBLE = 0xb9ac97;
const attica = {
  name: 'tsimiski-dil attica', at: AT, seed: 25717, levels: 7, gf: 6.2, fh: 3.15, back: 0, first: 9, paint: PANEL, worn: 0.05,
  ring: [[19.6, 65.7, 2], [-0.4, 49.5, 2], [5.4, 42.5, 2], [3, 40.6, 0], [13.6, 27.5, 1], [36, 45.4, 0]], frames: { T: { wall: 4 } }, storeys: { 4: [[7, 'blind', { tint: 0xe9e8e4 }], [28.67, 'blind']] },
  plain: [['T', 0, null, -0.8, 6.2, 0, MARBLE]],
  panes: [['T', 8.4, 12.9, 0.1, 3.3, 0.05, BIG, CLOTHES, 4], ['T', 14.2, 20, 0.1, 3.3, 0.05, BIG, CLOTHES, 5], ['T', 21.4, 27.6, 0.1, 3.3, 0.05, BIG, CLOTHES, 5], ['T', 4.2, 6, 0, 2.7, 0.05, DOOR]],
  boxes: [
    ...up(5, (k) => [['T', 0, 28.67, 9.3 + 3.15 * k, 9.33 + 3.15 * k, 0, 0.012, JOINT]]), ...[1.75, 3.5, 5.25, ...up(12, (k) => [8.9 + 1.7 * k])].map((u) => ['T', u, u + 0.03, 6.4, 25, 0, 0.012, JOINT]),
    // the cut from top to bottom and the slot with the name
    ['T', 6.85, 7.25, 6.4, 24.8, 0, 0.03, 0x3b3a38], ['T', 7.25, 7.8, 6.4, 24.4, 0, 0.09, 0xcdc7bb], ['T', 7.8, 28.4, 13.4, 13.65, 0, 0.03, 0x34332f], ['T', 7.8, 28.4, 13.65, 13.75, 0, 0.2, PANEL],
    ['T', 0, 28.67, 5.4, 6.2, 0, 1.1, 0xd2cab9], ['T', 0, 28.67, 25.1, 25.35, -0.3, 0.15, 0xe4dfd5], ...[[7.2, 8.2], [13.1, 14], [20.2, 21.2], [27.8, 28.67]].map(([a, z]) => ['T', a, z, -0.8, 5.4, 0, 0.35, 0xc3b7a2]),
    ...[[8.4, 12.9], [14.2, 20], [21.4, 27.6]].flatMap(([a, z]) => [['T', a, z, 3.4, 4.9, 0, 0.04, 0xd8c79c], ['T', a, z, 4.1, 4.15, 0.04, 0.08, 0x3b3a38], ...[1, 2, 3].map((n) => ['T', a + ((z - a) * n) / 4 - 0.03, a + ((z - a) * n) / 4 + 0.03, 3.4, 4.9, 0.04, 0.08, 0x3b3a38])]),
  ],
  boards: [['T', 22.6, 26.8, 12.75, 13.6, 0.22, 'name', 0.25], ['T', 16.1, 18.1, 3.6, 4.3, 0.1, 'gold', 0.5], ['T', 0.4, 6.8, 2.8, 5.3, 0.04, 'arches'], ['T', 0.5, 3.8, 0, 2.6, 0.06, 'lattice']],
  pictures: {
    name: plate(420, 85, '#5d5a55', [['attica', 0.48, 'fat', 78, '#ffffff']]), gold: plate(200, 70, '#5b5141', [['attica', 0.48, 'fat', 48, '#f0dfb2']]),
    // the way into the old passage: small arches over it, and a screen with round holes
    arches: [320, 125, (g, w, h) => { ground(g, w, h, '#e3ddd0'), (g.fillStyle = '#6d6558'); for (let k = 0; k < 4; k++) g.beginPath(), g.arc(w * (0.14 + 0.24 * k), h * 0.62, w * 0.1, Math.PI, 0), g.lineTo(w * (0.24 + 0.24 * k), h), g.lineTo(w * (0.04 + 0.24 * k), h), g.fill(); }],
    lattice: [180, 140, (g, w, h) => { ground(g, w, h, '#ece9e2'), (g.fillStyle = '#6f6a60'); for (let k = 0; k < 12; k++) for (let n = 0; n < 9; n++) g.beginPath(), g.arc(8 + 15 * k + (n % 2) * 7, 9 + 15 * n, 4.2, 0, 7), g.fill(); }],
  },
  glows: [['T', 10.6, 1.3, 3, 2.6, 2.1, 1.8], ['T', 17, 1.3, 3, 3.2, 2.1, 1.9], ['T', 24.5, 1.3, 3, 3.4, 2.1, 1.9]],
};

// ---- the offices with the zigzag of balconies, over Massimo Dutti
const GRIT = 0xd3c9b4, y5 = (k) => 6.4 + 2.95 * k, COAL = 0x1a1b1d;
const office = {
  name: 'tsimiski-dil office', at: AT, seed: 10486, levels: 8, gf: 6.4, fh: 2.95, back: 0, first: 9, paint: GRIT, worn: 0.35,
  ring: [[-27, -4.4, 1], [-15, 5.2, 1], [-14.4, 10, 1], [-21.8, 19.6, 0], [-29, 14.2, 2], [-25.8, 10, 2], [-28.9, 7.6, 2], [-29.7, 8.6, 2], [-34.4, 5, 0]], frames: { T: { wall: 0 }, B: { wall: 1 }, D: { wall: 2 } }, storeys: { 0: [[15.37, 'blind', { tint: 0x8f897d }]], 1: [[4.84, 'blind']], 2: [[12.12, 'blind', { tint: 0x8f897d }]] },
  plain: [['T', 0, null, -0.8, 6.4, 0, COAL], ['B', 0, null, -0.8, 6.4, 0, COAL], ['D', 0, null, -0.8, 6.4, 0, COAL]],
  panes: [
    ['T', 2.2, 4.4, 0.1, 3, 0.05, BIG, CLOTHES, 1], ['T', 6.4, 9, 0.1, 3, 0.05, BIG, CLOTHES, 1], ['T', 10.4, 12.3, 0.1, 3, 0.05, BIG, CLOTHES, 1], ['T', 13.2, 14.6, 0, 2.7, 0.05, DOOR], ['B', 1.2, 3.8, 0, 2.9, 0.05, BIG, CLOTHES, 3], ['D', 7.6, 10.8, 0.1, 3, 0.05, BIG, CLOTHES, 1], ['D', 1.6, 5.4, 0.1, 3, 0.05, BIG, CLOTHES, 2],
    ['T', 0.4, 15, 4.75, 5.9, 0.05, BIG, OFFICE, 10], ['D', 0.4, 11.7, 4.75, 5.9, 0.05, BIG, OFFICE, 7],
    ...up(7, (k) => [...up(5, (n) => [['T', 0.25 + 3.03 * n, 3.05 + 3.03 * n, y5(k) + 0.95, y5(k) + 2.65, 0.05, BIG, OFFICE, 2, k + 1]]), ...up(7, (n) => [['D', 0.2 + 1.7 * n, 1.75 + 1.7 * n, y5(k) + 0.95, y5(k) + 2.65, 0.05, BIG, OFFICE, 1, k + 1]]), ['B', 1.4, 3.4, y5(k) + 0.1, y5(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    // the canopy
    ['T', -0.2, 17.2, 3.5, 4.25, 0, 2.2, 0xc7c5bf], ['B', -1.3, 6.2, 3.5, 4.25, 0, 2.2, 0xc7c5bf], ['D', 0, 12.12, 3.5, 4.25, 0, 2.2, 0xc7c5bf],
    // the grid of concrete
    ...up(8, (k) => [['T', 0, 15.37, y5(k) - 0.15, y5(k) + 0.1, 0, 0.6, GRIT], ['D', 0, 12.12, y5(k) - 0.15, y5(k) + 0.1, 0, 0.6, GRIT]]), ...up(6, (n) => [['T', Math.min(3.03 * n, 15.17), Math.min(3.03 * n, 15.17) + 0.2, 6.3, 27, 0, 0.6, GRIT]]), ...up(8, (n) => [['D', Math.min(1.7 * n, 11.95), Math.min(1.7 * n, 11.95) + 0.17, 6.3, 27, 0, 0.6, GRIT]]), ['T', 0, 15.37, 27.05, 28, -0.3, 0.1, 0xc9bfaa], ['D', 0, 12.12, 27.05, 28, -0.3, 0.1, 0xc9bfaa], ['B', 0, 4.84, 27.05, 28, -0.3, 0.1, 0xc9bfaa],
    ...up(7, (k) => [['B', 0.3, 4.5, y5(k) - 0.15, y5(k) + 0.9, 0, 1.35, 0xdacfb9]]), ...up(7, (k) => [['T', 0.25, 15.1, y5(k) + 0.1, y5(k) + 0.92, 0, 0.09, 0xa79f90]]),
    ...[[2, 1], [9.8, 1], [12.9, 2], [6.7, 3], [13.4, 4], [0.9, 5], [10.9, 5]].map(([u, k]) => ['T', u, u + 0.85, y5(k) + 0.25, y5(k) + 0.85, 0.3, 0.75, 0xe3e1da]),
  ],
  boards: [['B', 0.9, 3.9, 3, 3.4, 0.08, 'dutti', 0.5], ['D', 7.7, 10.7, 3, 3.4, 0.08, 'dutti', 0.5], ['T', 4.5, 6.3, 2.6, 2.95, 0.08, 'dutti2', 0.5], ['T', 9.2, 12, 18.35, 19.05, 0.65, 'ears', 0.15], ['T', 12.1, 15.2, 18.35, 19.05, 0.65, 'siemens', 0.15]],
  pictures: { dutti: plate(300, 40, '#1a1b1d', [['Massimo Dutti', 0.52, 'didot', 27, '#e9e6df']]), dutti2: plate(190, 38, '#1a1b1d', [['Massimo Dutti', 0.52, 'didot', 22, '#e9e6df']]), ears: plate(170, 44, '#2a5fa0', [['ΑΚΟΥΣΤΙΚΑ', 0.28, 'plain', 18, '#ffffff'], ['ΒΑΡΗΚΟΪΑΣ', 0.74, 'plain', 18, '#ffffff']]), siemens: plate(190, 44, '#dfe6e4', [['SIEMENS', 0.54, 'plain', 34, '#2b8f97']]) },
  glows: [['T', 3.3, 1.3, 3, 2, 1.9, 1.6], ['T', 7.7, 1.3, 3, 2, 1.9, 1.6], ['B', 2.4, 1.3, 3, 2, 1.9, 1.7], ['D', 9.2, 1.3, 3, 2, 1.9, 1.7]],
};

export const PORTRAITS = { '21_26': { 26112: adidas, 8435: vildiridis }, '22_26': { 8437: flats }, '21_27': { 21577: dome, 3156: nef, 25717: attica, 10486: office } };
