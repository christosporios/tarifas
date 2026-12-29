// Εγνατία and Χαλκέων, measured on panoramas of 23 May 2026, a Saturday, and 11 August 2026, a Tuesday (mapillary 1344971667492829, 1426340432863688, 1280549170936947, 1365177322495211, 2514296785750416, 1400139322014748, 1522735212985811, 1573662821159618).
// Some shops have their shutters down in August for the holidays: how they look when open is taken from May.
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [194, -442], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Letters that the photographs do not let one read. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
/** A line of paint that says nothing. */
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };
const shutter = (col, inks) => [220, 170, (g, w, h) => { slats(g, 0, 0, w, h, col), inks.forEach((c, k) => scrawl(g, 26, w - 80, h * (0.38 + 0.26 * k), 58, c, 13 - 3 * k)); }];
const bills = (back, n, wide = 300) => [wide, 130, (g, w, h) => {
  ground(g, w, h, back);
  for (let k = 0; k < n * 4; k++) { const x = ((k % n) * w) / n + 2 + ((k * 7) % 5), y = h * (0.12 + 0.22 * Math.floor(k / n)) + ((k * 5) % 6), a = w / n - 6, b = h * 0.2; (g.fillStyle = ['#d9d3c8', '#c0606a', '#d8a2a8', '#c9c2b8', '#7f97b8'][(k * 7 + (k >> 2)) % 5]), g.fillRect(x, y, a, b), (g.fillStyle = 'rgba(40,30,40,.5)'), g.fillRect(x + a * 0.12, y + b * 0.16, a * 0.76, b * 0.16), g.fillRect(x + a * 0.12, y + b * 0.5, a * 0.5, b * 0.1); }
}];
const cross = [70, 70, (g, w, h) => { ground(g, w, h, '#0c1a12'), (g.fillStyle = '#35e07a'), g.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.84), g.fillRect(w * 0.08, h * 0.36, w * 0.84, h * 0.28); }];

// ---- the blue house with brick red shutters, over eleven BRAND
const BLUE = 0x3f83b4, CHALK = 0xdfdcd4, SOOT = 0x242328, G = 5.9, H = 3.5, y = (k) => G + H * k, L = 13.38, AX = [1.75, 4.75, 7.95, 11.35], RIBS = [0, 2.95, 6.1, 9.4, 12.6];
const blue = {
  name: 'egnatia-chalkeon blue', at: AT, seed: 5103, levels: 4, gf: G, fh: H, back: 0, first: 9, paint: CHALK,
  ring: [[-35.9, -8.7, 1], [-24.9, -1, 0], [-33.5, 11.5, 0], [-38.7, 8.3, 0], [-44.7, 4.2, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[13.42, 'blind']] },
  plain: [['N', 0, null, -0.8, G, 0, SOOT, 0]],
  panes: [['N', 0.6, 3.15, 0.1, 2.65, 0.06, BIG, CLOTHES, 1], ['N', 4, 6.35, 0, 2.6, 0.06, BIG, CLOTHES, 1], ['N', 7.1, 9.45, 0.1, 2.65, 0.06, BIG, CLOTHES, 1], ...AX.map((u) => ['N', u - 1.15, u + 1.15, 4.3, 5.35, 0.05, BIG, OFFICE, 3, 1])],
  boxes: [
    ...RIBS.map((u) => ['N', u, u + (u ? 0.6 : 0.5), G + 0.1, y(3), 0, 0.22, BLUE]), ...AX.flatMap((u) => [['N', u - 0.4, u - 0.36, 4.3, 5.35, 0.04, 0.1, 0x4a2a26], ['N', u + 0.36, u + 0.4, 4.3, 5.35, 0.04, 0.1, 0x4a2a26], ['N', u - 1.25, u + 1.25, 5.35, 5.45, 0, 0.12, 0x34333a]]),
    ['N', -0.05, L, G - 0.12, G + 0.1, 0, 1, 0xd5d2c9], ...RIBS.map((u) => ['N', u + 0.1, u + 0.4, G - 0.5, G - 0.12, 0, 0.8, 0xd5d2c9]), ...AX.flatMap((u) => [['N', u - 1, u + 1, y(1) - 0.1, y(1) + 0.1, 0, 0.85, 0xd5d2c9], ['N', u - 0.95, u + 0.95, y(1) + 2.85, y(1) + 3, 0, 0.15, 0xc8c5bc]]),
    // the third storey lies back in the shade, behind solid white balconies in the middle
    ['N', 0, L, y(2) - 0.12, y(2) + 0.12, 0, 0.9, 0xd5d2c9], ['N', 3, 9.9, y(2) + 0.12, y(2) + 0.95, 0.75, 0.9, 0xb9bcbd], ['N', 0, L, y(3) - 0.1, y(3) + 0.35, 0, 0.8, 0xe3e0d8], ['N', 0, L, y(3) + 0.35, y(3) + 1, -0.3, 0.1, CHALK],
    ['N', 0, 0.6, -0.4, 3.35, 0, 0.12, 0xe9e8ea], ['N', 9.5, 9.95, -0.4, 5.6, 0, 0.1, SOOT], ['N', 9.95, 13, 3, 3.2, 0, 0.35, 0xa7a9a6],
  ],
  rails: [['N', 0.05, L - 0.05, G + 0.1, 0.95, 0.96, 'ornate', 0x23272a], ...AX.map((u) => ['N', u - 0.98, u + 0.98, y(1) + 0.1, 0.9, 0.82, 'ornate', 0x23272a]), ['N', 0.1, 2.95, y(2) + 0.12, 0.85, 0.86, 'ornate', 0x23272a], ['N', 9.95, 13.3, y(2) + 0.12, 0.85, 0.86, 'ornate', 0x23272a], ...AX.map((u) => ['N', u - 1.2, u + 1.2, 3.4, 0.85, 0.1, 'ornate', 0x3a3940])],
  boards: [
    ...up(2, (k) => AX.map((u) => ['N', u - 0.7, u + 0.7, y(k) + 0.12, y(k) + 2.75, 0.04, 'door'])), ...AX.map((u) => ['N', u - 1.15, u + 1.15, y(2) + 0.12, y(2) + 2.9, 0.04, 'loggia']),
    ['N', 0.3, 3.15, 2.7, 3.3, 0.14, 'brand', 0.9], ['N', 7.05, 9.5, 2.7, 3.3, 0.14, 'brand', 0.9], ['N', 3.2, 3.85, 0, 5.1, 0.16, 'tall', 0.7], ['N', 6.42, 7.05, 0, 5.1, 0.16, 'tall', 0.7], ['N', 3.95, 6.35, 2.65, 3.3, 0.14, 'eleven', 1.2], ['N', 10, 13, 0, 3, 0.08, 'kids'],
  ],
  pictures: {
    door: [90, 160, (g, w, h) => { ground(g, w, h, '#dfdcd4'), slats(g, 5, 5, 38, h - 6, '#6e2f2b'), slats(g, 47, 5, 38, h - 6, '#6e2f2b'); }], loggia: [110, 130, (g, w, h) => { ground(g, w, h, '#2b2e33'), (g.fillStyle = '#59656e'), g.fillRect(8, 8, w * 0.42, h * 0.8), g.fillRect(w * 0.53, 8, w * 0.4, h * 0.8), (g.fillStyle = 'rgba(210,225,232,.3)'), g.fillRect(8, 8, w * 0.42, h * 0.25); }],
    brand: [290, 62, (g, w, h) => { ground(g, w, h, '#eeedf0'), says(g, 'el', w * 0.1, h * 0.44, 40, 'round', 32, '#2a2a30'), says(g, 'e', w * 0.185, h * 0.44, 24, 'round', 32, '#c8303a'), says(g, 'ven', w * 0.31, h * 0.44, 66, 'round', 32, '#2a2a30'), says(g, 'BRAND', w * 0.75, h * 0.44, w * 0.38, 'round', 31, '#2a2a30'), (g.strokeStyle = '#6a6a72'), (g.lineWidth = 3), g.beginPath(), g.arc(w * 0.485, h * 0.4, 12, -1, 4.1), g.stroke(), says(g, 'OUTLET', w * 0.5, h * 0.86, 60, 'round', 9, '#8a3a40', 400); }],
    tall: [62, 500, (g, w, h) => { ground(g, w, h, '#eeedf0'), [...'eleven'].forEach((c, k) => says(g, c, w / 2, 30 + k * 34, 44, 'round', 36, k === 2 ? '#c8303a' : '#2a2a30')), (g.strokeStyle = '#6a6a72'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, 246, 15, -1, 4.1), g.stroke(), [...'BRAND'].forEach((c, k) => says(g, c, w / 2, 292 + k * 37, 44, 'round', 36, '#2a2a30')), says(g, 'OUTLET', w / 2, 482, 52, 'round', 12, '#b5303a'); }],
    eleven: plate(240, 65, '#2a1214', [['eleven', 0.48, 'fat', 56, '#e0383a']]),
    kids: [270, 260, (g, w, h) => { slats(g, 0, 0, w, h, '#77796f'), (g.fillStyle = '#8fb0ae'), g.fillRect(w * 0.12, h * 0.2, w * 0.3, h * 0.78), (g.fillStyle = '#dd8433'), g.fillRect(w * 0.48, h * 0.04, w * 0.48, h * 0.46), (g.fillStyle = '#5fae35'), g.fillRect(w * 0.48, h * 0.5, w * 0.48, h * 0.48), (g.fillStyle = '#2d7ab0'), g.beginPath(), g.arc(w * 0.72, h * 0.2, 32, 0, 7), g.fill(), (g.fillStyle = '#d9e8d0'), g.beginPath(), g.arc(w * 0.72, h * 0.68, 32, 0, 7), g.fill(), (g.fillStyle = '#e9d9b0'); for (let k = 0; k < 3; k++) g.fillRect(w * 0.56, h * (0.36 + 0.04 * k), w * (0.3 - 0.05 * k), 4); }],
  },
  street: [['clear', 'N', 13.4, 2.1, 1.2, 'tree'], ['clear', 'N', 6.6, 2.3, 1.2, 'tree'], ['clear', 'N', -0.2, 2.4, 1.2, 'tree']],
  glows: [['N', 1.9, 1.3, 3, 2.9, 2.7, 2.1], ['N', 5.2, 1.3, 3, 2.9, 2.3, 1.5], ['N', 8.3, 1.3, 3, 2.9, 2.7, 2.1]],
};

// ---- the flats of Thessaloniki Tours
const PLASTER = 0xd8d1c5, G1 = 4.1, H1 = 3.05, L1 = 16.62;
const tours = {
  name: 'egnatia-chalkeon tours', at: AT, seed: 5104, levels: 7, gf: G1, fh: H1, back: 1, first: 1, paint: PLASTER, worn: 0.3, slab: [0.2, 0xe2ddd3], flats: { rail: 'bars', iron: 0x8d9090, cloth: false },
  ring: [[-24.9, -1, 1], [-11.2, 8.3, 2], [-19.8, 20.8, 0], [-33.5, 11.5, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[5.2, 'flats'], [8.2, 'blind'], [16.56, 'flats']] },
  plain: [['N', 0, null, -0.8, G1, 0, 0x6b665e, 0.6]],
  panes: [['N', 0.4, 3.3, 0, 2.7, 0.06, BIG, CAFE, 2], ['N', 11.3, 13.3, 0.1, 2.5, 0.06, BIG, SMALL, 1], ['N', 13.9, 16, 0, 2.7, 0.06, BIG, CLOTHES, 1], ...up(5, (k) => [['N', 6, 7.4, G1 + H1 * k + 1, G1 + H1 * k + 2.3, 0.05, BIG, OFFICE, 2, k + 1]])],
  boxes: [
    ['N', 0, L1, 3.45, 3.65, 0, 1.8, 0x9d978b], ['N', 13.45, 13.9, -0.4, 3.45, 0, 0.16, 0xb42a30], ['N', 16, 16.6, -0.4, 3.45, 0, 0.16, 0xb42a30], ['N', 3.3, 3.8, -0.4, 3.45, 0, 0.12, 0x8a857b], ['N', 8.95, 9.3, -0.4, 3.45, 0, 0.12, 0x8a857b], ['N', 10.9, 11.25, -0.4, 3.45, 0, 0.12, 0x8a857b], ['N', 6.3, 8.95, 2.75, 3, 0, 0.35, 0xb9c2b8], ['N', 3.8, 6.2, 2.75, 3, 0, 0.35, 0xb9c2b8],
    ...up(5, (k) => [['N', 5.4 + (k % 2) * 1.9, 6.15 + (k % 2) * 1.9, G1 + H1 * k + 0.35, G1 + H1 * k + 0.9, 0, 0.35, 0xe0ddd5]]),
  ],
  cloths: [['N', 0, 3.6, 3.4, 2, 0.7, 0x9c8a6c, 0.05]],
  boards: [
    ['N', 13.6, 16.5, 2.75, 3.4, 0.2, 'ring', 0.9], ['N', 11.25, 13.4, 2.6, 3.3, 0.14, 'ex', 0.5], ['N', 3.8, 6.2, 0, 2.75, 0.08, 'spray'], ['N', 6.3, 8.95, 0, 2.75, 0.08, 'green'], ['N', 9.3, 10.9, 0, 2.9, 0.06, 'door'], ['N', 9.5, 10.6, 2.95, 3.4, 0.1, 'neon', 0.8],
    ['N', 11.6, 15.6, G1 + 0.1, G1 + 1, 1.62, 'tours', 0.25], ['N', 11.4, 15.8, G1 + H1 - 0.2, G1 + H1 + 0.55, 1.64, 'pale', 0.2],
  ],
  pictures: {
    ring: [290, 66, (g, w, h) => { ground(g, w, h, '#8f2229'), (g.fillStyle = '#e7e3de'), g.fillRect(12, 12, w - 24, h - 24), (g.strokeStyle = '#5a4a48'), (g.lineWidth = 5), g.beginPath(), g.arc(66, h / 2, 13, 0, 7), g.stroke(); (g.fillStyle = '#5a4a48'); for (let k = 0; k < 6; k++) g.fillRect(90 + k * 24, h * 0.36, 17, h * (0.26 + 0.06 * (k % 2))); }],
    ex: [210, 70, (g, w, h) => { ground(g, w, h, '#2c3130'), says(g, 'eX3', w / 2, h * 0.52, w * 0.6, 'fat', 46, '#e4e6e4'); }], neon: glare('#1a0c0c', '#ff4a3a', 110), spray: shutter('#7f8389', ['#20222c', '#7a6fb0']), green: shutter('#6fa08c', ['#c9cf8a', '#2f6f7c']),
    door: [130, 230, (g, w, h) => { ground(g, w, h, '#5a5750'), (g.fillStyle = '#1b1c1d'), g.fillRect(10, 24, w - 20, h - 24), (g.fillStyle = '#c9ccc9'); for (let k = 0; k < 5; k++) g.fillRect(22, 40 + k * 36, 34, 24); (g.fillStyle = '#4a4d4c'), g.fillRect(64, 24, 5, h); }],
    tours: [420, 95, (g, w, h) => { ground(g, w, h, '#e0cfa0'), (g.fillStyle = '#6a7f94'); for (let k = 0; k < 5; k++) g.beginPath(), g.ellipse(34 + k * 6, 50 - k * 5, 20 - k * 2, 5, -0.5 - k * 0.25, 0, 7), g.fill(); says(g, 'ΓΡΑΦΕΙΟ ΓΕΝΙΚΟΥ ΤΟΥΡΙΣΜΟΥ', w * 0.57, h * 0.22, w * 0.72, 'round', 19, '#a86a3a', 400), says(g, 'THESSALONIKI TOURS', w * 0.58, h * 0.58, w * 0.78, 'didot', 36, '#c4582c'); }],
    pale: [420, 72, (g, w, h) => { ground(g, w, h, '#dedbd2'), says(g, 'THESSALONIKI TOURS', w * 0.55, h * 0.5, w * 0.8, 'didot', 36, '#5a5f66'), (g.fillStyle = '#6a7f94'), g.beginPath(), g.ellipse(30, 36, 18, 6, -0.6, 0, 7), g.fill(); }],
  },
  glows: [['N', 14.9, 1.3, 3, 2.8, 2.3, 1.7], ['N', 1.8, 1.4, 3, 2.6, 2, 1.2]],
};

// ---- the cream house with two towers, over Kapralos and the coffee at the corner
const CREAM = 0xe2d8bf, TILE = 0x9c4a40, G2 = 4.5, H2 = 3.4, y2 = (k) => G2 + H2 * k, L2 = 15.88, W2 = 16;
const TOWERS = [['N', L2], ['W', W2]], AX2 = [3.9, 6.6, 9.3, 12];
const towers = {
  name: 'egnatia-chalkeon towers', at: AT, seed: 5107, levels: 5, gf: G2, fh: H2, back: 0, first: 9, paint: CREAM, worn: 0.25,
  ring: [[8.5, 21.9, 0], [-0.3, 35.2, 0], [-13.6, 26.4, 1], [-4.7, 13.1, 1]], frames: { N: { wall: 3 }, W: { wall: 2 } }, storeys: { 2: [[16, 'blind']], 3: [[15.86, 'blind']] },
  plain: [['N', 0, null, -0.8, G2, 0, 0xcfc6b2], ['W', 0, null, -0.8, G2, 0, 0xb9ae99]],
  panes: [['N', 5.3, 8.2, 0.15, 2.8, 0.06, BIG, CLOTHES, 2], ['N', 8.4, 11.3, 0.15, 2.8, 0.06, BIG, CLOTHES, 2], ['N', 12, 14.6, 0, 3.2, 0.06, BIG, CAFE, 2], ['W', 1, 4.6, 0, 3.1, 0.06, BIG, CAFE, 2], ['W', 5.2, 8.8, 0, 3.1, 0.06, BIG, CAFE, 2], ['W', 9.6, 12, 0.1, 3, 0.06, BIG, SMALL, 1]],
  boxes: [
    ...TOWERS.flatMap(([f, l]) => [[f, 0, 2.6, G2, y2(4) + 0.6, 0, 0.6, CREAM], [f, l - 2.6, l, G2, y2(4) + 0.6, 0, 0.6, CREAM], ...[0, 0.35, 1.9, 2.25].flatMap((d) => [[f, d, d + 0.25, G2, y2(4) - 0.3, 0.6, 0.72, 0xefe7d2], [f, l - 2.6 + d, l - 2.35 + d, G2, y2(4) - 0.3, 0.6, 0.72, 0xefe7d2]]), [f, -0.15, 2.8, y2(4) + 0.6, y2(4) + 0.85, 0, 0.95, TILE], [f, l - 2.8, l + 0.15, y2(4) + 0.6, y2(4) + 0.85, 0, 0.95, TILE], [f, 2.6, l - 2.6, y2(4) - 0.1, y2(4) + 0.1, 0, 0.5, TILE],
      // the teeth under the edge of the roof
      ...up(14, (k) => [[f, 2.75 + k * 0.76, 3.05 + k * 0.76, y2(4) - 0.75, y2(4) - 0.1, 0, 0.3, k % 2 ? 0xd9cdb2 : 0xb5685a]]), ...up(4, (k) => [[f, 2.9, l - 2.9, y2(k) - 0.1, y2(k) + 0.08, 0, k ? 0.8 : 0.3, 0xefe7d2]]), [f, -0.3, l + 0.2, 3.85, 4.15, 0, 1.6, 0xb5ad9c]]),
    ['N', 4.6, 5.2, -0.4, 3.85, 0, 0.2, 0xdcd3bd], ['N', 11.4, 11.95, -0.4, 3.85, 0, 0.2, 0xdcd3bd], ['N', 14.7, L2, -0.4, 3.85, 0, 0.25, 0xe2dac6], ['N', 8.2, 8.4, 0, 2.9, 0, 0.12, 0x3a332c], ['W', 0, 0.9, -0.4, 3.85, 0, 0.25, 0xe2dac6], ...[4.7, 8.9, 12.2].map((u) => ['W', u, u + 0.45, -0.4, 3.85, 0, 0.2, 0xdcd3bd]),
    // the posts and the bare frame of the big awning over the tables
    ...[0.5, 4.8, 9.2].map((u) => ['W', u, u + 0.08, -0.2, 3.1, 3.7, 3.78, 0x3b352e]), ...up(6, (k) => [['W', 0.4 + 1.8 * k, 0.46 + 1.8 * k, 4.6, 4.66, 0.1, 4, 0x3b352e]]),
  ],
  cloths: [['W', 0.3, 9.6, 4, 3.8, 0.95, 0x6b5a48, 0.05]],
  rails: TOWERS.flatMap(([f, l]) => up(3, (k) => [[f, 2.95, l - 2.95, y2(k + 1) + 0.08, 0.9, 0.76, 'bars', 0x6a4a40]])),
  boards: [
    ...TOWERS.flatMap(([f, l]) => up(4, (k) => [...AX2.map((u) => [f, u - 0.6, u + 0.6, y2(k) + 0.1, y2(k) + 2.5, 0.04, 'leaf']), [f, 0.75, 1.75, y2(k) + 0.7, y2(k) + 2.5, 0.62, 'leaf'], [f, l - 1.8, l - 0.8, y2(k) + 0.7, y2(k) + 2.5, 0.62, 'leaf']])),
    ['N', 5.2, 11.4, 2.95, 3.8, 0.24, 'jeans', 0.6], ['N', 14.75, 15.75, 2.35, 3.35, 0.32, 'disc', 0.4], ['N', 0.2, 4.6, 0, 2.6, 0.08, 'bills'], ['N', 0.2, 4.6, 2.6, 3.6, 0.09, 'paint'], ['W', 12.8, 15.7, 0, 3, 0.08, 'green'],
  ],
  pictures: {
    leaf: [70, 140, (g, w, h) => { ground(g, w, h, '#e8dfc8'), (g.fillStyle = '#39332f'), g.fillRect(8, 6, w - 16, h - 6), slats(g, 8, 6, 24, h - 6, '#80433a'), (g.fillStyle = '#6f7c84'), g.fillRect(36, 12, 23, h - 16); }],
    jeans: [560, 77, (g, w, h) => { ground(g, w, h, '#d9cdb4'), says(g, 'KAPRALOS', w * 0.33, h * 0.46, w * 0.52, 'wide', 52, '#1f2b52'), says(g, 'JEANS', w * 0.79, h * 0.56, w * 0.32, 'wide', 44, '#b8432e'); }],
    disc: [110, 110, (g, w, h) => { ground(g, w, h, '#e2dac6'), (g.fillStyle = '#1d1c1c'), g.beginPath(), g.arc(w / 2, h / 2, 52, 0, 7), g.fill(), (g.strokeStyle = '#e8e4da'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, h / 2, 26, 0, 7), g.stroke(), says(g, 'NUTS', w / 2, 18, 50, 'round', 16, '#e8e4da'), says(g, 'FACTORY', w / 2, h - 17, 64, 'round', 14, '#e8e4da'), (g.fillStyle = '#e8e4da'), g.beginPath(), g.ellipse(w / 2, h / 2, 16, 10, 0.6, 0, 7), g.fill(); }],
    bills: bills('#3a3434', 7, 330), paint: [300, 70, (g, w, h) => { ground(g, w, h, '#4d443c'), scrawl(g, 24, w - 70, h / 2, 40, '#8a3038', 15), scrawl(g, 24, w - 70, h / 2, 40, '#c98a7a', 4); }], green: shutter('#7d8078', ['#5d8f62', '#2f3a34']),
  },
  street: [['clear', 'W', 6, 2, 3, 'stuff']],
  glows: [['N', 8.3, 1.4, 3.8, 2.6, 2.2, 1.5], ['N', 13.3, 1.4, 3, 2.6, 2, 1.2], ['W', 4.5, 2, 4.5, 2.7, 2, 1.1]],
};

// ---- the music school, with the blue jeans of 1950
const CHAFF = 0xcdc6b8, G3 = 4.6, H3 = 3.5, L3 = 17.84, AX3 = up(6, (k) => [1.6 + 2.93 * k]);
const music = {
  name: 'egnatia-chalkeon music', at: AT, seed: 5106, levels: 4, gf: G3, fh: H3, back: 0, first: 9, paint: CHAFF, worn: 0.4,
  ring: [[23.4, 31.7, 0], [14.5, 45, 0], [-0.3, 35.2, 0], [8.5, 21.9, 1]], frames: { N: { wall: 3 } }, storeys: { 3: [[17.83, 'blind']] },
  plain: [['N', 0, null, -0.8, G3, 0, 0x554e46]],
  panes: [['N', 11.8, 14.5, 0.1, 2.6, 0.06, BIG, CLOTHES, 2], ['N', 14.9, 17.5, 0.1, 2.6, 0.06, BIG, CLOTHES, 2], ['N', 7.1, 9.1, 0.1, 2.6, 0.06, BIG, SMALL, 1], ['N', 3.7, 6.6, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['N', 0.4, 3.2, 0.1, 2.7, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...up(3, (k) => AX3.flatMap((u) => [['N', u - 0.85, u + 0.85, G3 + H3 * k + 2.75, G3 + H3 * k + 2.95, 0, 0.18, 0xded8cb], ['N', u - 1.05, u + 1.05, G3 + H3 * k - 0.1, G3 + H3 * k + 0.1, 0, 0.8, 0xded8cb]])), ['N', 0, L3, G3 + 3 * H3 - 0.2, G3 + 3 * H3 + 0.15, 0, 0.7, 0xded8cb],
    ['N', 0, L3, 3.85, 4.1, 0, 1.6, 0x8f887b], ...[0, 3.25, 6.65, 9.15, 11.35, 17.5].map((u) => ['N', u, u + 0.34, -0.4, 3.85, 0, 0.18, 0x968e80]), ['N', 7, 9.15, 2.6, 3.4, 0, 0.12, 0xc9832e],
  ],
  rails: up(3, (k) => AX3.map((u) => ['N', u - 1.03, u + 1.03, G3 + H3 * k + 0.1, 0.9, 0.76, 'ornate', 0x3a3a3a])),
  boards: [
    ...up(3, (k) => AX3.map((u) => ['N', u - 0.7, u + 0.7, G3 + H3 * k + 0.12, G3 + H3 * k + 2.7, 0.04, 'sash'])), ['N', 2.2, 15.2, G3 + 3 * H3 + 0.3, G3 + 3 * H3 + 1.7, 0.1, 'school', 0.3],
    ['N', 14.9, 17.7, 3.05, 3.85, 0.2, 'old', 0.4], ['N', 11.6, 17.7, 2.62, 3.03, 0.22, 'since', 0.6], ['N', 9.5, 11.3, 0, 2.9, 0.07, 'door'], ['N', 3.7, 6.6, 2.8, 3.5, 0.1, 'dark', 0.5], ['N', 0.4, 3.2, 2.8, 3.5, 0.1, 'pale', 0.5],
  ],
  pictures: {
    sash: [90, 150, (g, w, h) => { ground(g, w, h, '#cdc6b8'), (g.fillStyle = '#ecebe6'), g.fillRect(8, 4, w - 16, h - 4); for (const x of [14, 48]) (g.fillStyle = '#46525a'), g.fillRect(x, 10, 28, 34), g.fillRect(x, 50, 28, 92), (g.fillStyle = 'rgba(200,215,225,.35)'), g.fillRect(x, 50, 28, 26); }],
    // the letters stand on the roof before the sky: the board has the colour of the wall behind them
    school: plate(700, 76, '#d3ccbd', [['ΣΥΓΧΡΟΝΟ  ΩΔΕΙΟ', 0.54, 'didot', 66, '#a2392f']]),
    old: plate(280, 80, '#c2ab84', [['ΚΑΠΡΑΛΟΥ', 0.32, 'wide', 38, '#3a2f26'], ['ΜΠΛΟΥΤΖΙΝ', 0.74, 'round', 24, '#3a2f26']]), since: [560, 40, (g, w, h) => { ground(g, w, h, '#eae7e0'), says(g, 'KAPRALOS', w * 0.24, h * 0.54, w * 0.36, 'wide', 30, '#22305a'), says(g, 'JEANS', w * 0.57, h * 0.54, w * 0.22, 'wide', 30, '#b8432e'), says(g, 'από το', w * 0.75, h * 0.56, 60, 'round', 15, '#3a3a3a', 400), says(g, '1950', w * 0.89, h * 0.54, 80, 'wide', 30, '#22305a'); }],
    door: [120, 190, (g, w, h) => { ground(g, w, h, '#4a443c'), (g.fillStyle = '#222427'), g.fillRect(10, 14, w / 2 - 13, h - 14), g.fillRect(w / 2 + 3, 14, w / 2 - 13, h - 14); }], dark: glare('#2a2724', '#dcd2be'), pale: glare('#c9c2b2', '#5a3a30'),
  },
  glows: [['N', 13.2, 1.4, 3.4, 2.7, 2.2, 1.6], ['N', 16.2, 1.4, 3.4, 2.7, 2.2, 1.6], ['N', 8.1, 1.3, 2.6, 2.8, 1.9, 0.9]],
};

// ---- the tower of balconies over the pharmacy with the clock, and BARISTAS at the corner
const PEARL = 0xe6e2da, G4 = 6.6, H4 = 3.05, SL = 17.13, EL = 11.43, AWN = 0x1f4fb8;
const baristas = {
  name: 'egnatia-chalkeon baristas', at: AT, seed: 9057, levels: 9, gf: G4, fh: H4, back: 0, first: 1, paint: 0xe3cdae, slab: [0.24, 0xece8e0], flats: { rail: 'bars', iron: 0xd6d3cb, cloth: 0xcfc3a8 },
  ring: [[-3.3, -39.2, 0], [11.1, -29.5, 1], [4.6, -20.1, 1], [-9.7, -29.5, 0]], frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[11.43, 'flats']], 2: [[17.11, 'flats']] },
  plain: [['S', 0, null, -0.8, G4, 0, PEARL, 0], ['E', 0, null, -0.8, G4, 0, PEARL, 0]],
  panes: [
    ['S', 3.35, 4.7, 0, 2.7, 0.1, BIG, PHARMACY, 1], ['S', 1.35, 2.7, 0.1, 2.7, 0.06, BIG, PHARMACY, 1], ['S', 4.95, 6.5, 0.1, 2.7, 0.06, BIG, PHARMACY, 1], ['S', 7.1, 9.4, 0.1, 1.95, 0.06, BIG, SMALL, 1], ['S', 10, 12.6, 0.1, 2.5, 0.06, BIG, SMALL, 2], ['S', 13.4, 16.4, 0, 2.9, 0.06, BIG, CAFE, 2], ['E', 0.6, 3, 0, 2.9, 0.06, BIG, CAFE, 1],
    ['S', 13.6, 14.9, 4.35, 6, 0.06, BIG, CAFE, 1], ['S', 15.2, 16.5, 4.35, 6, 0.06, BIG, CAFE, 1], ['E', 0.6, 1.9, 4.35, 6, 0.06, BIG, CAFE, 1], ['E', 2.1, 3.2, 4.35, 6, 0.06, BIG, CAFE, 1], ...[3.8, 6.4, 9].flatMap((u) => [['E', u, u + 1.6, 0, 2.9, 0.06, BIG, OFFICE, 1], ['E', u, u + 1.6, 4.3, 5.9, 0.06, BIG, OFFICE, 1]]), ['S', 7.2, 9.4, 4.6, 6, 0.06, BIG, OFFICE, 2], ['S', 10, 12.5, 4.5, 6, 0.06, BIG, OFFICE, 2],
  ],
  boxes: [
    ['S', 0.9, 6.75, -0.4, 6.1, 0, 0.08, 0xe9eceb], ['S', 0.9, 6.75, 2.75, 4.7, 0, 0.16, 0x3d4242], ['S', 0.9, 6.75, 4.7, 6.1, 0, 0.12, 0x8d9291], ['S', 2.72, 3.3, -0.2, 2.75, 0, 0.14, 0x33393a], ...[6.75, 9.55, 12.75].map((u) => ['S', u, u + 0.32, -0.4, 6.2, 0, 0.2, 0xb0a58f]), ['S', 7.05, 9.55, 2, 2.35, 0, 0.5, 0x8c7a5e], ['S', 9.9, 12.75, 2.5, 2.75, 0, 0.5, 0xb3a284],
    ['S', 16.45, SL, -0.4, 6.3, 0, 0.12, 0xf0eeea], ['E', 0, 0.5, -0.4, 6.3, 0, 0.12, 0xf0eeea], ...[3.2, 5.6, 8.2, 10.8].map((u) => ['E', u, u + 0.5, -0.4, 6.3, 0, 0.14, 0xf0eeea]), ['S', 0, SL, 6.25, 6.6, 0, 1.4, PEARL], ['E', 0, EL, 6.25, 6.6, 0, 1.4, PEARL],
  ],
  cloths: [['S', 13.1, 17.1, 3.35, 1.4, 0.75, AWN, 0.14], ['E', 0.1, 3.3, 3.35, 1.4, 0.75, AWN, 0.14]],
  boards: [
    ['S', 1.1, 6.6, 3.05, 3.95, 0.18, 'pharmacy', 1.4], ['S', 2.4, 5.2, 4.1, 4.6, 0.18, 'clock', 1.8], ['S', 6.5, 7.2, 2.95, 3.65, 0.5, 'cross', 2], ['S', 0.05, 0.85, 0, 2.6, 0.06, 'grille'],
    ['S', 7.1, 9.5, 2.95, 4.25, 0.1, 'gold', 0.5], ['S', 7.1, 9.4, 1.95, 2.0, 0.09, 'thin'], ['S', 9.95, 12.7, 2.95, 4.05, 0.1, 'watch', 0.4], ['S', 13.2, 17, 3.4, 4.2, 0.15, 'tie', 0.7], ['E', 0.1, 3.3, 3.4, 4.2, 0.15, 'tie', 0.7], ['S', 13.95, 14.55, 4.85, 5.45, 0.09, 'dot', 0.4], ['E', 0.95, 1.55, 4.85, 5.45, 0.09, 'dot', 0.4],
    ['E', 3.4, 6.9, 3.2, 3.95, 0.18, 'ermis', 0.4], ['E', 7.7, 11.2, 3.2, 3.95, 0.18, 'ermis', 0.4],
  ],
  pictures: {
    pharmacy: plate(520, 86, '#3d4242', [['ΦΑΡΜΑΚΕΙΟ', 0.52, 'wide', 62, '#3fe07e']]), clock: plate(240, 44, '#101512', []), cross, thin: plate(40, 4, '#c9a24a', []),
    grille: [70, 200, (g, w, h) => { ground(g, w, h, '#4a443a'), (g.fillStyle = '#8a7a60'); for (let v = 6; v < h; v += 9) for (let x = 6; x < w - 4; x += 9) g.fillRect(x, v, 4, 5); }],
    gold: plate(230, 124, '#2d2b27', [['ΑΓΟΡΑ', 0.3, 'wide', 44, '#d9d2bf'], ['ΧΡΥΣΟΥ', 0.7, 'wide', 44, '#d9d2bf']]), watch: plate(270, 108, '#5a4a40', [['ΑΛΕΞΙΑΔΗΣ', 0.36, 'didot', 38, '#dcd2c0'], ['ΩΡΟΛΟΓΙΑ · ΚΟΣΜΗΜΑΤΑ', 0.74, 'round', 19, '#dcd2c0']]),
    tie: [380, 80, (g, w, h) => { ground(g, w, h, '#e9edf2'), (g.fillStyle = '#1c2c56'), g.beginPath(), g.moveTo(20, 24), g.lineTo(48, 38), g.lineTo(76, 24), g.lineTo(76, 58), g.lineTo(48, 44), g.lineTo(20, 58), g.fill(), says(g, 'BARISTAS', w * 0.59, h * 0.54, w * 0.68, 'tight', 60, '#1c3f86'); }],
    dot: [60, 60, (g, w, h) => { ground(g, w, h, '#5a6068'), (g.fillStyle = '#eceef0'), g.beginPath(), g.arc(30, 30, 28, 0, 7), g.fill(), (g.fillStyle = '#1c2c56'), g.fillRect(17, 25, 26, 9); }], ermis: plate(350, 75, '#e9e0c6', [['ALPHA ERMIS', 0.52, 'didot', 44, '#4a3b26']]),
  },
  glows: [['S', 4, 1.4, 3.8, 1.9, 2.8, 2.2], ['S', 15, 1.4, 3.2, 2.7, 2.5, 2.1], ['E', 1.8, 1.4, 3, 2.7, 2.5, 2.1]],
};

// ---- the flats with the orange toho and the barber
const PEACH = 0xdcc39c, G5 = 4.5, L5 = 13.8;
const toho = {
  name: 'egnatia-chalkeon toho', at: AT, seed: 9056, levels: 9, gf: G5, fh: 3.05, back: 0, first: 1, paint: PEACH, slab: [0.22, 0xe0cfae], worn: 0.3, flats: { rail: 'bars', iron: 0x7f7a6e, cloth: 0xd8c9a6 },
  ring: [[-14, -47.9, 2], [-11.2, -46.1, 2], [-9.1, -49.1, 2], [-2.1, -44.4, 2], [-4.5, -40.8, 2], [-2.9, -39.7, 0], [-9.7, -29.5, 1], [-21.2, -37.1, 0]], frames: { S: { wall: 6 } }, storeys: { 6: [[13.78, 'flats']] },
  plain: [['S', 0, null, -0.8, G5, 0, 0x857c6d]],
  panes: [['S', 6.2, 9.3, 0.1, 2.6, 0.06, BIG, SMALL, 2]],
  boxes: [['S', 0, L5, 3.9, 4.3, 0, 1.3, 0xcbb994], ['S', 9.7, 10.25, -0.4, 3.75, 0, 0.35, 0xe06a1c], ['S', 12.9, 13.45, -0.4, 3.75, 0, 0.35, 0xe06a1c], ['S', 9.7, 13.45, 2.75, 3.75, 0, 0.35, 0xe06a1c], ...[0, 2, 4.1, 5.85, 13.45].map((u) => ['S', u, u + 0.2, -0.4, 3.9, 0, 0.18, 0xa59a86])],
  rails: [['S', 0.1, 9.4, G5 + 0.15, 0.95, 1.62, 'net', 0x3fa57c]],
  boards: [
    ['S', 10.25, 11.5, 0, 2.75, 0.2, 'atm', 0.8], ['S', 11.5, 12.9, 0, 2.75, 0.08, 'way', 0.5], ['S', 11, 12.2, 2.85, 3.7, 0.38, 'toho', 0.8], ['S', 6, 9.6, 2.7, 3.5, 0.14, 'hair', 0.7], ['S', 6.2, 9.3, 0.1, 0.95, 0.09, 'faces', 0.1], ['S', 5.95, 6.2, 1.2, 2.6, 0.2, 'pole', 0.6], ['S', 9.32, 9.6, 1.2, 2.6, 0.2, 'pole', 0.6],
    ['S', 2.2, 4.1, 0, 2.9, 0.08, 'shut'], ['S', 2.2, 4.1, 2.95, 3.7, 0.12, 'optics', 0.2], ['S', 0.2, 2, 0, 2.9, 0.08, 'bills'], ['S', 0.2, 2, 2.95, 3.7, 0.12, 'old'], ['S', 4.35, 5.85, 0, 2.9, 0.06, 'door'], ['S', 9.7, 13.2, G5 + 3, G5 + 3.75, 1.62, 'physio', 0.2], ['S', 7.6, 9.2, G5 + 0.2, G5 + 1.3, 1.68, 'plate', 0.1],
  ],
  pictures: {
    atm: [130, 270, (g, w, h) => { ground(g, w, h, '#1f2f80'), (g.fillStyle = '#e8a821'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w, 0), g.lineTo(w, h * 0.2), g.lineTo(0, h * 0.42), g.fill(), says(g, 'ATM', w / 2, h * 0.16, w * 0.7, 'round', 38, '#1f2f80'), (g.fillStyle = '#14161c'), g.fillRect(w * 0.18, h * 0.42, w * 0.6, h * 0.4), (g.fillStyle = '#5fb4d8'), g.fillRect(w * 0.27, h * 0.47, w * 0.42, h * 0.11); }],
    way: [140, 260, (g, w, h) => { ground(g, w, h, '#1b1c24'), (g.fillStyle = '#e06a1c'), g.fillRect(0, 0, 26, h), (g.fillStyle = '#4a6ad0'); for (let k = 0; k < 5; k++) g.fillRect(44 + k * 5, 20 + k * 20, 70 - k * 10, 5); (g.fillStyle = '#f0ede6'); for (let k = 0; k < 4; k++) g.beginPath(), g.arc(13, 40 + k * 56, 9, 0, 7), g.fill(); }],
    toho: [120, 84, (g, w, h) => { ground(g, w, h, '#e06a1c'), (g.strokeStyle = '#ffffff'), (g.lineWidth = 6), g.beginPath(), g.arc(w / 2, 24, 15, 0, 7), g.stroke(), (g.fillStyle = '#ffffff'), g.fillRect(14, 48, w - 28, 30), says(g, 'toho', w / 2, 62, 80, 'soft', 32, '#1d1c1c'); }],
    hair: [360, 80, (g, w, h) => { ground(g, w, h, '#16161a'), says(g, 'ΚΟΜΜΩΤΗΡΙΟ', w / 2, h * 0.68, w * 0.66, 'round', 34, '#dfe2ea', 400), (g.strokeStyle = '#dfe2ea'), (g.lineWidth = 4), g.beginPath(), g.moveTo(w * 0.36, 26), g.lineTo(w * 0.5, 14), g.lineTo(w * 0.64, 26), g.moveTo(w * 0.42, 14), g.lineTo(w * 0.5, 26), g.lineTo(w * 0.58, 14), g.stroke(); for (const x of [18, w - 34]) for (let k = 0; k < 4; k++) (g.fillStyle = ['#c23a42', '#f0ede6', '#3a5ab0', '#f0ede6'][k]), g.fillRect(x, 12 + k * 14, 16, 13); }],
    // heads as a barber has them in his window, without a face
    faces: [280, 76, (g, w, h) => { ground(g, w, h, '#c9ccd2'); for (let k = 0; k < 5; k++) (g.fillStyle = ['#e3d2c4', '#2b2d36'][k % 2]), g.fillRect(k * 56, 0, 54, h), (g.fillStyle = '#b98f76'), g.beginPath(), g.ellipse(k * 56 + 27, 44, 14, 19, 0, 0, 7), g.fill(), (g.fillStyle = '#2b1f1a'), g.beginPath(), g.ellipse(k * 56 + 27, 29, 15, 10, 0, 0, 7), g.fill(); }],
    pole: [28, 140, (g, w, h) => { ground(g, w, h, '#f0ede6'), (g.lineWidth = 8); for (let k = -1; k < 9; k++) (g.strokeStyle = k % 2 ? '#c23a42' : '#3a5ab0'), g.beginPath(), g.moveTo(-4, k * 18 + 24), g.lineTo(w + 4, k * 18), g.stroke(); }],
    shut: shutter('#6d6a62', ['#8a7a3c']), optics: plate(190, 74, '#4d4a45', [['Οπτικά', 0.52, 'fat', 42, '#c9c3b5']]), bills: bills('#8a4a48', 3, 170), old: glare('#3a4a40', '#8fa595', 170), door: [120, 210, (g, w, h) => { ground(g, w, h, '#857c6d'), (g.fillStyle = '#5a5349'), g.fillRect(8, 10, w - 16, h - 10), (g.fillStyle = '#262a2c'), g.fillRect(16, 22, 38, h - 60), g.fillRect(64, 22, 38, h - 60); }],
    physio: plate(330, 72, '#4f4a42', [['ΦΥΣΙΚΟΘΕΡΑΠΕΙΑ', 0.52, 'round', 38, '#ddd6c6']]), plate: [150, 104, (g, w, h) => { ground(g, w, h, '#dfeae6'), (g.fillStyle = '#4a9a9a'), g.fillRect(w * 0.42, 24, 24, 46), (g.fillStyle = '#6a7a7a'); for (let k = 0; k < 4; k++) g.fillRect(10, 26 + k * 16, 44, 5), g.fillRect(w - 54, 26 + k * 16, 44, 5); }],
  },
  glows: [['S', 11.6, 1.3, 3.2, 2.9, 1.8, 0.8], ['S', 7.8, 1.3, 3, 2, 2.1, 2.4]],
};

export const PORTRAITS = { '21_25': { 5103: blue, 5104: tours, 5107: towers, 5106: music, 9057: baristas, 9056: toho } };
