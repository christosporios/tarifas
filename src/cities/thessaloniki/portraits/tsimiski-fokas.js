// Τσιμισκή and Νικηφόρου Φωκά, measured on panoramas of May and August 2026 (mapillary 1258129242744315, 950708794230216, 1707551816989396, 2038139743403483 of Tuesday 5 May, 2139380666844024 of a Saturday, 1800087044759924, 972730829106234, 1400452158617481, 28125456617115573, 1061858179868417 of a Sunday in August).
// On the map the houses 29399, 29402 and 21232 have two storeys; the photographs show eight.
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [742, 421], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), box = (o, y0, y1) => [[0, y0], [o, y0], [o, y1], [0, y1]];
const H = 3.1;
/** Letters too far off to be read. */
const strokes = (w, h, back, col) => [w, h, (g) => { ground(g, w, h, back), (g.fillStyle = col); for (let x = w * 0.08, k = 0; x < w * 0.88; x += h * 0.42, k++) g.fillRect(x, h * 0.28, h * 0.09, h * 0.44), g.fillRect(x, h * (k % 3 ? 0.28 : 0.6), h * 0.26, h * 0.1); }];

// ---- the peach flats over the turquoise shop
const PEACH = 0xdcc9a6, TURQ = 0x35b3b4, RG = 5.6;
const xrtc = {
  name: 'tsimiski-fokas xrtc', at: AT, seed: 29380, levels: 8, gf: RG, fh: H, back: 0, first: 1, paint: PEACH, slab: [0.3, 0xe2d2b2], flats: { rail: 'ornate', iron: 0xb9ab90, cloth: false },
  ring: [[-17.1, -1.3, 1], [-8.1, 5.8, 1], [-15.5, 16.7, 0], [-25, 9.9, 0]], frames: { T: { wall: 0 }, F: { wall: 1 } }, storeys: { 0: [[5, 'flats', { tint: PEACH }], [11.45, 'blind']], 1: [[8.4, 'blind'], [13.2, 'flats', { tint: PEACH }]] },
  plain: [['T', 0, null, -0.8, RG, 0, PEACH], ['F', 0, null, -0.8, RG, 0, PEACH]],
  panes: [
    ['T', 0.5, 3.9, 0.3, 2.4, 0.05, BIG, CLOTHES, 3], ['F', 7.4, 12.6, 0.3, 2.4, 0.05, BIG, CLOTHES, 4], ['T', 5.2, 7.9, 0.4, 2.3, 0.05, BIG, SMALL, 3], ['T', 9.2, 10.6, 0, 2.6, 0.05, DOOR], ['F', 1, 2.1, 0.2, 2.5, 0.05, DOOR], ['F', 3.4, 5.6, 0.8, 2.5, 0.05, BIG, OFFICE, 2],
    ...up(7, (k) => [['T', 7, 8.9, RG + 0.8 + H * k, RG + 2.4 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['F', 1.4, 3, RG + 0.8 + H * k, RG + 2.4 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['F', 5.6, 7.2, RG + 0.8 + H * k, RG + 2.4 + H * k, 0.04, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ['T', 0, 0.45, -0.8, 2.4, 0, 0.1, TURQ], ['T', 3.95, 4.4, -0.8, 2.4, 0, 0.1, TURQ], ['F', 6.8, 7.35, -0.8, 2.4, 0, 0.1, TURQ], ['F', 12.65, 13.17, -0.8, 2.4, 0, 0.1, TURQ],
    ['T', 4.6, 8.5, 2.35, 3.3, 0, 0.12, 0xe9e6de], ['T', 4.6, 5.1, -0.8, 2.35, 0, 0.12, 0xe9e6de], ['T', 8, 8.5, -0.8, 2.35, 0, 0.12, 0xe9e6de], ['T', 0, 11.47, -0.8, 0.25, 0, 0.14, 0xa89a80],
    ...[[0.9, 2.2], [2.8, 4.1]].map(([a, z]) => ['T', a - 0.1, z + 0.1, 3.5, 3.6, 0, 0.18, 0xe8dcc0]), ['F', 9.7, 11.6, 3.5, 3.6, 0, 0.18, 0xe8dcc0],
  ],
  sweeps: [{ path: [['F', 6.8], ['F'], ['T', 4.4]], profile: box(0.12, 2.4, 3.35), col: TURQ }, { path: [['F', 0], ['F'], ['T']], profile: box(0.7, RG + 7 * H, RG + 7 * H + 0.3), col: 0x9a6a52 }],
  boards: [
    ['T', 0.3, 2.1, 2.45, 3.3, 0.14, 'name', 0.3], ['T', 2.3, 3.2, 0.5, 3.3, 0.16, 'disc'], ['F', 7.2, 9, 2.45, 3.3, 0.14, 'name', 0.3], ['F', 10.6, 12.4, 2.45, 3.3, 0.14, 'name', 0.3], ['F', 9.4, 10.3, 0.5, 3.3, 0.16, 'disc'],
    ['T', 0.9, 2.2, 3.6, 5.1, 0.06, 'lattice'], ['T', 2.8, 4.1, 3.6, 5.1, 0.06, 'lattice'], ['F', 9.9, 11.4, 3.6, 5.1, 0.06, 'lattice'], ['T', 4.7, 8.4, 2.45, 3.2, 0.14, 'white', 0.1],
  ],
  pictures: {
    name: [200, 94, (g, w, h) => { ground(g, w, h, '#35b3b4'), says(g, 'XRTC', w / 2 + 2, h * 0.46, w * 0.86, 'wide', 50, '#1d5a62'), says(g, 'XRTC', w / 2, h * 0.43, w * 0.86, 'wide', 50, '#f2e6c8'), (g.fillStyle = '#c8573e'); for (let x = 20; x < 180; x += 22) g.beginPath(), g.arc(x, h * 0.86, 6, 0, 7), g.fill(); }],
    disc: [90, 280, (g, w, h) => { ground(g, w, h, '#2b9a9e'); for (const [y, q] of [[48, 42], [142, 42], [236, 42]]) for (const [r, col] of [[1, '#c98a4a'], [0.78, '#5a3a2c'], [0.56, '#e2b86a'], [0.3, '#8a3a2c']]) (g.fillStyle = col), g.beginPath(), g.arc(45, y, q * r, 0, 7), g.fill(); }],
    lattice: [120, 140, (g, w, h) => { ground(g, w, h, '#cdb68c'), (g.fillStyle = '#5d5242'); for (let x = 8; x < w; x += 14) g.fillRect(x, 6, 7, h - 12); (g.fillStyle = '#cdb68c'); for (const y of [0.33, 0.66]) g.fillRect(0, h * y, w, 5); g.fillRect(w * 0.47, 0, 8, h); }],
    white: strokes(360, 72, '#e9e6de', '#3c3a37'),
  },
  glows: [['T', 2.2, 1.4, 2.6, 2.2, 2, 1.7], ['F', 10, 1.4, 2.6, 2.6, 2, 1.7], ['T', 6.6, 1.4, 2.6, 1.8, 1.8, 1.4]],
};
const lush = {
  name: 'tsimiski-fokas lush', at: AT, seed: 29379, levels: 8, gf: 4.8, fh: H, back: 0, first: 1, paint: 0xd9d8d2, slab: [0.45, 0xe6e4dc], flats: { rail: 'bars', iron: 0x4a4b4a, cloth: 0x2f5a43, stripes: false },
  ring: [[-24.9, -7.3, 1], [-17.1, -1.3, 0], [-29.8, 16.5, 2], [-37.8, 10.8, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[9.8, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0x35373a]],
  panes: [['T', 0.5, 2.2, 0, 2.8, 0.05, DOOR], ['T', 2.8, 5, 0.2, 3.1, 0.05, BIG, CLOTHES, 2], ['T', 5.7, 9.3, 0.2, 3.1, 0.05, BIG, SMALL, 3]],
  boxes: [['T', 0, 9.84, 4.45, 4.82, 0, 1.1, 0xe6e4dc], ['T', 5.4, 9.6, 3.2, 4.2, 0, 0.14, 0x141516], ['T', 2.4, 2.75, -0.4, 4.4, 0, 0.14, 0xb8b6ae], ['T', 5.05, 5.4, -0.4, 4.4, 0, 0.14, 0xb8b6ae]],
  boards: [['T', 6.2, 8.8, 3.3, 4.1, 0.16, 'lush', 0.8]], pictures: { lush: plate(270, 84, '#141516', [['LUSH', 0.53, 'wide', 62, '#ffffff']]) }, glows: [['T', 7.5, 1.5, 3, 2.1, 2.1, 1.9], ['T', 3.9, 1.5, 3, 1.5, 1.9, 1.5]],
};

// ---- the white flats of the orange shop, and the corner café
const CHALK = 0xe2dfd6, ORANGE = 0xd9541f;
const atmo = {
  name: 'tsimiski-fokas atmolysis', at: AT, seed: 20418, levels: 9, gf: 4.8, fh: H, back: 1, first: 1, paint: CHALK, slab: [0.35, 0xeae7de], flats: { rail: 'bars', iron: 0x6a5a52, cloth: false },
  ring: [[-6.2, 20.6, 1], [-0.7, 11.5, 1], [11.7, 21.1, 0], [6.6, 28.6, 0]], frames: { K: { wall: 0 }, T: { wall: 1 } }, storeys: { 0: [[3.4, 'flats'], [10.6, 'blind']], 1: [[1, 'blind'], [3.8, 'flats', { rail: 'wall', iron: 0xe8e5dc }], [5, 'blind'], [11, 'flats'], [12.4, 'blind'], [15.6, 'flats', { rail: 'wall', iron: 0xe8e5dc }]] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0xd2cec3], ['K', 0, null, -0.8, 4.8, 0, 0xd2cec3]],
  panes: [
    ['T', 0.6, 2.6, 0.3, 3.2, 0.05, BIG, OFFICE, 2], ['T', 3.2, 5, 0.3, 3.2, 0.05, BIG, OFFICE, 1], ['T', 5.6, 6.8, 0, 2.7, 0.05, DOOR], ['T', 7.7, 10.7, 0.2, 2.9, 0.05, BIG, SMALL, 2], ['T', 11.7, 15.2, 0.7, 3, 0.05, BIG, CAFE, 3], ['K', 0.4, 4.6, 0.7, 3, 0.05, BIG, CAFE, 4], ['K', 6, 7.2, 0, 2.7, 0.05, DOOR],
    ...up(7, (k) => [['K', 5.4, 6.8, 5.6 + H * k, 7.2 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['K', 8.2, 9.6, 5.6 + H * k, 7.2 + H * k, 0.04, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ['T', 0, 7, 4.3, 4.82, 0, 1, 0xe0dcd1], ...[0, 2.7, 5.1].map((u) => ['T', u, u + 0.45, -0.4, 4.3, 0, 0.18, 0xe6e2d8]),
    ['T', 7.1, 11.2, 2.95, 4.4, 0, 0.3, ORANGE], ['T', 7.1, 7.65, -0.4, 2.95, 0, 0.3, ORANGE], ['T', 10.75, 11.2, -0.4, 2.95, 0, 0.3, ORANGE], ['T', 15.2, 15.6, -0.4, 3.1, 0, 0.25, 0xe9e2cf], ['K', 0, 0.35, -0.4, 3.1, 0, 0.25, 0xe9e2cf], ['K', 4.7, 5, -0.4, 3.1, 0, 0.25, 0xe9e2cf], ['T', 11.7, 15.2, -0.4, 0.7, 0, 0.14, 0x3a4a40], ['K', 0.4, 4.6, -0.4, 0.7, 0, 0.14, 0x3a4a40],
  ],
  sweeps: [{ path: [['T', 11.4], ['T'], ['K', 5]], profile: box(0.9, 3.15, 3.35), col: 0x8d6a4e }, { path: [['T', 11.4], ['T'], ['K', 5]], profile: box(0.5, 3.35, 4.2), col: 0xe9e8ee }],
  boards: [['T', 7.7, 10.7, 3, 3.65, 0.32, 'atmo', 0.7], ['T', 8.8, 9.6, 3.65, 4.35, 0.32, 'puff', 0.5], ['T', 7.14, 7.62, 0.3, 2.9, 0.32, 'left', 0.4], ['T', 10.77, 11.18, 0.3, 2.9, 0.32, 'right', 0.4], ['T', 12, 14.8, 3.4, 4.15, 0.52, 'corner', 0.5], ['K', 0.8, 3.6, 3.4, 4.15, 0.52, 'corner', 0.5], ['T', 3.3, 4.9, 1.6, 2.3, 0.08, 'spray', 0.05], ['T', 0.7, 2.5, 0.9, 1.6, 0.08, 'spray', 0.05]],
  pictures: {
    atmo: plate(400, 86, '#d9541f', [['ATMOLYSIS', 0.52, 'tight', 74, '#ffffff']]), puff: [90, 80, (g, w, h) => { ground(g, w, h, '#d9541f'), (g.fillStyle = '#f0ddd0'), g.beginPath(), g.arc(45, 40, 34, 0, 7), g.fill(), (g.fillStyle = '#6a3a28'); for (const [x, y, r] of [[36, 34, 14], [54, 44, 15], [42, 54, 9]]) g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); }],
    left: [50, 260, (g, w, h) => { ground(g, w, h, '#d9541f'); 'ΗΛΕΚΤΡΟΝΙΚΟ'.split('').forEach((c, k) => says(g, c, w / 2, 16 + k * 22.8, 30, 'plain', 21, '#fff')); }], right: [50, 260, (g, w, h) => { ground(g, w, h, '#d9541f'); 'ΤΣΙΓΑΡΟ'.split('').forEach((c, k) => says(g, c, w / 2, 24 + k * 34, 34, 'plain', 29, '#fff')); }],
    corner: plate(300, 80, '#e9e8ee', [['corner', 0.5, 'thin', 52, '#7d6fae']]), spray: [180, 76, (g, w, h) => { ground(g, w, h, '#8c948f'), (g.strokeStyle = '#d2cc3e'), (g.lineWidth = 6), g.beginPath(), g.moveTo(10, 50); for (let k = 0; k < 7; k++) g.lineTo(22 + k * 23, k % 2 ? 56 : 18), g.lineTo(28 + k * 23, k % 3 ? 40 : 60); g.stroke(); }],
  },
  glows: [['T', 9.2, 1.6, 3, 2, 2.1, 1.9], ['T', 13.6, 1.6, 2.8, 2, 2.1, 1.9], ['K', 2.6, 1.6, 2.8, 2.2, 2, 1.8]],
};
const BRICK = 0xa5503c;
const brick = {
  name: 'tsimiski-fokas brick', at: AT, seed: 20419, levels: 8, gf: 4.8, fh: H, back: 0, first: 1, paint: 0xdcd9d1, slab: [0.35, 0xeae7de], flats: { rail: 'bars', iron: 0x4d4743, cloth: false },
  ring: [[11.7, 21.1, 1], [21.2, 28.5, 0], [8.8, 47.6, 2], [-1.4, 41.3, 0], [6.6, 28.6, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[1, 'blind'], [5.2, 'flats', { rail: 'wall', iron: 0xeae7de, tint: BRICK }], [6, 'blind', { tint: BRICK }], [11.4, 'flats', { tint: BRICK }], [11.98, 'blind']] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0x4a4643]],
  panes: [['T', 0.5, 3.4, 0.2, 3, 0.05, BIG, OFFICE, 2], ['T', 4.2, 7.2, 0.2, 3, 0.05, BIG, CAFE, 2], ['T', 8, 9.4, 0, 2.7, 0.05, DOOR], ['T', 9.9, 11.5, 0.2, 3, 0.05, BIG, SMALL, 1]],
  boxes: [['T', 0, 11.98, 4.45, 4.82, 0, 1.1, 0xe0dcd1], ['T', 4, 7.4, 3.15, 3.95, 0, 0.16, 0xe09a2c], ['T', 0.3, 3.6, 3.15, 3.95, 0, 0.14, 0x2a2827], ['T', 3.55, 3.95, -0.4, 4.4, 0, 0.16, 0xd8d4ca], ['T', 7.5, 7.9, -0.4, 4.4, 0, 0.16, 0xd8d4ca], ['T', 11.6, 11.98, -0.4, 4.4, 0, 0.16, 0xd8d4ca]],
  boards: [['T', 4.2, 7.2, 3.2, 3.9, 0.18, 'marks', 0.4]], pictures: { marks: strokes(290, 66, '#e09a2c', '#2a2017') }, glows: [['T', 5.7, 1.5, 3, 2, 2, 1.7], ['T', 2, 1.5, 3, 1.8, 1.9, 1.4]],
};

// ---- the yellow flats: a chamfered corner with iron balconies over an awning
const LEMON = 0xe8c65c, LIP = 0xeadfbd;
const lemon = {
  name: 'tsimiski-fokas lemon', at: AT, seed: 29405, levels: 8, gf: 4.6, fh: H, back: 0, first: 1, paint: LEMON, slab: [0.55, LIP], flats: { rail: 'ornate', iron: 0x2e2a26, cloth: 0xd2a05e, stripes: false },
  ring: [[-10.8, -22.3, 0], [-0.9, -33.9, 0], [9.6, -25.4, 1], [6.4, -20.9, 1], [3.2, -14, 1], [1.5, -13, 1]], frames: { T: { wall: 5 }, C: { wall: 4 }, K: { wall: 3 }, L: { wall: 2 } },
  storeys: { 5: [[5.6, 'flats', { tint: LEMON }], [6.6, 'blind', { tint: 0xc3c5c2 }], [9, 'flats', { tint: LEMON }], [9.9, 'blind', { tint: 0xc3c5c2 }], [15.4, 'flats', { tint: LEMON }]], 4: [[1.95, 'flats', { tint: LEMON }]], 3: [[7.6, 'flats', { tint: LEMON }]], 2: [[5.5, 'blind', { tint: LEMON }]] },
  plain: [['T', 0, null, -0.8, 4.6, 0, 0x6b6a66], ['C', 0, null, -0.8, 4.6, 0, 0x5a524a], ['K', 0, null, -0.8, 4.6, 0, 0x5a524a], ['L', 0, null, -0.8, 4.6, 0, 0xb5a67c]],
  panes: [['T', 2.9, 5.3, 0.7, 2.9, 0.05, BIG, OFFICE, 2], ['T', 6.8, 8.4, 0, 2.8, 0.05, DOOR], ['T', 10, 12.6, 0.2, 2.9, 0.05, BIG, CAFE, 2], ['T', 12.9, 15.1, 0.2, 2.9, 0.05, BIG, CAFE, 2], ['C', 0.3, 1.65, 0.2, 2.9, 0.05, BIG, CAFE, 1], ['K', 0.4, 3.4, 0.2, 2.9, 0.05, BIG, CAFE, 2], ['K', 4, 5.2, 0, 2.7, 0.05, DOOR]],
  boxes: [['T', 0, 5.6, 3.1, 4, 0, 0.14, 0x8f918e], ['T', 0, 5.6, -0.4, 0.7, 0, 0.1, 0x7d7f7c], ['T', 6.2, 6.75, -0.4, 4.2, 0, 0.18, 0xcfc9bb], ['T', 8.5, 9.05, -0.4, 4.2, 0, 0.18, 0xcfc9bb], ['T', 6.2, 9.05, 2.9, 4.2, 0, 0.18, 0xcfc9bb], ['T', 9.6, 9.95, -0.4, 4.2, 0, 0.14, 0xa99c84]],
  cloths: [['T', 9.4, 15.6, 4.1, 1.4, 0.75, 0xb4733f], ['C', 0, 1.97, 4.1, 1.4, 0.75, 0xb4733f], ['K', -0.1, 4, 4.1, 1.4, 0.75, 0xb4733f]],
  boards: [['T', 1.4, 5.3, 3.25, 3.85, 0.16, 'tempur', 0.35], ['T', 0.3, 2.6, 1, 2.8, 0.09, 'screen', 1]],
  pictures: {
    tempur: plate(400, 62, '#8f918e', [['TEMPUR + SEALY', 0.53, 'plain', 38, '#eceeec']]),
    screen: [200, 156, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#d8c8f0'), f.addColorStop(0.5, '#b04a8a'), f.addColorStop(1, '#4a2a6a'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#c8302a'), g.fillRect(14, 60, 70, 26); for (let k = 0; k < 4; k++) (g.fillStyle = k % 2 ? '#e8d8c8' : '#7a3048'), g.beginPath(), g.ellipse(70 + k * 34, 124, 14, 26, 0.3, 0, 7), g.fill(); }],
  },
  glows: [['T', 12.4, 1.8, 2.8, 2.6, 2.2, 2], ['K', 2, 1.8, 2.8, 1.8, 2, 1.8], ['T', 3, 1.4, 3, 2.2, 1.9, 1.5]],
};

// ---- pink at the corner, then the bar with the oval sign
const ROSE = 0xc1837a, MILK = 0xe6dfcd;
const miami = {
  name: 'tsimiski-fokas miami', at: AT, seed: 29399, levels: 8, gf: 4.7, fh: H, back: 0, first: 1, paint: MILK, worn: 0.25, slab: [0.35, 0xe9e3d3], flats: { rail: 'bars', iron: 0x423d3a, cloth: 0xcfc6b0, stripes: false },
  ring: [[13.8, -13.9, 0], [22.7, -7, 2], [25.1, -4.9, 0], [19.2, 2.1, 1], [9.1, -6.4, 1]], frames: { T: { wall: 3 }, K: { wall: 4 } },
  storeys: { 3: [[2.6, 'blind', { tint: ROSE }], [6.4, 'flats'], [7.4, 'blind'], [10, 'flats', { rail: 'wall', iron: 0xe9e3d3 }], [13.15, 'blind']], 4: [[5, 'blind', { tint: ROSE }], [8.85, 'flats', { tint: ROSE }]] },
  plain: [['T', 0, null, -0.8, 4.7, 0, 0xcfc8b6], ['K', 0, null, -0.8, 4.7, 0, 0xd8c79c]],
  panes: [
    ['T', 0.9, 2.7, 0, 2.8, 0.05, DOOR], ['T', 3.9, 4.6, 1.2, 2.8, 0.05, BIG, OFFICE], ['T', 8.4, 9.3, 0, 2.7, 0.05, DOOR], ['T', 9.7, 11, 1, 2.9, 0.05, BIG, CAFE, 1], ['T', 11.4, 12.8, 1, 2.9, 0.05, BIG, CAFE, 1], ['K', 1, 3.8, 0.2, 2.9, 0.05, BIG, OFFICE, 2],
    ...up(7, (k) => [['T', 0.7, 1.9, 5.4 + H * k, 7.2 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['T', 10.9, 12.5, 5.5 + H * k, 7.1 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['K', 2, 3.4, 5.5 + H * k, 7.1 + H * k, 0.04, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ...up(7, (k) => [['T', 10.6, 12.8, 5.3 + H * k, 5.45 + H * k, 0, 0.4, 0xeee8d9], ['T', 10.6, 12.8, 7.2 + H * k, 7.35 + H * k, 0, 0.4, 0xeee8d9]]),
    ['T', 0, 5, 4.4, 4.72, 0, 1, 0xdcd5c4], ['T', 0, 0.6, -0.4, 4.4, 0, 0.18, 0xa9a7a2], ['T', 3, 3.6, -0.4, 4.4, 0, 0.18, 0xa9a7a2], ['T', 7.7, 13.2, 3.2, 3.4, 0, 1.4, 0x9b9a96], ['T', 9.4, 13.2, -0.4, 0.95, 0, 0.12, 0x232424], ['T', 5.05, 5.35, -0.4, 3.2, 0, 0.08, 0xc29a5c], ['T', 7.2, 7.5, -0.4, 3.2, 0, 0.08, 0xc29a5c], ['K', 0.6, 4.2, 2.9, 4, 0, 0.16, 0xa89878],
  ],
  boards: [['T', 5.35, 7.2, -0.1, 3.1, 0.06, 'teal'], ['T', 8.7, 10.9, 3.5, 4.1, 0.5, 'oval', 0.4], ['T', 9.5, 11.1, 0.35, 0.85, 0.14, 'tattoo', 0.05], ['T', 11.5, 13, 0.35, 0.85, 0.14, 'miami', 0.1], ['K', 1, 3.8, 3.3, 3.6, 0.18, 'interior']],
  pictures: {
    teal: [130, 220, (g, w, h) => { ground(g, w, h, '#1f7a70'); for (let y = 0; y < h; y += 8) (g.fillStyle = '#186259'), g.fillRect(0, y, w, 3); }], tattoo: plate(170, 50, '#232424', [['TATTOO', 0.5, 'brush', 36, '#f0f0ec']]), miami: plate(160, 50, '#232424', [['MIAMI', 0.5, 'brush', 38, '#f0f0ec']]),
    // of the sign only its beginning can be seen for the leaves: no word
    oval: strokes(230, 64, '#f4f3ef', '#25262a'),
    interior: plate(260, 28, '#a89878', [['interior architecture', 0.5, 'brush', 24, '#2b2622']]),
  },
  glows: [['T', 11, 1.7, 2.6, 2, 1.9, 1.6]],
};
const rosy = {
  name: 'tsimiski-fokas rosy', at: AT, seed: 29402, levels: 8, gf: 4.7, fh: H, back: 0, first: 1, paint: ROSE, slab: [0.3, 0xe2d6c8], flats: { rail: 'bars', iron: 0x423d3a, cloth: false },
  ring: [[29.5, -19.4, 2], [22.7, -7, 0], [13.8, -13.9, 1], [19.3, -23, 0]], frames: { K: { wall: 2 } }, storeys: { 2: [[3.2, 'flats', { tint: ROSE }], [10.6, 'blind']] },
  plain: [['K', 0, null, -0.8, 4.7, 0, 0x8c8478]],
  panes: [['K', 0.6, 3.4, 0.2, 2.9, 0.05, BIG, OFFICE, 2], ['K', 4.4, 5.6, 0, 2.7, 0.05, DOOR], ['K', 6.4, 9.8, 0.2, 2.9, 0.05, BIG, SMALL, 3], ...up(7, (k) => [4.4, 7.8].map((u) => ['K', u, u + 1.5, 5.5 + H * k, 7.1 + H * k, 0.04, BIG, OFFICE, 2, k + 1]))],
  boxes: [['K', 0, 10.63, 4.35, 4.72, 0, 0.6, 0xe2d6c8]], boards: [], pictures: {}, glows: [['K', 8, 1.4, 2.8, 2, 1.8, 1.4]],
};

// ---- the vapour shop and the café under the big awning
const SHELL = 0xe3dccb;
const osmo = {
  name: 'tsimiski-fokas osmo', at: AT, seed: 21232, levels: 8, gf: 4.7, fh: H, back: 0, first: 9, paint: SHELL, worn: 0.2,
  ring: [[25.1, -4.9, 2], [31.9, 0.7, 0], [26, 7.7, 1], [19.2, 2.1, 0]], frames: { T: { wall: 2 } }, storeys: { 2: [[8.8, 'blind']] },
  plain: [['T', 0, null, -0.8, 4.7, 0, SHELL]],
  panes: [['T', 0.8, 2.1, 0, 2.8, 0.05, DOOR], ['T', 3.9, 8.1, 0.4, 2.8, 0.05, BIG, SMALL, 3], ...up(7, (k) => [['T', 5.2, 6.9, 5.4 + H * k, 7 + H * k, 0.04, BIG, OFFICE, 2, k + 1], ['T', 0.9, 2.1, 5 + H * k, 7.2 + H * k, 0.05, BIG, OFFICE, 2, k + 1]])],
  // basket balconies of the narrow house at its left end
  rounds: up(7, (k) => [['T', 1.5, 0, 1.35, 4.65 + H * k, 5.7 + H * k, 0xe9e3d3, -90, 90]]),
  boxes: [...up(7, (k) => [['T', 4.9, 7.2, 5.2 + H * k, 5.35 + H * k, 0, 0.35, 0xeee8d9]]), ['T', 3.05, 3.2, 4.7, 26, 0, 0.12, 0xb9b2a2], ['T', 3.6, 8.4, -0.4, 0.4, 0, 0.1, 0x7f7a70], ['T', 0.1, 0.7, -0.4, 4.2, 0, 0.14, 0xb9bfbd], ['T', 2.2, 2.8, -0.4, 4.2, 0, 0.14, 0xb9bfbd]],
  boards: [['T', 4.4, 7.8, 2.95, 4.15, 0.1, 'osmo', 0.3]],
  pictures: { osmo: [370, 130, (g, w, h) => { ground(g, w, h, '#cbc3b2'), says(g, 'osmo', w * 0.57, h * 0.38, w * 0.66, 'fat', 88, '#1fae2e'), says(g, 'the Vape Choice', w * 0.5, h * 0.86, w * 0.7, 'soft', 28, '#1fae2e'), (g.fillStyle = '#1fae2e'); for (const [x, y, r] of [[42, 26, 16], [62, 36, 13], [40, 46, 10]]) g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); }] },
  glows: [['T', 6, 1.5, 2.8, 2.2, 2, 1.8]],
};
const angle = {
  name: 'tsimiski-fokas angle', at: AT, seed: 29400, levels: 8, gf: 4.7, fh: H, back: 0, first: 1, paint: SHELL, slab: [0.5, 0xeae4d4], flats: { rail: 'wall', iron: 0xe6dfce, cloth: 0xddd6c6, stripes: false },
  ring: [[31.9, 0.7, 2], [32.9, -3, 0], [40.2, -1.7, 2], [37.9, 9.7, 1], [32, 12.4, 1], [26, 7.7, 0]], frames: { T: { wall: 4 }, C: { wall: 3 }, D: { wall: 2 } }, storeys: { 4: [[1.2, 'blind'], [7.6, 'flats']], 3: [[6.45, 'flats']], 2: [[4, 'flats'], [11.6, 'blind']] },
  plain: [['T', 0, null, -0.8, 4.7, 0, SHELL], ['C', 0, null, -0.8, 4.7, 0, SHELL], ['D', 0, null, -0.8, 4.7, 0, SHELL]],
  panes: [['T', 0.7, 3.7, 0.7, 3, 0.05, BIG, CAFE, 2], ['T', 4.6, 7.2, 0, 3.1, 0.05, BIG, CAFE, 2], ['C', 0.6, 5.8, 0, 3.1, 0.05, BIG, CAFE, 3], ['D', 0.8, 4, 0.4, 3, 0.05, BIG, CAFE, 2], ['D', 6, 10, 0.4, 3, 0.05, BIG, OFFICE, 3]],
  boxes: [['T', 0.6, 3.8, -0.4, 0.7, 0, 0.12, 0xa8683c], ...[['T', 0.55, 3.85], ['T', 4.45, 7.3], ['C', 0.45, 5.95]].flatMap(([f, a, z]) => [[f, a, a + 0.12, -0.4, 3.2, 0, 0.12, 0x232424], [f, z - 0.12, z, -0.4, 3.2, 0, 0.12, 0x232424], [f, a, z, 3.05, 3.2, 0, 0.12, 0x232424]])],
  cloths: [['T', 3.9, 7.7, 4.3, 2.2, 1.1, 0xe9e4d8], ['C', 0, 6.3, 4.3, 2.2, 1.1, 0xe9e4d8]],
  boards: [['T', 4.4, 6.8, 3.3, 3.65, 0.06, 'angle', 0.3], ['T', 0.9, 2.1, 3.45, 4.1, 0.1, 'badge', 0.3], ['C', 2, 4.2, 3.45, 4, 0.8, 'badge', 0, 'cloth'], ['T', 4.6, 6.4, 5.1, 6, 1.35, 'smilea', 0.3]],
  pictures: {
    angle: plate(240, 36, '#e3dccb', [['THE ANGLE', 0.52, 'plain', 28, '#3a3733']]), smilea: [180, 90, (g, w, h) => { ground(g, w, h, '#f4f4f2'), says(g, 'smilea', w / 2, 30, w * 0.8, 'round', 40, '#1d2f55'), (g.fillStyle = '#24407a'), g.fillRect(0, 62, w, 28); }],
    badge: [150, 70, (g, w, h) => { ground(g, w, h, '#e6e0d2'), (g.fillStyle = '#2a2a2a'), g.beginPath(), g.moveTo(4, 10), g.lineTo(118, 10), g.lineTo(146, 35), g.lineTo(118, 60), g.lineTo(4, 60), g.fill(), (g.fillStyle = '#efebe0'); for (let x = 18; x < 108; x += 20) g.fillRect(x, 24, 5, 22), g.fillRect(x, 24, 13, 5); }],
  },
  street: [['clear', 'T', 7.6, 5, 3.5, 'tree'], ['clear', 'C', 2, 5, 3, 'tree']],
  glows: [['T', 5.8, 1.8, 2.8, 2, 2.1, 1.9], ['C', 3.2, 1.8, 2.8, 2.4, 2.2, 1.9], ['T', 2.2, 1.5, 3, 1.6, 2, 1.7]],
};

export const PORTRAITS = { '23_28': { 29380: xrtc, 29379: lush, 20418: atmo, 29405: lemon }, '24_28': { 20419: brick, 29399: miami, 29402: rosy, 21232: osmo, 29400: angle } };
