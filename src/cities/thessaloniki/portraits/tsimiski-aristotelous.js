// Τσιμισκή on both sides of Αριστοτέλους, measured on panoramas of August 2026 (mapillary 856699604042989, 1058974559872606, 905482065451824, 885150924355255, 1024948793789362, 1562037535356421).
// Those of August are of a Sunday: that the shops have glass on a working day, 1424487528798699 and 441865938571576 show.
// The four houses at the crossing itself are drawn in tools/cities/thessaloniki-landmarks.mjs: these stand next to them.
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [101, -97], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** A storey of the tower between two of its fins. Painted, because the panes of the game are lighter than this glass, which is nearly black in the shade. dim: how dark each of its three panes is. */
const smoked = (...dim) => [240, 220, (g, w, h) => {
  ground(g, w, h, '#262421');
  dim.forEach((d, k) => { const x = 4 + k * 79, tone = (q) => `rgb(${[58, 55, 50].map((c) => Math.round(c * d * q))})`, f = g.createLinearGradient(0, 0, 60, 150); f.addColorStop(0, tone(1.35)), f.addColorStop(0.55, tone(0.95)), f.addColorStop(1, tone(0.75)), (g.fillStyle = f), g.fillRect(x, 4, 74, 146), (g.fillStyle = tone(0.8)), g.fillRect(x, 160, 74, 54); });
}];
/** A flower of five round petals, as Notos has it. */
const flower = (g, x, y, r, col, back) => { (g.fillStyle = col); for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; g.beginPath(), g.arc(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.62, 0, 7), g.fill(); } (g.fillStyle = back), g.beginPath(), g.arc(x, y, r * 0.4, 0, 7), g.fill(); };

// ---- white flats over the green shop, then the glass tower
const FLAT = 0xdedcd4;
const flats = {
  name: 'tsimiski-aristotelous flats', at: AT, seed: 30405, levels: 7, gf: 4.8, fh: 3.3, back: 0, first: 1, paint: FLAT, slab: [0.3, 0xe6e4dc], flats: { rail: 'bars', iron: 0x4a4c4a, cloth: false },
  ring: [[-24.3, -37, 1], [-35.6, -45.3, 0], [-24.6, -59.8, 2], [-13.6, -51.5, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[0.5, 'blind'], [6.6, 'flats'], [14.02, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.8, 0, 0x8f8b80, 0.5]],
  panes: [['S', 0.95, 4.8, 0.2, 3.3, 0.1, BIG, CAFE, 3], ['S', 5.75, 8.75, 0.1, 3.3, 0.05, BIG, SMALL, 2], ['S', 9.4, 12, 0.1, 3.4, 0.05, BIG, SMALL, 2], ['S', 12.95, 13.8, 0, 2.6, 0.05, DOOR], ...up(6, (k) => [['S', 7.6, 9.6, 5.6 + 3.3 * k, 7.4 + 3.3 * k, 0.04, WINDOW, 0, 1, k + 1], ['S', 11, 13, 5.6 + 3.3 * k, 7.4 + 3.3 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [
    ['S', 0.1, 0.95, -0.4, 4.1, 0, 0.16, 0xe3d98a], ['S', 4.8, 5.25, -0.4, 4.1, 0, 0.16, 0xe3d98a], ['S', 0.1, 5.25, 3.3, 4.1, 0, 0.16, 0xe3d98a], ['S', 0.1, 5.25, 4.1, 4.5, 0, 0.7, 0xeae2a4],
    ['S', 5.25, 5.75, -0.4, 4, 0, 0.14, 0x0d7a3e], ['S', 8.75, 9.3, -0.4, 4, 0, 0.14, 0x0d7a3e], ['S', 5.25, 9.3, 3.3, 4.05, 0, 0.14, 0x0d7a3e], ['S', 5.25, 14.02, 4.1, 4.5, 0, 0.6, 0xd6d3ca], ['S', 12.1, 12.8, -0.4, 4.1, 0, 0.15, 0xb9b5aa],
    ['S', 6.6, 7.1, 4.8, 24.4, 0, 0.35, 0xf0eee8], ['S', 0, 14.02, 24.3, 24.65, 0, 0.7, 0xe9e7e0],
  ],
  boards: [['S', 5.4, 9.1, 3.4, 3.95, 0.16, 'green', 0.7], ['S', 5.7, 5.75, 0, 3.3, 0.17, 'neon', 2], ['S', 8.75, 8.8, 0, 3.3, 0.17, 'neon', 2], ['S', 2.3, 3.5, 3.45, 3.95, 0.18, 'oval', 0.2]],
  pictures: {
    neon: [8, 60, (g, w, h) => ground(g, w, h, '#57f08c')], green: plate(370, 55, '#0d7a3e', [['KAMALOK', 0.55, 'wide', 40, '#ffffff']]),
    oval: [120, 50, (g, w, h) => { ground(g, w, h, '#e3d98a'), (g.fillStyle = '#5a3a1e'), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.4, h * 0.36, 0, 0, 7), g.fill(), (g.strokeStyle = '#e8cf8a'), (g.lineWidth = 2), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.32, h * 0.24, 0, 0, 7), g.stroke(); }],
  },
  glows: [['S', 3, 1.4, 3, 2, 1.7, 1.2], ['S', 7.3, 1.2, 2.6, 0.5, 2, 1]],
};
const F0 = 5.2, FH = 3.5, GLASS = 0x2b333a;
const tower = {
  name: 'tsimiski-aristotelous tower', at: AT, seed: 30406, levels: 8, gf: F0, fh: FH, back: 0, first: 9, paint: 0x3b444c,
  ring: [[-35.6, -45.3, 1], [-48.5, -55.6, 0], [-32.4, -77.5, 2], [-19.3, -67.9, 2], [-24.6, -59.8, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[16.5, 'blind', { tint: 0x4a5259 }]] },
  plain: [['S', 0, null, -0.8, F0, 0, 0x2a2b2c]],
  panes: [
    // somebody works late here and there, and by day these are the panes with a blind
    ...[[0, 1, 0], [2, 1, 1], [1, 2, 2], [3, 3, 0], [0, 4, 2], [2, 5, 0], [3, 6, 1]].map(([bay, k, n]) => ['S', 0.36 + 4.05 * bay + 1.24 * n, 1.48 + 4.05 * bay + 1.24 * n, F0 + FH * k + 1.15, F0 + FH * (k + 1) - 0.2, 0.09, BIG, OFFICE, 1, k + 1]),
    ['S', 0.6, 4.6, 0.1, 2.7, 0.05, BIG, CLOTHES, 2],
    ['S', 6.4, 8, 0.1, 2.6, 0.05, BIG, SMALL, 1], ['S', 8.6, 12.1, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['S', 4.75, 5.6, 0, 2.6, 0.05, DOOR],
  ],
  boxes: [
    ...[0, 4.05, 8.1, 12.15, 16.2].map((u) => ['S', u, u + 0.28, F0 - 0.2, F0 + 7 * FH + 0.5, 0, 0.42, 0xe4e6e6]), ['S', 0, 16.46, F0 + 7 * FH, F0 + 7 * FH + 0.35, 0, 0.3, 0xd5d8d8],
    ...up(6, (k) => [['S', 0.28, 16.2, F0 + FH * (k + 1) - 0.12, F0 + FH * (k + 1) + 0.1, 0, 0.12, GLASS]]),
    // the iron band over the second storey
    ['S', 0, 16.46, 11.75, 11.85, 0.4, 0.55, 0x8b9196], ['S', 0, 16.46, 12.55, 12.65, 0.4, 0.55, 0x8b9196],
    ['S', 0, 5.65, 2.75, 4.3, 0, 0.5, 0x161616], ['S', 5.65, 13.4, 2.65, 3.85, 0, 0.85, 0xb7bab8], ['S', 13.4, 16.46, 3.1, 3.85, 0, 0.7, 0xc9cac5],
    ['S', 5.7, 6.4, -0.4, 2.7, 0, 0.3, 0x9a9c99], ['S', 8, 8.6, -0.4, 2.7, 0, 0.3, 0x9a9c99], ['S', 12.1, 12.7, -0.4, 2.7, 0, 0.3, 0x9a9c99],
    ...[6.2, 9.9, 13.2, 14.4, 15.4].map((u) => ['S', u, u + 0.85, 3.9, 4.55, 0.1, 0.5, 0xe8e8e4]), ['S', 7.3, 11.9, 3.9, 5.6, 0.45, 0.5, 0xeeeeea],
  ],
  boards: [...up(7, (k) => [0, 1, 2, 3].map((n) => ['S', 0.28 + 4.05 * n, 4.05 + 4.05 * n, F0 + FH * k + 0.1, F0 + FH * (k + 1) - 0.12, 0.06, ['calm', 'pale', 'deep'][(k * 2 + n * 3 + (k >> 1)) % 3]])), ['S', 0.1, 5.5, 3.25, 4.15, 0.52, 'pull', 0.9], ['S', 12.75, 16.35, 0, 3.05, 0.05, 'way', 0.12], ['S', 9.4, 10.3, 2.8, 3.7, 0.87, 'leaf', 0.5]],
  pictures: {
    calm: smoked(0.9, 1, 0.8), pale: smoked(1.1, 0.8, 1.6), deep: smoked(0.7, 0.75, 1), pull: plate(520, 86, '#161616', [['PULL&BEAR', 0.54, 'plain', 66, '#f4f4f2']]),
    // the passage through the house, its lamps in two rows
    way: [240, 200, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#8d7c5f'), f.addColorStop(1, '#4b4336'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#17140f'), g.fillRect(w * 0.3, h * 0.25, w * 0.4, h * 0.62), (g.fillStyle = '#ffe9b8'); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) g.fillRect(w / 2 + s * w * (0.36 - k * 0.055), h * (0.06 + k * 0.045), 12 - 2 * k, 3); (g.fillStyle = '#6d6250'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.3, h * 0.87), g.lineTo(w * 0.7, h * 0.87), g.lineTo(w, h), g.fill(); }],
    leaf: [80, 80, (g, w, h) => { ground(g, w, h, '#b7bab8'), (g.fillStyle = '#0b7f56'), g.beginPath(), g.moveTo(w * 0.2, h * 0.2), g.lineTo(w * 0.42, h * 0.2), g.lineTo(w * 0.52, h * 0.6), g.lineTo(w * 0.62, h * 0.2), g.lineTo(w * 0.8, h * 0.2), g.lineTo(w * 0.58, h * 0.85), g.lineTo(w * 0.44, h * 0.85), g.fill(); }],
  },
  street: [['clear', 'S', 8.4, 4.8, 1.2, 'tree'], ['mulberry', 'S', 3.4, 4.6, 0.6], ['mulberry', 'S', 11.4, 4.6, 0.6]],
  glows: [['S', 9, 1.4, 3.4, 2.2, 2, 1.7], ['S', 2.8, 1.2, 3, 1.8, 1.8, 1.7], ['S', 14.6, 1, 2.6, 2.2, 1.7, 1]],
};

// ---- the neoclassical house, and Notos and Public
const STONE = 0xe2d9bf, PIL = 0xd9c78f;
const old = {
  name: 'tsimiski-aristotelous old', at: AT, seed: 4806, levels: 4, gf: 5.6, fh: 3.7, back: 0, first: 9, paint: STONE, worn: 0.35,
  ring: [[-48.7, -26.3, 1], [-35.6, -16.3, 0], [-47.1, -0.6, 2], [-51.5, -3.9, 2], [-52.7, -3.5, 2], [-55.5, -5.7, 2], [-55.7, -7.2, 2], [-60.6, -10.9, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[16.5, 'blind']] },
  plain: [['N', 0, null, -0.8, 5.6, 0, 0xe4dfd0]],
  panes: [
    ['N', 0.9, 4.8, 0.1, 4.5, 0.05, BIG, CLOTHES, 2], ['N', 6.3, 10, 0.1, 4.5, 0.05, BIG, CLOTHES, 2], ['N', 11.3, 13.3, 0.1, 4.5, 0.05, BIG, CLOTHES, 1],
    ...up(3, (k) => [2.9, 8.2, 13.6].map((u) => ['N', u - 0.75, u + 0.75, 5.7 + 3.7 * k, 8.4 + 3.7 * k, 0.05, BIG, OFFICE, 2, k + 1])),
  ],
  boxes: [
    ...[[0, 0.85], [4.85, 6.2], [10.05, 11.2], [15.3, 16.5]].flatMap(([a, z]) => up(9, (k) => [['N', a, z, -0.4 + 0.6 * k + (k ? 0 : -0.3), 0.14 + 0.6 * k, 0, 0.16, 0xeae6da]])),
    ['N', 0, 16.5, 5, 5.45, 0, 0.25, 0xe9e2cc], ...[0.5, 5.2, 6, 10.4, 11.2, 15.6].map((u) => ['N', u, u + 0.4, 5.6, 15.9, 0, 0.16, PIL]),
    ...up(3, (k) => [2.9, 8.2, 13.6].flatMap((u) => [['N', u - 1.35, u + 1.35, 5.45 + 3.7 * k, 5.65 + 3.7 * k, 0, 0.95, 0xd8cdb0], ['N', u - 1, u - 0.77, 5.7 + 3.7 * k, 8.6 + 3.7 * k, 0, 0.12, 0xf0e9d6], ['N', u + 0.77, u + 1, 5.7 + 3.7 * k, 8.6 + 3.7 * k, 0, 0.12, 0xf0e9d6], ['N', u - 1.15, u + 1.15, 8.5 + 3.7 * k, 8.75 + 3.7 * k, 0, 0.24, 0xf0e9d6]])),
    ['N', 0, 16.5, 15.9, 16.25, 0, 0.3, 0xcdbf95], ['N', 0, 16.5, 16.25, 16.75, 0, 0.75, 0xe4d9b8],
  ],
  rails: up(3, (k) => [2.9, 8.2, 13.6].map((u) => ['N', u - 1.33, u + 1.33, 5.65 + 3.7 * k, 0.95, 0.93, 'ornate', 0x24262a])),
  boards: [['N', 6.5, 9.8, 3.2, 4.4, 0.08, 'red', 0.5], ['N', 13.6, 15.2, 0, 3.7, 0.06, 'door'], ['N', 13.45, 15.25, 3.8, 5, 0.08, 'star'], ['N', 9, 9.8, 1.7, 2.5, 0.09, 'dot', 0.2], ['N', 11.9, 12.7, 1.7, 2.5, 0.09, 'dot', 0.2]],
  pictures: {
    red: [330, 120, (g, w, h) => { ground(g, w, h, '#23201f'), (g.fillStyle = '#b3202a'), g.beginPath(), g.moveTo(w * 0.04, h * 0.6), g.lineTo(w * 0.5, 0), g.lineTo(w * 0.96, h * 0.6), g.lineTo(w * 0.96, h * 0.72), g.lineTo(w * 0.04, h * 0.72), g.fill(), says(g, 'Παρουσίαση', w / 2, h * 0.68, w * 0.94, 'brush', 62, '#ffffff'); }],
    door: [150, 340, (g, w, h) => { ground(g, w, h, '#8fa3a6'); for (const x of [0.06, 0.53]) (g.fillStyle = '#6d8286'), g.fillRect(w * x, h * 0.04, w * 0.41, h * 0.94), (g.fillStyle = '#25323a'), g.fillRect(w * (x + 0.07), h * 0.08, w * 0.27, h * 0.5), (g.fillStyle = '#a7b8ba'), g.fillRect(w * (x + 0.07), h * 0.66, w * 0.27, h * 0.24); }],
    star: [160, 110, (g, w, h) => { ground(g, w, h, '#c9c6bd'), (g.fillStyle = '#f2f0ea'), g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, r = (k % 2 ? 0.2 : 0.48) * h; g[k ? 'lineTo' : 'moveTo'](w / 2 + r * 1.25 * Math.cos(a), h / 2 + r * Math.sin(a)); } g.fill(); }],
    dot: [60, 60, (g, w, h) => { ground(g, w, h, '#25282a'), (g.fillStyle = '#8fd0bd'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.45, 0, 7), g.fill(); }],
  },
  glows: [['N', 2.8, 1.3, 3, 2.3, 2, 1.6], ['N', 8.2, 1.3, 3, 2.3, 2, 1.6]],
};
const CREAM = 0xd8d0bd, BLACK = 0x25262b, ORANGE = 0xe8722a, NOTOS = [[0.2, 1], [6.6, 7.5], [13.5, 14.4]], NB = [[0.55, 2.9], [3.9, 6.35], [7.75, 10.15], [11.15, 13.45], [14.65, 17.15]], PB = [[2.45, 4.95], [5.95, 8.75], [9.65, 12.45], [13.45, 15.95]], BOOKS = 9, PUBLIC = [[4.2, 5.1], [10.6, 11.5], [17.6, 18.5]];
const E = [[1.3, 2.9], [4.6, 6.2], [7.9, 9.7], [11.2, 13], [14.7, 16.1]], W = [[2.2, 3.7], [5.6, 7.4], [8.5, 10.2], [12, 13.8], [15.2, 16.8]];
const notos = {
  name: 'tsimiski-aristotelous notos', at: AT, seed: 21860, levels: 4, gf: 5.3, fh: 3.1, back: 0, first: 9, paint: CREAM,
  ring: [[-81.3, -49.6, 1], [-65.9, -38.9, 1], [-48.7, -26.3, 0], [-60.6, -10.9, 2], [-64.1, -13.8, 2], [-69.4, -7.3, 2], [-93.6, 24.3, 1], [-105.4, 15.8, 1], [-116.9, 6.4, 0], [-84.6, -36.1, 2], [-88.8, -39.4, 0]],
  frames: { N: { wall: 1 }, P: { wall: 0 } }, storeys: { 1: [[21.32, 'blind']], 0: [[18.75, 'blind']] },
  plain: [['N', 0, null, -0.8, 5.3, 0, CREAM], ['P', 0, null, -0.8, 5.3, 0, CREAM]],
  panes: [...NB.map(([a, z]) => ['N', a, z, 0.1, 3.5, 0.05, BIG, CLOTHES, 1]), ['N', 18.45, 21.3, 0.1, 3.4, 0.05, BIG, CLOTHES, 2], ['P', 0.02, 1.55, 0.1, 3.4, 0.05, BIG, CLOTHES, 1], ...PB.map(([a, z], k) => ['P', a, z, 0.1, 3.55, 0.05, BIG, k % 2 ? BOOKS : SMALL, 1]), ...up(3, (k) => [...E.map(([a, z]) => ['N', a, z, 6.2 + 3.1 * k, 7.9 + 3.1 * k, 0.05, BIG, OFFICE, 2, k + 1]), ...W.map(([a, z]) => ['P', a, z, 6.2 + 3.1 * k, 7.9 + 3.1 * k, 0.05, BIG, OFFICE, 2, k + 1])])],
  boxes: [
    // the pillars, the black canopy between them and the band above
    ...[[0, 0.5], [2.95, 3.85], [6.4, 7.7], [10.2, 11.1], [13.5, 14.6], [17.2, 18.4]].map(([a, z]) => ['N', a, z, -0.8, 5.1, 0, 0.45, 0xcfc7b2]), ...[[1.6, 2.4], [5, 5.9], [8.8, 9.6], [12.5, 13.4], [16, 16.8], [18.1, 18.74]].map(([a, z]) => ['P', a, z, -0.8, 5.1, 0, 0.45, 0xcfc7b2]),
    ['N', 0, 21.32, 4.35, 4.65, 0, 0.75, 0x2c2c2e], ['P', 0, 18.74, 4.35, 4.65, 0, 0.75, 0x2c2c2e], ['N', 0, 21.32, 5.1, 5.4, 0, 0.6, 0xe6dfcc], ['P', 0, 18.74, 5.1, 5.4, 0, 0.6, 0xe6dfcc],
    ...NOTOS.map(([a, z]) => ['N', a, z, 5.6, 14.7, 0, 0.12, BLACK]), ...PUBLIC.map(([a, z]) => ['P', a, z, 5.6, 14.7, 0, 0.12, ORANGE]),
    // sills, and small balconies of stone lattice at every second window
    ...up(3, (k) => [...E.map(([a, z], n) => ['N', a - 0.15, z + 0.15, (n % 4 ? 6.05 : 5.7) + 3.1 * k, 6.15 + 3.1 * k, 0, n % 4 ? 0.12 : 0.4, 0xe9e2cf]), ...W.map(([a, z], n) => ['P', a - 0.15, z + 0.15, (n % 4 ? 6.05 : 5.7) + 3.1 * k, 6.15 + 3.1 * k, 0, n % 4 ? 0.12 : 0.4, 0xe9e2cf])]),
    // the middle stands forward and higher
    ['N', 17.4, 21.32, 5.4, 16.4, 0, 0.5, CREAM], ['P', 0, 1.7, 5.4, 16.4, 0, 0.5, CREAM],
    ['N', 0, 21.32, 14.6, 15.6, -0.3, 0.2, 0xe4dcc8], ['P', 0, 18.74, 14.6, 15.6, -0.3, 0.2, 0xe4dcc8],
    // the top storey without windows
    ['N', 0.8, 21.9, 15.6, 18.6, -9, -1.6, 0xd5cbb8], ['P', -0.6, 17.2, 15.6, 18.6, -9, -1.6, 0xd5cbb8], ...[4, 7.2, 10.4, 13.6, 16.8, 20].map((u) => ['N', u, u + 0.12, 16.4, 18.4, -1.6, -1.55, 0xf0ebe0]), ...[2.5, 5.7, 8.9, 12.1, 15.3].map((u) => ['P', u, u + 0.12, 16.4, 18.4, -1.6, -1.55, 0xf0ebe0]),
  ],
  boards: [
    ...NB.map(([a, z]) => ['N', a, z, 3.5, 4.35, 0.08, 'black', 0.6]), ['N', 18.45, 21.3, 3.4, 4.35, 0.08, 'black', 0.6],
    ['P', 12.52, 13.38, 0.4, 3.3, 0.47, 'high', 0.6], ...PB.map(([a, z]) => ['P', a, z, 3.6, 4.35, 0.08, 'public', 0.8]),
    ...NOTOS.map(([a, z]) => ['N', a, z, 9, 12.6, 0.14, 'upright', 0.5]), ...NOTOS.map(([a, z]) => ['N', a, z, 5.75, 6.65, 0.14, 'flower', 0.4]), ...PUBLIC.map(([a, z]) => ['P', a, z, 8.6, 12.6, 0.14, 'high', 0.5]),
    ['N', 17.55, 18.5, 5.6, 14.6, 0.53, 'tall', 0.4], ['N', 18.6, 21.3, 5.6, 14.6, 0.53, 'poster', 0.25], ['P', 0.05, 1.5, 5.6, 14.6, 0.53, 'tall', 0.4],
  ],
  pictures: {
    black: [240, 85, (g, w, h) => { ground(g, w, h, '#1d1d20'), says(g, 'notos', w * 0.42, 44, w * 0.5, 'round', 48, '#e4e4e6', 400), flower(g, w * 0.78, 42, 13, '#e2553a', '#1d1d20'); }],
    public: plate(280, 75, '#e8722a', [['Public', 0.52, 'round', 52, '#ffffff']]),
    upright: [70, 280, (g, w, h) => { ground(g, w, h, '#25262b'), g.save(), g.translate(w / 2, h / 2), g.rotate(Math.PI / 2), says(g, 'notos', 0, 2, h * 0.9, 'round', 66, '#f2f2f0', 400), g.restore(); }],
    tall: [80, 500, (g, w, h) => { ground(g, w, h, '#25262b'), g.save(), g.translate(w / 2, h * 0.5), g.rotate(Math.PI / 2), says(g, 'notos', 0, 2, h * 0.4, 'round', 62, '#f2f2f0', 400), g.restore(), flower(g, w / 2, h * 0.93, 15, '#e2553a', '#25262b'); }],
    flower: [80, 80, (g, w, h) => { ground(g, w, h, '#25262b'), flower(g, w / 2, h / 2, 20, '#e2553a', '#25262b'); }],
    high: [70, 310, (g, w, h) => { ground(g, w, h, '#e8722a'), g.save(), g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'Public', 0, 2, h * 0.9, 'round', 58, '#ffffff'), g.restore(); }],
    // a poster over three storeys, red and dark, that changes with the season: no words
    poster: [160, 500, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#5a2a26'), f.addColorStop(0.6, '#a03228'), f.addColorStop(1, '#3a1a1a'), (g.fillStyle = f), g.fillRect(0, 0, w, h); for (const [x, y, q, col] of [[0.24, 0.5, 0.2, '#1c1516'], [0.44, 0.42, 0.24, '#d9a08a'], [0.68, 0.46, 0.2, '#1c1516']]) (g.fillStyle = col), g.fillRect(w * x, h * y, w * 0.13, h * q); (g.fillStyle = '#c8302a'), g.beginPath(), g.moveTo(w * 0.44, h * 0.42), g.lineTo(w * 0.44, h * 0.36), g.lineTo(w * 0.57, h * 0.33), g.lineTo(w * 0.57, h * 0.42), g.fill(); }],
  },
  glows: [['N', 3.4, 1.3, 3.4, 2.3, 2.2, 2], ['N', 9.6, 1.3, 3.4, 2.3, 2.2, 2], ['N', 16, 1.3, 3.4, 2.3, 2.2, 2], ['P', 6, 1.4, 3.6, 2.4, 1.3, 0.6], ['P', 12, 1.4, 3.6, 2.4, 1.3, 0.6]],
};

// ---- the other side of Αριστοτέλους
const MAUVE = 0x9d8f88, PLASTER = 0xe6dfd8, LIP = 0xefe9e2;
const kate = {
  name: 'tsimiski-aristotelous kate', at: AT, seed: 30962, levels: 6, gf: 4.6, fh: 3.5, back: 0, first: 9, paint: PLASTER,
  ring: [[49.1, 20.2, 1], [38.5, 12.6, 0], [45.5, 2.7, 2], [48.6, -1.3, 2], [49.5, -0.6, 2], [52.8, -4.9, 2], [62.3, 2.4, 2]], frames: { S: { wall: 0 } }, storeys: { 0: [[13.02, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.6, 0, MAUVE]],
  panes: [['S', 0.4, 3.85, 0.1, 3.2, 0.05, BIG, CLOTHES, 2], ['S', 8.7, 12.4, 0.1, 3.2, 0.05, BIG, CLOTHES, 2], ['S', 4.45, 4.9, 0.4, 3.2, 0.05, BIG, OFFICE], ['S', 7.55, 7.9, 0.4, 3.2, 0.05, BIG, OFFICE], ...up(5, (k) => [[1.9, 3.7, 4.75], [6, 7.2, 5.4], [9.7, 11.5, 4.75]].map(([a, z, y]) => ['S', a, z, y + 3.5 * k, 7.2 + 3.5 * k, 0.05, BIG, OFFICE, 2, k + 1]))],
  // the balconies are round towards the middle of the house's ends
  rounds: up(5, (k) => [['S', 2.1, 0, 1.2, 4.45 + 3.5 * k, 5.5 + 3.5 * k, LIP, -90, 0], ['S', 11.4, 0, 1.2, 4.45 + 3.5 * k, 5.5 + 3.5 * k, LIP, 0, 90]]),
  boxes: [
    ...[[0, 0.36], [3.88, 4.42], [4.95, 5.4], [6.9, 7.5], [7.95, 8.65], [12.42, 13.02]].map(([a, z]) => ['S', a, z, -0.8, 3.25, 0, 0.18, 0xb3a59d]), ['S', 0, 13.02, 3.2, 4.1, 0, 0.12, 0xa99b93], ['S', 0, 13.02, 4.1, 4.35, 0, 1, 0xd9d0c8],
    // blue shutters beside the windows in the middle
    ...up(5, (k) => [[1.9, 3.7, 4.75], [6, 7.2, 5.4], [9.7, 11.5, 4.75]].flatMap(([a, z, y]) => [['S', a - 0.5, a, y + 3.5 * k, 7.2 + 3.5 * k, 0, 0.08, 0x5d8f95], ['S', z, z + 0.5, y + 3.5 * k, 7.2 + 3.5 * k, 0, 0.08, 0x5d8f95]])), ...up(5, (k) => [['S', 2.1, 5, 4.45 + 3.5 * k, 5.5 + 3.5 * k, 0, 1.2, LIP], ['S', 8.6, 11.4, 4.45 + 3.5 * k, 5.5 + 3.5 * k, 0, 1.2, LIP]]), ['S', 0, 13.02, 21.7, 22.1, 0, 1.1, 0xeae5de],
  ],
  boards: [['S', 0.9, 3.5, 3.35, 3.95, 0.14, 'kate', 0.5], ['S', 9.4, 12, 3.35, 3.95, 0.14, 'kate', 0.5], ['S', 5.45, 6.85, 0, 3.2, 0.06, 'door']],
  pictures: {
    kate: [270, 62, (g, w, h) => { ground(g, w, h, '#a99b93'), says(g, 'KATE', w * 0.2, h * 0.54, w * 0.36, 'thin', 46, '#f4f0ec', 400), says(g, 'LONDON', w * 0.67, h * 0.54, w * 0.6, 'plain', 46, '#f8f5f2'); }],
    door: [120, 260, (g, w, h) => { ground(g, w, h, '#3d6f73'); for (const x of [0.08, 0.54]) (g.fillStyle = '#17292c'), g.fillRect(w * x, h * 0.18, w * 0.38, h * 0.5), (g.strokeStyle = '#5f9094'), (g.lineWidth = 2), g.strokeRect(w * x, h * 0.72, w * 0.38, h * 0.22); (g.fillStyle = '#17292c'), g.fillRect(w * 0.08, h * 0.04, w * 0.84, h * 0.1); }],
  },
  glows: [['S', 2.1, 1.3, 3, 2.3, 2.1, 1.7], ['S', 10.5, 1.3, 3, 2.3, 2.1, 1.7]],
};
const OCHRE = 0xb8975a, SAND = 0xd6c7a2;
const bow = {
  name: 'tsimiski-aristotelous bow', at: AT, seed: 10474, levels: 4, gf: 5.9, fh: 3.8, back: 0, first: 9, paint: SAND, worn: 0.3,
  ring: [[25.9, 31.6, 1], [37.6, 41.4, 0], [27.3, 53.8, 2], [22.9, 59.7, 2], [13.2, 52.6, 2], [17, 47.6, 2], [15.3, 46.3, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[15.26, 'blind']] },
  plain: [['N', 0, null, -0.8, 5.9, 0, 0x4a4238]],
  panes: [
    ['N', 4, 7, 0.1, 3.1, 0.05, BIG, CLOTHES, 2], ['N', 7.5, 9.9, 0.1, 3.1, 0.05, BIG, CLOTHES, 1], ['N', 0.3, 1.5, 0, 2.7, 0.05, DOOR], ['N', 2, 3.2, 0.3, 2.7, 0.05, BIG, SMALL, 1], ['N', 11.6, 13.2, 0.1, 3, 0.05, BIG, SMALL, 1],
    ...[7.2, 11].flatMap((y, k) => [4.65, 6.75, 8.85].map((u) => ['N', u, u + 1.1, y, y + 2.2, 1.13, BIG, OFFICE, 2, k + 1])), ...[7, 10.9].flatMap((y, k) => [[1.1, 2.2], [12.6, 13.7]].map(([a, z]) => ['N', a, z, y, y + 2.3, 0.05, BIG, OFFICE, 2, k + 1])),
    ['N', 1, 2.4, 14.1, 15.9, 0.05, BIG, OFFICE, 2, 3], ['N', 12.4, 13.8, 14.1, 15.9, 0.05, BIG, OFFICE, 2, 3], ['N', 6.4, 8.2, 13.7, 15.9, 0.05, BIG, OFFICE, 2, 3],
  ],
  rounds: [['N', 4.2, 0, 1.1, 5.8, 13.6, SAND, -90, 0], ['N', 10.4, 0, 1.1, 5.8, 13.6, SAND, 0, 90], ['N', 4.2, 0, 1.3, 5.7, 7.1, OCHRE, -90, 0], ['N', 10.4, 0, 1.3, 5.7, 7.1, OCHRE, 0, 90], ['N', 4.2, 0, 1.4, 13.3, 13.65, 0x7a6440, -90, 0], ['N', 10.4, 0, 1.4, 13.3, 13.65, 0x7a6440, 0, 90]],
  boxes: [
    ['N', 4.2, 10.4, 5.8, 13.6, 0, 1.1, SAND], ['N', 4.2, 10.4, 5.7, 7.1, 0, 1.3, OCHRE], ['N', 4.2, 10.4, 13.3, 13.65, 0, 1.4, 0x7a6440],
    ['N', 0.3, 2.9, 5.7, 6.9, 0, 1, OCHRE], ['N', 11.8, 14.6, 5.7, 6.9, 0, 1, OCHRE], ...[1, 12.4].map((u) => ['N', u - 0.15, u + 1.55, 15.9, 16.3, 0, 0.14, 0x8a7345]), ['N', 0, 15.23, 16.4, 17.2, 0, 0.55, 0xa98c55],
    ...[7.2, 11].flatMap((y) => [4.65, 6.75, 8.85].flatMap((u) => [['N', u - 0.42, u - 0.02, y, y + 2.2, 1.1, 1.17, 0xd3d8d6], ['N', u + 1.12, u + 1.52, y, y + 2.2, 1.1, 1.17, 0xd3d8d6]])), ...[7, 10.9].flatMap((y) => [1.1, 12.6].flatMap((u) => [['N', u - 0.5, u - 0.02, y, y + 2.3, 0, 0.08, 0xb79c63], ['N', u + 1.12, u + 1.6, y, y + 2.3, 0, 0.08, 0xb79c63]])),
    ...up(6, (k) => [['N', 0.2 + 2.9 * k, 0.75 + 2.9 * k, 17.2, 18, -0.3, 0.1, 0xcfc0a0]]), ['N', 0, 15.23, 17.2, 17.55, -0.3, 0.05, 0xcfc0a0],
    ['N', 3.5, 3.95, -0.4, 3.2, 0, 0.18, 0xe8e6e0], ['N', 7, 7.45, -0.4, 3.2, 0, 0.18, 0xe8e6e0], ['N', 9.95, 11.1, -0.4, 3.3, 0, 0.16, 0x19191a], ['N', 3.4, 11.1, 3.2, 4.75, 0, 0.3, 0x19191a], ['N', 13.3, 14.9, -0.4, 5, 0, 0.1, 0xcac3b2],
  ],
  rails: [['N', 4, 10.6, 13.65, 0.95, 1.38, 'ornate', 0xe6ddc4], ['N', 0.35, 2.85, 9.6, 0.95, 0.9, 'ornate', 0xb8914a], ['N', 11.85, 14.55, 9.6, 0.95, 0.9, 'ornate', 0xb8914a]],
  boards: [['N', 3.45, 7.1, 3.35, 4.65, 0.32, 'mat', 0.6], ['N', 7.1, 11.05, 3.35, 4.65, 0.32, 'beads', 0.5], ['N', 0.6, 2.5, 3.2, 4.9, 0.1, 'beauty', 0.4], ['N', 11.6, 13.1, 3.4, 4.7, 0.1, 'way', 0.3], ['N', 13.6, 14.6, 2.6, 4.1, 0.14, 'blue', 0.2], ['N', 13.6, 14.6, 1.1, 2.4, 0.14, 'pale', 0.1], ['N', 10.2, 10.9, 1.3, 2, 0.18, 'gold', 0.4]],
  pictures: {
    mat: [365, 130, (g, w, h) => { ground(g, w, h, '#19191a'), says(g, 'mat', w * 0.5, h * 0.5, w * 0.6, 'didot', 118, '#ffffff'); }],
    beads: [395, 130, (g, w, h) => { ground(g, w, h, '#19191a'), says(g, 'ΜΑΛΑΜΑΤΕΝΙΕΣ', w * 0.6, h * 0.2, w * 0.62, 'thin', 24, '#d8b878', 400), says(g, 'ΧΑΝΤΡΕΣ', w * 0.48, h * 0.42, w * 0.4, 'thin', 24, '#d8b878', 400), says(g, 'DUKI DASO', w * 0.68, h * 0.8, w * 0.5, 'plain', 29, '#ffffff'), (g.strokeStyle = '#d8b878'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.09, h * 0.5), g.lineTo(w * 0.09, h * 0.18), g.lineTo(w * 0.15, h * 0.36), g.lineTo(w * 0.21, h * 0.18), g.lineTo(w * 0.21, h * 0.5), g.stroke(), (g.strokeStyle = '#ffffff'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.36, h * 0.8, 15, 0, 7), g.moveTo(w * 0.36, h * 0.67), g.lineTo(w * 0.36, h * 0.93), g.stroke(); }],
    beauty: [190, 170, (g, w, h) => { ground(g, w, h, '#eeeae4'), says(g, 'B.S.', w * 0.3, h * 0.24, w * 0.4, 'brush', 50, '#a8324a'), says(g, 'Beauty & Style', w / 2, h * 0.55, w * 0.9, 'brush', 30, '#3a3436'), (g.fillStyle = '#d0566e'); for (const x of [0.2, 0.4, 0.6, 0.8]) g.beginPath(), g.arc(w * x, h * 0.82, 10, 0, 7), g.fill(); (g.fillStyle = '#2b2729'); for (const x of [0.62, 0.72, 0.82]) g.fillRect(w * x, h * 0.08, 8, h * 0.3); }],
    way: plate(150, 130, '#e4e2dc', [['MY WAY', 0.36, 'wide', 34, '#2a2a2c']]), blue: [100, 150, (g, w, h) => { ground(g, w, h, '#1e2c55'), (g.fillStyle = '#e8eaf0'); for (const y of [0.18, 0.44, 0.7]) g.fillRect(w * 0.18, h * y, w * 0.64, h * 0.12); }], pale: plate(100, 130, '#e9e7e2', [['▪▪', 0.4, 'plain', 34, '#8f8d88']]), gold: [70, 70, (g, w, h) => { ground(g, w, h, '#19191a'), (g.strokeStyle = '#d8b878'), (g.lineWidth = 7), g.beginPath(), g.moveTo(10, 58), g.lineTo(10, 14), g.lineTo(35, 42), g.lineTo(60, 14), g.lineTo(60, 58), g.stroke(); }],
  },
  glows: [['N', 5.4, 1.4, 3, 2.4, 2.2, 1.9], ['N', 8.8, 1.4, 3, 2.4, 2.1, 1.7]],
};

export const PORTRAITS = { '21_26': { 30405: flats, 30406: tower, 4806: old, 21860: notos, 30962: kate, 10474: bow } };
