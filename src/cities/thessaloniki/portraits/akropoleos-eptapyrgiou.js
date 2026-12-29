// Ακροπόλεως and Επταπυργίου, at the gate in the walls of the Άνω Πόλη, measured on photos of 12 October 2026, a Monday, and 7 June 2018 (mapillary 1503151845025202, 2247764185799000, 1647796667006893, 1109895331524526, 1340488754688733, 1086828471013913, 1506759251237856, 1151133645330841, 2071392746358208, 315040990136663, 138079071640584, 480791646582298, 285729099863111, 225112415617082, 387329229083038).
import { BIG, CAFE, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [1256, -1078], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let v = y + 5; v < y + h - 3; v += 6) g.fillRect(x + 3, v, w - 6, 2); };
/** A window between its open shutters. */
const window = (wall, wood, frame = '#ece8dc') => [150, 110, (g, w, h) => { ground(g, w, h, wall), slats(g, 2, 3, 38, h - 6, wood), slats(g, w - 40, 3, 38, h - 6, wood), (g.fillStyle = frame), g.fillRect(42, 1, w - 84, h - 2), (g.fillStyle = '#3a444a'), g.fillRect(47, 7, 25, h - 14), g.fillRect(77, 7, 25, h - 14), (g.fillStyle = 'rgba(205,220,228,.35)'), g.fillRect(47, 7, 25, h * 0.4); }];
/** A window in a wide white frame, with an iron grille if there is one. */
const framed = (iron, wood = '#6b3f28') => [90, 120, (g, w, h) => { ground(g, w, h, '#efece6'), (g.fillStyle = wood), g.fillRect(13, 13, w - 26, h - 26), (g.fillStyle = '#39454c'), g.fillRect(18, 18, 24, h - 36), g.fillRect(48, 18, 24, h - 36); if (iron) { g.fillStyle = '#23262a'; for (let k = 0; k < 6; k++) g.fillRect(16 + k * 11, 10, 2.5, h - 20); g.fillRect(13, h * 0.35, w - 26, 3), g.fillRect(13, h * 0.68, w - 26, 3); } }];
/** Letters that nobody can read: fat bent bands with a dark edge, over blots of paint. */
const sprayed = (blots, body, edge, seed) => (g, w, h) => {
  ground(g, w, h, '#a27c5b');
  for (let k = 0; k < 90; k++) (g.fillStyle = ['#8f6a4b', '#b08a68', '#9a8268', '#7f5e44'][k % 4]), g.beginPath(), g.ellipse((k * 73 + seed * 31) % w, (k * 47) % h, 9 + (k % 5) * 5, 5 + (k % 4) * 4, k, 0, 7), g.fill();
  blots.forEach((c, k) => { g.fillStyle = c; for (let q = 0; q < 5; q++) g.beginPath(), g.ellipse(w * (0.1 + 0.2 * q) + 9 * Math.sin(seed + k + q), h * (0.5 + 0.11 * k) + 14 * Math.cos(seed * 2 + q * 1.9 + k), w * 0.15, h * (0.13 - 0.02 * (k % 2)), Math.sin(q + seed), 0, 7), g.fill(); });
  for (const [c, l] of [[edge, 25], [body, 15]]) { (g.strokeStyle = c), (g.lineWidth = l), (g.lineCap = g.lineJoin = 'round'); for (let q = 0; q < 4; q++) { const x = w * (0.13 + 0.215 * q), y = h * (0.52 + 0.03 * Math.sin(seed + q)), d = w * 0.085, t = Math.sin(seed * 3 + q * 2.3); g.beginPath(), g.moveTo(x - d * 0.6, y - 34 - 8 * t), g.bezierCurveTo(x + d * 2, y - 46, x + d * (1.2 + t), y - 4, x + d * 0.2, y + 4 * t), g.bezierCurveTo(x - d, y + 12, x - d * 0.9, y + 44, x + d * 0.5, y + 40 + 8 * t), g.quadraticCurveTo(x + d * 1.7, y + 36, x + d * 1.3, y + 12 - 14 * t), g.stroke(); } }
  (g.strokeStyle = edge), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.08, h * 0.24);
  for (let q = 1; q < 9; q++) g.quadraticCurveTo(w * (0.02 + 0.1 * q), h * (0.2 + 0.09 * ((q * seed) % 2)), w * (0.08 + 0.09 * q), h * (0.23 + 0.02 * (q % 3)));
  g.stroke();
};

// ---- the corner house with the oriels, opposite the plane trees
const CREAM = 0xe6d5c1, CLAY = 0xcf9674, G = 5, H = 3.1, WL = 7.11, VL = 4.4, NL = 6.5, SL = 8.21, TIMBER = 0x3a2c24;
/** An oriel: the floor of it comes forward, and carved brackets carry it. */
const oriel = (f, u0, u1, y0, y1, out, col) => [[f, u0, u1, y0, y1, 0, out, col], [f, u0 - 0.08, u1 + 0.08, y0 - 0.1, y0 + 0.08, 0, out + 0.08, 0x8f5a42], ...[u0 + 0.05, (u0 + u1) / 2 - 0.12, u1 - 0.3].flatMap((u) => [0.3, 0.55, 0.8].map((d, k) => [f, u, u + 0.24, y0 - 0.1 - 0.28 * (3 - k), y0 - 0.1, 0, (out * (k + 1)) / 3.4, 0xb67d5e]))];
const house = {
  name: 'akropoleos-eptapyrgiou house', at: AT, seed: 4055, levels: 2, gf: G, fh: H, back: 0, first: 9, paint: CREAM, style: 1, tiles: true,
  ring: [[3.9, 7.7, 1], [5.6, 7.8, 1], [5.7, 3.4, 1], [12.2, 3.6, 2], [11.8, 15.1, 1], [3.6, 14.8, 1]], frames: { M: { wall: 0 }, V: { wall: 1 }, N: { wall: 2 }, E: { wall: 3 }, S: { wall: 4 }, W: { wall: 5 } },
  storeys: { 0: [[1.7, 'blind']], 1: [[VL, 'blind']], 2: [[NL, 'blind']], 3: [[11.51, 'blind']], 4: [[8.21, 'blind']], 5: [[7.11, 'blind']] },
  plain: ['M', 'V', 'N', 'E', 'S', 'W'].map((f) => [f, 0, null, -1.6, G, 0, CREAM, 0.15]),
  boxes: [
    ...oriel('W', 0.15, 3.7, G + 0.1, G + H, 0.85, CLAY), ...oriel('V', 0.7, 4.3, G + 0.1, G + H, 0.75, CLAY), ...oriel('N', 1.2, 4.4, G + 0.1, G + H, 0.75, CLAY),
    // the balcony under the roof, all of timber
    ['W', 3.9, WL, G - 0.15, G + 0.1, 0, 0.95, 0xe9dccb], ['S', 0, SL, G - 0.15, G + 0.1, 0, 1.3, 0xe9dccb], ...[4, 5.5, 6.95].map((u) => ['W', u, u + 0.14, G + 0.1, G + H, 0.78, 0.92, TIMBER]), ...[0, 2.6, 5.4, 8.05].map((u) => ['S', u, u + 0.14, G + 0.1, G + H, 1.13, 1.27, TIMBER]),
    // the fence on its low wall
    ['W', 0, WL, -1.6, 0.75, 0.55, 0.75, 0xdccab6], ['V', 0.6, VL, -1.6, 0.75, 0.55, 0.75, 0xdccab6], ['N', 0, NL, -1.6, 0.75, 0.55, 0.75, 0xdccab6], ...[0, 3.5, 6.8].map((u) => ['W', u, u + 0.32, -1.6, 1.9, 0.5, 0.82, 0xdccab6]), ['V', 4.1, VL + 0.75, -1.6, 1.9, 0.5, 0.82, 0xdccab6], ['N', 0, 0.32, -1.6, 1.9, 0.5, 0.82, 0xdccab6],
  ],
  rails: [['W', 0.3, 6.9, 0.75, 1, 0.65, 'bars', 0x2a2625], ['V', 0.6, 4.2, 0.75, 1, 0.65, 'bars', 0x2a2625], ['N', 0.3, NL, 0.75, 1, 0.65, 'bars', 0x2a2625], ['W', 3.95, WL, G + 0.1, 0.95, 0.88, 'bars', TIMBER], ['S', 0, SL, G + 0.1, 0.95, 1.24, 'bars', TIMBER]],
  panes: [['W', 0.7, 1.7, G + 1, G + 2.4, 0.88, BIG, OFFICE, 1, 1], ['W', 2.2, 3.2, G + 1, G + 2.4, 0.88, BIG, OFFICE, 1, 1], ['V', 1.4, 2.3, G + 1, G + 2.4, 0.78, BIG, OFFICE, 1, 1], ['V', 2.8, 3.7, G + 1, G + 2.4, 0.78, BIG, OFFICE, 1, 1], ['N', 1.8, 2.6, G + 1, G + 2.4, 0.78, BIG, OFFICE, 1, 1], ['N', 3, 3.8, G + 1, G + 2.4, 0.78, BIG, OFFICE, 1, 1]],
  boards: [
    ...[0.5, 2.4, 4.7].map((u) => ['W', u, u + 1.6, 2.45, 3.75, 0.05, 'sash', 0]), ...[0.3, 2.4].map((u) => ['V', u, u + 1.6, 2.45, 3.75, 0.05, 'sash', 0]), ...[0.6, 2.7, 4.6].map((u) => ['N', u, u + 1.6, 2.45, 3.75, 0.05, 'sash', 0]), ...[1.2, 4.9].map((u) => ['S', u, u + 1.6, 2.45, 3.75, 0.05, 'sash', 0]),
    ['W', 5.3, 6.7, G + 0.12, G + 2.4, 0.05, 'sash'], ['S', 1, 2.5, G + 0.12, G + 2.4, 0.05, 'sash'], ['S', 5.4, 6.9, G + 0.12, G + 2.4, 0.05, 'sash'], ...[['W', 1.2], ['W', 4.4], ['V', 1.5], ['N', 1], ['N', 4]].map(([f, u]) => [f, u, u + 1, 0.85, 1.45, 0.04, 'cellar']),
  ],
  pictures: { sash: window('#e0cfbb', '#3b2b25', '#4a3830'), cellar: [70, 42, (g, w, h) => { ground(g, w, h, '#232528'), (g.fillStyle = '#4a4e52'); for (let k = 0; k < 7; k++) g.fillRect(5 + k * 10, 0, 2, h); }] },
};

// ---- the tavern with the red corners, under the plane trees
const LIME = 0xf0e4c4, CORN = 0xe6cb82, OX = 0x8a2c33, G2 = 3.1, H2 = 2.7, EL = 12.23, FL = 5.51, BLUE = 0x2f4a66;
const tavern = {
  name: 'akropoleos-eptapyrgiou tavern', at: AT, seed: 4057, levels: 2, gf: G2, fh: H2, back: 0, first: 9, paint: LIME, style: 1, tiles: true,
  ring: [[-11.4, 2.6, 1], [-5.9, 2.3, 1], [-5.1, 14.5, 2], [-10.7, 14.8, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 }, W: { wall: 3 } }, storeys: { 0: [[5.51, 'blind']], 1: [[12.23, 'blind']], 2: [[5.61, 'blind']], 3: [[12.22, 'blind']] },
  plain: [['N', 0, null, -1.4, G2, 0, LIME, 0.1], ['E', 0, null, -1.4, G2, 0, CORN, 0.15], ['S', 0, null, -1.4, G2, 0, CORN, 0.3], ['W', 0, null, -1.4, G2, 0, CORN, 0.3], ['N', 0.3, null, -1.4, 2.55, 0.02, CORN, 0.15]],
  boxes: [
    ['N', 0, 0.35, -1.4, 5.6, 0, 0.1, OX], ['E', EL - 0.4, EL, -1.4, 5.6, 0, 0.1, OX], ['N', 5.1, FL, -1.4, 5.6, 0, 0.08, 0xd9bd74],
    // the shelter of corrugated iron on blue posts
    ['E', 4.6, 11.4, 2.85, 2.93, 0, 1.9, BLUE], ['E', 4.6, 11.4, 2.7, 2.85, 1.78, 1.9, BLUE], ...[4.7, 8, 11.2].map((u) => ['E', u, u + 0.09, -0.6, 2.75, 1.76, 1.85, 0x33588a]),
    // the stairs to the balcony upstairs
    ...up(10, (k) => [['E', 0.5 + 0.36 * k, 0.86 + 0.36 * k, -1.2, 2.95 - 0.3 * k, 0.15, 1.25, k % 2 ? 0x8f8a7e : 0x9a9588]]), ['E', -0.1, 0.55, 2.75, 2.95, 0, 1.35, OX], ['E', 0.5, 4.4, G2 - 0.12, G2 + 0.06, 0, 0.75, OX],
    ['E', 4.35, 4.7, -0.4, 2.6, 0, 0.3, 0x9c5a30], ...[1.2, 2.1].map((o, k) => ['E', -0.4, 5.4, -1.2, 0.15 - 0.2 * k, 1.25, o + 0.5, 0x908a7f]),
  ],
  rails: [['E', 0.5, 4.4, G2 + 0.06, 0.95, 0.72, 'ornate', 0x7a2f33]],
  boards: [
    ['E', 5, 11.2, -0.3, 2.65, 0.07, 'arches', 0.5], ['E', 7.4, 9, 2.32, 2.62, 0.12, 'sign'], ['N', 1.1, 2.5, 0.35, 2.4, 0.05, 'cage', 0.25], ['N', 1, 2.6, 2.4, 3.15, 0.09, 'crown'], ['N', 2.2, 3.6, 3.75, 4.95, 0.05, 'wood'],
    ...[1.2, 4.9, 7.4, 9.7].map((u) => ['E', u, u + 1.4, 3.7, 5.05, 0.05, 'wood']), ['E', 10.2, 10.5, 2.05, 2.5, 0.14, 'lamp', 1],
  ],
  pictures: {
    // five arches of dark wood with panes behind, and in one of them the door
    arches: [620, 290, (g, w, h) => { ground(g, w, h, '#d9c48c'), (g.fillStyle = '#1f1613'), g.fillRect(6, 20, w - 12, h - 20); for (let k = 0; k < 5; k++) { const x = 18 + k * 119, a = 100; (g.fillStyle = '#4a2d20'), g.beginPath(), g.moveTo(x, h), g.lineTo(x, 100), g.arc(x + a / 2, 100, a / 2, Math.PI, 0), g.lineTo(x + a, h), g.fill(), (g.fillStyle = k === 3 ? '#7a5a36' : '#5a4a34'), g.beginPath(), g.moveTo(x + 9, h - (k === 3 ? 0 : 70)), g.lineTo(x + 9, 100), g.arc(x + a / 2, 100, a / 2 - 9, Math.PI, 0), g.lineTo(x + a - 9, h - (k === 3 ? 0 : 70)), g.fill(), (g.fillStyle = '#33211a'), g.fillRect(x + a / 2 - 3, 52, 6, h), g.fillRect(x + 6, 140, a - 12, 5); } }],
    sign: [160, 30, (g, w, h) => { ground(g, w, h, '#2f2622'), (g.fillStyle = '#d8c79a'); for (let k = 0; k < 8; k++) g.fillRect(18 + k * 16, 8 + (k % 2), 10, 14); }],
    cage: [130, 190, (g, w, h) => { ground(g, w, h, '#1b1d20'), (g.fillStyle = '#4a4238'), g.fillRect(12, 10, w - 24, h - 20), (g.fillStyle = '#8a7a58'), g.fillRect(20, 18, 40, h - 40), g.fillRect(70, 18, 40, h - 40), (g.fillStyle = '#16181b'); for (let k = 0; k < 9; k++) g.fillRect(6 + k * 14, 0, 4, h); for (let k = 0; k < 5; k++) g.fillRect(0, 8 + k * 42, w, 4); }],
    crown: [150, 70, (g, w, h) => { ground(g, w, h, '#ecdfbd'), (g.fillStyle = '#26282c'), g.beginPath(), g.moveTo(2, h), g.lineTo(w / 2, 2), g.lineTo(w - 2, h), g.fill(), (g.strokeStyle = '#55524a'), (g.lineWidth = 2); for (let k = 1; k < 8; k++) g.beginPath(), g.moveTo((k * w) / 8, h), g.lineTo(w / 2, 4), g.stroke(); }],
    wood: window('#ecdfbd', '#8a5a3a', '#7a3a34'), lamp: [24, 36, (g, w, h) => { ground(g, w, h, '#22201e'), (g.fillStyle = '#e8c070'), g.fillRect(6, 9, 12, 18); }],
  },
  street: [['clear', 'E', 5, 2.5, 5, 'tree'], ['plane', 'E', 3.4, 3, 1.35], ['plane', 'E', -2.4, 3, 1.25]],
  glows: [['E', 8, 1.2, 2.4, 3, 2.1, 1.1]],
};

// ---- the rose house, and the one with the paintings below it
const ROSE = 0xb98f80, SAND = 0xd9b49c, G3 = 3.2, H3 = 2.8, L3 = 9.53;
const rose = {
  name: 'akropoleos-eptapyrgiou rose', at: AT, seed: 4056, levels: 2, gf: G3, fh: H3, back: 0, first: 9, paint: ROSE, style: 1, tiles: true,
  ring: [[-12.4, 17.2, 1], [-5.3, 16.6, 1], [-4.6, 26.1, 0], [-11.7, 26.7, 2]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 }, W: { wall: 3 } }, storeys: { 0: [[7.13, 'blind']], 1: [[9.53, 'blind']], 2: [[7.12, 'blind']], 3: [[9.53, 'blind']] },
  plain: [['N', 0, null, -1.6, G3, 0, 0xcdb27a, 0.3], ['E', 0, null, -1.6, G3, 0, ROSE, 0.1], ['S', 0, null, -1.6, G3, 0, SAND], ['W', 0, null, -1.6, G3, 0, ROSE], ['S', 0, null, G3, G3 + H3, 0.02, SAND]],
  boxes: [['E', 0.4, 3.9, -0.6, -0.1, 0.05, 0.45, 0xd9d2c6], ['E', L3 - 0.1, L3, -1.4, G3 + H3, 0, 0.04, 0x8f5f50]], hedges: [['E', 0.6, 3.8, 0.3, 0.6]],
  boards: [['E', 0.4, 4.2, 0.3, 2.6, 0.07, 'trellis'], ...[5.2, 7.4].flatMap((u) => [['E', u, u + 1.05, 0.3, 1.75, 0.05, 'grille'], ['E', u, u + 1.05, 3.8, 5.35, 0.05, 'white']]), ['S', 4, 5.1, 3.8, 5.3, 0.06, 'white'], ['N', 0, 3.2, -1, 2.4, 0.05, 'stone']],
  pictures: {
    grille: framed(true), white: framed(false),
    trellis: [300, 180, (g, w, h) => { ground(g, w, h, '#b0887a'), (g.strokeStyle = '#d8cdbb'), (g.lineWidth = 5); for (let k = -5; k < 12; k++) g.beginPath(), g.moveTo(k * 30, 0), g.lineTo(k * 30 + h, h), g.moveTo(k * 30 + h, 0), g.lineTo(k * 30, h), g.stroke(); for (let k = 0; k < 230; k++) (g.fillStyle = ['#5a6e42', '#6f8450', '#465a36', '#7d8f5c'][k % 4]), g.beginPath(), g.ellipse((k * 67 + (k % 7) * 9) % w, h - ((k * 41) % 160) * (0.25 + 0.75 * Math.abs(Math.sin((k * 67) % w / 40))), 4.5, 3, k, 0, 7), g.fill(); }],
    stone: [260, 270, (g, w, h) => { ground(g, w, h, '#77736a'); for (let r = 0, y = 0; y < h; r++) { const t = 24 + ((r * 11) % 14); for (let x = -((r * 17) % 25), k = 0; x < w; k++) { const l = 26 + ((r * 13 + k * 29) % 30), q = (n) => ((r * 5 + k * 7 + n * 3) % 5) - 2; (g.fillStyle = ['#8d8a82', '#98948a', '#85827a', '#918b7e', '#8a877f'][(r * 3 + k * 2) % 5]), g.beginPath(), g.moveTo(x + 3 + q(0), y + 3 + q(1)), g.lineTo(x + l - 2 + q(2), y + 2), g.lineTo(x + l - 2, y + t - 3 + q(3)), g.lineTo(x + l / 2, y + t - 1), g.lineTo(x + 2, y + t - 4 + q(4)), g.fill(), (x += l); } y += t; } }],
  },
};
const L4 = 6.42;
const murals = {
  name: 'akropoleos-eptapyrgiou murals', at: AT, seed: 17245, levels: 1, gf: 4.1, fh: 0, back: 0, first: 9, paint: 0xcbb79c, style: 1, tiles: true, worn: 0.6,
  ring: [[-8.8, 26.5, 0], [-4.6, 26.1, 1], [-4.1, 32.5, 1], [-8.3, 32.9, 0]], frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[6.42, 'blind']], 2: [[4.22, 'blind']] },
  plain: [['E', 0, null, -1.6, 4.1, 0, 0xc09a78, 0.7], ['S', 0, null, -1.6, 4.1, 0, 0xc09a78, 0.7]],
  boxes: [
    ['E', -0.1, L4, 3.35, 3.5, 0, 0.22, 0xe4e0d6], ['E', 0, L4, 3.5, 4.35, 0, 0.12, 0xe4e0d6], ['E', -0.1, L4, 4.35, 4.47, 0, 0.2, 0xeeeae0],
    // the round pediment over the middle
    ...up(16, (k) => { const r = 1.35 * Math.sqrt(1 - ((k + 0.5) / 16) ** 2); return [['E', 3.6 - r, 3.6 + r, 4.45 + 0.055 * k, 4.51 + 0.055 * k, 0, 0.14, 0xe4e0d6]]; }), ['E', 3.42, 3.78, 4.55, 4.9, 0.14, 0.18, 0xb9b3a6],
    ['E', 5, 6.2, 2.5, 2.7, 0, 0.12, 0xc9a586], ['S', -0.1, 4.3, 4, 4.3, 0, 0.14, 0xe4e0d6],
  ],
  boards: [['E', 0.2, 2.5, -0.4, 2.7, 0.05, 'one'], ['E', 2.6, 4.8, -0.4, 2.9, 0.05, 'two'], ['E', 5.1, 6.1, -0.5, 2.5, 0.06, 'door'], ['S', 0.4, 3.9, -0.4, 2.6, 0.05, 'side']],
  pictures: {
    one: [230, 300, sprayed(['#2a2d33', '#4d7f78'], '#d9d3c4', '#5a3a70', 1)], two: [230, 300, sprayed(['#8fb0a4', '#6a4a80', '#7fa39c'], '#dcc9a4', '#2b2c33', 4)], side: [230, 300, sprayed(['#7a8f9c', '#b0603f'], '#cfd2c8', '#33363f', 7)],
    door: [100, 290, (g, w, h) => { ground(g, w, h, '#7a4a2c'), (g.fillStyle = '#4c2d1b'), g.fillRect(w / 2 - 2, 0, 4, h); for (const x of [10, 56]) (g.fillStyle = '#5a3420'), g.fillRect(x, 20, 34, 120), (g.fillStyle = '#2c2f33'), g.fillRect(x + 5, 26, 24, 108), (g.fillStyle = '#5a3420'), g.fillRect(x, 170, 34, 90); }],
  },
};

// ---- the orange house at the bend
const ORANGE = 0xd98d4c, G5 = 3.1, H5 = 2.8;
const orange = {
  name: 'akropoleos-eptapyrgiou orange', at: AT, seed: 6815, levels: 2, gf: G5, fh: H5, back: 0, first: 9, paint: ORANGE, style: 1, tiles: true,
  ring: [[4.6, 20.9, 2], [20.7, 25.1, 1], [18.7, 38.6, 1], [11, 37, 1], [11.5, 30, 1], [4.7, 28.2, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 }, V: { wall: 3 }, T: { wall: 4 }, W: { wall: 5 } },
  storeys: { 0: [[16.64, 'blind']], 1: [[13.65, 'blind']], 2: [[7.86, 'blind']], 3: [[7.02, 'blind']], 4: [[7.03, 'blind']], 5: [[7.3, 'blind']] },
  plain: ['N', 'E', 'S', 'V', 'T', 'W'].map((f) => [f, 0, null, -1.8, G5, 0, ORANGE, 0.1]),
  boxes: [['T', 0, 7.03, G5 - 0.1, G5 + 0.08, 0, 1.1, 0xa8502e], ['T', 0, 7.03, G5 + 2.5, G5 + 2.6, 0, 1.3, 0x5a3b2a], ...[0.1, 3.4, 6.8].map((u) => ['T', u, u + 0.12, G5 + 0.08, G5 + 2.5, 0.95, 1.07, 0x5a3b2a])],
  rails: [['T', 0, 7.03, G5 + 0.08, 0.9, 1.05, 'bars', 0x4a2f24]],
  boards: [['W', 2.7, 4.2, -0.2, 2.1, 0.05, 'low'], ['W', 2.5, 4.1, 3.85, 5.15, 0.05, 'high'], ['W', 5.8, 7, -0.7, 1.9, 0.05, 'door'], ['T', 1.2, 2.7, 0.2, 2.2, 0.05, 'low'], ['T', 4.3, 5.8, 0.2, 2.2, 0.05, 'low'], ['T', 1.4, 3, 3.3, 5.3, 0.05, 'high'], ['T', 4.4, 6, 3.3, 5.3, 0.05, 'high'], ['V', 2.6, 4.2, 3.85, 5.15, 0.05, 'high'], ['V', 2.7, 4.2, 0, 2, 0.05, 'low'], ...[2, 6, 10, 14].map((u) => ['N', u, u + 1.6, 3.85, 5.15, 0.05, 'high'])],
  pictures: {
    // white shutters in a border of bricks
    low: [130, 180, (g, w, h) => { ground(g, w, h, '#a8522f'), (g.fillStyle = '#d99a66'); for (let v = 0; v < h; v += 9) g.fillRect(0, v, w, 2); slats(g, 18, 18, 45, h - 36, '#e6e2d8'), slats(g, 67, 18, 45, h - 36, '#e6e2d8'); }], high: [120, 100, (g, w, h) => { ground(g, w, h, '#c07c42'), slats(g, 6, 6, 52, h - 12, '#e6e2d8'), slats(g, 62, 6, 52, h - 12, '#e6e2d8'); }],
    door: [110, 230, (g, w, h) => { ground(g, w, h, '#a8522f'), (g.fillStyle = '#d99a66'); for (let v = 0; v < h; v += 9) g.fillRect(0, v, w, 2); (g.fillStyle = '#2f231d'), g.fillRect(15, 15, w - 30, h - 15), (g.strokeStyle = '#6a4a38'), (g.lineWidth = 3); for (let k = 0; k < 7; k++) g.beginPath(), g.moveTo(15, 20 + k * 32), g.lineTo(w - 15, 52 + k * 32), g.moveTo(w - 15, 20 + k * 32), g.lineTo(15, 52 + k * 32), g.stroke(); }],
  },
};

// ---- the row that looks at the walls: upper floors that come forward on brackets, dark shutters
const PALE = 0xe9dcb8, WHITE = 0xe9e6dc, G6 = 3.1, H6 = 2.9, SHADE = '#3a2f2b';
const jut = (f, u0, u1, col, n) => [[f, u0, u1, G6 - 0.05, G6 + H6 - 0.02, 0, 0.7, col], ...Array.from({ length: n }, (_, k) => u0 + 0.25 + ((u1 - u0 - 0.6) * k) / (n - 1)).flatMap((u) => [0.24, 0.47, 0.66].map((o, k) => [f, u, u + 0.16, G6 - 0.05 - 0.24 * (3 - k), G6 - 0.05, 0, o, 0x5a3a2a]))];
const cream = {
  name: 'akropoleos-eptapyrgiou cream', at: AT, seed: 4053, levels: 2, gf: G6, fh: H6, back: 0, first: 9, paint: PALE, style: 1, tiles: true,
  ring: [[21.6, 22.8, 2], [11.9, 21.4, 2], [13.5, 5.2, 1], [24, 5.9, 0]], frames: { W: { wall: 1 }, N: { wall: 2 } }, storeys: { 1: [[16.28, 'blind']], 2: [[10.52, 'blind']] },
  plain: [['N', 0, null, -1.2, G6, 0, PALE, 0.2], ['W', 0, null, -1.8, G6, 0, PALE, 0.2]], boxes: [...jut('N', 0.2, 10.4, PALE, 5), ['N', 0, 10.52, -1.2, 0.5, 0, 0.06, 0x9a8f7e]],
  boards: [...[0.9, 3.5, 6.1, 8.5].map((u) => ['N', u, u + 1.6, 3.95, 5.3, 0.75, 'dark']), ...[0.7, 3.2, 8.4].map((u) => ['N', u, u + 1.5, 1, 2.3, 0.05, 'dark']), ['N', 5.7, 6.9, 0, 2.3, 0.06, 'door'], ...[2, 7].map((u) => ['W', u, u + 1.6, 3.95, 5.3, 0.05, 'dark'])],
  pictures: { dark: window('#e2d5b1', SHADE, '#d9d2c0'), door: [100, 190, (g, w, h) => { ground(g, w, h, '#4a2f22'), (g.fillStyle = '#6a4632'); for (const x of [10, 54]) g.fillRect(x, 14, 36, 70), g.fillRect(x, 98, 36, 80); }] },
};
const row = {
  name: 'akropoleos-eptapyrgiou row', at: AT, seed: 4052, levels: 2, gf: G6, fh: H6, back: 0, first: 9, paint: WHITE, style: 1, tiles: true,
  ring: [[37.1, 24.9, 1], [21.6, 22.8, 0], [24, 5.9, 1], [39.4, 8, 0]], frames: { N: { wall: 2 } }, storeys: { 0: [[15.64, 'blind']], 2: [[15.54, 'blind']] },
  plain: [['N', 0, 5.6, -1.2, G6, 0, WHITE, 0.35], ['N', 5.6, null, -1.2, G6, 0, PALE, 0.25]],
  boxes: [...jut('N', 0.1, 5.5, WHITE, 3), ...jut('N', 5.6, 15.4, PALE, 5), ['N', 7.6, 8.4, 4.9, 5.45, 0.7, 1.05, 0xdedbd2]],
  boards: [...[0.5, 2.2, 3.8].map((u) => ['N', u, u + 1.4, 3.95, 5.3, 0.75, 'white']), ...[6.3, 8.8, 11.2, 13.5].map((u) => ['N', u, u + 1.6, 3.95, 5.3, 0.75, 'dark']), ...[0.5, 3.7].map((u) => ['N', u, u + 1.3, 0.9, 2.2, 0.05, 'white']), ['N', 2.2, 3.2, 0, 2.2, 0.06, 'door'], ...[6.2, 8.7, 13.6].map((u) => ['N', u, u + 1.5, 0.9, 2.2, 0.05, 'dark']), ['N', 11.2, 12.3, 0, 2.2, 0.06, 'door']],
  pictures: { white: window('#e2dfd6', SHADE, '#cfcabd'), dark: window('#e2d5b1', SHADE, '#d9d2c0'), door: [100, 190, (g, w, h) => { ground(g, w, h, '#3f2a20'), (g.fillStyle = '#5d3f2f'); for (const x of [10, 54]) g.fillRect(x, 14, 36, 70), g.fillRect(x, 98, 36, 80); }] },
};

// ---- the white house with the stairs, the blue one, and the bare one with the balustrade
const L7 = 5.35, stairs = {
  name: 'akropoleos-eptapyrgiou stairs', at: AT, seed: 4058, levels: 2, gf: 4, fh: 2.8, back: 0, first: 9, paint: 0xe6e2d9, style: 1, tiles: true, worn: 0.2,
  ring: [[-23.8, 5.6, 1], [-18.5, 4.9, 1], [-17.5, 12.9, 2], [-22.8, 13.5, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[L7, 'blind']], 1: [[8.06, 'blind']] },
  plain: [['N', 0, null, -1, 4, 0, 0xe6e2d9, 0.2], ['E', 0, null, -1, 4, 0, 0xe3d79a, 0.2]],
  boxes: [['N', 0, L7, 3.85, 4.05, 0, 0.75, 0xd8d3c8], ['N', 0.3, 1.9, -0.6, 1.15, 0, 1.1, 0xcfcac0], ...up(5, (k) => [['N', 1.9 + 0.28 * k, 2.18 + 0.28 * k, -0.6, 0.93 - 0.22 * k, 0, 1.1, 0xbdb8ae]])],
  cloths: [['N', 2.2, 5.2, 3.8, 1.5, 0.5, 0x8b8f92, 0.1]], rails: [['N', 0.3, 1.9, 1.15, 0.9, 1.06, 'bars', 0xe8e6e0], ['N', 0, L7, 4.05, 0.95, 0.72, 'bars', 0xe8e6e0], ['N', 3.4, 4.9, -0.2, 0.95, 0.9, 'bars', 0x3f78b8]],
  boards: [['N', 0.4, 1.4, 1.2, 3.3, 0.05, 'red'], ['N', 1.9, 3.1, 1.9, 3.2, 0.05, 'pair'], ['N', 3.6, 4.5, 0.9, 3, 0.05, 'pale'], ['N', 1, 2.4, 4.6, 6.2, 0.05, 'pair'], ['N', 3.2, 4.6, 4.6, 6.2, 0.05, 'pair'], ['E', 2.4, 3.8, 1.7, 3, 0.05, 'pair']],
  pictures: { red: plate(80, 160, '#7a2f28', []), pair: [110, 110, (g, w, h) => { ground(g, w, h, '#d9d4ca'), slats(g, 5, 5, 48, h - 10, '#7a2f28'), slats(g, 57, 5, 48, h - 10, '#7a2f28'); }], pale: plate(80, 170, '#f0eee8', []) },
};
const blue = {
  name: 'akropoleos-eptapyrgiou blue', at: AT, seed: 20707, levels: 1, gf: 3.3, fh: 0, back: 0, first: 9, paint: 0xa9ccd2, style: 1, tiles: true, worn: 0.35,
  ring: [[-28.2, 9.9, 1], [-23.4, 9.3, 1], [-22.3, 17.9, 2], [-27.2, 18.5, 2]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[4.84, 'blind']], 1: [[8.67, 'blind']] },
  plain: [['N', 0, null, -1, 3.3, 0, 0xa9ccd2, 0.35], ['E', 0, null, -1, 3.3, 0, 0xa9ccd2, 0.35]], boxes: [['N', 3.1, 4.7, -0.6, 0.25, 0, 0.9, 0xa5603f], ['N', 2.9, 4.9, -0.6, 0.02, 0, 1.3, 0xb06a48]],
  boards: [['N', 0.8, 2.1, 1, 2.4, 0.05, 'grille', 0.2], ['N', 3.4, 4.3, 0.25, 2.5, 0.05, 'door']], pictures: { grille: framed(true, '#4f7f86'), door: plate(80, 180, '#8fb2b8', []) },
};
const CEMENT = 0xada699, L8 = 10.9;
const bare = {
  name: 'akropoleos-eptapyrgiou bare', at: AT, seed: 29363, levels: 2, gf: 3.3, fh: 2.8, back: 0, first: 9, paint: CEMENT, style: 1, tiles: true, worn: 0.75,
  ring: [[-21.5, -19.5, 1], [-22.2, -13.1, 1], [-33, -14.6, 1], [-32.1, -20.7, 1]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 }, N: { wall: 3 } }, storeys: { 0: [[6.44, 'blind']], 1: [[10.9, 'blind']], 2: [[6.17, 'blind']], 3: [[10.67, 'blind']] },
  plain: ['E', 'S', 'W', 'N'].map((f) => [f, 0, null, -1.4, 3.3, 0, 0x9f988b, 0.8]),
  boxes: [['S', -0.9, L8 + 0.9, 3.15, 3.35, 0, 1.15, 0xc4beb2], ['S', -0.9, L8 + 0.9, 4.1, 4.25, 0.95, 1.18, 0xd2ccc0], ...up(24, (k) => [['S', -0.8 + 0.52 * k, -0.62 + 0.52 * k, 3.35, 4.1, 1, 1.13, 0xd2ccc0]]), ['E', 0, 6.44, 3.15, 3.35, 0, 0.9, 0xc4beb2], ['S', 0, L8, -1, 0.2, 0, 0.12, 0x8c867a]],
  boards: [['S', 3.2, 4.3, 0, 2.3, 0.05, 'door'], ['S', 6, 8.2, 0.75, 2.2, 0.05, 'wide'], ['S', 1.6, 3.8, 3.9, 5.4, 0.05, 'wide'], ['S', 6.4, 8.6, 3.9, 5.4, 0.05, 'wide'], ['E', 2.2, 4, 0.9, 2.2, 0.05, 'wide']],
  pictures: { door: [90, 180, (g, w, h) => { ground(g, w, h, '#dedad0'), (g.strokeStyle = '#b9b4a8'), (g.lineWidth = 3), g.strokeRect(12, 80, w - 24, h - 95), g.beginPath(), g.arc(w / 2, 48, 26, Math.PI, 0), g.lineTo(12, 66), g.stroke(); }], wide: [170, 110, (g, w, h) => { ground(g, w, h, '#a39c8f'); for (let k = 0; k < 4; k++) slats(g, 4 + k * 41, 5, 38, h - 10, '#ddd8cb'); }] },
};

export const PORTRAITS = { '26_22': { 4055: house, 4053: cream, 4052: row, 6815: orange }, '25_22': { 4057: tavern, 4056: rose, 17245: murals, 4058: stairs, 20707: blue, 29363: bare } };
