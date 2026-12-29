// Νίκης and Δημητρίου Γούναρη, measured on panoramas of Saturday 8 August 2026 (mapillary 2092055575077895, 1553025059637047, 1736663294149184, 1574254627580571, 1359918269071653, 2051097365495046, 1579979537009491).
// The joints between the houses lie 2 to 3 m from where the map has them, as the photographs have it.
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, MARKET, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [564, 564], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---- the house of Starbucks: a concrete canopy, and white parapets round the corner on every storey
/** What stands behind a long balcony: doors of glass, shutters and curtains. Painted, for the windows of the game are small ones in a wall. */
const loggia = (seed, wall, shutter, n) => [n * 34, 44, (g, w, h) => {
  ground(g, w, h, wall); const r = dice(seed);
  for (let k = 0; k < n; k++) { const x = k * 34 + 3, q = r(); (g.fillStyle = q < 0.45 ? '#20252a' : q < 0.7 ? shutter : '#8f8a7e'), g.fillRect(x, 4, 27, h - 4), (g.fillStyle = q < 0.45 ? '#3f4a50' : 'rgba(0,0,0,.25)'), q < 0.45 ? g.fillRect(x + 2, 6, 9, h * 0.5) : [0.25, 0.45, 0.65, 0.85].forEach((y) => g.fillRect(x, h * y, 27, 1)), (g.fillStyle = 'rgba(0,0,0,.4)'), g.fillRect(x + 13, 4, 2, h); }
}];
const WHITE = 0xe9e6de, BROWN = 0x5a4334, STONE = 0xc9c4b8, NIGHT = 0x1b1b1c, YELLOW = 0xf0ab2c;
function siren(g, x, y, r, col, back) {
  (g.fillStyle = col), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), (g.strokeStyle = back), (g.lineWidth = r * 0.09);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.beginPath(), g.moveTo(x + s * r * (0.3 + 0.1 * k), y - r * 0.42), g.quadraticCurveTo(x + s * r * (0.42 + 0.14 * k), y, x + s * r * (0.3 + 0.1 * k), y + r * 0.72), g.stroke();
  (g.fillStyle = back), g.beginPath(), g.moveTo(x - r * 0.26, y - r * 0.5), g.lineTo(x - r * 0.24, y - r * 0.8), g.lineTo(x, y - r * 0.62), g.lineTo(x + r * 0.24, y - r * 0.8), g.lineTo(x + r * 0.26, y - r * 0.5), g.fill();
  for (const s of [-1, 1]) g.beginPath(), g.arc(x + s * r * 0.1, y - r * 0.18, r * 0.05, 0, 7), g.fill();
  g.beginPath(), g.moveTo(x - r * 0.1, y + r * 0.06), g.lineTo(x + r * 0.1, y + r * 0.06), g.stroke();
}
const NP = [[6.7, 7.4], [10.2, 10.9], [13.7, 14.4], [17.4, 18.1], [21.2, 21.88]], GP = [[0, 0.7], [3, 3.6], [5.9, 6.5], [8.8, 9.5], [13.6, 14.3], [18.6, 19.3], [23.8, 24.55]];
const cube = {
  name: 'nikis-gounari cube', at: AT, seed: 14843, levels: 8, gf: 5.6, fh: 3.1, back: 0, first: 9, paint: BROWN,
  ring: [[-23.4, -31.4, 0], [-6.2, -47.9, 0], [7.44, -36.44, 1], [-7.16, -16.74, 1]], frames: { N: { wall: 3 }, G: { wall: 2 } }, storeys: { 3: [[21.88, 'blind']], 2: [[24.52, 'blind']] },
  plain: [['N', 0, null, -0.8, 5.6, 0, 0x3a3836], ['G', 0, null, -0.8, 5.6, 0, 0x2b2a29]],
  panes: [
    ['N', 0.6, 3.2, 0, 3.1, 0.05, BIG, CAFE, 1], ['N', 3.4, 6.6, 0, 3.1, 0.05, BIG, CAFE, 3], ...[[7.4, 10.2], [10.9, 13.7], [14.4, 17.4], [18.1, 21.3]].flatMap(([a, z]) => [['N', a, z, 0.1, 3.05, 0.05, BIG, CAFE, 1], ['N', a, z, 3.2, 5, 0.05, BIG, CAFE, 1]]),
    ...[[0.7, 3], [3.6, 5.9], [6.5, 8.8]].flatMap(([a, z]) => [['G', a, z, 0.1, 3.05, 0.05, BIG, CAFE, 1], ['G', a, z, 3.2, 5, 0.05, BIG, CAFE, 1]]), ['G', 14.6, 18.3, 0.1, 3, 0.05, BIG, OFFICE, 2], ['G', 19.6, 23.5, 0.1, 3, 0.05, BIG, OFFICE, 2],
  ],
  boxes: [
    ...NP.map(([a, z]) => ['N', a, z, -0.8, 5.3, 0, 0.35, STONE]), ...GP.map(([a, z]) => ['G', a, z, -0.8, 5.3, 0, 0.35, STONE]), ['N', 7.4, 21.3, 3.05, 3.2, 0, 0.14, NIGHT], ['G', 0.7, 8.8, 3.05, 3.2, 0, 0.14, NIGHT],
    ['G', 11.6, 12.9, 0, 2.6, 0, 0.1, 0x8a5a34], ['G', 11.4, 13.1, 2.6, 2.75, 0, 0.14, STONE],
  ],
  sweeps: [
    { path: [['N', 0], ['N'], ['G', 24.5]], col: 0xdcd6c8, profile: [[0, 5.2], [1.75, 5.2], [1.75, 6.5], [1.55, 6.5], [1.55, 5.65], [0, 5.62]] },
    ...up(7, (k) => [{ path: [['N', 0], ['N'], ['G', 24.5]], col: WHITE, profile: [[0, 8.55 + 3.1 * k], [1.6, 8.55 + 3.1 * k], [1.6, 9.2 + 3.1 * k], [1.48, 9.2 + 3.1 * k], [1.48, 8.75 + 3.1 * k], [0, 8.74 + 3.1 * k]] }]),
  ],
  rails: up(6, (k) => [['N', 0, 23.5, 9.2 + 3.1 * k, 0.4, 1.52, 'glass', 0x4d565a], ['G', -1.5, 24.5, 9.2 + 3.1 * k, 0.4, 1.52, 'glass', 0x4d565a]]),
  cloths: [
    ['N', 0.3, 5.1, 5.1, 2.4, 2.1, YELLOW], ['N', 5.3, 10.4, 5.1, 2.1, 0.7, NIGHT], ['N', 10.7, 16, 5.1, 2.1, 0.7, NIGHT], ['N', 16.3, 22, 5.1, 2.1, 0.7, NIGHT], ['G', 0.4, 8.7, 5.1, 2.1, 0.7, NIGHT],
    ['N', 1, 9, 11.2, 1.7, 0.9, 0xe2a53c], ['N', 0.4, 17, 14.3, 1.6, 0.7, 0xc98a5e], ['N', 0.5, 7, 17.4, 1.5, 0.6, 0xddd5c2], ['G', 2, 12, 14.3, 1.6, 0.7, 0xb98564], ['G', 9, 17, 17.4, 1.5, 0.6, 0xcfc7b6], ['N', 0.5, 7, 20.5, 1.5, 0.6, 0xddd5c2],
  ],
  boards: [
    ...up(7, (k) => [['N', 0.5, 21.4, 5.75 + 3.1 * k, 8.4 + 3.1 * k, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 === 1 ? 0.1 : 0], ['G', 0.5, 24, 5.75 + 3.1 * k, 8.4 + 3.1 * k, 0.04, k % 2 ? 'rowB' : 'rowA', k % 3 === 2 ? 0.1 : 0]]),
    ['N', 0.4, 5, 3.1, 5, 0, 'join', 0, 'cloth'], ['N', 5.3, 10.4, 3.98, 4.42, 2.13, 'valance', 0.35], ['N', 10.7, 16, 3.98, 4.42, 2.13, 'valance', 0.35], ['N', 16.3, 22, 3.98, 4.42, 2.13, 'valance', 0.35], ['G', 0.4, 8.7, 3.98, 4.42, 2.13, 'valance2', 0.35],
    ['N', 18.2, 21.2, 3.24, 3.68, 0.18, 'name', 1], ['G', 3.7, 5.8, 3.24, 3.6, 0.18, 'name', 1], ['G', 1.2, 2.2, 1.7, 2.7, 0.09, 'green', 0.4], ['N', 21.38, 21.98, 0.7, 2.2, 0.37, 'paper', 0.1], ['G', 0.06, 0.62, 0.7, 2.2, 0.37, 'paper2', 0.1], ['N', 3.4, 6.6, 3.15, 4.1, 0.08, 'dark', 0.3],
  ],
  pictures: {
    rowA: loggia(5, '#54402f', '#5c3b28', 13), rowB: loggia(23, '#4d3a2c', '#523425', 13),
    join: [460, 170, (g, w, h) => { ground(g, w, h, '#f0ab2c'); g.save(), g.translate(w * 0.5, h * 0.52), g.transform(1, 0, -0.18, 1, 0, 0), says(g, 'JO!N', 0, 0, 250, 'wide', 92, '#1d1a17'), g.restore(); says(g, 'Healthy food and juice bars', w * 0.5, h * 0.88, 270, 'plain', 19, '#1d1a17'); (g.fillStyle = '#1d1a17'), g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, r = k % 2 ? 5 : 13; g[k ? 'lineTo' : 'moveTo'](w * 0.84 + r * Math.cos(a), h * 0.26 + r * Math.sin(a)); } g.fill(); }],
    valance: plate(500, 44, '#1b1b1c', [['STARBUCKS', 0.54, 'fat', 34, '#f4f2ec']]), valance2: [760, 44, (g, w, h) => { ground(g, w, h, '#1b1b1c'), says(g, 'STARBUCKS', w * 0.2, h * 0.54, 210, 'fat', 34, '#f4f2ec'), says(g, 'STARBUCKS', w * 0.74, h * 0.54, 210, 'fat', 34, '#f4f2ec'); }],
    name: plate(300, 44, '#22201e', [['STARBUCKS', 0.54, 'fat', 42, '#ffffff']]), green: [110, 110, (g, w, h) => { ground(g, w, h, '#25221f'), siren(g, w / 2, h / 2, w * 0.47, '#f2f0ea', '#0b6b45'), (g.strokeStyle = '#0b6b45'), (g.lineWidth = 9), g.beginPath(), g.arc(w / 2, h / 2, w * 0.44, 0, 7), g.stroke(); }],
    paper: [66, 160, (g, w, h) => { ground(g, w, h, '#8fa587'), siren(g, w / 2, 24, 9, '#f2f0ea', '#4d6b52'), (g.fillStyle = '#b2402e'), g.fillRect(w * 0.55, h * 0.55, 16, 30), (g.fillStyle = '#e8dcc0'), g.fillRect(w * 0.2, h * 0.62, 18, 26); }], paper2: [62, 160, (g, w, h) => { ground(g, w, h, '#8a4b32'), (g.fillStyle = '#d9b48c'), g.fillRect(w * 0.2, h * 0.5, 15, 34), g.fillRect(w * 0.56, h * 0.54, 15, 30); }],
    dark: [300, 90, (g, w, h) => { ground(g, w, h, '#1c1714'), says(g, 'JO!N', w * 0.4, h * 0.5, 170, 'wide', 60, '#e8662a'); }],
  },
  street: [['kiosk', 'N', 14.6, 4.6, 2.8], ['orange', 'N', 2.2, 4.4, 0.9], ['orange', 'N', 9.6, 4.4, 0.9], ['mulberry', 'G', 5.4, 6.6, 0.8], ['mulberry', 'G', 12, 6.8, 0.9], ['mulberry', 'G', 18.6, 6.8, 0.9], ['bush', 'G', 9, 6.8, 0.6], ['bush', 'G', 15.4, 6.8, 0.6]],
  glows: [['N', 3, 1.4, 3, 2.4, 1.8, 1.2], ['N', 12, 1.4, 3.4, 2.2, 1.8, 1.4], ['N', 18.6, 1.4, 3.4, 2.2, 1.8, 1.4], ['G', 4, 1.4, 3.2, 2.2, 1.8, 1.4]],
};

// ---- next to it: dark wood behind long white balconies, and the clothes shop under them
const place = {
  name: 'nikis-gounari place', at: AT, seed: 14844, levels: 10, gf: 5.8, fh: 2.95, back: 0, first: 9, paint: 0x4b382c,
  ring: [[-23.4, -31.4, 1], [-40.3, -46.5, 0], [-25.1, -64.1, 0], [-6.2, -47.9, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[19.9, 'blind'], [22.66, 'blind', { tint: 0xc9c8c2 }]] },
  plain: [['N', 0, null, -0.8, 5.8, 0, 0xb9b8b2]],
  panes: [
    ['N', 0.4, 5.2, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['N', 5.6, 9.8, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['N', 10.2, 13.8, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['N', 14.9, 16.4, 0, 2.7, 0.05, DOOR], ['N', 16.7, 19.3, 0.1, 2.7, 0.05, BIG, OFFICE, 2], ['N', 20.4, 22, 0.1, 2.7, 0.05, BIG, OFFICE, 1], ['N', 0.3, 3.4, 3.7, 5.4, 0.05, BIG, OFFICE, 3], ['N', 15.6, 17.6, 3.7, 5.3, 0.05, BIG, OFFICE, 1], ['N', 17.7, 19.6, 3.7, 5.3, 0.05, BIG, OFFICE, 1],
    ...up(9, (k) => [['N', 20.5, 22, 6.5 + 2.95 * k, 8.2 + 2.95 * k, 0.04, BIG, OFFICE, 1, k + 1]]),
  ],
  boxes: [['N', 0, 22.5, 2.75, 3.45, 0, 0.3, 0xdedcd6], ...[0, 5.2, 9.8, 14, 14.55, 16.4, 19.4].map((u) => ['N', u, u + 0.32, -0.6, 2.75, 0, 0.2, 0x8f9190]), ['N', 3.6, 10.8, 3.6, 5.5, 0, 0.06, 0xc99a72], ['N', 14.6, 15.4, 3.5, 5.6, 0, 0.2, 0xd8d6d0],
    ...up(9, (k) => [['N', 0, 19.9, 5.55 + 2.95 * k, 6.2 + 2.95 * k, 0, 1.6, WHITE], ['N', 19.9, 22.4, 5.6 + 2.95 * k, 5.85 + 2.95 * k, 0, 0.7, WHITE]]), ['N', 0, 22.5, 32.1, 32.6, 0, 1.6, WHITE]],
  rails: up(9, (k) => [['N', 0, 19.9, 6.2 + 2.95 * k, 0.55, 1.55, 'glass', 0x56646a], ['N', 19.9, 22.4, 5.85 + 2.95 * k, 0.9, 0.66, 'glass', 0x8fa6a8]]),
  cloths: [['N', 0.3, 7.6, 2.8, 1.8, 0.7, 0xe4e0d4], ['N', 7.8, 14, 2.8, 1.8, 0.7, 0xe4e0d4], ['N', 0.5, 9, 11.4, 1.5, 0.6, 0xc9a271], ['N', 6, 14, 17.3, 1.5, 0.6, 0xd8cdb6]],
  boards: [...up(9, (k) => [['N', 0.4, 19.6, 6 + 2.95 * k, 8.3 + 2.95 * k, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 === 0 ? 0.1 : 0]]), ['N', 0.1, 3.4, 2.82, 3.4, 0.32, 'hall', 0.3], ['N', 4, 9.4, 2.82, 3.4, 0.32, 'name', 0.5], ['N', 3.7, 10.7, 3.65, 5.45, 0.08, 'mural', 0], ['N', 10.2, 14.3, 2.82, 3.4, 0.32, 'city', 0.3], ['N', 11, 14.4, 3.65, 5.4, 0.09, 'pink', 0.5], ['N', 20.1, 21.2, 3.65, 5.3, 0.09, 'sheet', 0.1], ['N', 21.35, 22.4, 3.65, 5.3, 0.09, 'sheet', 0.1], ['N', 20, 22.4, 2.85, 3.4, 0.32, 'small', 0.2]],
  pictures: {
    rowA: loggia(7, '#4a3226', '#5a3a2a', 12), rowB: loggia(41, '#463024', '#6a4430', 12),
    name: [540, 58, (g, w, h) => { ground(g, w, h, '#dedcd6'), says(g, 'THE PLACE', w * 0.58, h * 0.54, 360, 'didot', 50, '#4a4744'), (g.strokeStyle = '#4a4744'), (g.lineWidth = 4), g.beginPath(), g.moveTo(52, 14), g.lineTo(100, 14), g.moveTo(68, 14), g.lineTo(68, 48), g.moveTo(84, 14), g.lineTo(84, 48), g.arc(90, 22, 12, -1.5, 1.5), g.stroke(); }],
    hall: plate(330, 58, '#dedcd6', [['SHOPPING HALL', 0.52, 'tight', 38, '#4a4744']]),
    // the White Tower at dusk, as it is painted over the shop
    mural: [420, 108, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#c88a5c'), f.addColorStop(1, '#b9774f'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#7d4a34'), g.fillRect(150, 34, 84, 74), g.fillRect(144, 30, 96, 9), g.fillRect(166, 14, 52, 18); for (let k = 0; k < 8; k++) g.fillRect(144 + k * 12.6, 24, 7, 7); for (let k = 0; k < 12; k++) g.beginPath(), g.arc(270 + k * 13, 96 - (k % 4) * 6, 15, 0, 7), g.fill(); }],
    city: plate(410, 58, '#dedcd6', [['THESSALONIKI', 0.52, 'tight', 40, '#4a4744']]), small: plate(240, 55, '#dedcd6', [['THE PLACE', 0.52, 'didot', 32, '#4a4744']]),
    pink: [270, 140, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#b9a2f0'), f.addColorStop(0.5, '#e6b4e8'), f.addColorStop(1, '#7f7ae0'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(255,240,250,.7)'), g.beginPath(), g.ellipse(w * 0.27, h * 0.6, 26, 40, 0.4, 0, 7), g.ellipse(w * 0.76, h * 0.55, 22, 44, -0.3, 0, 7), g.fill(), (g.fillStyle = '#d8d6d0'), g.fillRect(w * 0.5 - 5, 0, 10, h); }],
    sheet: [100, 150, (g, w, h) => { ground(g, w, h, '#eceae6'), (g.fillStyle = '#8c98a0'); for (const [y, l] of [[0.2, 0.5], [0.32, 0.6], [0.38, 0.4], [0.75, 0.3]]) g.fillRect(w * (0.5 - l / 2), h * y, w * l, 4); }],
  },
  street: [['orange', 'N', 3.6, 4.4, 0.8], ['orange', 'N', 10.6, 4.4, 0.8], ['orange', 'N', 18.2, 4.4, 0.8]],
  glows: [['N', 3, 1.3, 3, 2.3, 2, 1.6], ['N', 11, 1.3, 3, 2.3, 2, 1.6], ['N', 17.5, 1.3, 2.6, 2, 2, 1.7]],
};

// ---- the other corner: Γρηγόρης under white balconies between thin posts, and 4all
const GREY = 0x807d77, CREAM = 0xd9d0b8, CHALK = 0xf0efea, SLATE = 0x3b3d42, RED = 0xc4302a, BLUE = 0x2b5596, F0 = 5.5, FH = 3;
const lattice = (cols, rows) => (g, w, h) => {
  ground(g, w, h, '#565a5c'); const a = w / cols, b = h / rows; (g.fillStyle = '#eeede8');
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) (i + j) % 2 ? g.fillRect(a * i - a * 0.18, b * j - b * 0.75, a * 0.36, b * 1.5) : g.fillRect(a * i - a * 0.75, b * j - b * 0.18, a * 1.5, b * 0.36);
  g.strokeStyle = '#f4f3ee', g.lineWidth = 8, g.strokeRect(0, 0, w, h);
};
const punched = (at, size) => (g, w, h) => {
  ground(g, w, h, '#eceae4'); const r = dice(31); (g.fillStyle = '#a9aaa6');
  for (let k = 0; k < w / 26; k++) { const x = w * r(), y = h * r(), n = 3 + Math.floor(4 * r()), t = r() - 0.5; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) g.beginPath(), g.arc(x + i * 8 + j * 4 * t, y + j * 7 + i * 6 * t, 2.3, 0, 7), g.fill(); }
  for (const x of at) g.save(), g.translate(x, h * 0.5), g.rotate(-0.07), says(g, 'Γρηγόρης', 0, 0, size * 3.6, 'brush', size, '#6cb52d'), g.restore();
};
const fourall = (g, x, y, r) => { (g.fillStyle = '#17181a'), g.beginPath(), g.arc(x + 2, y + 2, r, 0, 7), g.fill(), (g.fillStyle = '#c4302a'), g.beginPath(), g.arc(x, y, r * 0.95, 0, 7), g.fill(), says(g, '4all', x, y, r * 1.6, 'fat', r * 0.85, '#ffffff'); };
const DOORS = [[1.1, 2.1], [4.4, 5.5], [8, 9.1], [11.2, 13.3], [14.7, 15.4]], WD = [[8, 9], [10.4, 11.4], [13.4, 14.4], [16.4, 17.4], [19.2, 20.2]];
const white = {
  name: 'nikis-gounari white', at: AT, seed: 24245, levels: 8, gf: F0, fh: FH, back: 0, first: 9, paint: CHALK,
  ring: [[25.1, -22.5, 0], [38.3, -10.9, 0], [22.6, 9, 1], [10.1, -1.4, 1]], frames: { S: { wall: 2 }, W: { wall: 3 } },
  storeys: { 2: [[15.7, 'blind'], [16.26, 'blind', { tint: GREY }]], 3: [[3.2, 'blind', { tint: 0xb9bab6 }], [6.9, 'blind', { tint: GREY }], [21.9, 'blind'], [25.89, 'blind', { tint: GREY }]] },
  plain: [['S', 0, 6.7, -0.8, F0, 0, CREAM], ['S', 6.7, 10.9, -0.8, F0, 0, 0xcfcac0], ['S', 10.9, null, -0.8, F0, 0, SLATE], ['W', 0, 3.2, -0.8, F0, 0, 0x55524e], ['W', 3.2, 6.9, -0.8, F0, 0, 0x3a3a3b], ['W', 6.9, null, -0.8, F0, 0, CREAM]],
  panes: [
    ['S', 1.25, 3.4, 0.1, 2.9, 0.05, BIG, BAKERY, 1], ['S', 4, 6.4, 0.1, 2.9, 0.05, BIG, BAKERY, 1], ['S', 8.3, 10, 0, 2.7, 0.05, DOOR], ['S', 11.5, 14, 0, 2.9, 0.05, BIG, MARKET, 1], ['S', 14.6, 15.8, 1.4, 2.9, 0.05, BIG, MARKET, 1],
    ['W', 22.3, 24.7, 0.1, 2.9, 0.05, BIG, BAKERY, 1], ['W', 17.6, 21.6, 0.1, 2.9, 0.05, BIG, BAKERY, 2], ['W', 13.2, 17, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['W', 8.4, 12.6, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['W', 4, 6.4, 0, 2.7, 0.05, DOOR], ['W', 0.4, 2.8, 0.1, 2.7, 0.05, BIG, SMALL, 1],
    ...up(7, (k) => [...DOORS.flatMap(([a, z], n) => ((k * 3 + n) % 4 === 1 ? [['S', a, z, F0 + 0.1 + FH * k, F0 + 2.3 + FH * k, 0.05, BIG, OFFICE, 1, k + 1]] : [])), ['W', 1.1, 2.1, F0 + 0.9 + FH * k, F0 + 2.2 + FH * k, 0.05, BIG, OFFICE, 1, k + 1]]),
  ],
  boxes: [
    ['S', 0, 1.1, -0.8, 4.1, 0, 0.12, CREAM], ['S', 3.4, 4, -0.8, 4.1, 0, 0.12, CREAM], ['S', 6.4, 6.75, -0.8, 4.1, 0, 0.12, CREAM], ['S', 10.3, 10.9, -0.8, 4, 0, 0.2, 0xc9c6bc], ['S', 6.75, 10.9, 4, F0, 0, 0.1, GREY], ['S', 7, 8.2, -0.4, 4, 0, 0.14, 0xe2ded4],
    ['S', 10.95, 11.5, -0.6, 3.1, 0, 0.2, RED], ['S', 14, 14.6, -0.6, 3.1, 0, 0.2, RED], ['S', 15.8, 16.26, -0.6, 3.1, 0, 0.2, RED], ['S', 11.5, 14, 2.9, 3.6, 0, 0.12, 0x1d1e20], ['S', 14.6, 15.8, -0.4, 1.4, 0, 0.1, 0x1d1e20],
    ...[[7.6, 8.3], [12.6, 13.2], [17, 17.6], [21.6, 22.3], [24.7, 25.89]].map(([a, z]) => ['W', a, z, -0.8, 4.1, 0, 0.12, CREAM]),
    // the slabs, and the thin posts that join their edges
    ...up(8, (k) => [['S', 0, 15.7, F0 - 0.22 + FH * k, F0 + FH * k, 0, 1.6, CHALK], ['W', 6.9, 21.9, F0 - 0.22 + FH * k, F0 + FH * k, 0, 1.5, CHALK]]),
    ...[0, 2.8, 10.2, 14.2, 15.6].map((u) => ['S', u, u + 0.1, F0, F0 + 7 * FH, 1.48, 1.58, CHALK]), ...[6.9, 10.6, 17.9, 21.8].map((u) => ['W', u, u + 0.1, F0, F0 + 7 * FH, 1.38, 1.48, CHALK]),
  ],
  rails: up(7, (k) => [['S', 0, 10.2, F0 + FH * k, 0.95, 1.52, 'bars', 0xdcdcd8], ['S', 14.2, 15.7, F0 + FH * k, 0.95, 1.52, 'bars', 0xdcdcd8], ['W', 10.6, 17.9, F0 + FH * k, 0.95, 1.42, 'bars', 0xdcdcd8]]),
  cloths: [
    ['S', 0.2, 6.8, 4.15, 2.4, 0.95, 0xd8d3c4], ['W', 16.6, 25.4, 4.15, 2.2, 0.9, 0xd8d3c4], ['W', 6.4, 16.4, 4.15, 2.6, 1, 0xd3cfc2], ['S', 10.6, 16.26, 4.15, 0.75, 0.32, SLATE],
  ],
  boards: [
    ...up(7, (k) => [...DOORS.map(([a, z]) => ['S', a, z, F0 + 0.05 + FH * k, F0 + 2.3 + FH * k, 0.03, 'door']), ...WD.map(([a, z]) => ['W', a, z, F0 + 0.05 + FH * k, F0 + 2.3 + FH * k, 0.04, 'door']), ['W', 23.3, 24.5, F0 + 0.9 + FH * k, F0 + 2.2 + FH * k, 0.04, 'shutter']]),
    // the blue awnings hang from the edge of the slab above, not from the wall
    ...[0, 1, 2, 4].flatMap((k) => [['S', 10.3, 14.1, F0 + 1.45 + FH * k, F0 + 2.75 + FH * k, 2, 'blue', 0, 0.35], ['S', 14.3, 15.6, F0 + 1.7 + FH * k, F0 + 2.75 + FH * k, 1.95, 'blue', 0, 0.35]]), ['S', 0.2, 2.7, F0 + 4.6, F0 + 5.75, 1.95, 'blue', 0, 0.35], ['S', 2.9, 10.1, F0 + 19.3, F0 + 20.75, 2, 'blue', 0, 0.4],
    ['W', 10.8, 14.2, F0 + 7.4, F0 + 8.75, 1.9, 'blue', 0, 0.35], ['W', 14.3, 17.8, F0 + 7.4, F0 + 8.75, 1.9, 'blue', 0, 0.35], ['W', 7.1, 10.4, F0 + 1.6, F0 + 2.75, 1.9, 'blue', 0, 0.35], ['W', 22.9, 25, F0 + 8.1, F0 + 8.7, 0.6, 'blue', 0, 0.5],
    ['S', -0.1, 6.7, 4.2, 5.25, 0.2, 'gri', 0.35], ['W', 21.6, 25.95, 4.2, 5.25, 0.2, 'gri2', 0.35], ['S', 0.1, 1.05, 1.3, 2.6, 0.14, 'ice', 0.1], ['W', 24.85, 25.75, 1.3, 2.6, 0.14, 'ice', 0.1], ['S', 5.3, 6.3, 0.1, 2.3, 0.08, 'fridge', 0.7],
    ['S', 10.9, 16.26, 4.18, 5.25, 0.06, 'fourall', 0.6], ['S', 10.6, 16.26, 3.7, 3.82, 0.78, 'edge', 0.2], ['S', 11.02, 11.42, 0.5, 2.9, 0.22, 'down', 0.3], ['S', 14.08, 14.52, 0.5, 2.9, 0.22, 'down', 0.3], ['S', 14.62, 15.78, 0.2, 1.38, 0.12, 'coffee', 0.4],
    ['W', 11.6, 12.8, 4.2, 5.2, 0.06, 'round', 0.1], ['W', 15.6, 16.8, 4.2, 5.2, 0.06, 'round', 0.1], ['W', 7.2, 9.8, 4.2, 5.25, 0.08, 'old', 0], ['W', 0.2, 2.9, 3.9, 4.6, 0.1, 'rust', 0], ['W', 0.4, 2.8, 3, 3.7, 0.1, 'old2', 0],
    ...up(7, (k) => [['S', 10.3, 14.15, F0 + FH * k, F0 + 0.98 + FH * k, 1.55, 'stone', 0], ['W', 18, 21.8, F0 + FH * k, F0 + 0.98 + FH * k, 1.45, 'stone', 0], ['W', 7, 10.6, F0 + FH * k, F0 + 0.98 + FH * k, 1.45, 'stone', 0]]),
  ],
  pictures: {
    door: [50, 100, (g, w, h) => { ground(g, w, h, '#f1f0eb'), (g.fillStyle = '#6a4c3b'), g.fillRect(4, 5, w - 8, h - 5), (g.fillStyle = 'rgba(0,0,0,.28)'); for (let y = 9; y < h; y += 5) g.fillRect(4, y, w - 8, 1.6); }], shutter: [50, 54, (g, w, h) => { ground(g, w, h, '#8a867e'), (g.fillStyle = '#6b4636'), g.fillRect(4, 4, w - 8, h - 8), (g.fillStyle = 'rgba(0,0,0,.28)'); for (let y = 8; y < h - 5; y += 5) g.fillRect(4, y, w - 8, 1.6); }],
    blue: [120, 44, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#2c4f86'), f.addColorStop(1, '#22406f'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#cfd4d8'), (g.lineWidth = 1.5), g.beginPath(), g.moveTo(8, 0), g.lineTo(18, h), g.moveTo(w - 8, 0), g.lineTo(w - 18, h), g.stroke(), (g.fillStyle = '#1a3460'), g.fillRect(0, h - 6, w, 6); }],
    stone: [256, 66, lattice(15, 6)], gri: [670, 105, punched([260], 66)], gri2: [435, 105, punched([215], 62)], edge: [40, 4, (g, w, h) => ground(g, w, h, '#d8342c')], round: [110, 92, (g, w, h) => { ground(g, w, h, '#d9d0b8'), (g.strokeStyle = '#4a4036'), (g.lineWidth = 6), g.beginPath(), g.arc(w / 2, h / 2, 38, 0, 7), g.stroke(), (g.lineWidth = 5), g.beginPath(); for (let k = 0; k < 5; k++) g.moveTo(w / 2 - 22 + k * 10, h / 2 - 6), g.lineTo(w / 2 - 20 + k * 10, h / 2 + 6); g.stroke(); }],
    ice: [90, 125, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#e8b79a'), f.addColorStop(1, '#e9d2bd'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#7a3322'), g.beginPath(), g.moveTo(w * 0.36, h * 0.5), g.lineTo(w * 0.66, h * 0.5), g.lineTo(w * 0.51, h * 0.92), g.fill(), (g.fillStyle = '#a8492e'); for (const [x, y, r] of [[0.42, 0.42, 12], [0.6, 0.42, 12], [0.5, 0.3, 12]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); }],
    fridge: [100, 220, (g, w, h) => { ground(g, w, h, '#d8463c'), (g.fillStyle = '#dfe9ea'), g.fillRect(6, 24, w - 12, h - 34), (g.fillStyle = '#d8463c'), g.fillRect(w / 2 - 3, 24, 6, h - 34); const r = dice(9); for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) (g.fillStyle = ['#c23a2c', '#3a8a4a', '#e0a030', '#3b6fb0', '#f2f0ea'][Math.floor(5 * r())]), g.fillRect(11 + x * 10 + (x > 3 ? 4 : 0), 34 + y * 36, 7, 24); }],
    fourall: [560, 112, (g, w, h) => { ground(g, w, h, '#3b3d42'), fourall(g, w * 0.13, h * 0.5, 38), fourall(g, w * 0.87, h * 0.5, 38), says(g, '4all', w * 0.5 + 3, h * 0.53, 170, 'fat', 82, '#141517'), says(g, '4all', w * 0.5, h * 0.5, 170, 'fat', 82, '#c4302a'); }],
    down: [44, 240, (g, w, h) => { ground(g, w, h, '#c4302a'), says(g, '4all', w / 2, 24, 34, 'fat', 18, '#ffffff'), g.save(), g.translate(w / 2, h * 0.58), g.rotate(-Math.PI / 2), says(g, 'κατάστημα ψιλικών', 0, 0, 170, 'plain', 21, '#f4dcd8', 400), g.restore(); }],
    coffee: [120, 120, (g, w, h) => { ground(g, w, h, '#1d1e20'), says(g, 'coffee', w / 2, h * 0.55, w * 0.9, 'fat', 36, '#d8342c'); }],
    old: [240, 100, (g, w, h) => { ground(g, w, h, '#8d8778'), (g.fillStyle = '#4a4640'); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) g.fillRect(40 + i * 100, 12 + j * 22, 60, 11); }], old2: [220, 66, (g, w, h) => { ground(g, w, h, '#a8a69c'), (g.fillStyle = '#5f5c54'), g.fillRect(24, 18, 170, 8), g.fillRect(24, 38, 130, 8); }], rust: [240, 66, (g, w, h) => { ground(g, w, h, '#a04a30'), (g.fillStyle = '#cf9a72'), g.fillRect(20, 24, 200, 14); }],
  },
  street: [['orange', 'S', 6.2, 4.5, 0.95], ['orange', 'S', 13.6, 4.5, 0.95], ['mulberry', 'W', 20.6, 6.4, 0.9], ['mulberry', 'W', 12, 6.4, 0.9], ['bush', 'W', 16.4, 6.2, 0.6], ['bush', 'W', 9, 6.2, 0.6]],
  glows: [['S', 3.5, 1.4, 3.2, 2.4, 1.8, 1.2], ['S', 13, 1.3, 3, 2.3, 2.1, 1.8], ['W', 23, 1.4, 3, 2.4, 1.8, 1.2], ['W', 14, 1.6, 3.4, 2.4, 1.8, 1.2]],
};

// ---- the last house before the park: Padrino under its dark red awning
const PINK = 0xbf9c90, WINE = 0x4a0d08, EARTH = 0x5c4029;
const padrino = {
  name: 'nikis-gounari padrino', at: AT, seed: 21154, levels: 8, gf: 4.5, fh: 3.1, back: 0, first: 2, paint: 0xdddcd4, slab: [0.38, PINK], flats: { rail: 'bars', iron: 0xc9c4bc, cloth: 0x5d7a76 },
  ring: [[56.1, 5.6, 1], [38.3, 23.5, 1], [22.6, 9, 0], [38.3, -10.9, 0]], frames: { S: { wall: 1 }, E: { wall: 0 } },
  storeys: { 1: [[7.4, 'flats', { deep: 1.9 }], [15.2, 'blind', { tint: 0xe6e5dd }], [21.37, 'flats', { deep: 1.9 }]], 0: [[8.6, 'flats', { deep: 1.9 }], [16.8, 'flats', { deep: 1.9 }], [25.24, 'flats', { deep: 1.9 }]] },
  plain: [['S', 0, null, -0.8, 4.5, 0, 0x2a211c], ['E', 0, null, -0.8, 4.5, 0, 0x2a211c]],
  panes: [
    ['S', 5.6, 7.6, 0, 2.8, 0.05, BIG, CAFE, 1], ...[[8.6, 11.6], [12.6, 15.6], [16.6, 20.4]].map(([a, z]) => ['S', a, z, 0.6, 2.8, 0.05, BIG, CAFE, 3]), ...[[1.6, 6], [7, 11.4], [12.4, 16.8]].map(([a, z]) => ['E', a, z, 0.2, 2.8, 0.05, BIG, CAFE, 3]), ['E', 18.4, 20, 0, 2.7, 0.05, DOOR],
    ['S', 0.9, 3.6, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1], ['S', 10.0, 12.8, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1], ['S', 16.4, 19.4, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1], ['E', 2.4, 5.6, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1], ['E', 9.4, 12.6, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1], ['E', 17.4, 20.6, 4.65, 7.4, 0.05, WINDOW, 0, 1, 1],
    ...up(6, (k) => [['S', 7.5, 10.1, 7.65 + 3.1 * k, 10.2 + 3.1 * k, 0.05, WINDOW, 0, 1, k + 2], ['S', 12.5, 15.1, 7.65 + 3.1 * k, 10.2 + 3.1 * k, 0.05, WINDOW, 0, 1, k + 2]]),
  ],
  boxes: [...[[7.7, 8.5], [11.7, 12.5], [15.7, 16.5], [20.5, 21.37]].map(([a, z]) => ['S', a, z, -0.8, 4.2, 0, 0.3, EARTH]), ...[[0, 1.4], [6.1, 6.9], [11.5, 12.3], [16.9, 17.7]].map(([a, z]) => ['E', a, z, -0.8, 4.2, 0, 0.3, EARTH]), ...up(6, (k) => [['S', 7.4, 15.2, 10.25 + 3.1 * k, 10.5 + 3.1 * k, 1.5, 1.75, 0xdedcd4]])],
  sweeps: [{ path: [['S', 0], ['S'], ['E', 25.2]], col: PINK, profile: [[0, 4.15], [1.5, 4.15], [1.5, 4.6], [0, 4.62]] }],
  rails: [['S', 0, 22.8, 4.6, 0.95, 1.42, 'glass', 0xc6dcd6], ['E', -1.4, 25.2, 4.6, 0.95, 1.42, 'glass', 0xc6dcd6]],
  cloths: [['S', 0.1, 10.6, 4.1, 2.3, 1, WINE], ['S', 10.7, 21.3, 4.1, 2.3, 1, WINE], ['E', 0.2, 8.4, 4.1, 2.2, 1, WINE], ['E', 8.6, 17.4, 4.1, 2.2, 1, WINE]],
  boards: [['S', 0.3, 5, 0.5, 2.9, 0.07, 'padrino', 0.35]],
  pictures: { padrino: [470, 240, (g, w, h) => { ground(g, w, h, '#1f2833'), (g.strokeStyle = '#a8453a'), (g.lineWidth = 7), g.beginPath(), g.arc(w / 2, h / 2, 88, 0, 7), g.stroke(), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, h / 2, 74, 0, 7), g.stroke(), (g.fillStyle = '#1f2833'), g.fillRect(w * 0.2, h * 0.38, w * 0.6, h * 0.24), g.save(), g.translate(w / 2, h / 2); 'PADRINO'.split('').forEach((c, k) => says(g, c, (k - 3) * 44, 3, 40, 'plain', 46, '#f0ece2')); g.restore(), (g.fillStyle = '#7f9a5a'); for (const y of [0.27, 0.73]) for (let k = -2; k < 3; k++) g.beginPath(), g.ellipse(w / 2 + k * 15, h * y, 8, 4, k * 0.4, 0, 7), g.fill(); }] },
  street: [...[2.4, 8.6, 15].map((u) => ['orange', 'S', u, 4.6, 1.15]), ...[5.4, 11.8, 18.4].map((u) => ['planter', 'S', u, 3.6])],
  glows: [['S', 4, 1.5, 3, 2.4, 1.5, 0.7], ['S', 12, 1.5, 3.2, 2.4, 1.5, 0.8], ['S', 18.6, 1.5, 3, 2.4, 1.5, 0.8], ['E', 6, 1.5, 3.2, 2.4, 1.5, 0.8], ['E', 14, 1.5, 3, 2.4, 1.5, 0.8]],
};

export const PORTRAITS = { '23_29': { 14843: cube, 14844: place, 24245: white, 21154: padrino } };
