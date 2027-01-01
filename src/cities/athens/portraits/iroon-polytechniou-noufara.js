// Ηρώων Πολυτεχνείου in Piraeus, both sides of the block south of the Bar Association (iroon-polytechniou-h1.js) as far as the next lights: the hotel Noufara, Mango, the old house with the iron canopy and Orchestra to the east, the white tower, the low pink house and the flats to the west.
// Drawn by eye from Mapillary panoramas of October 2022, which were not straightened: 6868415719847012, 173328935299160, 517605863622948, 189623706973206, 194975656349152 and 818120256108834. Widths are scaled so that each front fills the map's wall, heights go by the
// doors and by the Bar Association. How many storeys the hotel has could not be counted to the top, and the backs are in no photograph.
import { BIG, CLOTHES, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [-7815, 3780], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
/** Corners as the map has them, seen from AT. */
const corners = (...list) => list.map(([x, z, sort]) => [+(x - AT[0]).toFixed(1), +(z - AT[1]).toFixed(1), sort]);
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const slats = (col, dark, step = 5) => (g, w, h) => { ground(g, w, h, col); for (let y = 2; y < h; y += step) box(g, dark, 0, y, w, 1.7); };
/** Two leaves of slats in a frame. */
const shutters = (col, dark) => (g, w, h) => { ground(g, w, h, dark); for (const x of [3, w / 2 + 1]) { box(g, col, x, 3, w / 2 - 4, h - 6); for (let y = 8; y < h - 6; y += 6) box(g, dark, x + 3, y, w / 2 - 10, 2); } };
const letters = (back, text, col, face = 'plain', size = 0.62, wide = 0.9) => (g, w, h) => { ground(g, w, h, back), says(g, text, w / 2, h * 0.52, w * wide, face, h * size, col, 700); };

// ---------------------------------------------------------------- to the east
// --- the hotel: a front of balconies, its name on the bare side above the neighbour ---
const G1 = 6.6, F1 = 3, SHELL = 0xe4d3ca, top1 = G1 + 9 * F1;
const hotel = {
  name: 'iroon-polytechniou-noufara hotel', at: AT, seed: 4323, style: 0, levels: 10, gf: G1, fh: F1, back: 0, first: 1, paint: SHELL, worn: 0.1, flats: { rail: 'ornate', iron: 0x37423c, cloth: false },
  ring: corners([-7785.7, 3767.3, 0], [-7798.6, 3758.4, 1], [-7789.4, 3745.2, 0], [-7776.6, 3754.1, 2]), frames: { W: { wall: 1 }, S: { wall: 0 } }, storeys: { 0: [[15.67, 'blind']], 1: [[13.6, 'flats'], [16.09, 'blind']] },
  plain: [['W', 0, null, -0.8, G1, 0, 0x5a4d47], ['S', 0, null, 17, top1, 0.02, 0xe6e2dd]],
  panes: [['W', 0.5, 7.6, 0, 3.8, 0.04, BIG, CLOTHES, 4], ['W', 8.6, 15.4, 0, 3.4, 0.04, BIG, OFFICE, 4], ['W', 8.6, 15.4, 4.1, 5.7, 0.04, BIG, OFFICE, 4]],
  boxes: [
    ...many(9, (k) => ['W', 0, 13.6, G1 + k * F1 - 0.42, G1 + k * F1 - 0.02, 0, 1.38, 0xeadfd8]), ['W', 0, 8, 4.3, 5.4, 0, 1.1, 0xbdb6ad], ['W', 0, 8, 5.4, 6.1, 0, 0.9, 0x26282a], ['W', 8, 16.09, 5.9, G1, 0, 1.3, SHELL],
    ...[0, 7.8, 15.6].map((u) => ['W', u, u + 0.5, -0.8, 4.3, 0, 0.35, 0x6d5046]), ['W', 0, 16.09, top1, top1 + 0.9, -0.3, 0.1, SHELL],
  ],
  boards: [['W', 0.6, 7.4, 4.42, 5.28, 1.13, 'shirts', 0.12], ['W', 9, 14.8, 3.5, 4.05, 0.08, 'small', 0.2], ['S', 1.2, 14.6, top1 - 5.2, top1 - 0.9, 0.06, 'name', 0.05]],
  pictures: {
    shirts: [340, 43, letters('#bdb6ad', 'LACOSTE', '#4b4a48', 'slab')], small: [290, 28, letters('#3d2f2a', 'Noufara', '#e3d6c6', 'didot', 0.8)],
    name: [520, 168, (g, w, h) => { ground(g, w, h, '#cdc8c2'), says(g, 'Hotel', w * 0.5, h * 0.28, w * 0.5, 'slab', h * 0.36, '#5b5a5c'), says(g, 'Noufara', w * 0.5, h * 0.72, w * 0.86, 'slab', h * 0.46, '#5b5a5c'); }],
  },
  glows: [['W', 12, 1.4, 3.4, 2.6, 2.1, 1.4]],
};

// --- flats of the thirties, their plaster coming off, over a white shop front of two storeys ---
const G2 = 7.3, F2 = 3.4, ROSE = 0xd8a188, PATCH = 0xb9b4b0, up = (k) => G2 + k * F2;
const rose = {
  name: 'iroon-polytechniou-noufara rose', at: AT, seed: 4332, style: 2, levels: 3, gf: G2, fh: F2, back: 0, first: 99, paint: ROSE, worn: 0.75,
  ring: corners([-7811.5, 3776.7, 2], [-7798.4, 3785.7, 0], [-7804.4, 3794.6, 0], [-7817.6, 3785.4, 1]), frames: { W: { wall: 3 } }, storeys: { 3: [[10.63, 'blind']] },
  plain: [['W', 0, null, -0.8, G2, 0, 0xe4e3df, 0.05]],
  panes: [['W', 3.1, 8.9, 0, 3.4, 0.04, BIG, CLOTHES, 3]],
  boxes: [
    ['W', 2.8, 3.05, -0.8, 7, 0, 0.12, 0x2a2b2c], ['W', 8.95, 10.63, -0.8, 3.5, 0, 0.1, 0xd9d8d3], ['W', 0, 10.63, 7, G2, 0, 1.15, ROSE],
    // the middle of the front stands out as far as the balconies
    ['W', 2.4, 6.3, G2, up(2) + 0.7, 0, 1.1, ROSE],
    ...[0, 1].flatMap((k) => [['W', 0, 2.4, up(k) - 0.15, up(k) + 0.65, 0.95, 1.1, ROSE], ['W', 6.3, 10.63, up(k) - 0.15, up(k) + 0.65, 0.95, 1.1, k ? PATCH : ROSE], ['W', 0, 10.63, up(k) - 0.15, up(k), 0, 1.1, 0xc99480], ['W', 8.2, 10.6, up(k) - 0.1, up(k) + 0.6, 1.1, 1.12, PATCH]]),
    ['W', -0.05, 2.5, up(2) - 0.15, up(2) + 0.05, 0, 1.25, 0xc08a76], ['W', 6.2, 10.68, up(2) - 0.15, up(2) + 0.05, 0, 1.25, 0xc08a76],
  ],
  rails: [0, 1].flatMap((k) => [['W', 0.05, 2.35, up(k) + 0.65, 0.35, 1.02, 'bars', 0x8d8a86], ['W', 6.35, 10.6, up(k) + 0.65, 0.35, 1.02, 'bars', 0x8d8a86]]),
  boards: [
    ...[0, 1].flatMap((k) => [['W', 3.35, 5.35, up(k) + 0.95, up(k) + 2.35, 1.12, 'blind'], ['W', 0.7, 1.7, up(k) + 0.05, up(k) + 2.4, 0.05, 'door'], ['W', 7.4, 8.6, up(k) + 0.05, up(k) + 2.4, 0.05, 'door'], ['W', 9.3, 10.2, up(k) + 0.9, up(k) + 2.3, 0.05, 'blind']]),
    ['W', 0.1, 2.75, 3.6, 6.95, 0.06, 'poster'], ['W', 0.5, 2.7, 0, 3.4, 0.06, 'roller'], ['W', 3.6, 8.3, 4.2, 5.2, 0.07, 'mango', 0.1],
  ],
  pictures: {
    blind: [100, 70, slats('#c0a592', '#a88d7b')], door: [60, 130, shutters('#7b6a60', '#51453e')], roller: [100, 150, slats('#b9b8b4', '#8f8e8b')], mango: [260, 56, letters('#e4e3df', 'MANGO', '#55585b', 'plain', 0.78)],
    poster: [120, 150, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#d5d4d2'), f.addColorStop(0.5, '#8f8e8d'), f.addColorStop(1, '#4a4a4b'), (g.fillStyle = f), g.fillRect(0, 0, w, h); (g.strokeStyle = 'rgba(240,240,238,.55)'), (g.lineWidth = 9); for (let k = 0; k < 5; k++) g.beginPath(), g.moveTo(-10, h * (0.2 + k * 0.2)), g.quadraticCurveTo(w * 0.5, h * (0.05 + k * 0.22), w + 10, h * (0.3 + k * 0.2)), g.stroke(); }],
  },
  glows: [['W', 6, 1.4, 3.4, 2.6, 2.3, 1.9]],
};

// --- the old house with the iron canopy, about 1900 ---
const G3 = 7.3, F3 = 3.7, PEACH = 0xe6c9a6, WHITE = 0xe9e5da, GREY = 0xa8a49c, CUSTARD = 0xe3c58c, IRON = 0x2b2a2a, T3 = G3 + 2 * F3, five = [1.5, 4.7, 7.85, 11, 14.2];
const canopy = {
  name: 'iroon-polytechniou-noufara canopy', at: AT, seed: 4334, style: 2, levels: 3, gf: G3, fh: F3, back: 0, first: 99, paint: PEACH, worn: 0.1,
  ring: corners([-7814.9, 3806.3, 0], [-7826.6, 3798.3, 1], [-7817.6, 3785.4, 0], [-7805.9, 3793.5, 2], [-7807.4, 3795.6, 2], [-7805.9, 3796.7, 2], [-7809.3, 3801.6, 2], [-7810.9, 3800.5, 2]), frames: { W: { wall: 1 } }, storeys: { 1: [[15.73, 'blind']] },
  plain: [['W', 0, null, -0.8, G3, 0, CUSTARD]],
  panes: [...[[0.6, 3], [3.6, 6], [6.6, 9.2], [9.8, 12.1]].flatMap(([a, z]) => [['W', a, z, 0, 3.4, 0.04, BIG, CLOTHES, 1], ['W', a, z, 4.5, 6.2, 0.04, BIG, CLOTHES, 1]]), ...entrance('W', 13, 14.9, 4, { wood: 0x8b847a, jamb: WHITE, glass: 0.45 }).panes],
  boxes: [
    ...entrance('W', 13, 14.9, 4, { wood: 0x8b847a, jamb: WHITE, glass: 0.45 }).boxes, ['W', 12.9, 15, 4.4, 6.2, 0, 0.05, IRON],
    ...[0, 3.05, 6.05, 9.25, 12.15, 15.25].map((u) => ['W', u, u + 0.5, -0.8, 6.6, 0, 0.18, CUSTARD]), ['W', 0.3, 6, 3.55, 4.25, 0, 0.25, 0xdcb978], ['W', 6.4, 12.2, 3.5, 4.35, 0, 0.35, 0x34363a],
    // the canopy: a flat roof on brackets, a fringe along its edge
    ['W', -0.3, 16, 6.85, 7.05, 0, 2.5, IRON], ['W', -0.3, 16, 6.6, 6.9, 2.4, 2.5, IRON], ...many(40, (k) => ['W', -0.2 + k * 0.4, k * 0.4, 6.42, 6.6, 2.42, 2.47, IRON]), ...many(24, (k) => ['W', -0.2 + k * 0.7, -0.05 + k * 0.7, 7.05, 7.25, 2.4, 2.48, IRON]),
    ...[0.2, 3.3, 6.3, 9.5, 12.4, 15.5].flatMap((u) => [['W', u - 0.05, u + 0.05, 5, 6.85, 0.18, 0.28, IRON], ['W', u - 0.04, u + 0.04, 6.3, 6.85, 0.28, 1.1, IRON], ['W', u - 0.04, u + 0.04, 5.7, 6.3, 0.28, 0.6, IRON]]),
    // white pilasters with a grey field, frames, the balconies on brackets, the cornice and its small posts
    ...[0, 3.1, 6.25, 9.4, 12.55, 15.13].map((u) => ['W', u - (u ? 0.35 : 0), u + (u > 15 ? 0.6 : 0.35), G3, T3 - 0.5, 0, 0.12, WHITE]), ...[3.1, 6.25, 9.4, 12.55].flatMap((u) => [['W', u - 0.2, u + 0.2, G3 + 0.6, G3 + 3.1, 0.12, 0.14, GREY], ['W', u - 0.2, u + 0.2, G3 + F3 + 0.6, G3 + F3 + 2.7, 0.12, 0.14, GREY]]),
    ...five.flatMap((m) => [0, 1].flatMap((k) => { const y = G3 + k * F3; return [['W', m - 0.78, m - 0.58, y, y + 2.85, 0, 0.16, WHITE], ['W', m + 0.58, m + 0.78, y, y + 2.85, 0, 0.16, WHITE], ['W', m - 0.88, m + 0.88, y + 2.85, y + 3.08, 0, 0.24, WHITE]]; })),
    ['W', 2.7, 12.9, G3 - 0.02, G3 + 0.14, 0, 1, WHITE], ...[five[0], five[4]].map((m) => ['W', m - 1.05, m + 1.05, G3 - 0.02, G3 + 0.14, 0, 0.7, WHITE]),
    ...five.flatMap((m, k) => { const w = k === 2 ? 2 : 1.05, o = k === 2 ? 1.05 : 0.7, y = G3 + F3; return [['W', m - w, m + w, y - 0.12, y + 0.06, 0, o, WHITE], ['W', m - w + 0.2, m - w + 0.45, y - 0.55, y - 0.12, 0.05, o - 0.2, WHITE], ['W', m + w - 0.45, m + w - 0.2, y - 0.55, y - 0.12, 0.05, o - 0.2, WHITE]]; }),
    ['W', 0, 15.73, T3 - 0.5, T3 - 0.3, 0, 0.2, WHITE], ['W', -0.1, 15.83, T3 - 0.1, T3 + 0.12, 0, 0.6, 0xb9c4c2], ...[0.1, 3.8, 7.5, 11.2, 14.9].map((u) => ['W', u, u + 0.7, T3 + 0.12, T3 + 0.55, -0.4, 0.05, PEACH]),
  ],
  rails: [['W', 2.75, 12.85, G3 + 0.14, 0.98, 0.96, 'ornate', IRON], ...[five[0], five[4]].map((m) => ['W', m - 1, m + 1, G3 + 0.14, 0.98, 0.66, 'ornate', IRON]), ...five.map((m, k) => ['W', m - (k === 2 ? 1.95 : 1), m + (k === 2 ? 1.95 : 1), G3 + F3 + 0.06, 0.98, k === 2 ? 1.01 : 0.66, 'ornate', IRON])],
  boards: [...five.flatMap((m) => [0, 1].map((k) => ['W', m - 0.58, m + 0.58, G3 + k * F3 + 0.1, G3 + k * F3 + 2.85, 0.05, 'shut'])), ['W', 0.4, 5.9, 3.6, 4.2, 0.27, 'jeans', 0.1], ['W', 6.5, 12.1, 3.55, 4.3, 0.38, 'buzz', 0.12]],
  pictures: { shut: [72, 170, shutters('#6a574e', '#46392f')], jeans: [330, 36, letters('#dcb978', 'JACK & JONES', '#f1ead8', 'plain', 0.72)], buzz: [336, 45, letters('#34363a', 'BUZZ', '#c9ab6a', 'plain', 0.74, 0.4)] },
  glows: [['W', 4, 1.5, 3.6, 2.7, 2.1, 1.4], ['W', 9.4, 1.5, 3.4, 2.7, 2.2, 1.5]],
};

// --- the plain grey house on the corner, two long red banners ---
const G4 = 7, F4 = 2.8, ASH = 0xc3c2c1, COAL = 0x37393c, RED = 0xb23a40, T4 = G4 + 3 * F4, columns = [1.7, 6.3, 8.7, 11.1, 15.8], aside = [2.4, 6.2, 10, 13.8];
const banner = (g, w, h) => { ground(g, w, h, '#a8464a'), g.save(), g.translate(w * 0.5, h * 0.5), g.rotate(-Math.PI / 2), says(g, 'ORCHESTRA', 0, 0, h * 0.8, 'plain', w * 0.72, '#e4dcd8', 800), g.restore(); };
const orchestra = {
  name: 'iroon-polytechniou-noufara orchestra', at: AT, seed: 4325, style: 2, levels: 4, gf: G4, fh: F4, back: 0, first: 99, paint: ASH, worn: 0.05,
  ring: corners([-7826.6, 3798.3, 0], [-7814.9, 3806.3, 2], [-7819.7, 3813.2, 2], [-7818, 3814.3, 0], [-7823.6, 3822.2, 1], [-7837, 3813, 1]), frames: { W: { wall: 5 }, S: { wall: 4 } }, storeys: { 4: [[16.25, 'blind']], 5: [[18.01, 'blind']] },
  plain: [['W', 0, null, -0.8, G4 - 0.3, 0, COAL], ['S', 0, null, -0.8, G4 - 0.3, 0, COAL]],
  panes: [['W', 1, 4, 0, 3.7, 0.04, BIG, CLOTHES, 2], ['W', 5.4, 12.2, 0, 4.6, 0.04, BIG, CLOTHES, 4], ['W', 13.6, 16.8, 0, 3.7, 0.04, BIG, CLOTHES, 2], ['S', 9.5, 14.5, 0, 3.7, 0.04, BIG, CLOTHES, 3]],
  boxes: [
    ['W', -0.2, 18.8, 6.4, 6.52, 0, 2.3, 0x4a5356], ['W', -0.2, 18.8, 6.3, 6.55, 2.2, 2.3, COAL], ...many(10, (k) => ['W', k * 2, 0.08 + k * 2, 6.2, 6.4, 0, 2.25, COAL]), ['S', -0.2, 16.3, 6.4, 6.52, 0, 1.5, 0x4a5356],
    ['W', 1, 4, 3.8, 4.6, 0, 0.2, RED], ['W', 13.6, 16.8, 3.8, 4.6, 0, 0.2, RED],
    ...[7, 8.7, 10.4].map((u) => ['W', u - 0.12, u + 0.12, 0, 4.6, 0.05, 0.15, COAL]),
    // deep windows: what frames them stands before the panes
    ...columns.flatMap((m) => [0, 1, 2].flatMap((k) => { const y = G4 + k * F4; return [['W', m - 0.78, m - 0.62, y + 0.5, y + 2.35, 0, 0.1, 0xd0cfcd], ['W', m + 0.62, m + 0.78, y + 0.5, y + 2.35, 0, 0.1, 0xd0cfcd], ['W', m - 0.78, m + 0.78, y + 2.3, y + 2.42, 0, 0.12, 0xd0cfcd], ['W', m - 0.78, m + 0.78, y + 0.4, y + 0.52, 0, 0.16, 0xd0cfcd]]; })),
    ['W', 5.3, 12.1, G4 + F4 + 0.1, G4 + F4 + 0.3, 0, 1, 0xd0cfcd], ...[5.8, 7.5, 9.9, 11.5].map((u) => ['W', u - 0.12, u + 0.12, G4 + F4 - 0.3, G4 + F4 + 0.1, 0, 0.7, 0xd0cfcd]),
    ['W', -0.6, 18.6, T4, T4 + 0.2, -0.2, 0.75, 0x8f9091], ['S', -0.6, 16.5, T4, T4 + 0.2, -0.2, 0.75, 0x8f9091],
  ],
  rails: [['W', 5.35, 12.05, G4 + F4 + 0.3, 0.95, 0.95, 'ornate', 0x2f4038], ...[6.3, 11.1].map((m) => ['W', m - 0.75, m + 0.75, G4 + 2 * F4 + 0.35, 0.75, 0.3, 'ornate', 0x2f4038])],
  boards: [
    ...columns.flatMap((m) => [0, 1, 2].map((k) => ['W', m - 0.62, m + 0.62, G4 + k * F4 + 0.5, G4 + k * F4 + 2.32, 0.05, 'pane'])), ...aside.flatMap((m) => [0, 1, 2].map((k) => ['S', m - 0.62, m + 0.62, G4 + k * F4 + 0.5, G4 + k * F4 + 2.32, 0.05, 'pane'])),
    ['W', 3.25, 4.75, 7.5, T4 - 0.5, 0.14, 'banner'], ['W', 12.6, 14.1, 7.5, T4 - 0.5, 0.14, 'banner'], ['W', 6, 11.4, G4 + F4 + 0.35, G4 + F4 + 1.45, 1, 'squares', 0.05], ['W', 1.05, 3.95, 3.85, 4.55, 0.22, 'sign', 0.2], ['W', 13.65, 16.75, 3.85, 4.55, 0.22, 'sign', 0.2],
  ],
  pictures: {
    pane: [80, 116, (g, w, h) => { ground(g, w, h, '#6b7571'); for (const x of [4, w / 2 + 2]) for (const [y, t] of [[4, 0.28], [0.34 * h, 0.62]]) { const f = g.createLinearGradient(0, y, w, h); f.addColorStop(0, '#8b9696'), f.addColorStop(1, '#3c4646'), (g.fillStyle = f), g.fillRect(x, y, w / 2 - 6, h * t); } }],
    banner: [70, 340, banner], sign: [220, 52, letters('#b23a40', 'ORCHESTRA', '#f0e6e4', 'plain', 0.6)],
    squares: [330, 68, (g, w, h) => { ground(g, w, h, '#9b9c9b'); ['#c23a3f', '#d9793a', '#6a4a86', '#7ea63e'].forEach((col, k) => { const x = w * (0.01 + k * 0.25); box(g, col, x, 2, w * 0.23, h - 4), (g.fillStyle = '#eee9e4'), g.beginPath(), g.ellipse(x + w * 0.115, h * 0.5, 15, 19, k * 0.5, 0, 7), g.fill(); }); }],
  },
  glows: [['W', 8.8, 1.6, 4.4, 2.8, 2.4, 2], ['W', 2.5, 1.4, 2.4, 2, 1.7, 1.4]],
};

// ---------------------------------------------------------------- to the west
// --- the narrow white tower, bands of glass between white sheets ---
const G5 = 5.8, FH = 3.05, SHEET = 0xe3e5e5, T5 = G5 + 7 * FH;
const tower = {
  name: 'iroon-polytechniou-noufara tower', at: AT, seed: 9430, style: 2, levels: 8, gf: G5, fh: FH, back: 0, first: 99, paint: SHEET,
  ring: corners([-7838, 3775.4, 0], [-7853.1, 3764.9, 2], [-7847.8, 3757.2, 0], [-7832.6, 3767.7, 1]), frames: { E: { wall: 3 }, S: { wall: 0 } }, storeys: { 3: [[9.4, 'blind']] },
  plain: [['E', 0, null, -0.8, G5, 0, 0x8f9496], ['S', 0, null, 8, T5, 0.02, 0xd6b9a9, 0.4]],
  panes: [['E', 0.6, 5.7, 0, 2.7, 0.04, BIG, CLOTHES, 3], ...entrance('E', 6.5, 8.6, 3.2, { wood: 0x5c6163, jamb: 0xc6cacb, glass: 0.05 }).panes],
  boxes: [
    ...entrance('E', 6.5, 8.6, 3.2, { wood: 0x5c6163, jamb: 0xc6cacb, glass: 0.05 }).boxes, ['E', 0, 9.4, 3.35, G5 - 0.1, 0, 0.35, 0x8b9092], ['E', 0, 0.45, -0.8, 3.35, 0, 0.35, SHEET], ['E', 5.85, 6.3, -0.8, 3.35, 0, 0.35, SHEET], ['E', 8.95, 9.4, -0.8, 3.35, 0, 0.35, SHEET],
    ['E', 0, 0.3, G5, T5 + 0.6, 0, 0.3, SHEET], ['E', 9.1, 9.4, G5, T5 + 0.6, 0, 0.3, SHEET], ['E', 0, 9.4, T5 - 0.1, T5 + 0.6, 0, 0.3, SHEET], ...many(5, (k) => ['E', 1.72 + k * 1.47, 1.8 + k * 1.47, G5, T5, 0, 0.22, 0x9aa0a2]),
  ],
  boards: [...many(7, (k) => ['E', 0.3, 9.1, G5 + k * FH + 0.95, G5 + k * FH + 2.5, 0.05, k % 2 ? 'glassA' : 'glassB', 0.01]), ['E', 0.6, 5.8, 3.4, 4.05, 0.38, 'mother', 0.15], ['E', 1, 5.4, 4.2, 5.6, 0.38, 'marks', 0.05]],
  pictures: {
    ...Object.fromEntries([['glassA', 3], ['glassB', 5]].map(([name, s]) => [name, [440, 78, (g, w, h) => { ground(g, w, h, '#c9cdce'); for (let k = 0; k < 12; k++) { const f = g.createLinearGradient((k * w) / 12, 0, ((k + 1) * w) / 12, h), pale = (k * s) % 7 < 2; f.addColorStop(0, pale ? '#b9c2c4' : '#6d7f89'), f.addColorStop(1, pale ? '#959fa2' : '#37454d'), (g.fillStyle = f), g.fillRect((k * w) / 12 + 2, 3, w / 12 - 4, h - 6); } }]])),
    mother: [300, 38, letters('#8b9092', 'mothercare', '#eceeee', 'plain', 0.8)],
    marks: [260, 83, (g, w, h) => { ground(g, w, h, '#8b9092'); for (const x of [0.02, 0.52]) box(g, '#7b8083', w * x, 3, w * 0.45, h - 6); says(g, 'm', w * 0.24, h * 0.46, w * 0.3, 'plain', h * 0.8, '#f0f1f1', 800); (g.fillStyle = '#f0f1f1'), g.beginPath(), g.moveTo(w * 0.745, h * 0.12), g.lineTo(w * 0.86, h * 0.74), g.lineTo(w * 0.63, h * 0.74), g.fill(); }],
  },
  street: [['mulberry', 'E', 3, 3.4, 0.7]], hedges: [['E', 4.6, 8.6, 3.1, 1.1]], glows: [['E', 3.2, 1.3, 3.2, 2.3, 2.1, 1.8]],
};

// --- the low pink house under its tiles ---
const G6 = 4.3, F6 = 3.8, PINK = 0xd9a5a2;
const low = {
  name: 'iroon-polytechniou-noufara low', at: AT, seed: 9431, style: 2, levels: 2, gf: G6, fh: F6, back: 0, first: 99, paint: PINK, worn: 0.2,
  ring: corners([-7851.7, 3765.8, 0], [-7838, 3775.4, 1], [-7843.2, 3782.9, 0], [-7856.9, 3773.4, 2]), frames: { E: { wall: 1 } }, storeys: { 1: [[9.13, 'blind']] },
  plain: [['E', 0, null, -0.8, G6, 0, 0xc6bdb6]],
  boxes: [
    ['E', 0, 9.13, G6 - 0.1, G6 + 0.1, 0, 0.14, 0xe0d9d2], ...[2.6, 6.5].flatMap((m) => [['E', m - 0.85, m - 0.62, G6 + 0.1, G6 + 2.75, 0, 0.1, 0xe6dfd8], ['E', m + 0.62, m + 0.85, G6 + 0.1, G6 + 2.75, 0, 0.1, 0xe6dfd8], ['E', m - 0.85, m + 0.85, G6 + 2.75, G6 + 2.95, 0, 0.14, 0xe6dfd8], ['E', m - 1.1, m + 1.1, G6 + 0.02, G6 + 0.16, 0, 0.6, 0xe0d9d2]]),
    ['E', -0.1, 9.23, G6 + F6 - 0.3, G6 + F6 - 0.05, 0, 0.3, 0xe6dfd8], ['E', -0.1, 9.23, G6 + F6 - 0.05, G6 + F6 + 0.1, -0.3, 0.55, 0x9c5740], ...many(23, (k) => ['E', k * 0.4, 0.2 + k * 0.4, G6 + F6 + 0.1, G6 + F6 + 0.2, -0.3, 0.6, 0xb06a4e]),
  ],
  rails: [2.6, 6.5].map((m) => ['E', m - 1.05, m + 1.05, G6 + 0.16, 0.95, 0.56, 'bars', 0x4a4745]),
  boards: [...[2.6, 6.5].map((m) => ['E', m - 0.62, m + 0.62, G6 + 0.12, G6 + 2.75, 0.05, 'shut']), ['E', 0.5, 4.2, 0, 3, 0.05, 'roller'], ['E', 4.9, 8.6, 0, 3, 0.05, 'roller'], ['E', 0.7, 8.5, 3.2, 3.95, 0.05, 'ivana', 0.03]],
  pictures: { shut: [78, 165, shutters('#8f8580', '#645b57')], roller: [150, 122, slats('#8a8582', '#6a6562')], ivana: [420, 40, letters('#c6bdb6', 'IVANA CAPPUCCINI', '#3f3c3b', 'plain', 0.72)] },
  street: [['mulberry', 'E', 4.4, 3.4, 0.8]],
};

// --- flats with two rows of balconies on the corner ---
const G7 = 6, SAND = 0xc9b2a6;
const flats = {
  name: 'iroon-polytechniou-noufara flats', at: AT, seed: 9432, style: 0, levels: 7, gf: G7, fh: FH, back: 1, first: 1, paint: SAND, worn: 0.35, flats: { rail: 'bars', iron: 0xd3cfc8, cloth: 0x2f5a49 },
  ring: corners([-7854.8, 3799.5, 1], [-7870, 3789, 0], [-7862.1, 3777.7, 2], [-7860.6, 3778.7, 2], [-7856.9, 3773.4, 0], [-7843.2, 3782.9, 1]), frames: { E: { wall: 5 }, S: { wall: 0 } }, storeys: { 0: [[18.47, 'flats']], 5: [[3.6, 'blind'], [10.6, 'flats'], [14, 'blind'], [19.6, 'flats'], [20.25, 'blind']] },
  plain: [['E', 0, null, -0.8, G7, 0, 0x3b3c40], ['S', 0, null, -0.8, G7, 0, 0xc9c8c3]],
  panes: [['E', 4.6, 9.8, 0, 3.1, 0.04, BIG, SMALL, 3], ['E', 14.2, 19.6, 0, 3.1, 0.04, BIG, CLOTHES, 3], ['E', 14.2, 19.6, 4.2, 5.5, 0.04, BIG, OFFICE, 3], ['E', 0.4, 9.8, 4.3, 5.5, 0.04, BIG, OFFICE, 5], ['E', 10.6, 13.6, 4.2, 5.4, 0.04, BIG, OFFICE, 2], ['S', 10, 17.6, 4.3, 5.5, 0.04, BIG, OFFICE, 4]],
  boxes: [...[3.6, 14].map((u) => ['E', u, u + (u < 5 ? 7 : 5.6), G7 - 0.32, G7 - 0.02, 0, 1.36, 0xd3cac2]), ['E', 0, 4.3, -0.8, 4.1, 0, 0.12, 0xdad8d2], ['E', 4.3, 4.6, -0.8, G7 - 0.3, 0, 0.2, 0x232427], ['E', 10, 10.4, -0.8, G7 - 0.3, 0, 0.2, 0x9b8d80], ['E', 13.8, 14.2, -0.8, G7 - 0.3, 0, 0.2, 0x4d4e52], ['E', 4.6, 9.9, 3.15, 4.1, 0, 0.25, 0x232427], ...many(6, (k) => ['E', 11.1, 13.3, G7 + k * FH + 0.75, G7 + k * FH + 0.88, 0, 0.12, 0xb9a296])],
  boards: [...many(6, (k) => ['E', 11.25, 13.15, G7 + k * FH + 0.88, G7 + k * FH + 2.3, 0.05, k % 3 ? 'blind' : 'half']), ['E', 0.3, 4.1, 0, 3.9, 0.14, 'paper'], ['E', 10.5, 13.7, 0, 3.6, 0.05, 'paper'], ['E', 5, 9.5, 3.25, 4, 0.28, 'onelty', 0.1], ['E', 14.4, 19.5, 3.2, 4.1, 0.1, 'sugar', 0.35]],
  pictures: {
    blind: [110, 82, slats('#b3a298', '#97877d')], half: [110, 82, (g, w, h) => { ground(g, w, h, '#39424a'), slats('#b3a298', '#97877d')(g, w, h * 0.45); }],
    paper: [160, 160, (g, w, h) => { ground(g, w, h, '#c4bfb4'); for (const x of [0.25, 0.5, 0.75]) box(g, '#8f8a80', w * x, 0, 3, h); box(g, '#e6e3da', w * 0.32, h * 0.3, w * 0.12, h * 0.16), box(g, '#dfd9c4', w * 0.8, h * 0.36, w * 0.13, h * 0.12); }],
    onelty: [260, 44, letters('#232427', 'ONELTY', '#e6e4e0', 'plain', 0.6, 0.6)], sugar: [310, 55, (g, w, h) => { ground(g, w, h, '#3b3c40'), says(g, 'Sugarfree', w * 0.5, h * 0.54, w * 0.86, 'slab', h * 0.78, '#e23a86', 800); }],
  },
  hedges: [['E', 3, 9.4, 3.3, 1.1], ['E', 11, 17.6, 3.3, 1.1]], street: [['mulberry', 'E', 2, 3.4, 0.65], ['mulberry', 'E', 18.8, 3.4, 0.7]], glows: [['E', 17, 1.4, 3.4, 2.7, 2, 2.1], ['E', 7.2, 1.3, 2.8, 2.1, 2, 1.8]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-14_42': { 4323: hotel, 4332: rose, 4334: canopy, 4325: orchestra, 9430: tower, 9431: low, 9432: flats } };
