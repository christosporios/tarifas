// Εθνικής Αμύνης and Αλεξάνδρου Σβώλου, measured on panoramas of 11 August 2026, a Tuesday (mapillary 1685917002498353, 879203255009179, 1050977760964311, 1571950340991077, 2274510420155375, 2470478120101007, 1386237693630448), and of 4 and 5 May 2026 (1300024628989136, 1530631995408636, 1341514014549790, 1505849670953162).
// The road works of August, with their orange nets, are not part of the corner.
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [980, 287], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Letters that the photographs do not let one read. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };

// ---- ΘΑΛΑΣΣΑ under its striped awning, with the blue drum at the corner, and the pharmacy
const SUN = 0xe6d3ab, NAVY = 0x23408c, G = 4.3, WL = 21.27, SL = 16.68;
const way = entrance('W', 2.6, 4.2, 2.9, { wood: 0x8a5a2e, leaves: 2, glass: 0.75, light: 0.5, jamb: 0xb9b2a4 });
/** The balconies of the storeys, cream with irons in curls; own ones, because the game would give a house of this number bare bricks. */
const yS = (k) => G + 3.05 * k, SEA = [['W', 8.4, WL + 1.2, 1.2], ['S', -1.2, 11.6, 1.2], ['W', 0.6, 6.4, 1.1], ['S', 13, SL - 0.3, 1.1]], SEE = [['W', 2.2, 1.1], ['W', 4.8, 1.3], ['W', 10.4, 1.3], ['W', 13.8, 1.1], ['W', 17.6, 1.4], ['S', 2.4, 1.2], ['S', 6, 1.4], ['S', 9.6, 1.2], ['S', 14.7, 1.3]];
const sea = {
  name: 'amynis-svolou thalassa', at: AT, seed: 29489, levels: 8, gf: G, fh: 3.05, back: 1, first: 1, paint: SUN, worn: 0.15, slab: [0.24, 0xefe2c4], flats: { rail: 'ornate', iron: 0x8a6a4e, cloth: 0x3f7a64 },
  ring: [[23.8, 8.1, 1], [10.3, -1.7, 1], [22.4, -19.2, 0], [36.2, -9.9, 0]], frames: { S: { wall: 0 }, W: { wall: 1 } }, storeys: { 0: [[SL, 'blind']], 1: [[WL, 'blind']] },
  plain: [['W', 0, null, -0.8, G, 0, 0xd9c8a4, 0.1], ['S', 0, null, -0.8, G, 0, 0xd9c8a4, 0.1]],
  panes: [
    ...way.panes, ['W', 5.5, 9.2, 0.3, 2.75, 0.06, BIG, CAFE, 2], ['W', 10.3, 14.4, 0, 2.75, 0.06, BIG, CAFE, 3], ['W', 15.5, 19.5, 0.3, 2.75, 0.06, BIG, CAFE, 2],
    ['S', 1.4, 3.4, 0.3, 2.75, 0.06, BIG, CAFE, 1], ['S', 4, 5.9, 0, 2.75, 0.06, BIG, CAFE, 2], ['S', 8.8, 10.8, 0.4, 2.7, 0.06, BIG, PHARMACY, 1], ['S', 11, 12.8, 0, 2.7, 0.06, BIG, PHARMACY, 2], ['S', 13.4, 16.3, 0.1, 2.7, 0.06, BIG, SMALL, 2],
    ...up(7, (k) => SEE.map(([f, u, w]) => [f, u - w / 2, u + w / 2, yS(k) + 0.1, yS(k) + 2.35, 0.05, BIG, OFFICE, 2, k + 1])),
  ],
  boxes: [
    ...way.boxes, ['W', 0, 0.4, -0.4, 4.1, 0, 0.3, 0xb9b2a4], ['W', 4.3, 4.8, -0.4, 4.1, 0, 0.3, 0xb9b2a4], ['W', 0.4, 4.3, 3.2, 4.1, 0, 0.15, 0xcfc6b4],
    ...[[4.85, 5.4], [14.7, 15.4]].map(([a, z]) => ['W', a, z, -0.4, 2.9, 0, 0.18, NAVY]), ['W', 9.3, 10.2, -0.4, 2.9, 0, 0.2, 0xe6d8b6], ['W', 19.7, WL + 0.2, -0.4, 2.9, 0, 0.2, 0xe6d8b6], ['S', -0.2, 1.1, -0.4, 2.9, 0, 0.2, 0xe6d8b6], ['S', 3.5, 3.9, -0.4, 2.9, 0, 0.18, NAVY], ['S', 7.7, 8.5, -0.4, 4.1, 0, 0.25, NAVY],
    ['W', 4.85, WL, 3, 4.15, 0, 0.45, 0x4a3038], ['S', 0, 7.7, 3, 4.15, 0, 0.45, 0x4a3038],
    ...up(8, (k) => SEA.map(([f, a, z, o]) => [f, a, z, yS(k) - 0.14, yS(k) + 0.1, 0, o, 0xf0e4c8])), ...[['W', 0, WL + 0.1], ['S', -0.1, SL]].map(([f, a, z]) => [f, a, z, yS(7) + 0.1, yS(7) + 0.8, -0.2, 0.05, 0xefe2c4]),
    // brown shutters, open, half down or shut
    ...up(7, (k) => SEE.flatMap(([f, u, w], i) => { const m = (k * 5 + i * 3) % 4, y = yS(k), B = 0x8a5a48; return m === 0 ? [[f, u - w / 2, u + w / 2, y + 0.1, y + 2.35, 0.05, 0.1, B]] : m === 1 ? [[f, u - w / 2, u + w / 2, y + 1.3, y + 2.35, 0.05, 0.1, B]] : [[f, u - w / 2 - 0.5, u - w / 2, y + 0.1, y + 2.35, 0, 0.07, B], [f, u + w / 2, u + w / 2 + 0.5, y + 0.1, y + 2.35, 0, 0.07, B]]; })),
    ['S', 8.5, 13, 2.75, 3.8, 0, 0.3, 0x2c4a40], ['S', 13, 13.35, -0.4, 4.1, 0, 0.2, 0xcfc2a4], ['S', 13.35, SL, 2.75, 3.6, 0, 0.2, 0x6a6258],
  ],
  // the drum hangs before the corner, in rings that grow smaller downwards
  rounds: up(4, (k) => [['W', WL + 0.05, 0.05, 1.45 - k * 0.12, 3.95 - k * 0.3, 4.2 - k * 0.3, k % 2 ? 0x1c3478 : 0x2f55b0]]),
  rails: up(7, (k) => SEA.map(([f, a, z, o]) => [f, a, z, yS(k) + 0.1, 0.9, o - 0.04, 'ornate', 0x7a5c46])),
  cloths: [...[['W', 1, 6, 2], ['S', 13.2, 16, 1], ['W', 1, 6, 4], ['S', 1, 5, 3]].map(([f, a, z, k]) => [f, a, z, yS(k + 1) - 0.2, 1.2, 0.7, 0x3f8a68]), ['W', 4.8, 19.9, 3.05, 1.2, 0.35, 0xdfe3ea, 0.22], ['S', 1.2, 7.7, 3.05, 1.2, 0.35, 0xdfe3ea, 0.22]],
  boards: [
    ['W', 5, 12.4, 3.1, 4.08, 0.48, 'plank', 0.15], ['W', 12.4, 19.8, 3.1, 4.08, 0.48, 'thalassa', 0.6], ['S', 1.3, 7.6, 3.1, 4.08, 0.48, 'thalassa', 0.6], ['W', 4.8, 19.9, 2.72, 3.05, 1, 'stripe', 0, 'cloth'], ['S', 1.2, 7.7, 2.72, 3.05, 1, 'stripe', 0, 'cloth'],
    ['W', 5.6, 9.1, 0.35, 1.2, 0.1, 'plates', 0.2], ['W', 5.6, 9.1, 1.95, 2.7, 0.1, 'yellow', 0.3], ['S', 8.7, 12.9, 2.85, 3.7, 0.33, 'pharmacy', 1], ['S', 8.5, 9.2, 3.9, 4.6, 0.9, 'cross', 1.6], ['S', 13.6, 16.2, 2.85, 3.5, 0.23, 'dim', 0.2],
  ],
  pictures: {
    plank: [480, 64, (g, w, h) => { ground(g, w, h, '#4e333d'); for (let k = 0; k < 9; k++) (g.fillStyle = ['#6a4650', '#3f2932', '#7a5560'][k % 3]), g.fillRect(((k * 137) % 400) - 40, k * 7, 190, 5); }],
    thalassa: [560, 74, (g, w, h) => { ground(g, w, h, '#4e333d'); for (let k = 0; k < 9; k++) (g.fillStyle = ['#6a4650', '#3f2932', '#7a5560'][k % 3]), g.fillRect(((k * 137) % 460) - 40, k * 8, 220, 5); says(g, 'ΘΑΛΑΣΣΑ', w * 0.46, h * 0.54, w * 0.56, 'didot', 56, '#e3cdb0'), (g.strokeStyle = '#e3cdb0'), (g.lineWidth = 3), g.beginPath(), g.ellipse(w * 0.87, h / 2, 26, 11, 0, 0, 7), g.moveTo(w * 0.87 + 24, h / 2), g.lineTo(w * 0.87 + 40, h / 2 - 11), g.lineTo(w * 0.87 + 40, h / 2 + 11), g.closePath(), g.stroke(); }],
    stripe: [600, 26, (g, w, h) => { ground(g, w, h, '#e6e8ec'), (g.fillStyle = '#2a4590'); for (let k = 0; k < 40; k++) g.fillRect(k * 15, 0, 7.5, h); }],
    plates: [300, 74, (g, w, h) => { ground(g, w, h, '#e8c23a'), (g.fillStyle = '#f3efe4'), g.fillRect(0, 0, w, 12); for (let k = 0; k < 5; k++) (g.fillStyle = '#f3efe4'), g.beginPath(), g.ellipse(34 + k * 58, 44, 25, 19, 0, 0, 7), g.fill(), (g.fillStyle = ['#c8702c', '#a9402c', '#d99a3a'][k % 3]), g.beginPath(), g.ellipse(34 + k * 58, 44, 16, 11, 0.4, 0, 7), g.fill(); }],
    yellow: [300, 64, (g, w, h) => { ground(g, w, h, '#e8c23a'), (g.fillStyle = '#22408c'), g.beginPath(), g.arc(32, 32, 22, 0, 7), g.fill(); for (let k = 0; k < 9; k++) g.fillRect(74 + k * 23, 14, 16, 14); (g.fillStyle = '#5a5140'); for (let k = 0; k < 11; k++) g.fillRect(74 + k * 19, 42, 13, 7); }],
    pharmacy: plate(420, 86, '#2c4a40', [['ΦΑΡΜΑΚΕΙΟ', 0.52, 'wide', 54, '#dff0e2']]), dim: glare('#6a6258', '#c9c0ae'),
    cross: [70, 70, (g, w, h) => { ground(g, w, h, '#0c1a12'), (g.fillStyle = '#35e07a'), g.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.84), g.fillRect(w * 0.08, h * 0.36, w * 0.84, h * 0.28); }],
  },
  glows: [['W', 7.3, 1.4, 3.6, 2.6, 2.1, 1.3], ['W', 12.3, 1.4, 4, 2.6, 2.3, 1.6], ['W', 17.5, 1.4, 3.6, 2.6, 2.1, 1.3], ['S', 3.6, 1.4, 4, 2.6, 2.2, 1.4], ['S', 10.8, 1.4, 3.6, 2.4, 2.5, 2.1]],
};

// ---- ΔΟΜΗ, pens and paper
const DL = 5.96;
const domi = {
  name: 'amynis-svolou domi', at: AT, seed: 29490, levels: 8, gf: 4.3, fh: 3.05, back: 0, first: 1, paint: 0xe3cf9a, worn: 0.35, slab: [0.24, 0xe6dcc4], flats: { rail: 'ornate', iron: 0x8a8274, cloth: 0x2f8a62 },
  ring: [[22.4, -19.2, 1], [25.8, -24.1, 0], [37.7, -16.2, 2], [34.3, -11.1, 0]], frames: { W: { wall: 0 } }, storeys: { 0: [[0.7, 'blind'], [DL, 'flats']] },
  plain: [['W', 0, null, -0.8, 4.3, 0, 0xc9cac2, 0.2]],
  panes: [['W', 1.1, 3.2, 0.45, 2.6, 0.06, BIG, SMALL, 1], ['W', 3.4, 4.5, 0, 2.4, 0.06, BIG, SMALL, 1], ['W', 4.95, DL, 0.4, 2.65, 0.06, BIG, SMALL, 1]],
  boxes: [
    ...[[1.02, 1.1, 0.4], [3.2, 3.4, -0.1], [4.5, 4.58, -0.1], [4.87, 4.95, 0.35]].map(([a, z, y]) => ['W', a, z, y, 2.7, 0, 0.12, 0x241f1c]), ['W', 1.02, 4.58, 2.6, 2.7, 0, 0.12, 0x241f1c], ['W', 4.87, DL, 2.65, 2.73, 0, 0.12, 0x241f1c], ['W', 0, DL, 3.95, 4.2, 0, 1.2, 0xdcd5c4], ['W', 3.4, 4.5, 2.05, 2.15, 0.06, 0.12, 0x241f1c],
  ],
  cloths: [['W', 2.2, DL, 3.95, 0.9, 0.35, 0x9b988f, 0.42]],
  boards: [
    ['W', 2.75, 5.5, 2.78, 3.28, 0.06, 'domi'], ['W', 3, 5.9, 3.22, 3.6, 0.94, 'desk'], ['W', 0.25, 0.9, 1.95, 2.6, 0.06, 'disc'], ['W', 1.5, 2.7, 1.1, 1.85, 0.12, 'pens', 0.2], ['W', 1.12, 3.18, 0.45, 0.95, 0.1, 'goods', 0.15], ['W', 4.97, DL, 0.42, 1.5, 0.1, 'goods', 0.15], ['W', 4.62, 4.84, 1.3, 2, 0.05, 'note'],
  ],
  pictures: {
    domi: plate(290, 54, '#c9cac2', [['ΔΟΜΗ', 0.54, 'wide', 52, '#5d564c']]), desk: plate(330, 44, '#8f8c84', [['ΟΡΓΑΝΩΣΗ ΓΡΑΦΕΙΟΥ', 0.54, 'round', 28, '#26241f']]),
    disc: [80, 80, (g, w, h) => { ground(g, w, h, '#c9cac2'), (g.fillStyle = '#262a4a'), g.beginPath(), g.arc(40, 40, 38, 0, 7), g.fill(), (g.strokeStyle = '#e6e6ea'), (g.lineWidth = 3), g.beginPath(), g.arc(40, 40, 32, 0, 7), g.stroke(), says(g, 'KA', 24, 34, 24, 'fat', 19, '#e6e6ea'), says(g, 'WE', 56, 34, 24, 'fat', 19, '#e6e6ea'), says(g, 'CO', 40, 58, 28, 'fat', 18, '#e6e6ea'); }],
    pens: [150, 94, (g, w, h) => { ground(g, w, h, '#a3a5a6'), (g.strokeStyle = '#26282a'), (g.lineWidth = 8), g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(75 + 17 * Math.cos(k * 1.047), 34 + 17 * Math.sin(k * 1.047)); g.stroke(), says(g, 'MONTBLANC', 75, 76, 130, 'didot', 18, '#26282a'); }],
    goods: [220, 80, (g, w, h) => { ground(g, w, h, '#2b2420'); for (let k = 0; k < 22; k++) (g.fillStyle = ['#c8483c', '#e0d2b4', '#3f7aa0', '#d9a83a', '#7a9a5a', '#efe9dc'][(k * 5) % 6]), g.fillRect((k % 11) * 20 + 2, 8 + Math.floor(k / 11) * 36 + (k % 3) * 4, 15, 30 - (k % 3) * 4); }],
    note: [30, 80, (g, w, h) => { ground(g, w, h, '#dcdcd6'), (g.fillStyle = '#c8483c'), g.fillRect(3, 4, 24, 24), (g.fillStyle = '#7f8a94'); for (let k = 0; k < 4; k++) g.fillRect(4, 36 + k * 10, 20, 4); }],
  },
  street: [['clear', 'W', 3.4, 2.4, 1.6, 'tree']],
  glows: [['W', 2.2, 1.4, 2.4, 2.4, 2.2, 1.5], ['W', 4.8, 1.4, 2.4, 2.4, 2.2, 1.5]],
};

// ---- the pale flats of the south corner: a red shop, awnings, a café in black
const PALE = 0xeee7d6, RED = 0xb5301f, EL = 21.09, W3 = 26.02, G3 = 4.2;
const hall = entrance('W', 21.6, 23.2, 2.9, { wood: 0x6a4a34, leaves: 2, glass: 0.1, light: 0.5, jamb: 0xd9d2c0 });
const pale = {
  name: 'amynis-svolou pale', at: AT, seed: 13098, levels: 8, gf: G3, fh: 3.05, back: 1, first: 1, paint: PALE, worn: 0.1, slab: [0.22, 0xf2ede0], flats: { rail: 'bars', iron: 0xa9a59a, cloth: 0xcabfa6 },
  ring: [[6.5, 45.5, 1], [-12.7, 31.6, 1], [2.1, 10.2, 1], [19.3, 22.4, 0]], frames: { W: { wall: 1 }, E: { wall: 2 } }, storeys: { 1: [[5, 'flats'], [9.2, 'blind'], [15, 'flats'], [18, 'blind'], [W3, 'flats']], 2: [[6, 'flats'], [12.4, 'flats'], [15.6, 'blind'], [EL, 'flats']] },
  plain: [['W', 0, null, -0.8, G3, 0, 0xd8d0be, 0.2], ['E', 0, null, -0.8, G3, 0, 0xd8c79e, 0.1]],
  panes: [
    ...hall.panes, ['W', 0.5, 2.3, 0.1, 2.75, 0.08, BIG, CAFE, 1], ['W', 2.9, 6.8, 0.1, 2.75, 0.08, BIG, CAFE, 3], ['W', 7.4, 11.2, 0.1, 2.75, 0.06, BIG, CAFE, 3], ['W', 11.8, 15.4, 0.1, 2.75, 0.06, BIG, CAFE, 2], ['W', 17, 20.6, 1, 2.75, 0.06, BIG, CAFE, 2], ['W', 23.8, 25.7, 0.1, 2.75, 0.06, BIG, SMALL, 1],
    ['E', 1.4, 7.6, 0.1, 2.9, 0.06, BIG, CAFE, 4], ['E', 8.4, 15.1, 0.1, 2.9, 0.06, BIG, CAFE, 4], ['E', 17.4, 20.6, 0.1, 2.75, 0.08, BIG, CAFE, 2],
    // windows with wooden shutters in the parts without balconies
    ...up(6, (k) => [['W', 6.4, 7.6, G3 + 3.05 * k + 0.9, G3 + 3.05 * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['W', 15.9, 17.1, G3 + 3.05 * k + 0.9, G3 + 3.05 * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['E', 13.4, 14.6, G3 + 3.05 * k + 0.9, G3 + 3.05 * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ...hall.boxes, ...up(6, (k) => [['W', 6.4, 15.9], ['W', 15.9, 6.4], ['E', 13.4, 13.4]].filter(([, , n]) => (k * 3 + n * 10) % 4 > 0.5).map(([f, u]) => [f, u, u + 1.2, G3 + 3.05 * k + 0.9, G3 + 3.05 * k + 2.4, 0.05, 0.1, k % 2 ? 0xa3805a : 0x9a7552])),
    ['W', -0.05, 2.6, 2.75, 3.75, 0, 0.35, RED], ['W', 0, 0.45, -0.4, 2.75, 0, 0.2, RED], ['W', 2.4, 2.8, -0.4, 2.75, 0, 0.2, 0x4a3a30], ['E', 16.7, EL + 0.05, 2.75, 3.75, 0, 0.35, RED], ['E', 20.7, EL, -0.4, 2.75, 0, 0.2, RED], ['E', 16.7, 17.3, -0.4, 2.75, 0, 0.2, RED],
    ['W', 6.9, 15.8, 2.75, 3.7, 0, 0.3, 0x211f1f], ...[7.05, 11.3, 15.5].map((u) => ['W', u, u + 0.35, -0.4, 2.75, 0, 0.25, 0x2a2726]), ['W', 16.5, 21.2, 2.75, 3.7, 0, 0.3, 0x1c1b1c], ['W', 16.6, 17, -0.4, 2.75, 0, 0.2, 0x3a3633], ['W', 17, 20.6, -0.2, 1, 0, 0.18, 0x4a4541], ['W', 20.6, 21, -0.4, 2.75, 0, 0.2, 0x3a3633], ['W', 0, W3, 3.8, 4.05, 0, 1.1, 0xe2dccd],
    ['E', 15.4, 16.6, -0.4, 3.7, 0, 0.12, 0xdcca9c], ['E', 0.9, 15.4, 2.95, 3.6, 0, 0.1, 0x2b2826], ...[0.95, 7.7, 15.15].map((u) => ['E', u, u + 0.3, -0.4, 2.95, 0, 0.18, 0x3a332c]), ...up(5, (k) => [['E', 2.4 + k * 3, 2.62 + k * 3, 2.45, 2.67, 0.7, 0.92, 0xffd9a0]]),
  ],
  cloths: [['W', 2.7, 7, 3.9, 2.4, 1, 0xe0d3a6, 0.25], ['W', 7.1, 15.6, 3.85, 1.9, 0.6, 0x2c2e33, 0.25], ['E', 0.9, 15.4, 3.95, 2.8, 0.85, 0x7c7d7a, 0.4]],
  boards: [
    ['W', 3.8, 5.9, 3.02, 3.72, 1.2, 'sun', 0, 'cloth'], ['E', 1.6, 6.4, 2.75, 3.05, 2.83, 'myth', 0.1], ['E', 8.6, 13.4, 2.75, 3.05, 2.83, 'myth', 0.1], ['E', 16.9, 18.1, 0.6, 2.7, 0.14, 'orange', 0.4], ['E', 19.6, 20.7, 0.6, 2.7, 0.14, 'orange', 0.4], ['W', 1.1, 2.3, 0.5, 2.6, 0.14, 'orange', 0.4], ['E', 17, 20.9, 2.95, 3.6, 0.38, 'red', 0.6], ['W', 0.1, 2.5, 2.95, 3.6, 0.38, 'red', 0.6],
    ['E', 15.7, 16.3, 1.5, 2.1, 0.15, 'plaque', 0.1], ['W', 17, 20.6, 0, 1, 0.2, 'spray'], ['W', 17.4, 20.2, 2.9, 3.55, 0.33, 'coffee', 0.6], ['W', 8.6, 11.4, 2.9, 3.5, 0.33, 'dark', 0.2],
  ],
  pictures: {
    sun: [170, 60, (g, w, h) => { ground(g, w, h, '#e0d3a6'), (g.fillStyle = '#d9c02c'), g.beginPath(), g.ellipse(w / 2, h / 2, 48, 25, 0, 0, 7), g.fill(), (g.fillStyle = '#a58a1c'); for (let k = 0; k < 6; k++) g.fillRect(w / 2 - 34 + k * 12, 24, 8, 12); }],
    myth: [560, 36, (g, w, h) => { ground(g, w, h, '#7c7d7a'), (g.fillStyle = '#c23a2c'), g.beginPath(), g.arc(20, 18, 9, 0, 7), g.fill(), says(g, 'Mythos', 78, 19, 90, 'tilt', 27, '#eceae2'), says(g, 'ΠΑΝΤΟΥ ΥΠΑΡΧΕΙ ΕΝΑΣ ΜΥΘΟΣ!', w * 0.7, 19, w * 0.5, 'round', 18, '#e2e0d8'); }],
    orange: [110, 200, (g, w, h) => { ground(g, w, h, '#d5642a'), (g.fillStyle = '#e8883a'), g.fillRect(8, 8, w - 16, h - 16), (g.fillStyle = '#f0d9b8'), g.beginPath(), g.ellipse(w / 2, 58, 34, 26, 0, 0, 7), g.fill(), (g.fillStyle = '#b8401e'), g.beginPath(), g.ellipse(w / 2, 58, 22, 14, 0.3, 0, 7), g.fill(); for (let k = 0; k < 4; k++) g.fillRect(20, 106 + k * 22, 70 - (k % 2) * 20, 11); }],
    red: glare('#b5301f', '#f0e2d2', 300), plaque: [60, 60, (g, w, h) => { ground(g, w, h, '#9a2c20'), (g.strokeStyle = '#e8d9b8'), (g.lineWidth = 3), g.strokeRect(8, 8, 44, 44), g.beginPath(), g.arc(30, 30, 13, 0, 7), g.stroke(); }],
    spray: [330, 92, (g, w, h) => { slats(g, 0, 0, w, h, '#8c8f90'), scrawl(g, 30, w - 90, h * 0.5, 44, '#3f7fa8', 13), scrawl(g, 26, w - 90, h * 0.55, 44, '#d9dcd0', 4), scrawl(g, 60, w - 150, h * 0.42, 34, '#c86a3a', 6); }],
    coffee: plate(270, 62, '#1c1b1c', [['Coffee', 0.52, 'didot', 42, '#e2ddd0']]), dark: glare('#211f1f', '#a8a39a', 280),
  },
  glows: [['W', 4.7, 1.4, 4, 2.6, 2.3, 1.5], ['W', 11.3, 1.4, 5, 2.6, 2, 1.1], ['W', 18.8, 1.5, 3, 2.6, 1.9, 1], ['E', 4.5, 1.6, 5, 2.7, 2.2, 1.3], ['E', 11.8, 1.6, 5, 2.7, 2.2, 1.3], ['E', 19, 1.4, 3, 2.6, 2.4, 1.8]],
};

// ---- the pale blue house with teal under its balconies, over iQ stores
const SKY = 0xa9bccc, TEAL = 0x2f5b63, CHALK = 0xeceae4, SL4 = 15.24, EL4 = 11.18, G4 = 4.4, H4 = 3.05, y4 = (k) => G4 + H4 * k;
const dark = entrance('E', 8.6, 10.4, 3, { wood: 0x2a2624, leaves: 2, glass: 0.05, light: 0.5, jamb: 0x4a4644 });
const iq = {
  name: 'amynis-svolou iq', at: AT, seed: 29444, levels: 7, gf: G4, fh: H4, back: 0, first: 9, paint: SKY, worn: 0.15,
  ring: [[-16.9, -21.7, 0], [-10.7, -30.5, 0], [1.9, -21.8, 1], [-4.6, -12.7, 1]], frames: { E: { wall: 2 }, S: { wall: 3 } }, storeys: { 2: [[EL4, 'blind']], 3: [[SL4, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, 0x35373b, 0], ['S', 0, null, -0.8, G4, 0, 0xd9d8d2, 0.2]],
  panes: [
    ...dark.panes, ['E', 0.7, 3.3, 0.05, 2.9, 0.06, BIG, SMALL, 2], ['E', 3.6, 7.6, 1.25, 2.9, 0.06, BIG, SMALL, 3], ['S', 12.9, 14.7, 0.05, 2.9, 0.06, BIG, SMALL, 1], ['S', 1, 7.6, 1.3, 2.9, 0.05, BIG, OFFICE, 4],
    ...up(6, (k) => [['E', 1.2, 2.8, y4(k) + 0.1, y4(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['E', 5.6, 8, y4(k) + 0.95, y4(k) + 2.35, 0.76, BIG, OFFICE, 4, k + 1], ['E', 9.3, 10.6, y4(k) + 0.1, y4(k) + 2.3, 0.05, BIG, OFFICE, 2, k + 1], ['S', 12, 13.6, y4(k) + 0.1, y4(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['S', 7.6, 9.6, y4(k) + 0.95, y4(k) + 2.35, 0.56, BIG, OFFICE, 3, k + 1], ['S', 2, 3.6, y4(k) + 0.1, y4(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ...dark.boxes, ['E', 0, 0.6, -0.4, G4, 0, 0.35, 0x4a4d52], ['S', SL4 - 0.5, SL4, -0.4, G4, 0, 0.35, 0x4a4d52], ['E', 7.7, 8.3, -0.4, G4, 0, 0.3, 0x55514d], ['E', 10.6, EL4, -0.4, G4, 0, 0.3, 0x55514d], ['E', 8.3, 10.7, 3.2, 3.5, 0, 0.9, 0x55514d], ['E', 0.6, 7.7, 2.95, 3.6, 0, 0.12, 0x232427],
    // yellow walls behind the balconies, bays with windows between them, everything white has an edge of teal below it
    ...up(6, (k) => [
      ['E', 0, 4.9, y4(k) + 0.1, y4(k) + 2.75, 0, 0.03, 0xe6cf86], ['S', 10.4, SL4, y4(k) + 0.1, y4(k) + 2.75, 0, 0.03, 0xe6cf86], ['E', 5, 8.6, y4(k) - 0.2, y4(k + 1) - 0.2, 0, 0.7, SKY], ['S', 7, 10.2, y4(k) - 0.2, y4(k + 1) - 0.2, 0, 0.5, SKY],
      ['E', 0, 5, y4(k) - 0.18, y4(k) + 0.12, 0, 1.4, CHALK], ['S', 10.2, SL4 + 1.35, y4(k) - 0.18, y4(k) + 0.12, 0, 1.4, CHALK], ['S', 0, 7, y4(k) - 0.18, y4(k) + 0.12, 0, 1.2, CHALK], ['E', 0, 5, y4(k) - 0.24, y4(k) - 0.18, 0, 1.36, TEAL], ['S', 10.2, SL4 + 1.31, y4(k) - 0.24, y4(k) - 0.18, 0, 1.36, TEAL], ['S', 0, 7, y4(k) - 0.24, y4(k) - 0.18, 0, 1.16, TEAL],
      ['E', 0, 5, y4(k) + 0.12, y4(k) + 0.55, 1.32, 1.4, CHALK], ['S', 10.2, SL4 + 1.35, y4(k) + 0.12, y4(k) + 0.55, 1.32, 1.4, CHALK], ['S', 0, 7, y4(k) + 0.12, y4(k) + 0.55, 1.12, 1.2, CHALK],
      ['E', 5.45, 8.15, y4(k) + 0.75, y4(k) + 0.95, 0.7, 0.85, CHALK], ['E', 5.45, 8.15, y4(k) + 2.35, y4(k) + 2.5, 0.7, 0.85, CHALK], ['S', 7.45, 9.75, y4(k) + 0.75, y4(k) + 0.95, 0.5, 0.65, CHALK], ['S', 7.45, 9.75, y4(k) + 2.35, y4(k) + 2.5, 0.5, 0.65, CHALK],
    ]),
    ['E', -0.3, EL4, y4(6) - 0.2, y4(6) + 0.5, 0, 0.9, CHALK], ['S', 0, SL4 + 0.3, y4(6) - 0.2, y4(6) + 0.5, 0, 0.9, CHALK], ['S', 0, 10, 3.3, 3.6, 0, 0.25, 0xeceae4], ['S', 0, 10, 0.95, 1.2, 0, 0.2, 0xeceae4], ...[0.2, 4.2, 8].map((u) => ['S', u, u + 0.5, -0.4, 3.3, 0, 0.18, 0xe6e4dd]),
    // umbrellas of the tables stand together like one roof
    ...[4, 7.4, 10.8].flatMap((u) => [['S', u, u + 3.1, 2.75, 2.85, 2, 5, 0x34363a], ['S', u + 0.7, u + 2.4, 2.85, 3, 2.7, 4.3, 0x34363a], ['S', u + 1.52, u + 1.58, -0.2, 2.8, 3.47, 3.53, 0x8a8c8e]]),
  ],
  // the small balconies at the end of the front are half-round
  rounds: up(6, (k) => [['E', 9.95, 0, 1.15, y4(k) - 0.18, y4(k) + 0.5, CHALK, -90, 90], ['E', 9.95, 0, 1.12, y4(k) - 0.24, y4(k) - 0.18, TEAL, -90, 90]]),
  rails: up(6, (k) => [['E', 0, 5, y4(k) + 0.55, 0.45, 1.36, 'bars', 0xdad8d2], ['S', 10.2, SL4 + 1.35, y4(k) + 0.55, 0.45, 1.36, 'bars', 0xdad8d2], ['S', 0, 7, y4(k) + 0.55, 0.45, 1.16, 'bars', 0xdad8d2]]),
  cloths: [['E', -0.6, 7.8, 4.1, 2.6, 1.15, 0x9aa7b0, 0.2]],
  boards: [['E', 3.6, 7.6, 0.1, 1.2, 0.08, 'faces', 0.4], ['E', 5.2, 7.5, 2.98, 3.55, 0.15, 'neon', 1.6], ['S', 13, 14.7, 2.98, 3.5, 0.05, 'neon', 1.2], ['S', 10.4, 12.7, 0.2, 3.2, 0.06, 'smart', 0.25], ['E', 2.2, 3.2, 0.4, 2.4, 0.09, 'red', 0.4]],
  pictures: {
    faces: [400, 110, (g, w, h) => { ground(g, w, h, '#b8301f'), (g.fillStyle = '#eeb79a'), (g.strokeStyle = '#1c1817'), (g.lineWidth = 5); for (let k = 0; k < 3; k++) { const x = 90 + k * 110; (g.fillStyle = '#e9e0d6'), g.beginPath(), g.ellipse(x, 60, 32, 36, 0, 0, 7), g.fill(), g.beginPath(), g.arc(x - 13, 54, 11, 0, 7), g.moveTo(x + 24, 54), g.arc(x + 13, 54, 11, 0, 7), g.stroke(), (g.fillStyle = '#1c1817'), g.fillRect(x - 12, 78, 24, 5); } }],
    neon: plate(230, 56, '#1a1718', [['iQ stores', 0.52, 'tilt', 40, '#ff3a30']]),
    smart: [240, 310, (g, w, h) => { ground(g, w, h, '#c4392a'), (g.fillStyle = '#efeae0'), g.fillRect(w * 0.52, 0, w * 0.48, h * 0.62), says(g, 'IT’S', w * 0.76, 28, 100, 'fat', 28, '#1c1a1a'), says(g, 'THE', w * 0.76, 68, 104, 'fat', 38, '#1c1a1a'), says(g, 'SMART', w * 0.76, 108, 106, 'fat', 32, '#1c1a1a'), says(g, 'STORE', w * 0.76, 144, 106, 'round', 24, '#1c1a1a'), (g.fillStyle = '#efeae0'), g.fillRect(16, 20, 14, 60), (g.strokeStyle = '#efeae0'), (g.lineWidth = 12), g.beginPath(), g.arc(72, 50, 25, 0, 7), g.stroke(), (g.fillStyle = '#1c1a1a'), g.beginPath(), g.ellipse(w * 0.4, h * 0.66, 62, 56, 0, 0, 7), g.fill(), (g.fillStyle = '#e8a878'), g.beginPath(), g.ellipse(w * 0.42, h * 0.68, 42, 42, 0, 0, 7), g.fill(), (g.fillStyle = '#efeae0'), g.fillRect(w * 0.28, h * 0.62, 30, 18), g.fillRect(w * 0.45, h * 0.62, 30, 18); }],
    red: [90, 180, (g, w, h) => { ground(g, w, h, '#2a2526'), (g.fillStyle = '#c4392a'); for (let k = 0; k < 8; k++) g.fillRect(8 + (k % 2) * 40, 10 + (k >> 1) * 42, 34, 34); }],
  },
  street: [['bench', 'E', 5, 3.2, 0]],
  glows: [['E', 2, 1.4, 3, 2.7, 2.4, 1.8], ['E', 5.6, 1.6, 4, 2.8, 2.6, 1.5], ['S', 13.8, 1.4, 2.6, 2.7, 2.2, 1.5]],
};

// ---- the ochre house of the thirties, with red between its windows and a round balcony about the corner
const OCHRE = 0xe6c67c, WINE = 0x7c2c20, ROSE = 0xa94a3c, PINE = 0x1f4034, SL5 = 11.77, NL5 = 7.12, G5 = 4.5, H5 = 3.5, y5 = (k) => G5 + H5 * k;
const post = entrance('S', 0.3, 1.7, 2.7, { wood: 0x54271c, leaves: 1, glass: 0.6, light: 0.4, jamb: 0x9a4a34 });
const gate = entrance('S', 2.6, 4.7, 2.95, { wood: 0xb9bab4, leaves: 2, glass: 0.02, light: 0.5, jamb: null });
const ochre = {
  name: 'amynis-svolou ochre', at: AT, seed: 29447, levels: 4, gf: G5, fh: H5, back: 0, first: 9, paint: OCHRE, worn: 0.15,
  ring: [[-9.7, -29.8, 2], [-6, -36, 0], [8.2, -38.5, 1], [8.7, -31.4, 1], [1.9, -21.8, 0]], frames: { N: { wall: 2 }, S: { wall: 3 } }, storeys: { 2: [[NL5, 'blind']], 3: [[SL5, 'blind']] },
  plain: [['S', 0, null, -0.8, G5, 0, OCHRE, 0.1], ['N', 0, null, -0.8, G5, 0, OCHRE, 0.1]],
  panes: [
    ...post.panes, ...gate.panes, ['S', 6.6, 11, 0.45, 2.95, 0.1, BIG, SMALL, 2], ['N', 0.6, 2, 0.6, 2.9, 0.1, BIG, SMALL, 1], ['N', 4.1, 6, 0.1, 2.75, 0.08, BIG, OFFICE, 2],
    ...up(3, (k) => [['S', 5.2, 7.2, y5(k) + 0.95, y5(k) + 2.7, 0.06, BIG, OFFICE, 2, k + 1], ['S', 8.4, 10.8, y5(k) + 0.95, y5(k) + 2.7, 0.06, BIG, OFFICE, 3, k + 1], ['S', 1.6, 2.5, y5(k) + 0.95, y5(k) + 2.4, 0.05, BIG, OFFICE, 1, k + 1]]),
  ],
  boxes: [
    ...post.boxes, ...gate.boxes, ['S', 0, 0.3, -0.4, 3.2, 0, 0.12, WINE], ['S', 1.7, 1.95, -0.4, 3.2, 0, 0.12, WINE], ['S', 0, 1.95, 2.95, 3.2, 0, 0.12, WINE], ['S', 1.95, 2.6, -0.4, 3.9, 0, 0.3, 0xe3d9be], ['S', 4.7, 5.4, -0.4, 3.9, 0, 0.3, 0xe3d9be], ['S', 1.95, 5.4, 3.05, 3.9, 0, 0.3, 0xe3d9be],
    ['S', 5.4, 6.45, -0.4, 3.2, 0, 0.14, WINE], ['S', 11.1, SL5 + 0.14, -0.4, 3.2, 0, 0.14, WINE], ['S', 6.45, 11.1, 3, 3.2, 0, 0.14, WINE], ['S', 6.45, 11.1, -0.4, 0.42, 0, 0.14, WINE], ['N', -0.14, 0.5, -0.4, 3.2, 0, 0.14, WINE], ['N', 0.5, 2.1, 2.95, 3.2, 0, 0.14, WINE], ['N', 0.5, 2.1, -0.4, 0.55, 0, 0.14, WINE], ['N', 2.1, 2.35, -0.4, 3.2, 0, 0.14, WINE], ['N', 3.6, 4, -0.4, 3.2, 0, 0.2, WINE], ['N', 6.1, 6.6, -0.4, 3.2, 0, 0.2, WINE], ['N', 2.35, 3.6, 2.75, 3.2, 0, 0.12, WINE], ['N', 2.6, 3.4, 2.4, 2.9, 0.12, 0.5, 0xd5d3cc],
    ...up(3, (k) => [
      // red wall and folded green shutters beside the windows
      ['S', 4.4, 11.3, y5(k) + 0.85, y5(k) + 2.8, 0, 0.04, ROSE], ...[5.2, 7.2, 8.4, 10.8].map((u, n) => ['S', u - (n % 2 ? 0 : 0.36), u + (n % 2 ? 0.36 : 0), y5(k) + 0.95, y5(k) + 2.7, 0.04, 0.1, PINE]),
      ['S', 3.4, SL5, y5(k) - 0.2, y5(k) + 0.85, 0, 0.8, OCHRE], ['N', 0, 1, y5(k) - 0.2, y5(k) + 0.85, 0, 0.8, OCHRE], ['S', 3.4, SL5, y5(k) + 0.85, y5(k) + 0.93, 0, 0.86, 0xf0dda4],
      ['S', 0.6, 3.4, y5(k) - 0.15, y5(k) + 0.05, 0, 0.7, OCHRE], ['S', 1.6, 2.5, y5(k) + 1, y5(k) + 2.4, 0.05, 0.1, PINE],
      ['N', 4.2, 6, y5(k) + 0.35, y5(k) + 2.75, 0, 0.09, PINE], ['N', 5.07, 5.13, y5(k) + 0.35, y5(k) + 2.75, 0.09, 0.12, 0x142a22], ['N', 4.5, 5.7, y5(k) - 0.02, y5(k) + 0.12, 0, 0.55, 0xc87a5a],
    ]),
    ['S', 3.4, SL5, y5(3) - 0.25, y5(3) + 0.5, 0, 0.8, OCHRE], ['N', 0, 1, y5(3) - 0.25, y5(3) + 0.5, 0, 0.8, OCHRE], ['S', 3.4, SL5, y5(3) + 0.5, y5(3) + 0.6, 0, 0.88, 0xc87a5a], ['S', 7, 7.4, y5(0) - 0.5, y5(0) - 0.25, 0.3, 0.7, 0x2a2826], ['S', 11.3, 11.7, y5(0) - 0.5, y5(0) - 0.25, 0.3, 0.7, 0x2a2826],
  ],
  rounds: [...up(3, (k) => [['S', SL5, 0, 0.8, y5(k) - 0.2, y5(k) + 0.85, OCHRE], ['S', SL5, 0, 0.86, y5(k) + 0.85, y5(k) + 0.93, 0xf0dda4]]), ['S', SL5, 0, 0.8, y5(3) - 0.25, y5(3) + 0.5, OCHRE], ['S', SL5, 0, 0.88, y5(3) + 0.5, y5(3) + 0.6, 0xc87a5a]],
  rails: up(3, (k) => [['S', 0.6, 3.4, y5(k) + 0.05, 0.85, 0.66, 'bars', 0x5a4a34], ['N', 4.5, 5.7, y5(k) + 0.12, 0.8, 0.52, 'bars', 0x2a3a30]]),
  boards: [['N', 3.7, 6.5, 3.25, 4.35, 0.25, 'school', 0.5], ['N', 0.65, 1.95, 0.65, 2.85, 0.13, 'poster', 0.15], ['N', 2.4, 3.55, 0, 2.35, 0.05, 'roll'], ['S', 8, 9.9, 1.2, 2.3, 0.13, 'film', 0.15], ['N', 4.15, 5.95, 0.9, 1.9, 0.12, 'film', 0.15], ['S', 3, 4.3, 3.3, 3.65, 0.32, 'marks']],
  pictures: {
    school: plate(280, 110, '#4a1c1e', [['ΣΧΟΛΗ ΟΔΗΓΩΝ', 0.24, 'round', 26, '#ece4d8'], ['Κουτσιώλη', 0.62, 'fat', 46, '#f2ece0']]),
    poster: [130, 220, (g, w, h) => { ground(g, w, h, '#e6d48c'), (g.fillStyle = '#2a4a8c'), g.beginPath(), g.moveTo(30, 80), g.lineTo(74, 52), g.lineTo(104, 110), g.lineTo(58, 140), g.fill(), (g.fillStyle = '#26282c'), g.fillRect(24, 22, 82, 14), g.fillRect(24, 160, 74, 9), g.fillRect(24, 178, 58, 9); }],
    roll: [120, 200, (g, w, h) => { slats(g, 0, 0, w, h, '#a5a7a4'), (g.fillStyle = '#3c5a8a'), g.fillRect(28, 60, 24, 18), g.fillRect(64, 92, 26, 20); }],
    film: [190, 110, (g, w, h) => { ground(g, w, h, '#20262a'), (g.fillStyle = '#d6dade'); for (let k = 0; k < 6; k++) g.fillRect(18 + k * 26, 18, 18, 22); for (let r = 0; r < 4; r++) g.fillRect(18, 54 + r * 13, 150 - ((r * 37) % 60), 5); }],
    marks: [130, 36, (g, w, h) => { ground(g, w, h, '#e3d9be'), (g.fillStyle = '#6a6250'); for (let k = 0; k < 3; k++) g.fillRect(22 + k * 32, 12, 20, 12); }],
  },
  glows: [['S', 8.8, 1.4, 3.4, 2.5, 1.9, 1.1], ['N', 5, 1.4, 2.4, 2.4, 1.9, 1.1], ['S', 3.6, 1.4, 2.4, 2.6, 1.6, 0.8]],
};

// ---- the centre for the history of the city: a cliff of stone, cut by slots of dark metal
const STONE = 0xcdb994, SLOT = 0x5a5a58, HI = 20.4, NL6 = 25.7, EL6 = 11.53;
const history = {
  name: 'amynis-svolou history', at: AT, seed: 19571, levels: 5, gf: 4.8, fh: 3.9, back: 0, first: 9, paint: STONE, worn: 0.3,
  ring: [[-40.9, 5.8, 1], [-42.2, -4.3, 1], [-34.2, -14.6, 1], [-13.4, 0.5, 1], [-20.6, 9.5, 1], [-32.1, 12, 1]], frames: { W: { wall: 0 }, C: { wall: 1 }, N: { wall: 2 }, E: { wall: 3 }, S: { wall: 4 } },
  storeys: { 0: [[10.18, 'blind']], 1: [[13.04, 'blind']], 2: [[NL6, 'blind']], 3: [[EL6, 'blind']], 4: [[11.77, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.8, 0, STONE, 0.3], ['E', 0, null, -0.8, 4.8, 0, STONE, 0.3], ['W', 0, null, -0.8, 4.8, 0, STONE, 0.3], ['C', 0, null, -0.8, 4.8, 0, STONE, 0.3], ['S', 0, null, -0.8, 4.8, 0, STONE, 0.3]],
  panes: [['N', 11, 15.6, 3.9, 5.1, 0.34, BIG, OFFICE, 4], ...up(4, (k) => [['N', 11.4, 15.2, 6.9 + k * 2.9, 7.7 + k * 2.9, 0.34, BIG, OFFICE, 5, k + 1]]), ['E', 0.3, 3, 1.2, HI - 1, 0.06, BIG, OFFICE, 2, 1], ['E', 10.2, 11.4, 1.2, HI - 1, 0.06, BIG, OFFICE, 1, 1], ['N', 0.1, 1.7, 1.2, HI - 1, 0.06, BIG, OFFICE, 1, 1], ['N', 13.7, 15.4, 0, 2.4, 0.34, BIG, OFFICE, 2]],
  boxes: [
    // the stone stands out before the slots; courses of slabs show as thin shadows
    ...[['N', 2, 8.7, HI], ['N', 10.2, 16.1, HI + 1.6], ['N', 18, NL6, HI], ['E', 3.4, 9.9, HI]].flatMap(([f, a, z, t]) => [[f, a, z, -0.8, t, 0, 0.3, STONE], ...up(Math.floor(t / 1.25), (k) => [[f, a, z, 0.9 + k * 1.25, 0.93 + k * 1.25, 0.3, 0.303, 0xa8977a]]), ...up(Math.floor((z - a) / 1.1), (k) => [[f, a + 1.1 * (k + 0.5), a + 1.1 * (k + 0.5) + 0.03, -0.4, t, 0.3, 0.303, 0xa8977a]])]),
    ['N', 8.7, 10.2, -0.4, HI - 0.8, 0, 0.05, SLOT], ['N', 16.1, 18, -0.4, HI - 0.8, 0, 0.05, SLOT], ...up(9, (k) => [['N', 8.7, 10.2, 2 + k * 2, 2.06 + k * 2, 0.05, 0.1, 0x3c3c3b], ['N', 16.1, 18, 2 + k * 2, 2.06 + k * 2, 0.05, 0.1, 0x3c3c3b]]),
    ...up(14, (k) => [['N', 0.1, 1.7, 1.6 + k * 1.3, 1.66 + k * 1.3, 0.06, 0.12, 0x4a4f54], ['E', 10.2, 11.4, 1.6 + k * 1.3, 1.66 + k * 1.3, 0.06, 0.12, 0x4a4f54], ['E', 0.3, 3, 1.6 + k * 1.3, 1.66 + k * 1.3, 0.06, 0.12, 0x4a4f54]]), ['N', 0, NL6, -0.8, 0.1, 0.3, 0.42, 0x9a8c74], ['N', 13.4, 15.7, 2.4, 2.7, 0.3, 0.8, 0x6a6458],
  ],
  // white half-round top over the middle
  rounds: [['N', 13.15, -1.5, 2.7, HI + 1.6, HI + 3.4, 0xe6e0d2, -90, 90]],
  boards: [['N', 16.2, 17.9, 0, 2.2, 0.12, 'tag'], ['N', 8.8, 10.1, 0.8, 2.1, 0.12, 'violet'], ['N', 20, 23.6, 0.7, 1.7, 0.32, 'faint']],
  pictures: {
    tag: [170, 220, (g, w, h) => { ground(g, w, h, '#5f605c'), scrawl(g, 26, w - 80, h * 0.4, 70, '#d9dcd8', 16), scrawl(g, 26, w - 80, h * 0.42, 70, '#4a6a86', 6), scrawl(g, 30, w - 90, h * 0.76, 40, '#d9dcd8', 7); }],
    violet: [130, 130, (g, w, h) => { ground(g, w, h, '#5a5a58'), scrawl(g, 18, w - 60, h * 0.5, 50, '#6a4a8c', 8); }], faint: [330, 92, (g, w, h) => { ground(g, w, h, '#cdb994'), scrawl(g, 24, w - 80, h * 0.5, 34, '#8a6a58', 4), scrawl(g, 40, w - 160, h * 0.42, 24, '#b5604a', 3); }],
  },
};

export const PORTRAITS = { '25_28': { 29489: sea, 29490: domi }, '24_28': { 13098: pale, 29444: iq, 29447: ochre, 19571: history } };
