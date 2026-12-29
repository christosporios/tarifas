// Σιντριβάνι: Εγνατία, Εθνικής Αμύνης and Αγγελάκη, measured on panoramas of 4 May 2026 (mapillary 1488526485993250, 943205405226210, 2885710368438111, 4298145163785845, 1479009293925041, 4333285617000827)
// and 11 August 2026 (1239452261606635, 27700346092991736, 1581154530088838). All were taken on working days. See src/world/portrait.js for what the numbers are.
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [1074, 160], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const upright = (g, w, h, word, face, size, col) => [...word].forEach((c, k) => says(g, c, w / 2, (h * (k + 0.5)) / word.length, w, face, size, col));

// ---- white tiles with the sun of Vergina, over the shop of Παπαποστόλου
const TILES = 0xdfe2e2, F = 2.95, G = 5.3;
const tiles = (g, w, h) => { ground(g, w, h, '#dadddd'), (g.strokeStyle = '#a9aeb0'), (g.lineWidth = 2); for (let x = 0; x <= w; x += w / 7) g.beginPath(), g.moveTo(x, 0), g.lineTo(x, h), g.stroke(); for (let y = 0; y <= h; y += h / 4) g.beginPath(), g.moveTo(0, y), g.lineTo(w, y), g.stroke(); };
function sun(g, w, h) {
  tiles(g, w, h), (g.fillStyle = '#b5803c'), g.save(), g.translate(w / 2, h / 2);
  for (let k = 0; k < 16; k++) g.save(), g.rotate((k * Math.PI) / 8), g.beginPath(), g.moveTo(-5, -h * 0.13), g.lineTo(0, -h * (k % 2 ? 0.33 : 0.46)), g.lineTo(5, -h * 0.13), g.fill(), g.restore();
  g.beginPath(), g.arc(0, 0, h * 0.11, 0, 7), g.fill(), g.restore();
}
const papa = {
  name: 'sintrivani-angelaki papapostolou', at: AT, seed: 29472, levels: 8, gf: G, fh: F, back: 0, first: 9, paint: TILES,
  ring: [[-54.3, 31, 2], [-62.9, 22.3, 0], [-65.7, 13, 0], [-55.7, 4.4, 1], [-36, 27.3, 1], [-43.8, 38.7, 0]], frames: { N: { wall: 3 }, E: { wall: 4 } }, storeys: { 3: [[30.21, 'blind']], 4: [[13.81, 'blind']] },
  plain: [['N', 0, null, -0.8, G, 0, 0x4b4d4e], ['E', 0, null, -0.8, G, 0, 0x4b4d4e]],
  panes: [
    ['N', 0.7, 4.6, 0.3, 4.1, 0.05, BIG, CLOTHES, 2], ['N', 5.2, 8.4, 0.1, 4.1, 0.05, BIG, CLOTHES, 2], ['N', 8.8, 10.2, 0.3, 4.1, 0.05, BIG, CLOTHES, 1], ['N', 12, 14.6, 0.4, 3.9, 0.05, BIG, OFFICE, 3], ['N', 18.2, 27.5, 0.2, 3.3, 0.05, BIG, CAFE, 5], ['E', 8.6, 13.4, 0.3, 4.1, 0.05, BIG, CLOTHES, 3], ['E', 1, 7.6, 0.3, 3.8, 0.05, BIG, SMALL, 3],
    ...up(7, (k) => { const y = G + F * k; return [['N', 8.3, 10, y + 0.35, y + F - 0.15, 0.06, BIG, OFFICE, 2, k + 1], ['N', 10.8, 13.8, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1], ['N', 15, 18.4, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1], ['N', 20, 23, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1], ['N', 25, 28.6, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1], ['E', 1, 4.4, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1], ['E', 6, 9.4, y + 0.1, y + 2.35, 0.04, WINDOW, 0, 1, k + 1]]; }),
  ],
  boxes: [
    ...up(7, (k) => [['N', 10.4, 30, G + F * k - 0.22, G + F * k, 0, 1.45, 0xb7bbbc], ['E', 0.2, 10.6, G + F * k - 0.22, G + F * k, 0, 1.45, 0xb7bbbc], ['N', 8.2, 8.32, G + F * k, G + F * (k + 1), 0, 0.12, 0xc5c9ca], ['N', 8.2, 10.1, G + F * k, G + F * k + 0.35, 0, 0.1, 0xc5c9ca]]),
    ['N', -1.5, 12.6, 4.15, 5.1, 0, 1.5, 0xe4e4e2], ['E', 2, 15.3, 4.15, 5.1, 0, 1.5, 0xe4e4e2], ['N', 12.6, 30, 4.3, 5.05, 0, 1.3, 0x9da1a3], ['N', 16.6, 25.6, 3.7, 4.3, 0, 1.6, 0x2b2c2e], ['N', 16.8, 17.7, -0.4, 4.3, 0, 0.3, 0xb3b2ab], ['N', 14.9, 16.7, -0.4, 4.3, 0, 0.1, 0x8a5f30],
    ['N', 0, 30.2, 25.9, 26.3, 0, 1.5, 0xc3c7c8], ['N', 11, 29, 26.3, 28.6, -8, -2.4, 0xcfd2d2],
  ],
  rounds: [['N', 0.35, 0.5, 0.32, -0.4, 4.2, 0xb39c84], ['N', 4.9, 0.5, 0.25, -0.4, 4.2, 0x9aa09f], ['N', 10.6, 0.5, 0.25, -0.4, 4.2, 0x9aa09f]],
  rails: up(7, (k) => [['N', 10.4, 30, G + F * k, 1, 1.42, 'glass', 0xdfe5e6], ['E', 0.2, 10.6, G + F * k, 1, 1.42, 'glass', 0xdfe5e6]]),
  boards: [...up(7, (k) => [['N', 0.02, 8.2, G + F * k, G + F * (k + 1), 0.04, 'tiles'], ['E', 10.7, 13.79, G + F * k, G + F * (k + 1), 0.04, 'less']]), ['N', 2.6, 5.4, 15.8, 18.6, 0.08, 'sun'], ['N', -1.3, 12.4, 4.2, 5.05, 1.52, 'papa', 0.5], ['E', 5.6, 15.1, 4.2, 5.05, 1.52, 'papa2', 0.5], ['N', 16.7, 25.5, 3.72, 4.28, 1.62, 'hair', 0.5]],
  pictures: {
    tiles: [280, 100, tiles], less: [106, 100, tiles], sun: [150, 150, sun], hair: plate(560, 36, '#2b2c2e', [['ΚΟΜΜΩΤΗΡΙΟ', 0.55, 'wide', 27, '#e6e4dd']]),
    papa: [680, 42, (g, w, h) => { ground(g, w, h, '#e4e4e2'), says(g, 'PAPAPOSTOLOU', w * 0.33, h * 0.54, w * 0.42, 'plain', 38, '#9b2335'), says(g, 'HEALTHCARE TECHNOLOGIES', w * 0.75, h * 0.32, w * 0.36, 'plain', 17, '#55585c'), says(g, 'est. 1914', w * 0.75, h * 0.75, w * 0.2, 'plain', 14, '#9b2335'); }],
    papa2: plate(470, 42, '#e4e4e2', [['PAPAPOSTOLOU', 0.54, 'plain', 38, '#9b2335']]),
  },
  street: [['kiosk', 'E', 3, 4.2, 2.8], ['bush', 'N', 16, 8, 0.7], ['bush', 'N', 20, 8, 0.8], ['bush', 'N', 24, 8, 0.8]],
  glows: [['N', 2.6, 1.6, 3.4, 2.4, 2.3, 2], ['N', 6.8, 1.6, 3.4, 2.4, 2.3, 2], ['E', 11, 1.6, 3.2, 2.4, 2.3, 2], ['N', 22, 1.5, 3.4, 2.4, 2, 1.4]],
};

// ---- the hotel abc
const CREAM = 0xecdcb4, BROWN = 0x7d6a55, WINE = 0x54212a, H = 2.95, B = 4.6;
const tile = (g, w, h) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; ground(g, w, h, '#6d5c4a'); for (let y = 0; y < h; y += 7) for (let x = 0; x < w; x += 7) (g.fillStyle = ['#85715a', '#79664f', '#8f7b63', '#6f5d4a'][Math.floor(4 * r())]), g.fillRect(x, y, 6, 6); };
const BR = [[0.4, 3.2], [3.2, 6.4], [6.4, 9.6], [9.6, 12.8], [12.8, 16]];
const abc = {
  name: 'sintrivani-angelaki abc', at: AT, seed: 29474, levels: 9, gf: B, fh: H, back: 0, first: 9, paint: CREAM,
  ring: [[-23.1, 37.4, 1], [-16.7, 41.2, 1], [-2.7, 50.6, 1], [-4.1, 66.2, 0], [-19.7, 66.1, 2], [-16.3, 53.4, 0], [-29.1, 46.1, 1]], frames: { W: { wall: 6 }, C: { wall: 0 }, N: { wall: 1 }, E: { wall: 2 } }, storeys: { 6: [[10.58, 'blind']], 0: [[7.44, 'blind']], 1: [[16.86, 'blind']], 2: [[15.66, 'blind']] },
  plain: ['W', 'C', 'N', 'E'].map((f) => [f, 0, null, -0.8, B, 0, 0xcfc4a8]),
  panes: [
    ...up(8, (k) => { const y = B + H * k + 0.05, s = k + 1; return [...BR.map(([a, z]) => ['N', a + 0.6, z - 0.7, y, y + 2.2, 0.04, WINDOW, 0, 1, s]), ['C', 0.6, 2.4, y, y + 2.2, 0.04, WINDOW, 0, 1, s], ['C', 3.7, 4.7, y + 0.6, y + 2.3, 0.07, BIG, OFFICE, 1, s], ...[0.9, 4, 7.1].map((u) => ['W', u, u + 1.8, y, y + 2.2, 0.04, WINDOW, 0, 1, s]), ...[4.2, 7.6, 11].map((u) => ['E', u, u + 1.8, y, y + 2.2, 0.04, WINDOW, 0, 1, s]), ['E', 14, 15, y + 0.6, y + 2.2, 0.04, WINDOW, 0, 1, s]]; }),
    ...[0.5, 4.2, 7.9, 12.8].map((u, k) => ['N', u, u + (k === 2 ? 4.2 : 2.9), 0.3, 2.9, 0.05, BIG, CAFE, 2]), ['C', 0.6, 3.4, 0.3, 2.9, 0.05, BIG, CAFE, 2], ['C', 4.1, 6.9, 0.3, 2.9, 0.05, BIG, CAFE, 2], ...[0.6, 4, 7.4].map((u) => ['W', u, u + 2.7, 0.9, 3.3, 0.05, BIG, CAFE, 1]), ...[1, 5, 9.2].map((u) => ['E', u, u + 3.2, 0.3, 2.9, 0.05, BIG, CAFE, 2]),
  ],
  boxes: [
    ...up(8, (k) => { const y = B + H * k; return [['N', 0.4, 16.9, y - 0.2, y, 0, 1.3, 0xe9e0c8], ['C', 0, 3.1, y - 0.2, y, 0, 1.3, 0xe9e0c8], ['W', 0.2, 10.2, y - 0.2, y, 0, 1.3, 0xe9e0c8], ['E', 3.4, 13, y - 0.2, y, 0, 1.2, 0xe9e0c8], ['N', 0.4, 16.9, y + 0.96, y + 1.06, 1.22, 1.34, WINE], ['C', 0, 3.1, y + 0.96, y + 1.06, 1.22, 1.34, WINE], ['W', 0.2, 10.2, y + 0.96, y + 1.06, 1.22, 1.34, WINE], ['E', 3.4, 13, y + 0.96, y + 1.06, 1.12, 1.24, WINE]]; }),
    ['N', -0.4, 16.9, B - 0.35, B - 0.02, 0, 2, 0xe3dcc8], ['C', 0, 8, B - 0.35, B - 0.02, 0, 2, 0xe3dcc8], ['W', -0.6, 10.5, B - 0.35, B - 0.02, 0, 2, 0xe3dcc8], ['E', 0, 16, B - 0.35, B - 0.02, 0, 1.6, 0xe3dcc8], ['N', 6.6, 13.4, 3.2, 4.15, 1.3, 1.5, WINE],
    ...[0, 3.5, 7.2, 12.2, 16.2].map((u) => ['N', u, u + 0.45, -0.5, 4.3, 0, 0.2, 0x8d8474]), ...[0, 3.6, 7].map((u) => ['C', u, u + 0.4, -0.5, 4.3, 0, 0.2, 0x8d8474]), ...[0.1, 3.4, 6.8, 10.15].map((u) => ['W', u, u + 0.4, -0.5, 4.3, 0, 0.2, 0x8d8474]), ['N', 0, 16.9, 28.1, 28.5, 0, 1.3, 0xe9e0c8], ['C', 0, 7.4, 28.1, 28.5, 0, 1.3, 0xe9e0c8],
  ],
  rails: up(8, (k) => { const y = B + H * k; return [['N', 0.4, 16.9, y, 0.96, 1.26, 'bars', 0xd8cfb8], ['C', 0, 3.1, y, 0.96, 1.26, 'bars', 0xd8cfb8], ['W', 0.2, 10.2, y, 0.96, 1.26, 'bars', 0xd8cfb8], ['E', 3.4, 13, y, 0.96, 1.16, 'bars', 0xd8cfb8]]; }),
  cloths: [['N', 0.2, 16.4, 3.7, 1.7, 0.6, WINE], ['C', 0.2, 7.2, 3.7, 1.7, 0.6, WINE], ['E', 0.4, 13.6, 3.7, 2.2, 0.8, 0x8f2b30]], sun: true,
  boards: [...up(4, (k) => [['C', 3.15, 7.42, B + 2 * H * k, B + 2 * H * (k + 1), 0.05, 'tile']]), ['C', 5.2, 6.9, 7, 8.6, 0.12, 'abc', 0.3], ['C', 5.7, 6.5, 10, 19, 0.12, 'hotel', 0.3], ['C', 5, 7.1, 25.6, 27.4, 0.12, 'both', 0.4], ['N', 6.65, 13.35, 3.22, 4.13, 1.52, 'sign', 0.6], ['E', 14.2, 15.4, 12, 24, 0.5, 'side', 0.5], ...[0.6, 4, 7.4].map((u, k) => ['W', u, u + 2.7, 0.95, 1.9, 0.07, ['la', 'bar', 'shell'][k]])],
  pictures: {
    tile: [130, 180, tile], abc: [150, 141, (g, w, h) => { tile(g, w, h), says(g, 'abc', w / 2, h / 2, w * 0.9, 'round', 76, '#2f3b36'); }], hotel: [60, 480, (g, w, h) => { tile(g, w, h), upright(g, w, h, 'HOTEL', 'plain', 64, '#2f4a42'); }],
    both: [180, 154, (g, w, h) => { tile(g, w, h), says(g, 'abc', w / 2, h * 0.3, w * 0.8, 'round', 70, '#d9efe4'), says(g, 'HOTEL', w / 2, h * 0.76, w * 0.86, 'plain', 44, '#d9efe4'); }], side: [60, 600, (g, w, h) => { ground(g, w, h, '#d9ccab'), upright(g, w, h * 0.68, 'HOTEL', 'plain', 58, '#8a2a2e'), says(g, 'abc', w / 2, h * 0.86, w * 0.9, 'round', 34, '#8a2a2e'); }],
    sign: plate(560, 76, '#54212a', [['HOTEL    abc    HOTEL', 0.54, 'plain', 46, '#efe6d2']]),
    la: plate(210, 74, '#2d2f2c', [['La Fontaine', 0.55, 'lady', 38, '#e9e6dc']]), bar: plate(210, 74, '#2d2f2c', [['café · bar', 0.55, 'lady', 36, '#e9e6dc']]),
    shell: [210, 74, (g, w, h) => { ground(g, w, h, '#2d2f2c'), (g.strokeStyle = '#e9e6dc'), (g.lineWidth = 2); for (const x of [0.2, 0.5, 0.8]) for (let a = -4; a <= 4; a++) g.beginPath(), g.ellipse(w * x + a * 5, h * 0.7 - 12 + Math.abs(a) * 2, 5, 13, a * 0.2, 0, 7), g.stroke(); }],
  },
  street: [['clear', 'C', 4, 5, 3, 'tree']],
  glows: [['N', 3, 1.5, 3.2, 2.5, 2, 1.3], ['N', 10, 1.8, 3.6, 2.6, 2, 1.3], ['C', 4, 1.5, 3, 2.5, 2, 1.3], ['W', 5.4, 1.5, 3.4, 2.5, 2, 1.3], ['E', 6, 1.5, 3.4, 2.5, 1.9, 1.2]],
};

// ---- the white flats with the chemist's
const flats = {
  name: 'sintrivani-angelaki flats', at: AT, seed: 29496, levels: 8, gf: 4, fh: 3.05, back: 1, first: 1, paint: 0xe9e8e1, slab: [0.22, 0xf3f1ea], flats: { rail: 'glass', iron: 0xe3ece6, cloth: 0xe9e4d6, stripes: false },
  ring: [[-38.4, 59.6, 1], [-29.1, 46.1, 0], [-17.9, 52.5, 0], [-24.4, 67.9, 2]], frames: { W: { wall: 0 } }, storeys: { 0: [[1.4, 'blind'], [8.6, 'flats'], [15, 'flats'], [16.39, 'blind']] },
  plain: [['W', 0, null, -0.8, 4, 0, 0xb9beb4]],
  panes: [['W', 1.6, 4.2, 0.1, 2.8, 0.05, BIG, PHARMACY, 2], ['W', 4.8, 7.4, 0.1, 2.8, 0.05, BIG, PHARMACY, 2], ['W', 8.3, 9.7, 0, 2.6, 0.05, DOOR], ['W', 11, 15, 0.1, 2.8, 0.05, BIG, SMALL, 3]],
  boxes: [['W', 10.2, 10.8, -0.5, 3.6, 0, 0.15, 0xe39a2e], ['W', 15.2, 15.8, -0.5, 3.6, 0, 0.15, 0xe39a2e], ['W', 2.05, 2.35, 2.95, 3.95, 0.7, 0.8, 0x23a455], ['W', 1.7, 2.7, 3.3, 3.6, 0.7, 0.8, 0x23a455]], boards: [['W', 2.9, 7.8, 3, 3.6, 0.06, 'name', 0.5]], pictures: { name: plate(430, 53, '#b9beb4', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'plain', 47, '#1f9a3c']]) },
  glows: [['W', 3, 1.3, 3, 2, 2.3, 2], ['W', 6, 1.3, 3, 2, 2.3, 2], ['W', 13, 1.3, 2.8, 2.4, 1.9, 1.2]],
};

// ---- the offices of ΕΥΑΘ: every storey behind upright tubes, its glass box a little askew
const GW = 4.5, FW = 3.03;
const louvres = (g, w, h) => {
  ground(g, w, h, '#33484c'); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#5f7c82'), f.addColorStop(1, '#2f4348'), (g.fillStyle = f), g.fillRect(0, h * 0.14, w, h * 0.72);
  (g.fillStyle = '#dfe6e4'); for (const x of [0.02, 0.27, 0.52, 0.77]) g.fillRect(w * x, h * 0.16, w * 0.02, h * 0.68), g.fillRect(w * x, h * 0.4, w * 0.23, 3); (g.fillStyle = '#c3cdca'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 2.5, h * 0.97); (g.fillStyle = '#e8ebe9'), g.fillRect(0, h * 0.9, w, h * 0.1), (g.fillStyle = '#20292b'), g.fillRect(0, 0, w, h * 0.045);
};
const drop = (g, x, y, s) => { for (const [c, k] of [['#1d8fd0', 1], ['#3fae49', 0.7], ['#eef1f0', 0.38]]) (g.fillStyle = c), g.beginPath(), g.moveTo(x, y - s * k), g.quadraticCurveTo(x + s * 0.95 * k, y + s * 0.1, x, y + s * 0.75 * k), g.quadraticCurveTo(x - s * 0.95 * k, y + s * 0.1, x, y - s * k), g.fill(); };
const water = {
  name: 'sintrivani-angelaki water', at: AT, seed: 21026, levels: 8, gf: GW, fh: FW, back: 0, first: 9, paint: 0xeceeec, style: 0,
  ring: [[-34.2, -66.3, 0], [-24.4, -59.8, 1], [-34.5, -44.3, 1], [-44.3, -50.8, 0]], frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[18.5, 'blind']], 2: [[11.77, 'blind']] },
  plain: [['E', 0, null, -0.8, GW, 0, 0xe2e3df], ['S', 0, null, -0.8, GW, 0, 0xe2e3df]],
  panes: [['S', 0.5, 3.1, 0.1, 2.8, 0.05, BIG, OFFICE, 2]],
  boxes: [
    ...up(7, (k) => { const y = GW + FW * k; return [['S', 3.4, 12.55, y + 0.1, y + 0.2, 0.1, 0.85, 0x3c4a4c], ['E', -0.8, 16, y + 0.1, y + 0.2, 0.1, 0.85, 0x3c4a4c]]; }), ['S', 0, 11.8, 25.6, 26.6, -0.3, 0.1, 0xf1f2f0], ['E', 0, 18.5, 25.6, 26.6, -0.3, 0.1, 0xf1f2f0], ['S', 0, 11.8, 3.3, GW, 0, 0.12, 0xd6d8d0], ['E', 0, 18.5, 3.3, GW, 0, 0.12, 0xd6d8d0],
    ...[0, 3.3, 7.3, 11.3].map((u) => ['S', u, u + 0.5, -0.6, 3.3, 0, 0.14, 0xf1f2f0]), ...[0, 3.6, 7.2, 10.8, 14.4, 18].map((u) => ['E', u, u + 0.5, -0.6, 3.3, 0, 0.14, 0xf1f2f0]),
  ],
  boards: [...up(7, (k) => { const y = GW + FW * k; return [['S', 3.5, 12.5, y + 0.2, y + FW + 0.05, 0.8, 'nine', 0], ['E', -0.75, 7.6, y + 0.2, y + FW + 0.05, 0.8, 'nine', 0], ['E', 7.6, 15.95, y + 0.2, y + FW + 0.05, 0.8, 'nine', 0]]; }), ['S', 3.9, 7.2, 0, 3.2, 0.05, 'roll'], ['S', 7.9, 11.2, 0, 3.2, 0.05, 'roll'], ...[0.6, 4.2, 7.8, 11.4, 15].map((u) => ['E', u, u + 2.9, 0, 3.2, 0.05, 'roll']), ['S', 3.4, 7.2, 4.62, 5.8, 0.95, 'logo', 0.5], ['E', 16.5, 18.2, 17.6, 25.2, 0.08, 'tall', 0.5]],
  pictures: {
    nine: [360, 120, louvres], roll: [130, 130, (g, w, h) => { ground(g, w, h, '#8f9693'), (g.fillStyle = '#7a817e'); for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 2); }],
    logo: [380, 118, (g, w, h) => { ground(g, w, h, '#eceeec'), drop(g, 58, 62, 50), says(g, 'ευαθ', w * 0.62, h * 0.48, w * 0.6, 'round', 92, '#1d8fd0'); }],
    tall: [100, 447, (g, w, h) => { ground(g, w, h, '#eceeec'), drop(g, w / 2, 66, 46), [...'ευαθ'].forEach((c, k) => says(g, c, w / 2, 160 + 76 * k, w, 'round', 84, '#1d6fc0')); }],
  },
  glows: [['S', 1.8, 1.3, 2.6, 2, 2, 1.8]],
};

// ---- the low cream house of the university behind its railings, one terrace over the other
const EGG = 0xeadfce;
const terraces = {
  name: 'sintrivani-angelaki terraces', at: AT, seed: 28344, levels: 3, gf: 3.6, fh: 3.4, back: 0, first: 9, paint: EGG,
  ring: [[44.3, -27.4, 1], [49.4, -26.6, 1], [50.1, -31, 2], [63.5, -28.8, 1], [65.4, -40.3, 2], [83.4, -37.3, 2], [81.2, -24, 2], [75.9, -24.9, 2], [72.4, -4.1, 1], [41.2, -9.2, 1]], frames: { S: { wall: 8 }, W: { wall: 9 } }, storeys: { 8: [[31.61, 'blind']], 9: [[18.46, 'blind']] },
  plain: [['S', 0, null, -0.8, 3.6, 0, EGG], ['W', 0, null, -0.8, 3.6, 0, EGG]],
  panes: [0, 1, 2].flatMap((k) => [...up(6, (n) => [['S', 1 + 5.1 * n, 4.8 + 5.1 * n, 0.5 + 3.5 * k, 2.8 + 3.5 * k, 0.05, BIG, OFFICE, 3, k]]), ...up(3, (n) => [['W', 1.4 + 5.8 * n, 5 + 5.8 * n, 0.5 + 3.5 * k, 2.8 + 3.5 * k, 0.05, BIG, OFFICE, 2, k]])]),
  boxes: [
    ...[1, 2].flatMap((k) => [['S', 0, 31.6, 3.3 + 3.45 * (k - 1), 4.4 + 3.45 * (k - 1), 0, 2.6 - 0.9 * k, 0xf2ead9], ['W', 0, 18.4, 3.3 + 3.45 * (k - 1), 4.4 + 3.45 * (k - 1), 0, 2.6 - 0.9 * k, 0xf2ead9]]), ['S', -0.6, 32, 10.3, 10.65, 0, 1.6, 0xb99f7f], ['W', -0.6, 19, 10.3, 10.65, 0, 1.6, 0xb99f7f],
    ...up(7, (n) => [['S', 0.2 + 5.1 * n, 0.8 + 5.1 * n, -0.6, 10.3, 0, 0.9, EGG]]), ['S', 6, 8.6, 10.6, 13.2, -7, -4, EGG], ['S', 6.6, 7.9, 13.2, 14, -6.2, -5, 0xa35a3c],
  ],
  boards: [], pictures: {}, street: [['cypress', 'S', 4, 4.5, 0.7], ['cypress', 'S', 12, 4.5, 0.6], ['cypress', 'S', 14.5, 4.5, 0.75], ['cypress', 'S', 24, 4.5, 0.7]],
};

export const PORTRAITS = { '25_27': { 29472: papa, 29474: abc, 29496: flats, 21026: water, 28344: terraces } };
