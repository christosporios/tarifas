// The mouth of Βενιζέλου on Λαγκαδά (Μίκη Θεοδωράκη on the map), measured on panoramas of 11 August 2026, a Tuesday (mapillary 2526392971158028, 1067563765626700, 2262738144131176, 2244104636433391, 1415357090446996), and 8 August 2026 (1023780630288251).
import { BIG, CAFE, MARKET, SMALL, ground, plate, says } from './draw.js';

const AT = [-446, -1712], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };

// ---- the petrol station of Aegean under the white flats with red walls
const WHITE = 0xecebe6, BRICK = 0xa8392f, BLUE = 0x1f3fa8, G = 4.7, H = 3.1, y = (k) => G + H * k;
const flower = (g, x, y, r) => { (g.fillStyle = '#e9eef6'), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); for (let k = 0; k < 8; k++) (g.fillStyle = k === 3 ? '#d8402f' : '#2f55b5'), g.beginPath(), g.ellipse(x + Math.cos(k * 0.785) * r * 0.58, y + Math.sin(k * 0.785) * r * 0.58, r * 0.3, r * 0.16, k * 0.785, 0, 7), g.fill(); };
const aegean = (g, w, h) => { ground(g, w, h, '#1f3fa8'), flower(g, w * 0.1, h * 0.5, h * 0.4), says(g, 'AEGEAN', w * 0.35, h * 0.54, w * 0.36, 'black', h * 0.72, '#f4f5f7'); };
const pump = (g, w, h) => { ground(g, w, h, '#2446b0'), (g.fillStyle = '#b9bdc2'), g.fillRect(6, 6, w - 12, h * 0.4), (g.fillStyle = '#1b1d22'), g.fillRect(14, 14, w - 28, h * 0.17), (g.fillStyle = '#c8323a'), g.fillRect(18, h * 0.3, 14, 8), (g.fillStyle = '#e6e8ea'), g.fillRect(w * 0.2, h * 0.52, w * 0.6, h * 0.1), (g.fillStyle = '#8a2430'), g.fillRect(0, h * 0.9, w, h * 0.1); };
// where the canopy of the pumps stands
const C0 = 4.4, C1 = 11, O0 = 4.9, O1 = 8;
const fuel = {
  name: 'lagkada-venizelou fuel', at: AT, seed: 2372, levels: 4, gf: G, fh: H, back: 0, first: 9, paint: WHITE, worn: 0.05,
  ring: [[29.6, 25.05, 0], [26.1, 36, 0], [11.88, 31.25, 1], [14.32, 20.55, 0]], frames: { W: { wall: 2 }, N: { wall: 3 }, S: { wall: 1 } },
  storeys: { 1: [[14.99, 'blind', { tint: 0xb39468, worn: 0.6 }]], 2: [[10.97, 'blind']], 3: [[15.93, 'blind', { tint: 0xa79d90, worn: 0.6 }]] },
  plain: [['W', 0, null, -0.8, G, 0, 0x2a2826], ['N', 0, null, -0.8, G, 0, 0xb5aa9c], ['S', 0, null, -0.8, G, 0, 0xb39468, 0.6]],
  panes: [['W', 6.9, 9.4, 0.1, 2.8, 0.06, BIG, MARKET, 2], ...up(3, (k) => [['W', 1.1, 2.4, y(k) + 0.1, y(k) + 2.3, 0.07, BIG, 0, 1, k + 1], ['W', 4.3, 6, y(k) + 0.1, y(k) + 2.3, 0.07, BIG, 0, 2, k + 1], ['W', 7.8, 9.3, y(k) + 0.1, y(k) + 2.3, 0.07, BIG, 0, 1, k + 1]])],
  boxes: [
    ...up(3, (k) => [['W', 0.5, 10.5, y(k) + 0.05, y(k) + 2.6, 0, 0.05, BRICK], ['W', 0, 10.97, y(k) - 0.25, y(k) + 0.1, 0, 1.45, WHITE], ['W', 0.2, 10.8, y(k) + 0.25, y(k) + 0.62, 1.4, 1.45, 0xeceae5], ['W', 2.7, 3.5, y(k), y(k) + 2.6, 0, 0.09, WHITE], ['W', 6.4, 7, y(k), y(k) + 2.6, 0, 0.09, WHITE]]), ['W', -0.1, 11.1, y(3) - 0.3, y(3) + 0.2, 0, 1.5, WHITE],
    ['W', 0, 0.7, -0.4, G - 0.25, 0, 0.9, WHITE], ['W', 3.4, 4.1, -0.4, G - 0.25, 0, 0.9, WHITE], ['W', 6.4, 7, -0.4, G - 0.25, 0, 0.9, WHITE], ['W', 10.3, 10.97, -0.4, G - 0.25, 0, 0.9, WHITE], ['W', 0, 10.97, 3.7, G - 0.2, 0, 0.9, 0xd6d4ce], ['W', 9.5, 10.2, 0, 2.3, 0, 0.1, 0x8a2430],
    // the canopy with its ribbed pillars, and the pumps on their island
    ['W', C0, C1, 4.15, 4.35, O0, O1, 0xdfe0e0], ['W', C0 - 0.1, C1 + 0.1, 4.2, 5.05, O0 - 0.1, O1 + 0.1, BLUE], ['W', 5.2, 10.2, -0.2, 0.16, 5.7, 7.2, 0x55585c],
    ...[6.9, 9.3].flatMap((u) => [['W', u, u + 0.8, 0.1, 1.45, 6, 6.8, 0xe8c21c], ...up(9, (k) => [['W', u, u + 0.8, 1.45 + 0.3 * k, 1.68 + 0.3 * k, 6, 6.8, 0xe9e8e4], ['W', u + 0.05, u + 0.75, 1.68 + 0.3 * k, 1.75 + 0.3 * k, 6.05, 6.75, 0x9b9a96]]), ['W', u - 1.2, u - 0.3, 0.16, 1.85, 6.1, 6.7, 0x2446b0]]),
  ],
  rails: up(3, (k) => [['W', 0.1, 10.9, y(k) + 0.1, 0.95, 1.42, 'bars', 0xe6e5e0]]),
  cloths: [['W', 0.6, 10.4, y(0) + 2.75, 1.6, 0.9, 0xb9b5a8, 0.06], ['W', 0.6, 10.4, y(1) + 2.75, 1.2, 0.6, 0x8f8f72, 0.06], ['W', 0.6, 10.4, y(2) + 2.75, 1.2, 0.5, 0xb0ab9c, 0.06]],
  boards: [['W', C0, C1, 4.22, 5.03, O1 + 0.14, 'aegean', 0.9], ...[5.3, 7.75].flatMap((u) => [['W', u, u + 1.5, 2.9, 4.1, 6.9, 'small', 0.6]]), ...[5.7, 8.1].map((u) => ['W', u, u + 0.9, 0.16, 1.85, 6.73, 'pump', 0.4]), ['W', 11, 15.2, 0, 2.1, 0.1, 'iron']],
  pictures: { aegean: [640, 78, aegean], small: [180, 144, (g, w, h) => { ground(g, w, h, '#203c94'), flower(g, 26, 34, 18), says(g, 'AEGEAN', w * 0.6, 34, 112, 'black', 26, '#dfe5f0'), says(g, 'Unleaded 95', w * 0.62, 90, 108, 'plain', 20, '#a9b9dc'), says(g, 'Diesel', w * 0.68, 118, 80, 'plain', 20, '#f0f2f6'); }], pump: [90, 170, pump], iron: [380, 190, (g, w, h) => { ground(g, w, h, '#a3a6a6'), (g.fillStyle = 'rgba(40,44,46,.3)'); for (let q = 0; q < h; q += 9) g.fillRect(0, q, w, 3); (g.fillStyle = 'rgba(140,80,40,.4)'), g.fillRect(20, 4, 70, 12), g.fillRect(240, 10, 90, 9), g.fillRect(w * 0.5 - 3, 0, 6, h), (g.fillStyle = '#e6e6e4'), g.fillRect(100, 44, 34, 40), g.fillRect(270, 40, 34, 40); }] },
  street: [['clear', 'W', 7.5, 6, 4, 'stuff'], ['clear', 'W', 7.5, 6, 4, 'tree'], ['clear', 'W', 7.5, 6, 3.5, 'pole']], glows: [['W', 7.7, 6.5, 6, 3.6, 2.6, 2], ['W', 8, 1.4, 4, 2.7, 2.2, 1.4]],
};

// ---- the low grey row with the café at its corner
const TINPLATE = 0x8fa3a3, INK = 0x26272a, LW = 14.68;
const jar = (g, x, y, r) => { (g.fillStyle = '#eceae4'), g.beginPath(), g.arc(x, y + r * 0.2, r, 0, 7), g.fill(), g.fillRect(x - r * 0.5, y - r * 1.15, r, r * 0.4), (g.fillStyle = '#26272a'), g.beginPath(), g.ellipse(x, y + r * 0.2, r * 0.42, r * 0.62, 0, 0, 7), g.fill(), (g.fillStyle = '#eceae4'), g.fillRect(x - r * 0.3, y + r * 0.12, r * 0.6, r * 0.16); };
const cafe = (g, w, h) => { ground(g, w, h, '#26272a'), jar(g, w * 0.11, h * 0.5, h * 0.36), says(g, 'ΕΣΣCAFÉ', w * 0.58, h * 0.62, w * 0.72, 'round', h * 0.6, '#eceae4'); };
const row = {
  name: 'lagkada-venizelou cafe', at: AT, seed: 2371, levels: 1, gf: 3.75, fh: 3.75, back: 0, first: 9, paint: 0xa3aeac, worn: 0.25,
  ring: [[32, 16.9, 0], [30.1, 23.4, 0], [14.8, 18.4, 1], [18.1, 4.1, 1], [30.7, 3.4, 0]], frames: { W: { wall: 2 }, N: { wall: 3 } }, storeys: { 2: [[LW, 'blind']], 3: [[12.62, 'blind']] },
  plain: [['W', 0, 5.2, -0.8, 6.9, 0.02, INK], ['W', 5.2, null, -0.8, 3.75, 0, 0xc6cbc9], ['N', 0, null, -0.8, 6.9, 0.02, INK]],
  panes: [['W', 0.5, 4.6, 0.6, 2.7, 0.08, BIG, CAFE, 3], ['N', 0.6, 6, 0.6, 2.7, 0.08, BIG, CAFE, 3], ['N', 6.6, 12.2, 0.6, 2.7, 0.08, BIG, CAFE, 3]],
  boxes: [
    // the black hall of the café is higher than the row
    ['N', 0, 12.6, 3.6, 7.1, -5.2, 0, INK], ['W', 0, 5.2, 3.6, 7.1, -6, 0, INK], ['N', -0.1, 12.7, 7.1, 7.25, -5.3, 0.1, 0x3a3b3e],
    ['W', 5.2, LW, 2.95, 4.7, 0, 0.3, TINPLATE], ['W', 5.2, 12.3, 2.75, 2.95, 0, 1.3, 0xd3d6d4], ...[5.3, 8.9, 9.3, 12.1].map((u) => ['W', u, u + 0.16, 0, 2.9, 0, 0.16, 0xb9c0be]),
    // planters of planks round the tables
    ...up(5, (k) => [['N', 0.6 + 2.4 * k, 2.4 + 2.4 * k, -0.2, 0.55, 2.7, 3.3, k % 2 ? 0x7a3f28 : 0x8a4a2e]]), ['W', 2.6, 4.8, -0.2, 0.55, 2.7, 3.3, 0x7a3f28],
  ],
  hedges: [['N', 0.8, 5.4, 3, 0.95], ['N', 7.8, 12, 3, 0.95], ['W', 2.8, 4.7, 3, 0.95]],
  cloths: [['N', -0.2, 12.5, 3.7, 3, 0.9, 0x47443f, 0.05], ['W', 0, 5.1, 3.7, 3, 0.9, 0x47443f, 0.05]],
  boards: [['W', 0.6, 4.9, 4.4, 5.6, 0.06, 'cafe', 0.6], ['N', 4, 11.4, 4.3, 6.3, 0.06, 'cafe', 0.6], ['W', 5.5, 8.9, 0, 2.75, 0.06, 'shut'], ['W', 9.5, 12.1, 0, 2.75, 0.06, 'shut'], ['W', 12.35, 14.5, 0, 3.6, 0.06, 'gate']],
  pictures: { cafe: [480, 130, cafe], shut: [240, 190, (g, w, h) => slats(g, 0, 0, w, h, '#c3c8c6')], gate: [190, 320, (g, w, h) => { ground(g, w, h, '#7f9290'), (g.fillStyle = '#2f3433'), g.fillRect(8, 8, w - 16, h * 0.34); g.fillStyle = '#8b9c9a'; for (let x = 14; x < w - 10; x += 10) g.fillRect(x, 8, 3, h * 0.34); (g.fillStyle = '#c9d8d2'); for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++) g.fillRect(w * 0.66 + k * 20, h * 0.44 + r * 21, 17, 18); (g.fillStyle = '#6f8280'), g.fillRect(14, h * 0.46, w * 0.56, h * 0.5); }] },
  street: [['clear', 'W', 3, 4, 3, 'tree'], ['clear', 'N', 6, 3, 4, 'tree']], glows: [['N', 6, 1.7, 5, 2.7, 2.2, 1.3], ['W', 2.6, 1.7, 4, 2.7, 2.2, 1.3]],
};

// ---- the flats behind it, that show the avenue a bare white wall
const bare = {
  name: 'lagkada-venizelou bare', at: AT, seed: 2370, levels: 5, gf: 4.2, fh: 3.05, back: 0, first: 1, paint: 0xe9e7e1, worn: 0.02, slab: [0.25, 0xd6d0c4], flats: { rail: 'bars', iron: 0xa9aaa6, cloth: 0xb7b09c, stripes: false },
  ring: [[43.7, 14.5, 0], [38.7, 15.3, 0], [38.8, 16.7, 0], [32, 16.9, 0], [30.7, 3.4, 0], [30.7, 1.8, 1], [32.1, 1.8, 0], [32, 0.9, 1], [43, 1, 0]], frames: { N: { wall: 7 }, M: { wall: 5 }, W: { wall: 3 } },
  storeys: { 3: [[13.56, 'blind', { tint: 0xf6f5f2, worn: 0 }]], 4: [[1.6, 'blind', { tint: 0xf6f5f2, worn: 0 }]], 7: [[11, 'flats']] }, plain: [['N', 0, null, -0.8, 4.2, 0, 0xb5aea2], ['M', 0, null, -0.8, 4.2, 0, 0xb5aea2]],
  panes: [['N', 0.8, 4.6, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['N', 6.6, 10.2, 0.1, 2.8, 0.06, BIG, SMALL, 2]], boxes: [['N', 0, 11, 3.4, 4.2, 0, 0.3, 0xa39b8e]], boards: [], pictures: {},
};

// ---- TERZAKIS, paints and insulation, under blue shutters
const LT = 11.34, y2 = (k) => 4.6 + 3.05 * k, AX = [2.1, 5.7, 9.4];
const paints = {
  name: 'lagkada-venizelou paints', at: AT, seed: 2373, levels: 4, gf: 4.6, fh: 3.05, back: 0, first: 9, paint: 0xf2f1ed, worn: 0.03,
  // the house of the map without the gap that is there beside the petrol station
  ring: [[25.1, 39.2, 0], [22, 50.5, 0], [8.2, 45.9, 1], [11.03, 34.9, 0]], frames: { W: { wall: 2 }, N: { wall: 3 } }, storeys: { 2: [[11.36, 'blind']], 3: [[14.71, 'blind', { tint: 0xbd9c68, worn: 0.6 }]] },
  plain: [['W', 0, null, -0.8, 4.6, 0, 0xb9bab9], ['N', 0, null, -0.8, 4.6, 0, 0xbd9c68, 0.6]],
  panes: [['W', 0.9, 3.4, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['W', 4.4, 7.4, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['W', 8.4, 10.9, 0.1, 2.7, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...up(3, (k) => AX.flatMap((u, i) => [['W', u - (i === 1 ? 1.6 : 1.3), u + (i === 1 ? 1.6 : 1.3), y2(k) - 0.1, y2(k) + 0.12, 0, 0.95, 0xe0dfda], ['W', u - 0.75, u - 0.65, y2(k) + 0.12, y2(k) + 2.4, 0, 0.1, 0xd9d8d2], ['W', u + 0.65, u + 0.75, y2(k) + 0.12, y2(k) + 2.4, 0, 0.1, 0xd9d8d2]])),
    ...[0, 3.6, 7.6, 10.95].map((u) => ['W', u, u + 0.4 + (u === 3.6 || u === 7.6 ? 0.3 : 0), -0.4, 2.9, 0, 0.14, 0x6a6d70]), ['W', 0, LT, 2.85, 3, 0, 0.16, 0x9a9c9c], ['W', 0, LT, 4.5, 4.65, 0, 0.14, 0xd9d8d2], ['W', -0.1, LT + 0.1, y2(3) - 0.1, y2(3) + 0.15, 0, 0.35, 0xe0dfda],
  ],
  rails: up(3, (k) => AX.map((u, i) => ['W', u - (i === 1 ? 1.55 : 1.25), u + (i === 1 ? 1.55 : 1.25), y2(k) + 0.12, 0.85, 0.9, 'bars', 0xc9cac8])),
  boards: [...up(3, (k) => AX.map((u) => ['W', u - 0.65, u + 0.65, y2(k) + 0.12, y2(k) + 2.35, 0.05, 'blue'])), ['W', 0.9, 3.1, 3.2, 4.1, 0.16, 'build', 0.4], ['W', 3.9, 7.7, 3.2, 4.2, 0.18, 'terzakis', 0.35], ['W', 8.6, 11, 3.25, 4.05, 0.16, 'mono', 0.4], ['W', 5, 7.2, 0.3, 2.4, 0.09, 'hands', 0.3], ['W', 2, 3.2, 0.3, 2.4, 0.09, 'green', 0.3],
    // the tall sign of the petrol station at the kerb
    ['W', -0.4, 2.2, 6.2, 8.8, 7.46, 'velox', 1], ['W', -0.4, 2.2, 5.3, 6.2, 7.46, 'name', 1]],
  pictures: {
    blue: [80, 140, (g, w, h) => { ground(g, w, h, '#dfe3e4'); for (const x of [4, 42]) (g.fillStyle = '#6f9fcb'), g.fillRect(x, 4, 34, h - 6), (g.fillStyle = 'rgba(30,60,110,.35)'), Array.from({ length: 14 }, (_, k) => g.fillRect(x + 4, 12 + k * 9, 26, 2)); }],
    build: [240, 98, (g, w, h) => { ground(g, w, h, '#e6e9e6'), (g.fillStyle = '#1f8f63'), g.fillRect(14, 22, 62, 14), g.fillRect(14, 42, 40, 14), g.fillRect(14, 62, 62, 14), says(g, 'BUILDING', w * 0.66, h * 0.38, 130, 'plain', 25, '#5f8a7a'), says(g, 'PROTECTION', w * 0.66, h * 0.64, 136, 'plain', 25, '#5f8a7a'); }],
    terzakis: plate(420, 110, '#b9bab9', [['TERZAKIS', 0.52, 'black', 84, '#25272a']]), mono: plate(250, 84, '#e9ebe8', [['ΜΟΝΩΤΙΚΑ ΧΡΩΜΑΤΑ', 0.33, 'plain', 27, '#3f8f74'], ['ΔΟΜΙΚΑ ΥΛΙΚΑ', 0.7, 'plain', 27, '#3f8f74']]),
    hands: [220, 210, (g, w, h) => { ground(g, w, h, '#d9d6cc'), (g.fillStyle = '#b98a68'), g.beginPath(), g.ellipse(w * 0.45, h * 0.34, 62, 34, -0.4, 0, 7), g.fill(), (g.fillStyle = '#a87858'), g.beginPath(), g.ellipse(w * 0.64, h * 0.42, 44, 26, 0.4, 0, 7), g.fill(), (g.fillStyle = '#3f9a5f'), g.fillRect(0, h * 0.76, w, h * 0.24); ['#e8e6da', '#e0c23a', '#e8e6da', '#c8323a'].forEach((c, k) => { (g.fillStyle = c), g.fillRect(14 + k * 50, h * 0.83, 40, 18); }); }],
    green: [110, 210, (g, w, h) => { ground(g, w, h, '#a9cf9f'), (g.fillStyle = '#4f9a5a'); for (let k = 0; k < 3; k++) g.fillRect(14, 40 + k * 24, w - 28 - 12 * k, 10); g.fillRect(0, h * 0.8, w, h * 0.2); }],
    // prices of a day are left out: the board is dark
    velox: [200, 200, (g, w, h) => { ground(g, w, h, '#1f3fa8'), (g.fillStyle = '#14161a'), g.fillRect(10, 76, w - 20, 114), flower(g, 38, 38, 24), says(g, 'AEGEAN', w * 0.62, 40, 112, 'black', 28, '#eef1f6'), (g.fillStyle = '#e8a82f'); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.fillRect(96 + k * 22, 92 + r * 32, 14, 5), g.fillRect(96 + k * 22, 106 + r * 32, 14, 5); }],
    name: [200, 70, (g, w, h) => { ground(g, w, h, '#e6e6ea'), says(g, 'velox', w / 2, h * 0.48, w * 0.8, 'black', 52, '#c8323a'); }],
  },
  street: [['clear', 'W', 1, 7, 3, 'tree'], ['clear', 'W', 1, 7, 2, 'pole'], ['clear', 'W', 6, 4, 3, 'tree']], glows: [['W', 5.8, 1.3, 5, 2.6, 2.1, 1.3]],
};
paints.boxes.push(['W', 0.7, 1.15, -0.2, 5.3, 6.95, 7.4, BLUE], ['W', -0.4, 2.2, 5.3, 8.8, 6.95, 7.43, 0x1b3590]);

// ---- 4all behind its red pillars
const R4 = 0xc22730, kiosk4 = {
  name: 'lagkada-venizelou 4all', at: [-437, -1658], seed: 2359, levels: 6, gf: 5.2, fh: 3.05, back: 0, first: 1, paint: 0xcdb98f, worn: 0.25, slab: [0.8, 0xd3c39c], flats: { rail: 'bars', iron: 0x9a9a92, cloth: 0xc9c4b4, stripes: false },
  ring: [[5.5, 13, 1], [-2.7, 4.5, 1], [-5, 3.9, 1], [-2.3, -7.2, 0], [12.2, -2.6, 0], [11.7, 3, 0], [13.6, 5.3, 0]], frames: { S: { wall: 0 }, C: { wall: 1 }, W: { wall: 2 } }, storeys: { 0: [[11.81, 'flats']], 1: [[2.38, 'blind']], 2: [[1.6, 'blind'], [11.42, 'flats']] },
  plain: [['S', 0, null, -0.8, 5.2, 0, 0x2a2b2e], ['C', 0, null, -0.8, 5.2, 0, 0x2a2b2e], ['W', 0, 1.9, -0.8, 5.2, 0, 0xb99a68, 0.5], ['W', 1.9, null, -0.8, 5.2, 0, 0x2a2b2e]],
  panes: [['W', 2.9, 6.1, 0.1, 2.9, 0.06, BIG, MARKET, 2], ['W', 7.4, 10.4, 0.1, 2.9, 0.06, BIG, MARKET, 2], ['S', 7.4, 10.8, 0.1, 2.9, 0.06, BIG, MARKET, 2], ['S', 2.6, 6.2, 0.1, 2.9, 0.06, BIG, MARKET, 2]],
  boxes: [
    ['W', 1.7, 11.5, 3.6, 5.2, 0, 1.3, 0x77787b], ['C', -0.4, 2.8, 3.6, 5.2, 0, 1.3, 0x77787b], ['S', 0, 11.9, 3.6, 5.2, 0, 1.3, 0x77787b], ...[2, 6.3, 10.5].map((u) => ['W', u, u + 0.85, -0.3, 3.6, 0.35, 1.15, R4]), ...[1.5, 6.4].map((u) => ['S', u, u + 0.85, -0.3, 3.6, 0.35, 1.15, R4]),
    // the white gate of the yard beside it
    ['W', -1.4, -1, -0.3, 2.6, 0.2, 0.7, 0xe6e5e0], ['W', 0.9, 1.3, -0.3, 2.6, 0.2, 0.7, 0xe6e5e0],
  ],
  rails: [['W', -1, 0.9, 0.05, 2.1, 0.45, 'bars', 0xe2e2de]],
  boards: [...[2, 6.3, 10.5].map((u) => ['W', u + 0.02, u + 0.83, 0, 3.55, 1.18, 'post', 0.5]), ...[1.5, 6.4].map((u) => ['S', u + 0.02, u + 0.83, 0, 3.55, 1.18, 'post', 0.5]), ['W', 5.7, 7, 3.75, 5.05, 1.34, 'disc', 0.9], ['W', 8.6, 11.2, 3.8, 5, 1.34, 'sign', 0.9], ['S', 7.4, 10, 3.8, 5, 1.34, 'sign', 0.9]],
  pictures: {
    post: [80, 340, (g, w, h) => { ground(g, w, h, '#c22730'), (g.fillStyle = '#f0ece8'), g.beginPath(), g.arc(w / 2, 34, 22, 0, 7), g.fill(), says(g, '4all', w / 2, 35, 36, 'fat', 20, '#c22730'), g.save(), g.translate(w * 0.5, h * 0.56), g.rotate(-Math.PI / 2), says(g, 'κατάστημα ψιλικών', 0, 0, h * 0.66, 'round', 30, '#f3eeea'), g.restore(); }],
    disc: [130, 130, (g, w, h) => { ground(g, w, h, '#77787b'), (g.fillStyle = '#f0ece8'), g.beginPath(), g.arc(w / 2, h / 2, 62, 0, 7), g.fill(), (g.fillStyle = '#c22730'), g.beginPath(), g.arc(w / 2, h / 2, 55, 0, 7), g.fill(), says(g, '4all', w / 2, h * 0.52, 84, 'fat', 50, '#f3eeea'); }],
    sign: [260, 120, (g, w, h) => { ground(g, w, h, '#77787b'), says(g, '4all', w * 0.5 + 3, h * 0.42 + 3, w * 0.8, 'black', 78, '#7a1820'), says(g, '4all', w * 0.5, h * 0.42, w * 0.8, 'black', 78, '#d8303a'), says(g, 'κατάστημα ψιλικών', w / 2, h * 0.86, w * 0.7, 'round', 20, '#f0ece8'); }],
  },
  street: [['clear', 'W', 6, 4, 3.5, 'tree']], glows: [['W', 6, 1.6, 5, 2.8, 2.5, 2], ['S', 6, 1.6, 5, 2.8, 2.4, 1.6]],
};
export const PORTRAITS = { '19_20': { 2372: fuel, 2371: row, 2370: bare, 2373: paints, 2359: kiosk4 } };
