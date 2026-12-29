// Παπαναστασίου and Κατσιμίδη, measured on panoramas of Thursday 22 October 2026 (mapillary 1970020190649201, 2329859314443277, 1744426129990659, 1072613089151795, 1695996311863216, 1443744611237181).
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), all = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p)) o[k] = [...(o[k] || []), ...v]; return o; };
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Storeys of flats from u0 to u1, each with a balcony out before it. at: the middles of the doors, blind: colour of the roller shutters, that hang at different heights. The game's own flats would throw dice for brick or stone. */
const flats = (f, u0, u1, n, y, fh, { out = 1.2, slab, rail = 'bars', iron, high = 0.9, at, blind = 0xd8d4c8, wide = 1.5, tall = 2.2, seed = 7, thick = 0.22 }) => { const r = dice(seed), F = (k) => y + fh * k; return {
  boxes: up(n, (k) => [[f, u0, u1, F(k) - thick, F(k), 0, out, slab], ...(rail === 'wall' ? [[f, u0, u1, F(k), F(k) + high, out - 0.12, out, iron], [f, u0, u0 + 0.1, F(k), F(k) + high, 0, out - 0.12, iron], [f, u1 - 0.1, u1, F(k), F(k) + high, 0, out - 0.12, iron]] : [[f, u0, u1, F(k) + high, F(k) + high + 0.05, out - 0.08, out - 0.02, iron], [f, u0, u0 + 0.04, F(k), F(k) + high, 0, out - 0.05, iron], [f, u1 - 0.04, u1, F(k), F(k) + high, 0, out - 0.05, iron]]),
    ...at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + tall - tall * (0.12 + 0.75 * r() ** 2), F(k) + tall + 0.05, 0.05, 0.1, blind])]),
  rails: rail === 'wall' ? [] : up(n, (k) => [[f, u0, u1, F(k), high, out - 0.05, rail, iron]]), panes: up(n, (k) => at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + 0.05, F(k) + tall, 0.04, BIG, 0, 1, k + 1])) }; };
/** A shop window with its frame, open and lit. */
const shop = (f, a, z, room, { n = 2, h = 2.9, low = 0.12, frame = 0x2b2c2e, o = 0.05, warm = [2.3, 2, 1.6] } = {}) => ({
  panes: [[f, a, z, low, h, o, BIG, room, n]], boxes: [[f, a - 0.08, a, -0.3, h + 0.08, o, o + 0.1, frame], [f, z, z + 0.08, -0.3, h + 0.08, o, o + 0.1, frame], [f, a, z, h, h + 0.08, o, o + 0.1, frame], [f, a, z, -0.3, low, o, o + 0.1, frame], ...up(n - 1, (k) => [[f, a + ((z - a) * (k + 1)) / n - 0.04, a + ((z - a) * (k + 1)) / n + 0.04, low, h, o, o + 0.08, frame]])],
  glows: [[f, (a + z) / 2, 1.2, 2.6, ...warm]] });
const AT = [1690, 1760];

// ---- the technical school ΕΥΚΛΕΙΔΗΣ: white, with a pink porch in the middle and a pink end with glass bricks at the crossing
const SNOW = 0xefeeee, PINK = 0xe9c8bc, C0 = 2.4, C1 = 3.75, TOP = C0 + 4 * C1;
/** Rows of windows between piers, one over the other in all storeys, with the barred ones of the basement. */
const rows = (f, a, z, n, { from = 0, cellar = true, col = SNOW } = {}) => { const w = (z - a) / n; return {
  panes: [...up(4 - from, (q) => { const k = q + from; return [[f, a, z, C0 + C1 * k + 1.05, C0 + C1 * k + 2.75, 0.04, BIG, OFFICE, n, k + 1]]; }), ...(cellar ? [[f, a, z, 0.75, 1.6, 0.04, BIG, 0, n]] : [])],
  boxes: up(4 - from, (q) => { const y = C0 + C1 * (q + from); return [[f, a - 0.3, z + 0.3, y + 0.9, y + 1.05, 0, 0.24, col], [f, a - 0.3, z + 0.3, y + 2.75, y + 2.85, 0, 0.16, col], ...up(n + 1, (k) => [[f, a + w * k - 0.2, a + w * k + 0.2, y + 1.05, y + 2.75, 0, 0.18, col]]), [f, a, z, y + 2.2, y + 2.26, 0.04, 0.09, 0xf2f2f0], ...up(n, (k) => [[f, a + w * (k + 0.5) - 0.035, a + w * (k + 0.5) + 0.035, y + 1.05, y + 2.75, 0.04, 0.09, 0xf2f2f0]])]; }).concat(cellar ? up(n + 1, (k) => [[f, a + w * k - 0.3, a + w * k + 0.3, 0.7, 1.65, 0, 0.1, col]]) : []),
  rails: cellar ? [[f, a, z, 0.75, 0.85, 0.09, 'bars', 0x6f7274]] : [],
}; };
const bricks = [120, 420, (g, w, h) => { ground(g, w, h, '#e6e8e4'); const r = dice(5); for (let y = 0; y < 42; y++) for (let x = 0; x < 9; x++) { const q = 0.82 + 0.32 * r(); (g.fillStyle = `rgb(${[112, 150, 136].map((c) => Math.round(c * q))})`), g.fillRect(3 + x * 13, 2 + y * 10, 10, 8); } }];
const steps = (f, a, z, n, o, col) => up(n, (k) => [[f, a, z, -0.6, 0.18 * (n - k), o + 0.32 * k, o + 0.32 * (k + 1), col]]);
const cornice = (f, len, y = TOP) => [[f, -0.3, len + 0.3, y - 0.1, y + 0.25, -0.4, 0.75, SNOW], [f, -0.2, len + 0.2, y + 0.25, y + 0.6, -0.4, 0.55, 0xdcdbd9]];
const school = {
  name: 'papanastasiou-katsimidi school', at: AT, seed: 10563, levels: 5, gf: C0, fh: C1, back: 0, first: 9, paint: SNOW,
  ring: [[-33.8, -59.4, 2], [-36, -61.7, 2], [-25, -71.6, 2], [-22, -68.4, 2], [6, -92.4, 2], [12.5, -85, 2], [-14.3, -61.2, 2], [-12, -58.7, 2], [-20.1, -51.2, 2], [-16, -46.9, 2], [-11.5, -51.1, 2], [-0.4, -39.3, 2], [-2.1, -37.7, 2], [0.6, -34.8, 2], [-1, -33.3, 2], [1.5, -30.7, 2], [-0.4, -29, 2], [4.5, -23.8, 2], [12.7, -31.4, 2], [16.4, -27.5, 2], [41.9, -51.9, 2], [48.6, -44.4, 1], [12.5, -10.7, 1], [9.9, -13.7, 1], [4.5, -8.6, 1], [-12.4, -27.5, 1], [-14.7, -25.4, 1], [-22.4, -33.9, 1], [-20.6, -35.5, 1], [-38.4, -55.2, 2]],
  frames: { C: { wall: 21 }, T: { wall: 22 }, D: { wall: 23 }, B: { wall: 24 }, q: { wall: 25 }, P: { wall: 26 }, p: { wall: 27 }, A: { wall: 28 } },
  storeys: { 21: [[49.38, 'blind']], 22: [[3.97, 'blind', { tint: PINK }]], 23: [[7.43, 'blind', { tint: PINK }]], 24: [[25.35, 'blind']], 25: [[3.11, 'blind', { tint: PINK }]], 26: [[11.47, 'blind', { tint: PINK }]], 27: [[2.41, 'blind', { tint: PINK }]], 28: [[26.55, 'blind']] },
  plain: [['C', 0, null, -0.8, C0, 0, SNOW], ['B', 0, null, -0.8, C0, 0, SNOW], ['A', 0, null, -0.8, C0, 0, SNOW], ['T', 0, null, -0.8, C0, 0, PINK], ['D', 0, null, -0.8, C0, 0, PINK], ['P', 0, null, -0.8, C0, 0, PINK], ['p', 0, null, -0.8, C0, 0, PINK], ['q', 0, null, -0.8, C0, 0, PINK]],
  ...all(rows('B', 1.4, 17, 7), rows('B', 19.6, 24.4, 2), rows('A', 1.6, 6.4, 2), rows('A', 9, 25.6, 7), rows('C', 13.2, 14.6, 1), rows('C', 18.6, 25.6, 3), rows('C', 29, 40.6, 5), rows('C', 43.4, 48.4, 2), rows('P', 3.2, 8.6, 3, { from: 1, cellar: false, col: PINK }), {
    panes: [['P', 2.6, 9.2, 1.1, 4.9, 0.05, BIG, OFFICE, 3], ['D', 4.9, 6.9, 1.1, 3.9, 0.05, BIG, OFFICE, 1]],
    boxes: [
      ...cornice('B', 18.4), ...cornice('A', 26.5), ...cornice('C', 49.4), ['B', 18.3, 25.7, TOP + 0.45, TOP + 1.1, -5, 0.8, SNOW], ['B', 18.6, 25.35, TOP - 0.1, TOP + 0.5, -5, 0.12, SNOW], ['A', -0.4, 7.6, TOP + 0.45, TOP + 1.1, -5, 0.8, SNOW], ['A', 0, 7.4, TOP - 0.1, TOP + 0.5, -5, 0.12, SNOW], ['D', -0.3, 7.6, TOP + 0.45, TOP + 1.1, -4, 0.8, SNOW],
      ['P', 0, 11.47, TOP, TOP + 1.7, -7, 0.02, PINK], ['P', -0.4, 11.9, TOP + 1.7, TOP + 2.2, -7.2, 0.8, SNOW], ...[0.5, 1.3, 2.1, 9.4, 10.2, 11].map((u) => ['P', u - 0.12, u + 0.12, 6.4, TOP + 1.2, 0, 0.12 + 0.05 * (u > 2 && u < 10), 0xdcb5a7]), ['P', 2, 9.5, TOP + 1.1, TOP + 1.3, 0, 0.2, 0xdcb5a7],
      ['P', -2.4, 12.6, 5.35, 5.95, -0.2, 5, 0x9fa3a6], ['P', -2.4, 12.6, 5.25, 5.35, -0.2, 4.8, 0xe5e5e4], ...[0.6, 3.9, 7.4, 10.8].map((u) => ['P', u - 0.28, u + 0.28, -0.6, 5.3, 4, 4.56, 0xe9e8e6]), ...steps('P', -1, 12.4, 6, 4.6, 0xd9d7d0), ['P', -1, 12.4, -0.6, 1.08, 0, 4.6, 0xd9d7d0],
      ...[2.6, 4.75, 6.95, 9.1].map((u) => ['P', u - 0.1, u + 0.1, 1.08, 4.9, 0.05, 0.2, 0x3f2c22]), ...[3.67, 5.85, 8].map((u) => ['P', u - 0.04, u + 0.04, 1.08, 3.6, 0.05, 0.16, 0x3f2c22]), ['P', 2.6, 9.2, 3.6, 3.8, 0.05, 0.18, 0x3f2c22], ['P', 2.6, 9.2, 1.08, 1.9, 0.05, 0.14, 0x4a3326], ['P', 10, 11.2, 2.6, 3.4, 0.02, 0.08, 0x2f3336],
      ['P', 6.2, 6.26, 5.9, 9.6, 4.4, 4.46, 0xd9d9d6],
      // the entrance at the crossing, up the steps in the corner of the two pink walls
      ['D', 2.8, 7.4, 4.3, 4.6, 0, 2.6, SNOW], ['D', 3.2, 3.6, 1.08, 4.3, 1.9, 2.3, PINK], ['D', 3.2, 7.4, -0.6, 1.08, 0, 2.6, 0xdedcd6], ...up(6, (k) => [['D', 3.2 - 0.34 * (k + 1), 3.2 - 0.34 * k, -0.6, 0.18 * (6 - k), 0, 2.2, 0xd9d7d0]]), ['D', 0.9, 7.4, -0.6, 1.5, 2.6, 2.8, SNOW], ['D', 4.8, 5, 1.08, 3.9, 0.05, 0.18, 0x7a5a3c], ['D', 5.85, 5.95, 1.08, 3.9, 0.05, 0.16, 0x7a5a3c], ['D', 6.8, 7, 1.08, 3.9, 0.05, 0.18, 0x7a5a3c], ['D', 4.8, 7, 3.1, 3.2, 0.05, 0.16, 0x7a5a3c],
      ['T', 0.3, 0.62, 4.6, TOP - 1, 0, 0.14, PINK], ['T', 3.3, 3.6, 4.6, TOP - 1, 0, 0.14, PINK], ['T', 0.3, 3.6, TOP - 1, TOP - 0.75, 0, 0.14, PINK],
      ...[2.1, 4.5, 6.95, 9.3].map((u) => ['C', u, u + 0.35, 2.9, TOP - 0.9, 0, 0.25, SNOW]), ['C', 1.9, 9.8, 2.6, 2.9, 0, 0.35, SNOW], ['C', 1.9, 9.8, TOP - 0.9, TOP - 0.6, 0, 0.3, SNOW], ['C', 16.2, 16.3, 1, TOP, 0, 0.1, 0xe2e1df], ['C', 27, 27.1, 1, TOP, 0, 0.1, 0xe2e1df], ['C', 42, 42.1, 1, TOP, 0, 0.1, 0xe2e1df],
      ['B', 17.9, 18, 1, TOP, 0, 0.1, 0xe2e1df],
    ],
    boards: [['T', 0.62, 3.3, 4.6, TOP - 1, 0.05, 'bricks', 0.05], ...[2.45, 4.85, 7.3].map((u) => ['C', u, u + 2.02, 2.9, TOP - 0.9, 0.05, 'bricks', 0.05]), ['P', 1.6, 10, 5.97, 6.75, 4.7, 'name', 0.25], ['P', 6.26, 8.2, 8.2, 9.5, 4.43, 'flag', 0]],
    glows: [['P', 5.8, 2.5, 4, 1.5, 1.4, 1.2]],
  }),
  pictures: {
    bricks, name: [520, 48, (g, w, h) => { ground(g, w, h, '#a9aeb1'), says(g, 'ΤΕΧΝΙΚΗ ΣΧΟΛΗ', w * 0.25, h * 0.54, 240, 'plain', 31, '#2f3437', 700), says(g, 'ΕΥΚΛΕΙΔΗΣ', w * 0.75, h * 0.54, 236, 'wide', 38, '#2f3437', 800); }],
    flag: [135, 90, (g, w, h) => { ground(g, w, h, '#f2f4f6'), (g.fillStyle = '#2f66ad'); for (let k = 0; k < 9; k += 2) g.fillRect(0, k * 10, w, 10); g.fillRect(0, 0, 50, 50), (g.fillStyle = '#f2f4f6'), g.fillRect(20, 0, 10, 50), g.fillRect(0, 20, 50, 10); }],
  },
};

// ---- the long house with galleries, shut and empty: ochre posts, brown glass behind wire, a police box before it
const SLAB = 0xe3e0d6, OCHRE = 0xd3a350, H0 = 4.1, H1 = 3.5, fl = (k) => H0 + H1 * k;
const gallery = (f, len, n) => ({
  panes: [[f, 0.6, len - 0.6, fl(0) + 1.3, fl(0) + 2.8, 0.04, BIG, OFFICE, n * 2, 1], ...up(3, (k) => [[f, 0.4, len - 0.4, fl(k + 1) + 0.9, fl(k + 1) + 2.5, 0.04, BIG, OFFICE, n * 2, k + 2]])],
  boxes: [
    ...up(n + 1, (k) => { const u = 0.35 + ((len - 0.7) * k) / n; return [[f, u - 0.35, u + 0.35, -0.8, fl(1), 0, 0.22, SLAB], ...up(3, (j) => [[f, u - 0.25, u + 0.25, fl(j + 1), fl(j + 2), 0, 0.12, 0xb9c3c2]])]; }),
    [f, -0.1, len + 0.1, H0 - 0.15, H0 + 0.2, 0, 1.5, SLAB], [f, -0.1, len + 0.1, H0 + 0.2, H0 + 0.55, 1.35, 1.5, SLAB],
    ...up(4, (k) => [[f, 0, len, fl(k + 1) - 0.3, fl(k + 1), 0, 2, SLAB], [f, 0, len, fl(k + 1) - 0.42, fl(k + 1) + (k < 3 ? 0.3 : 0.15), 1.84, 2, SLAB]]), ...up(3, (k) => [[f, 0, len, fl(k + 1) + 0.62, fl(k + 1) + 0.78, 1.86, 1.94, OCHRE], [f, 0, len, fl(k + 1) + 0.92, fl(k + 1) + 1.08, 1.86, 1.94, OCHRE]]),
    ...up(Math.round(len / 3), (q) => { const u = 0.6 + ((len - 1.2) * q) / (Math.round(len / 3) - 1); return [[f, u - 0.06, u + 0.06, fl(1), fl(4), 1.8, 1.92, OCHRE]]; }),
  ],
});
const shut = [420, 260, (g, w, h) => {
  ground(g, w, h, '#2b221c'); for (let k = 0; k < 4; k++) { const x = k * 105; (g.fillStyle = '#3a2d24'), g.fillRect(x + 6, 6, 93, 100), (g.fillStyle = '#4b4a45'), g.fillRect(x + 6, 112, 93, 118); (g.strokeStyle = 'rgba(150,140,120,.35)'), (g.lineWidth = 1), g.beginPath(); for (let y = 112; y < 340; y += 11) g.moveTo(x + 6, y), g.lineTo(x + 99, y - 80), g.moveTo(x + 6, y - 80), g.lineTo(x + 99, y); g.stroke(), (g.fillStyle = '#2b221c'), g.fillRect(x + 6, 30, 93, 4), g.fillRect(x + 4, 0, 97, 108 * 0), g.fillRect(x + 6, 230, 93, 30); }
  (g.fillStyle = '#8a6a3c'), g.fillRect(140, 0, 6, h), g.fillRect(0, 106, w, 6), (g.fillStyle = '#4a3626'); for (const x of [0, 104, 209, 314, 416]) g.fillRect(x - 3, 0, 8, h);
}];
const empty = {
  name: 'papanastasiou-katsimidi empty', at: AT, seed: 6763, levels: 5, gf: H0, fh: H1, back: 0, first: 9, paint: 0xd3cdbb,
  ring: [[57.3, -1.7, 2], [71, 13.5, 2], [57.6, 25.4, 2], [59.9, 27.7, 0], [47.5, 39.4, 1], [31.4, 21.6, 1]], frames: { W: { wall: 4 }, N: { wall: 5 } }, storeys: { 4: [[24, 'blind']], 5: [[34.84, 'blind']] },
  plain: [['W', 0, null, -0.8, H0, 0, 0xa9a294, 0.3], ['N', 0, null, -0.8, H0, 0, 0xa9a294, 0.3]],
  ...all(gallery('W', 24, 5), gallery('N', 34.84, 7), {
    boxes: [
      ['W', 12.7, 17.4, -0.6, 3.5, 0, 0.1, 0xd9cda6], ['W', 17.4, 24, 2.75, 3.95, 0, 0.35, 0x1d1c1c], ['W', 17.4, 18.2, -0.6, 2.75, 0, 0.3, 0xb6c0c4], ['W', 18.2, 23.8, -0.3, 2.75, 0, 0.12, 0x33352f], ...up(9, (k) => [['W', 18.2, 23.8, 0.1 + 0.29 * k, 0.13 + 0.29 * k, 0.12, 0.14, 0x1c1e1b]]), ['W', 7.9, 8.8, 3, 3.6, 0.1, 0.5, 0xd8d6ce], ['N', 21.4, 22.3, 3, 3.6, 0.1, 0.5, 0xd8d6ce],
      ['N', 30.4, 32.3, -0.3, 0.95, 3, 4.7, 0xe9eaea], ['N', 30.5, 32.2, 0.95, 2.05, 3.1, 4.6, 0x46565e], ['N', 30.3, 32.4, 2.05, 2.5, 2.9, 4.8, 0xe9eaea], ...[30.4, 31.28, 32.2].flatMap((u) => [2.98, 4.62].map((o) => ['N', u, u + 0.1, 0.95, 2.05, o, o + 0.1, 0xe9eaea])),
    ],
    boards: [['W', 1, 6.6, -0.1, 3.7, 0.07, 'shut'], ['W', 6.9, 12.4, -0.1, 3.7, 0.07, 'shut'], ...up(7, (k) => [['N', 0.9 + 4.88 * k, 4.9 + 4.88 * k, -0.1, 3.7, 0.07, 'shut']]), ['W', 18.6, 23.4, 2.85, 3.85, 0.37, 'leaves']],
  }),
  pictures: { shut, leaves: [220, 46, (g, w, h) => { ground(g, w, h, '#1d1c1c'), (g.fillStyle = '#5d4a3c'); for (const [x, a] of [[70, 0.5], [92, 1], [112, 1.57], [132, 2.1], [154, 2.6]]) g.beginPath(), g.ellipse(x, 26, 17, 7, a, 0, 7), g.fill(); }] },
};

// ---- SUGOI! at the corner under cream balconies, and the yellow house next to it that the map leaves out
const COAL = 0x2a2c2d, B0 = 4.9, B1 = 2.85, BEIGE = 0xe0d3b2, YEL = 0xe6d79c;
const sugoi = [190, 170, (g, w, h) => {
  ground(g, w, h, '#f1f1ef'), says(g, 'SUGOI!', w / 2, 24, 130, 'round', 32, '#2c2624', 800), (g.strokeStyle = '#2c2624'), (g.lineWidth = 3), g.beginPath(); for (const x of [66, 86, 106, 124]) g.moveTo(x, 46), g.lineTo(x + 10, 46), g.moveTo(x + 6, 42), g.quadraticCurveTo(x + 2, 56, x + 10, 56); g.stroke();
  (g.fillStyle = '#c0813c'), g.beginPath(), g.moveTo(72, 74), g.lineTo(118, 74), g.lineTo(112, 116), g.lineTo(78, 116), g.fill(), (g.fillStyle = '#e7c391'), g.beginPath(), g.ellipse(95, 72, 28, 9, 0, 0, 7), g.fill(), (g.fillStyle = '#2c2624'), g.beginPath(), g.ellipse(95, 86, 27, 7, 0, 0, 7), g.fill(), g.beginPath(), g.moveTo(66, 118), g.lineTo(124, 118), g.lineTo(138, 136), g.lineTo(52, 136), g.fill(), says(g, 'COFFEE', w / 2, 153, 100, 'plain', 21, '#2c2624', 800);
}];
const corner = {
  name: 'papanastasiou-katsimidi corner', at: AT, seed: 20649, levels: 6, gf: B0, fh: B1, back: 1, first: 9, paint: 0xddcda4,
  ring: [[-27.9, 16.5, 0], [-28.3, 8.1, 0], [-21.3, -2, 1], [-10, 10.5, 1], [-10, 15.9, 1]], frames: { N: { wall: 2 }, E: { wall: 3 }, S: { wall: 4 } }, storeys: { 2: [[11, 'blind'], [16.85, 'blind', { tint: YEL }]], 3: [[5.4, 'blind']], 4: [[17.91, 'blind']] },
  plain: ['N', 'E', 'S'].map((f) => [f, 0, null, -0.8, B0, 0, COAL]),
  ...all(shop('N', 0.6, 2.2, CAFE, { n: 1, h: 3, low: 0.9 }), shop('N', 3, 4.5, CAFE, { n: 1, h: 3, low: 0.9 }), shop('N', 5.6, 7.4, CAFE, { n: 2, h: 2.7 }), shop('N', 7.8, 10.2, CAFE, { n: 1, h: 2.7, low: 0.9 }), shop('N', 12, 13.7, SMALL, { n: 1, h: 3 }), shop('N', 14.6, 16.6, CLOTHES, { n: 2, h: 2.7 }), shop('E', 0.7, 4.7, CAFE, { n: 3, h: 3, low: 0.9 }), shop('S', 9, 17, CAFE, { n: 5, h: 3, low: 0.9 }),
    flats('N', 11.3, 16.7, 3, B0 + 0.1, B1, { out: 1.05, slab: 0xe9e4d6, iron: 0x3f4244, at: [12.6, 15.2], blind: 0xe9e2c8, seed: 8 }), {
    panes: [...up(4, (k) => [...[1.4, 4.2, 6.9, 9.6].map((u) => ['N', u - 0.75, u + 0.75, B0 + B1 * k + 0.05, B0 + B1 * k + 2.2, 0.04, BIG, 0, 1, k + 1]), ['E', 1.6, 3.6, B0 + B1 * k + 0.05, B0 + B1 * k + 2.2, 0.04, BIG, 0, 1, k + 1], ...[2, 5.4, 9, 12.4, 15.8].map((u) => ['S', u - 0.75, u + 0.75, B0 + B1 * k + 0.05, B0 + B1 * k + 2.2, 0.04, BIG, 0, 1, k + 1])])],
    boxes: [...up(4, (k) => [[1.4, 0.5], [6.9, 1.4], [9.6, 0.9]].map(([u, d], j) => ['N', u - 0.75, u + 0.75, B0 + B1 * k + 2.2 - d * ((k + j) % 3) * 0.6, B0 + B1 * k + 2.25, 0.05, 0.1, 0xf0ede4])), ...up(4, (k) => [['N', 11, 11.1, B0, B0 + B1 * 4 + 0.6, 0, 0.12, 0xcdbf97]]), ['N', 2.35, 2.85, -0.4, 2.1, 0, 0.16, 0xa79a83], ['N', 0, 0.5, -0.4, 2.1, 0, 0.16, 0xa79a83], ['N', 7.8, 10.2, -0.4, 0.85, 0, 0.16, 0xa79a83], ['N', 10.6, 11.9, 3, 3.75, 0.05, 0.5, 0xd6d4cc], ['N', 11, 16.85, 4.4, 4.9, 0, 0.1, COAL],
      // the terrace on the corner under its white cloth
      ['E', -0.4, 5, -0.4, 0.95, 3.3, 3.42, 0x2f3132], ['E', -0.4, -0.3, -0.4, 2.7, 3.3, 3.42, 0x2f3132], ['E', 4.9, 5, -0.4, 2.7, 3.3, 3.42, 0x2f3132]],
    sweeps: up(5, (k) => [{ path: [['S', 1], ['S'], ['E'], ['N', 10.9]], col: BEIGE, profile: [[0, B0 + B1 * k - 0.3], [1.35, B0 + B1 * k - 0.3], [1.35, B0 + B1 * k + 0.08], [0, B0 + B1 * k + 0.08]] }]),
    rails: up(5, (k) => [['S', 1, 18.6, B0 + B1 * k + 0.08, 0.9, 1.28, 'bars', 0xd7d2c4], ['E', -1, 6.2, B0 + B1 * k + 0.08, 0.9, 1.28, 'bars', 0xd7d2c4], ['N', -0.6, 10.9, B0 + B1 * k + 0.08, 0.9, 1.28, 'bars', 0xd7d2c4]]),
    cloths: [['N', 5, 7.7, 3.1, 1.3, 0.45, 0xc9c7c0], ['N', 7.8, 10.5, 3.1, 1.3, 0.45, 0xc9c7c0], ['E', -0.4, 5.2, 4.3, 3.5, 1.5, 0xe9e7e0], ['S', 8.8, 17.4, 4, 2.4, 1, 0xe9e7e0], ['N', 1, 7, B0 + B1 * 1 - 0.32, 1.5, 0.6, 0xc4b59c], ['N', 0.4, 9.8, B0 + B1 * 2 - 0.32, 1.5, 0.5, 0xd2c6ad], ['S', 9, 17, B0 + B1 * 3 - 0.32, 1.5, 0.6, 0xc4b59c], ['N', 4, 10, B0 + B1 * 4 - 0.32, 1.5, 0.5, 0xc4b59c]],
    boards: [['N', 6.7, 8.2, 3.2, 4.5, 0.12, 'sugoi', 0.6], ['E', 0.2, 1.5, 3.05, 4.05, 2.72, 'sugoi', 0.3, 0.6], ['N', 11.9, 14.3, 3.35, 4.65, 0.12, 'energy', 0.5], ['N', 11.15, 11.85, 0.5, 2.95, 0.08, 'list', 0.3], ['N', 14.5, 16.75, 2.95, 3.55, 0.14, 'lab', 0.6], ['N', 12.1, 12.9, 2.2, 2.95, 0.18, 'nrg', 0.5]],
  }),
  pictures: {
    sugoi, energy: [300, 156, (g, w, h) => { ground(g, w, h, '#26282a'), says(g, 'Energy', 118, 42, 190, 'round', 54, '#eef0f0', 700), says(g, '4', 226, 42, 40, 'round', 60, '#2f7fc4', 800), says(g, 'you', 168, 96, 110, 'round', 52, '#eef0f0', 700), (g.strokeStyle = '#e4572e'), (g.lineWidth = 4), g.beginPath(), g.arc(76, 98, 25, 0, 7), g.stroke(); for (const [y, c] of [[34, '#ef8f3a'], [80, '#e25b6b'], [124, '#4aa3d8']]) (g.fillStyle = c), g.beginPath(), g.arc(276, y, 14, 0, 7), g.fill(); }],
    list: [70, 240, (g, w, h) => { ground(g, w, h, '#1f2122'); for (let k = 0; k < 7; k++) (g.fillStyle = ['#e2622f', '#d9d9d6'][k % 2]), g.fillRect(14, 20 + k * 31, 42, 6), (g.fillStyle = '#b9bab8'), g.fillRect(20, 32 + k * 31, 30, 4); }],
    lab: [260, 70, (g, w, h) => { ground(g, w, h, '#e9ecea'); const r = dice(3); for (let k = 0; k < 26; k++) (g.fillStyle = ['#7cc4b4', '#d98aa0', '#26282a', '#a9d3d8'][Math.floor(4 * r())]), g.fillRect(120 + 135 * r(), 70 * r(), 16, 9); (g.fillStyle = '#222426'), g.fillRect(6, 10, 110, 50), says(g, 'lab', 74, 35, 70, 'round', 42, '#f2f4f2', 700), (g.fillStyle = '#f2f4f2'), g.fillRect(16, 22, 22, 26); }],
    nrg: [90, 84, (g, w, h) => { ground(g, w, h, '#1f6fc0'), (g.fillStyle = '#59b7e8'), g.beginPath(), g.arc(74, 74, 44, 0, 7), g.fill(), says(g, 'nrg', 42, 42, 70, 'round', 38, '#f4f8fb', 700); }],
  },
};
corner.glows = [['N', 1.4, 1.2, 2.4, 2.3, 1.9, 1.3], ['N', 7, 1.2, 3, 2.3, 1.9, 1.3], ['N', 13, 1.2, 2.4, 2, 2, 1.9], ['N', 15.6, 1.2, 2.4, 2, 2, 1.8], ['E', 2.7, 1.6, 3.4, 2.3, 1.9, 1.3], ['S', 13, 1.4, 3.4, 2.3, 1.9, 1.3]];

// ---- lab, Signature and μασούτης, under a cream house and a long one with grey parapets
const GREY = 0xb9b6ac, E0 = 4.6, E1 = 2.85, RED = 0xb79a82;
const roller = (f, a, z, y0, y1, col) => [[f, a, z, y0, y1, 0.03, 0.12, col], ...up(Math.floor((y1 - y0) / 0.32), (k) => [[f, a, z, y0 + 0.32 * k + 0.28, y0 + 0.32 * k + 0.31, 0.12, 0.135, 0x6e6f6c]])];
const long = {
  name: 'papanastasiou-katsimidi long', at: AT, seed: 699, levels: 7, gf: E0, fh: E1, back: 1, first: 9, paint: 0xcfc6b4, worn: 0.2,
  ring: [[-21.8, -2.9, 0], [-30.3, 0.4, 2], [-46, -6, 0], [-47.2, -8.5, 0], [-61.6, -26.7, 2], [-49.5, -33.7, 1]], frames: { N: { wall: 5 } }, storeys: { 5: [[0.5, 'blind', { tint: YEL }], [5.6, 'blind', { tint: 0xe3dabd }], [30, 'blind', { tint: RED }], [41.44, 'blind', { tint: 0xd8d3c8 }]] },
  plain: [['N', 0, 5.6, -0.8, E0, 0, COAL], ['N', 5.6, 8.5, -0.8, E0, 0, 0xcbb796], ['N', 8.5, 30, -0.8, E0, 0, 0xa5a399], ['N', 30, null, -0.8, E0, 0, 0x54504b]],
  ...all(shop('N', 0.8, 3.1, CLOTHES, { n: 2, h: 2.8, low: 0.5 }), shop('N', 3.4, 5.2, CLOTHES, { n: 2, h: 2.8 }), shop('N', 6.2, 7.9, SMALL, { n: 2, h: 2.9 }), shop('N', 9, 11.6, MARKET, { n: 2, h: 3 }), shop('N', 31, 35, SMALL, { n: 2, h: 3 }), shop('N', 36, 41, SMALL, { n: 3, h: 3 }),
    flats('N', 0.7, 5.3, 5, E0 + 0.1, E1, { out: 1, slab: 0xe9e4d2, iron: 0x8a8a84, at: [1.8, 4.2], blind: 0xe4dcc4, seed: 12 }), flats('N', 5.9, 9.8, 6, E0 + 0.1, E1, { out: 1.35, slab: GREY, rail: 'wall', iron: GREY, high: 0.8, at: [7.8], blind: 0xc8bfae, seed: 5 }), flats('N', 10.2, 19.8, 6, E0 + 0.1, E1, { out: 1.35, slab: GREY, rail: 'wall', iron: GREY, high: 0.8, at: [11.8, 14.8, 17.9], blind: 0xc8bfae, seed: 9 }), flats('N', 20.2, 29.8, 6, E0 + 0.1, E1, { out: 1.35, slab: GREY, rail: 'wall', iron: GREY, high: 0.8, at: [21.8, 24.8, 27.9], blind: 0xc8bfae, seed: 19 }), flats('N', 30.6, 41.2, 5, E0 + 0.1, E1, { out: 1.2, slab: 0xd8d2c4, rail: 'wall', iron: 0xd6b8a2, high: 0.85, at: [32.6, 36, 39.4], blind: 0xe2ddd0, seed: 23 }), {
    boxes: [
      // the metre between the two houses, which the map leaves open
      ['N', -1, 0.02, -0.8, E0, -5, -0.02, COAL], ['N', -1, 0.02, E0, 15, -5, -0.02, YEL],
      ...roller('N', 12, 14.4, 0, 3, 0x8d8e8b), ...roller('N', 15.4, 21.4, 0, 3, 0x9a9b98), ...roller('N', 22, 25.4, 0, 3, 0x9a9b98), ...roller('N', 26, 29.6, 0, 3, 0x9a9b98), ['N', 14.5, 15.3, -0.6, 4.4, 0, 0.25, 0xb9b7ad], ['N', 21.45, 21.95, -0.6, 3.1, 0, 0.25, 0xb9b7ad], ['N', 25.5, 25.95, -0.6, 3.1, 0, 0.25, 0xb9b7ad], ['N', 8.9, 14.4, -0.6, 0.12, 0, 0.6, 0xb5b3aa], ['N', 5.6, 8.5, 2.95, 3.6, 0, 0.5, 0x232425], ['N', 5.6, 6.05, -0.6, 2.95, 0, 0.3, 0xcbb796], ['N', 8.05, 8.5, -0.6, 2.95, 0, 0.3, 0xcbb796], ['N', 22.4, 23.6, 0.9, 2.3, 0.13, 0.18, 0xe8c52e], ['N', 30, 41.5, 3.2, 4.3, 0, 0.3, 0xcaa08a],
    ],
    cloths: [['N', 11, 18, E0 + E1 * 2 - 0.15, 1.5, 0.6, 0xd6d0c2], ['N', 21, 26, E0 + E1 * 1 - 0.15, 1.5, 0.6, 0x5a86b4]],
    boards: [['N', 0.9, 5.1, 3, 4.1, 0.1, 'thelab', 0.5], ['N', 5.75, 8.35, 3.65, 4.5, 0.1, 'signature', 0.4], ['N', 6.7, 7.4, 3, 3.55, 0.52, 'mark', 0.4], ['N', 8.7, 14.6, 3.3, 4.3, 0.3, 'masoutis', 0.6], ['N', 15.4, 29.6, 3.25, 4.05, 0.14, 'yellow', 0.05]],
  }),
  pictures: {
    thelab: [440, 114, (g, w, h) => { ground(g, w, h, '#2a2d2e'), (g.strokeStyle = '#eceeec'), (g.lineWidth = 7), g.beginPath(), g.moveTo(24, 42), g.lineTo(44, 28), g.lineTo(76, 28), g.lineTo(96, 42), g.lineTo(84, 56), g.lineTo(76, 50), g.lineTo(76, 88), g.lineTo(44, 88), g.lineTo(44, 50), g.lineTo(36, 56), g.closePath(), g.stroke(), says(g, 'lab', 176, 58, 130, 'round', 84, '#eceeec', 400), (g.fillStyle = '#1a1c1d'), g.fillRect(262, 50, 162, 24), says(g, 'thelabtshirt', 343, 63, 140, 'plain', 18, '#eceeec', 600); }],
    signature: plate(260, 85, '#cdb999', [['Signature', 0.42, 'didot', 52, '#2b2320'], ['Perfumes', 0.82, 'plain', 18, '#2b2320']]),
    mark: [70, 55, (g, w, h) => { ground(g, w, h, '#232425'), (g.strokeStyle = '#eceae4'), (g.lineWidth = 4), g.beginPath(), g.arc(35, 28, 20, 0, 7), g.moveTo(24, 20), g.lineTo(32, 40), g.lineTo(46, 18), g.stroke(); }],
    masoutis: [560, 95, (g, w, h) => { ground(g, w, h, '#a5a399'), says(g, 'μασούτης', w / 2 + 3, h * 0.46 + 4, w * 0.98, 'fat', 96, '#6d1412'), says(g, 'μασούτης', w / 2, h * 0.46, w * 0.98, 'fat', 96, '#d2261f'); }],
    yellow: [560, 34, (g, w, h) => { ground(g, w, h, '#c9c5b4'), (g.fillStyle = '#e6d321'), g.fillRect(6, 4, 46, 26), g.fillRect(250, 4, 108, 26), g.fillRect(470, 4, 60, 26), (g.fillStyle = '#5a4a1c'), g.fillRect(26, 9, 7, 16); }],
  },
};
export const PORTRAITS = { '27_33': { 10563: school, 699: long }, '27_34': { 6763: empty, 20649: corner } };
