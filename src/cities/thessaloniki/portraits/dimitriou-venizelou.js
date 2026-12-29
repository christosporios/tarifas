// Αγίου Δημητρίου and Βενιζέλου, at the Διοικητήριο, measured on photos of 8 February 2025, a Saturday, 15 May 2024 and 9 June 2018 (mapillary 932927112351982, 458240853902084, 641218228297929, 1791466204947605, 611963525102463, 3978871422358390, 753564033617593, 2038417276552254, 875433766342832).
// The bank is shut on a Saturday: here it is open, as on a working day.
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [316, -842], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };
/** A door on to a balcony between two shutters that are folded back. */
const door = (wall, wood, frame = '#e9e6dc') => [110, 150, (g, w, h) => { ground(g, w, h, wall), slats(g, 2, 6, 27, h - 6, wood), slats(g, w - 29, 6, 27, h - 6, wood), (g.fillStyle = frame), g.fillRect(31, 4, w - 62, h - 4); for (const x of [35, 57]) (g.fillStyle = '#3d474e'), g.fillRect(x, 9, 18, 26), g.fillRect(x, 40, 18, h - 46), (g.fillStyle = 'rgba(200,215,225,.35)'), g.fillRect(x, 40, 18, 30); }];
/** Two shutters that are closed. */
const shut = (wall, wood) => [80, 140, (g, w, h) => { ground(g, w, h, wall), slats(g, 5, 5, 34, h - 10, wood), slats(g, 41, 5, 34, h - 10, wood); }];
const balcony = (f, u0, u1, y, out, col, iron, layer = 'ornate') => ({ box: [f, u0, u1, y - 0.16, y + 0.04, 0, out, col], rail: [f, u0 + 0.03, u1 - 0.03, y + 0.04, 0.95, out - 0.04, layer, iron] });

// ---- the cream corner house with yellow shutters, over the café
const CREAM = 0xe0cdb0, TRIM = 0xe9dcc4, IRON = 0x26282a, G = 5, H = 3.55, y = (k) => G + H * k, SL = 14.64, WL = 16.47;
const SBAL = [[0.6, 4.6], [7.5, 10.7], [11, 14.1]], WBAL = [[0.8, 3.6], [4.7, 7.5], [8.8, 11.6], [12.4, 15.8]];
const some = [...SBAL.map((q) => ['S', ...q]), ...WBAL.map((q) => ['W', ...q])].flatMap(([f, a, z]) => up(3, (k) => [balcony(f, a, z, y(k) + (k ? 0 : 0.05), 0.95, TRIM, IRON)]));
const cream = {
  name: 'dimitriou-venizelou cream', at: AT, seed: 28983, levels: 4, gf: G, fh: H, back: 0, first: 9, paint: CREAM, worn: 0.2,
  ring: [[43.3, -12.3, 0], [33.8, 1.2, 1], [21.8, -7.2, 1], [30.8, -21, 0]], frames: { S: { wall: 1 }, W: { wall: 2 } }, storeys: { 1: [[SL, 'blind']], 2: [[WL, 'blind']] },
  plain: [['S', 0, null, -0.8, G, 0, 0x6d6256], ['W', 0, null, -0.8, G, 0, 0x7d7163, 0.4]],
  panes: [['S', 0.7, 3.4, 0, 3.1, 0.06, BIG, CAFE, 2], ['S', 3.9, 6.2, 0, 3.1, 0.06, BIG, CAFE, 2], ['S', 7.4, 8.9, 0, 3.1, 0.06, BIG, CAFE, 1], ['S', 11.1, 13.9, 0.1, 3.1, 0.06, BIG, SMALL, 2], ['W', 12.6, 15.7, 0, 3.1, 0.06, BIG, CAFE, 2], ['W', 8.9, 12, 0, 3.1, 0.06, BIG, CAFE, 2], ['W', 5.4, 8.2, 0.1, 3, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...some.map((b) => b.box), ...['S', 'W'].flatMap((f) => { const l = f === 'S' ? SL : WL; return [[f, -0.1, l + 0.1, 4.1, 4.45, 0, 1.9, 0x8f877a], [f, 0, l, y(3) - 0.45, y(3) - 0.2, 0, 0.35, TRIM], [f, -0.2, l + 0.1, y(3) - 0.2, y(3) + 0.05, 0, 0.7, TRIM], ...up(20, (k) => [[f, 0.3 + (k * (l - 0.6)) / 20, 0.52 + (k * (l - 0.6)) / 20, y(3) - 0.62, y(3) - 0.42, 0, 0.3, TRIM]])]; }),
    // the pilasters that run up through all the storeys
    ...[0, 6.3, 14.05].map((u) => ['S', u, u + (u === 6.3 ? 0.85 : 0.5), G - 0.5, y(3) - 0.45, 0, 0.22, TRIM]), ...[0, 7.75, 15.95].map((u) => ['W', u, u + 0.5, G - 0.5, y(3) - 0.45, 0, 0.22, TRIM]),
    ...[0, 3.5, 6.4, 10.4, 14.1].map((u) => ['S', u, u + 0.45, -0.4, 4.1, 0, 0.22, 0xb5a78f]), ...[0, 4.7, 8.35, 12.1, 15.95].map((u) => ['W', u, u + 0.45, -0.4, 4.1, 0, 0.22, 0xb5a78f]),
    // the red frame of the door in the middle
    ['S', 9.1, 9.25, 0, 3.4, 0.03, 0.18, 0xb8412c], ['S', 10.15, 10.3, 0, 3.4, 0.03, 0.18, 0xb8412c], ['S', 9.1, 10.3, 3.3, 3.45, 0.03, 0.18, 0xb8412c], ['S', 9.65, 9.75, 0, 3.3, 0.03, 0.16, 0xb8412c],
  ],
  rails: some.map((b) => b.rail),
  cloths: [['S', 0.2, 6.2, 4.05, 2.6, 0.9, 0x2d2e33, 0.5]],
  boards: [
    ...up(3, (k) => [...SBAL.map(([a, z]) => ['S', (a + z) / 2 - 0.95, (a + z) / 2 + 0.95, y(k) + 0.08, y(k) + 2.75, 0.04, 'door']), ['S', 5.05, 5.95, y(k) + 0.75, y(k) + 2.7, 0.04, 'shut'], ...WBAL.map(([a, z]) => ['W', (a + z) / 2 - 0.95, (a + z) / 2 + 0.95, y(k) + 0.08, y(k) + 2.75, 0.04, 'door'])]),
    ['S', 9.25, 10.15, 0, 3.3, 0.05, 'pale', 0.3], ['W', 0.6, 4.5, 0, 3, 0.07, 'old'],
  ],
  pictures: {
    door: door('#dccaae', '#c9b36c'), shut: shut('#dccaae', '#c9b36c'), pale: [70, 200, (g, w, h) => { ground(g, w, h, '#8a9ba0'), (g.fillStyle = 'rgba(255,255,255,.25)'), g.fillRect(4, 4, w - 8, h * 0.35); }],
    old: [230, 170, (g, w, h) => { slats(g, 0, 0, w, h, '#8b8a84'), (g.strokeStyle = '#2c2f38'), (g.lineWidth = 8), g.beginPath(); for (let k = 0; k <= 22; k++) g[k ? 'lineTo' : 'moveTo'](26 + k * 8, h * 0.55 + 26 * Math.cos(k * 1.7)); g.stroke(); }],
  },
  glows: [['S', 3, 1.4, 3.6, 2.7, 2, 1.1], ['W', 12.5, 1.4, 3.6, 2.7, 2, 1.1], ['S', 12.5, 1.3, 3, 2.7, 2.3, 1.7]],
};

// ---- the pale house with the oriel on Δραγούμη, its shops empty
const ROSE = 0xd8cec8, G2 = 4.6, H2 = 3.4, y2 = (k) => G2 + H2 * k, L2 = 11.85;
const oriel = {
  name: 'dimitriou-venizelou oriel', at: AT, seed: 28982, levels: 5, gf: G2, fh: H2, back: 0, first: 9, paint: ROSE, worn: 0.35,
  ring: [[50.1, -22, 0], [43.3, -12.3, 0], [30.8, -21, 1], [37.6, -30.7, 0]], frames: { W: { wall: 2 } }, storeys: { 2: [[L2, 'blind']] },
  plain: [['W', 0, null, -0.8, G2, 0, 0x5a554f, 0.6]],
  panes: up(4, (k) => [['W', 4.5, 5.6, y2(k) + 0.9, y2(k) + 2.6, 0.96, BIG, OFFICE, 1, k + 1], ['W', 6.1, 7.2, y2(k) + 0.9, y2(k) + 2.6, 0.96, BIG, OFFICE, 1, k + 1]]),
  boxes: [
    ['W', 4, 7.75, y2(0) - 0.1, y2(4) - 0.2, 0, 0.9, ROSE], ['W', 3.9, 7.85, y2(0) - 0.35, y2(0) - 0.05, 0, 1, 0xe4dcd5], ...up(4, (k) => [['W', 3.95, 7.8, y2(k) + 0.55, y2(k) + 0.75, 0, 1, 0xe4dcd5]]), ['W', 0, L2, y2(4) - 0.2, y2(4) + 0.1, 0, 0.95, 0xe4dcd5],
    ...up(4, (k) => [['W', 5.72, 5.98, y2(k) + 0.75, y2(k) + 2.7, 0.9, 1.05, 0xe9e3dc], ['W', 0.5, 3.4, y2(k) - 0.12, y2(k) + 0.08, 0, 0.9, 0xe4dcd5], ['W', 8.4, 11.3, y2(k) - 0.12, y2(k) + 0.08, 0, 0.9, 0xe4dcd5], ['W', 0.5, 3.4, y2(k) + 0.08, y2(k) + 0.95, 0.78, 0.9, ROSE], ['W', 8.4, 11.3, y2(k) + 0.08, y2(k) + 0.95, 0.78, 0.9, ROSE]]),
    ['W', 0, L2, 3.7, 3.95, 0, 1.5, 0x7a736a], ...[0, 3.6, 7.7, 11.45].map((u) => ['W', u, u + 0.4, -0.4, 3.7, 0, 0.18, 0x938a80]),
  ],
  boards: [...up(4, (k) => [['W', 1.2, 2.7, y2(k) + 0.1, y2(k) + 2.7, 0.04, 'shut'], ['W', 9.1, 10.6, y2(k) + 0.1, y2(k) + 2.7, 0.04, 'shut']]), ['W', 0.45, 3.55, 0, 3.4, 0.07, 'roll'], ['W', 4.1, 7.6, 0, 3.4, 0.07, 'dark'], ['W', 8.2, 11.4, 0, 3.4, 0.07, 'roll']],
  pictures: { shut: shut('#d5cbc5', '#b9ad9d'), roll: [200, 200, (g, w, h) => { slats(g, 0, 0, w, h, '#6b6a68'), (g.strokeStyle = '#22242a'), (g.lineWidth = 9), g.beginPath(), g.arc(60, 120, 26, 0, 5), g.arc(130, 120, 28, 2, 7), g.stroke(); }], dark: [200, 190, (g, w, h) => { ground(g, w, h, '#1f2022'), (g.fillStyle = '#34363a'); for (let k = 0; k < 4; k++) g.fillRect(8 + k * 48, 10, 40, h - 14); }] },
};

// ---- the flats over Coffee Island
const BEIGE = 0xded6c6, G3 = 4.7;
const island = {
  name: 'dimitriou-venizelou island', at: AT, seed: 28984, levels: 8, gf: G3, fh: 3.05, back: 0, first: 1, paint: BEIGE, slab: [0.3, 0xe6dfd0], flats: { rail: 'glass', iron: 0xd8d2c4, cloth: 0xe5dfd0 },
  ring: [[40.6, -8.5, 0], [53.7, -7.1, 0], [54.1, 7.5, 1], [42.8, 8, 1], [33.8, 1.2, 0]], frames: { S: { wall: 2 }, W: { wall: 3 } }, storeys: { 2: [[11.31, 'flats']], 3: [[1.6, 'blind'], [11.28, 'flats']] },
  plain: [['S', 0, null, -0.8, G3, 0, 0x4a453f], ['W', 0, null, -0.8, G3, 0, 0x4a453f]],
  panes: [['W', 1.1, 3.6, 0, 2.7, 0.08, BIG, CAFE, 2], ['W', 3.8, 6.4, 0, 2.7, 0.08, BIG, CAFE, 2], ['W', 7.4, 10.6, 0, 2.7, 0.06, BIG, CAFE, 2], ['S', 0.6, 3.6, 0, 2.7, 0.06, BIG, CAFE, 2], ['S', 4.4, 7.2, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['S', 8, 10.8, 0.1, 2.7, 0.06, BIG, CLOTHES, 2]],
  boxes: [['W', 0.6, 11.1, 2.85, 4.05, 0, 0.14, 0x1d1b1a], ['S', 0.1, 4, 2.85, 4.05, 0, 0.14, 0x1d1b1a], ['S', 4.2, 11.2, 2.85, 3.9, 0, 0.1, 0x8d8579], ['W', 0.5, 0.95, -0.4, 4.05, 0, 0.2, 0x6b4a32], ['W', 6.6, 7.2, -0.4, 4.05, 0, 0.2, 0x2a2725], ['W', 10.8, 11.27, -0.4, 4.05, 0, 0.2, 0x2a2725], ...[0, 3.85, 7.4, 10.95].map((u) => ['S', u, u + 0.35, -0.4, 4.05, 0, 0.2, 0xb3a994])],
  cloths: [['W', 1, 6.5, 2.95, 1.4, 0.35, 0xe9e4d8, 0.15]],
  boards: [['W', 1, 6.4, 3.1, 3.95, 0.18, 'coffee', 0.8], ['W', 8.6, 10.2, 3.05, 4, 0.18, 'star', 0.5], ['S', 0.8, 2.4, 3.05, 4, 0.18, 'star', 0.5]],
  pictures: {
    coffee: [560, 88, (g, w, h) => { ground(g, w, h, '#1d1b1a'), (g.fillStyle = '#e8842a'); for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; g.beginPath(), g.ellipse(96 + 17 * Math.cos(a), 45 + 17 * Math.sin(a), 15, 6, a, 0, 7), g.fill(); } says(g, 'COFFEE ISLAND', w * 0.58, h * 0.52, w * 0.62, 'round', 46, '#eceae4'); }],
    star: [140, 84, (g, w, h) => { ground(g, w, h, '#1d1b1a'), (g.fillStyle = '#e8842a'); for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; g.beginPath(), g.ellipse(70 + 18 * Math.cos(a), 43 + 18 * Math.sin(a), 16, 7, a, 0, 7), g.fill(); } }],
  },
  glows: [['W', 3.7, 1.4, 3.8, 2.8, 2.3, 1.6], ['W', 9, 1.4, 3, 2.7, 2.1, 1.3], ['S', 5.8, 1.4, 3, 2.7, 2.3, 1.7]],
};

// ---- the white flats with the dark blue balconies, over mikel
const WHITE = 0xe9e5da, G4 = 4.6, H4 = 3.05, y4 = (k) => G4 + H4 * k, FL = 13.04, TEAL = 0x2c4454;
const mikel = {
  name: 'dimitriou-venizelou mikel', at: AT, seed: 17338, levels: 8, gf: G4, fh: H4, back: 0, first: 1, paint: WHITE, slab: [0.24, 0xe6e0d2], flats: { rail: 'bars', iron: 0x6b6a62, cloth: 0xece6d6 },
  ring: [[77.2, 38.9, 1], [65.4, 31, 1], [67.9, 18.2, 1], [83.7, 17.5, 0], [83.8, 25.7, 0], [79.4, 38.8, 0]], frames: { S: { wall: 0 }, W: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[14.2, 'flats']], 1: [[FL, 'blind']], 2: [[15.82, 'flats']] },
  plain: ['S', 'W', 'N'].map((f) => [f, 0, null, -0.8, G4, 0, 0x2b2826]),
  panes: [
    ...up(7, (k) => [['W', 2, 4.3, y4(k) + 0.1, y4(k) + 2.35, 0.05, BIG, OFFICE, 2, k + 1], ['W', 5.4, 7.7, y4(k) + 0.1, y4(k) + 2.35, 0.05, BIG, OFFICE, 2, k + 1], ['W', 8.8, 11.1, y4(k) + 0.1, y4(k) + 2.35, 0.05, BIG, OFFICE, 2, k + 1]]),
    ['W', 0.9, 4.4, 0, 2.8, 0.06, BIG, CAFE, 3], ['W', 4.7, 8.3, 0, 2.8, 0.06, BIG, CAFE, 3], ['W', 8.6, 12.2, 0, 2.8, 0.06, BIG, CAFE, 3], ['S', 0.5, 3.6, 0, 2.8, 0.06, BIG, CAFE, 2], ['S', 4.4, 7.4, 0, 2.8, 0.06, BIG, CAFE, 2], ['S', 8.4, 10.6, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['S', 11.2, 13.7, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 11.6, 15.2, 0, 2.8, 0.06, BIG, CAFE, 2], ['N', 6.6, 10.4, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 1, 5, 0.1, 2.7, 0.06, BIG, MARKET, 2],
  ],
  boxes: [
    ...up(3, (k) => [['W', -0.6, FL + 0.6, y4(k) - 0.2, y4(k) + 0.1, 0, 1.7, 0xe6e0d2], ['W', -0.6, FL + 0.6, y4(k) + 0.1, y4(k) + 0.4, 1.55, 1.7, 0xe6e0d2]]),
    // four storeys lie between two high white piers
    ['W', 0, 1.3, y4(3) - 0.2, y4(7) + 1, 0, 1.3, 0xf0ede5], ['W', FL - 1.3, FL, y4(3) - 0.2, y4(7) + 1, 0, 1.3, 0xf0ede5], ['W', 0, FL, y4(7) + 0.4, y4(7) + 1, 0, 1.3, 0xf0ede5], ['W', -0.4, FL + 0.4, y4(3) - 0.2, y4(3) + 0.1, 0, 1.5, 0xe6e0d2],
    ...up(4, (k) => [['W', 1.3, FL - 1.3, y4(k + 3) - 0.05, y4(k + 3) + 0.15, 0, 1.2, 0x4a5a64], ['W', 1.3, FL - 1.3, y4(k + 3) + 0.15, y4(k + 3) + 0.5, 1.1, 1.2, TEAL]]),
    ['W', 0.2, FL - 0.2, 3, 4.2, 0, 0.2, 0x1b1a1a], ['S', 0, 8, 3, 4.2, 0, 0.2, 0x1b1a1a], ['N', 11, 15.8, 3, 4.2, 0, 0.2, 0x1b1a1a], ['S', 0, 0.35, -0.4, 3, 0, 0.2, 0x1b1a1a], ['S', 3.8, 4.2, -0.4, 3, 0, 0.2, 0x1b1a1a], ['S', 7.7, 8.1, -0.4, 4.2, 0, 0.25, 0xd8cfbd], ['S', 10.7, 11.1, -0.4, 4.2, 0, 0.25, 0xd8cfbd], ['S', 13.8, 14.2, -0.4, 4.2, 0, 0.25, 0xd8cfbd],
  ],
  rails: [...up(3, (k) => [['W', -0.55, FL + 0.55, y4(k) + 0.4, 0.65, 1.66, 'bars', 0x6b6a62]]), ...up(4, (k) => [['W', 1.3, FL - 1.3, y4(k + 3) + 0.5, 0.55, 1.16, 'bars', 0x31424c]])],
  cloths: [['W', 1.6, 9.8, 3.1, 3.6, 0.9, 0xdb9445, 0.22], ...[[1, 0.6, 6.2], [2, 0.6, 6.4], [2, 6.8, 12.4], [4, 1.6, 6.3], [5, 1.6, 11.4], [6, 1.6, 11.4]].map(([k, a, z]) => ['W', a, z, y4(k) + 2.75, 1.5, 0.55, k > 5 ? 0x33506e : 0xe9e3d4, 0.05])],
  rounds: [[8.9, 1.9], [10.6, 2], [12.4, 1.9]].flatMap(([u, o]) => [['S', u, o, 0.24, 0.9, 2.7, 0xc06a34], ['S', u, o, 0.1, 2.7, 3, 0xc06a34], ['S', u, o, 0.05, -0.3, 0.9, 0x8a8a86]]),
  boards: [['W', 0.9, 7.4, 3.12, 4.12, 0.24, 'mikel', 1], ['S', 0.6, 1.7, 3.1, 4.15, 0.24, 'face', 0.8], ['S', 5.2, 6.3, 3.1, 4.15, 0.24, 'face', 0.8]],
  pictures: {
    mikel: [600, 94, (g, w, h) => { ground(g, w, h, '#1b1a1a'), (g.fillStyle = '#b8262c'), g.beginPath(), g.arc(56, 47, 44, 0, 7), g.fill(), (g.fillStyle = '#f0ece2'), g.beginPath(), g.arc(56, 47, 30, 0, 7), g.fill(), (g.fillStyle = '#1b1a1a'), g.beginPath(), g.arc(56, 40, 13, 3, 6.5), g.fill(), g.fillRect(45, 58, 22, 6), says(g, 'mikel', w * 0.36, h * 0.48, 220, 'brush', 70, '#f0a823'), says(g, 'coffee', w * 0.72, h * 0.5, 210, 'soft', 66, '#f4f2ec'); }],
    face: [96, 92, (g, w, h) => { ground(g, w, h, '#1b1a1a'), (g.fillStyle = '#b8262c'), g.beginPath(), g.arc(48, 46, 42, 0, 7), g.fill(), (g.fillStyle = '#f0ece2'), g.beginPath(), g.arc(48, 46, 29, 0, 7), g.fill(), (g.fillStyle = '#1b1a1a'), g.beginPath(), g.arc(48, 40, 13, 3, 6.5), g.fill(), g.fillRect(38, 56, 20, 6); }],
  },
  glows: [['W', 4, 1.6, 4.5, 2.8, 2.1, 1.2], ['W', 9.5, 1.6, 3.5, 2.8, 2.1, 1.2], ['S', 4, 1.4, 3.4, 2.8, 2.1, 1.2]],
};

// ---- the grey flats over the fish restaurant ΑΙΓΑΙΟΝ and the school ΕΥΡΩΓΝΩΣΗ
const GREY = 0xc3c4c5, SEA = 0x3f7fae, G5 = 4.4, H5 = 3.05, y5 = (k) => G5 + H5 * k, EL = 20.73;
const aigaion = {
  name: 'dimitriou-venizelou aigaion', at: AT, seed: 5142, levels: 8, gf: G5, fh: H5, back: 1, first: 1, paint: GREY, slab: [0.3, 0xcfd0d1], flats: { rail: 'glass', iron: 0xd3d5d6, cloth: false },
  ring: [[49.1, 63.8, 1], [42.7, 47.4, 1], [45.8, 43, 1], [63.2, 54.3, 0], [59.1, 59.9, 0], [56, 62.3, 0]], frames: { W: { wall: 0 }, C: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[17.6, 'flats']], 1: [[5.38, 'flats']], 2: [[EL, 'flats']] },
  plain: ['W', 'C', 'N'].map((f) => [f, 0, null, -0.8, G5, 0, 0x35607f]),
  panes: [['N', 16.4, 20.2, 0, 2.7, 0.06, BIG, CAFE, 3], ['N', 12, 15.8, 0, 2.7, 0.06, BIG, CAFE, 3], ['N', 7.6, 11.4, 0, 2.7, 0.06, BIG, CAFE, 3], ['N', 4, 6.8, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 0.6, 3.2, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['C', 0.6, 4.8, 0, 2.7, 0.06, BIG, CAFE, 3], ['W', 0.6, 4.6, 0, 2.7, 0.06, BIG, CAFE, 3], ['W', 5.4, 9.4, 0, 2.7, 0.06, BIG, CAFE, 3], ['W', 11, 15.8, 0.1, 2.7, 0.06, BIG, SMALL, 3]],
  boxes: [
    ['N', 7.2, EL, 2.95, 4.1, 0, 0.35, SEA], ['C', -0.1, 5.45, 2.95, 4.1, 0, 0.35, SEA], ['W', 0, 10, 2.95, 4.1, 0, 0.35, SEA], ['N', 0, 7, 2.95, 4, 0, 0.2, 0x8f9294], ['W', 10.2, 17.6, 2.95, 4, 0, 0.2, 0x8f9294],
    ...[7.2, 11.55, 15.95, 20.3].map((u) => ['N', u, u + 0.4, -0.4, 2.95, 0, 0.25, SEA]), ['C', 0, 0.4, -0.4, 2.95, 0, 0.25, SEA], ['C', 4.95, 5.36, -0.4, 2.95, 0, 0.25, SEA], ...[0, 4.8, 9.6].map((u) => ['W', u, u + 0.4, -0.4, 2.95, 0, 0.25, SEA]), ...[0, 3.4, 6.8].map((u) => ['N', u, u + 0.4, -0.4, 2.95, 0, 0.2, 0xa9abac]), ['W', 17.1, 17.6, -0.4, 2.95, 0, 0.2, 0xa9abac],
    // the glazed terrace of the restaurant on the pavement
    ...[0.2, 4.7, 9.4].map((u) => ['W', u, u + 0.1, -0.3, 2.6, 3.5, 3.6, 0x3a3d42]), ['W', 0.2, 9.5, -0.3, 0.75, 3.52, 3.6, 0x4c5157],
  ],
  cloths: [['W', 0.1, 9.6, 3.1, 3.7, 0.6, 0x7c8085, 0.36]],
  rails: [['W', 0.3, 9.4, 0.75, 1, 3.55, 'glass', 0x9fb0b8]],
  boards: [
    ['N', 13.4, 18.6, 3.05, 4, 0.4, 'aigaion', 0.8], ['C', 0.5, 4.9, 3.05, 4, 0.4, 'aigaion', 0.8], ['W', 0.6, 9, 3.12, 3.95, 0.42, 'fish', 0.5],
    ['C', 0.1, 5.3, y5(0) + 0.15, y5(0) + 1.3, 1.6, 'school', 0.8], ['N', 9, 15.6, y5(0) + 0.15, y5(0) + 1.3, 1.6, 'school', 0.8], ['N', 15.9, 18.6, y5(0) + 0.15, y5(0) + 1.3, 1.6, 'side', 0.4], ['W', 0.3, 4.4, y5(0) + 0.15, y5(0) + 1.2, 1.6, 'side', 0.4],
  ],
  pictures: {
    aigaion: [460, 84, (g, w, h) => { ground(g, w, h, '#3f7fae'), says(g, 'ΑΙΓΑΙΟΝ', w * 0.47, h * 0.48, w * 0.66, 'didot', 62, '#eaf3f8'), (g.strokeStyle = '#eaf3f8'), (g.lineWidth = 4), g.beginPath(), g.moveTo(w * 0.86, 44), g.quadraticCurveTo(w * 0.9, 30, w * 0.96, 44), g.quadraticCurveTo(w * 0.9, 56, w * 0.86, 44), g.stroke(); }],
    fish: plate(560, 56, '#5a666e', [['Ψάρι Καθώς Πρέπει!', 0.52, 'round', 34, '#e8ecee']]),
    school: [560, 100, (g, w, h) => { ground(g, w, h, '#e8efe2'), (g.fillStyle = '#57b06a'), g.fillRect(0, 0, w * 0.24, h), (g.fillStyle = '#e9e05a'); for (let k = 0; k < 6; k++) g.beginPath(), g.arc(66 + 24 * Math.cos(k), 50 + 24 * Math.sin(k), 12, 0, 7), g.fill(); (g.fillStyle = '#4a8f3c'), g.fillRect(w * 0.26, 12, w * 0.73, h - 24), says(g, 'ΕΥΡΩΓΝΩΣΗ', w * 0.625, h * 0.52, w * 0.66, 'wide', 58, '#f6f8f0'); }],
    side: [260, 100, (g, w, h) => { ground(g, w, h, '#8a6aa0'), (g.fillStyle = '#7dbb58'), g.fillRect(w * 0.55, 0, w * 0.45, h), (g.fillStyle = '#e8d9e6'), g.beginPath(), g.arc(w * 0.28, h * 0.5, 30, 0, 7), g.fill(), (g.fillStyle = '#e8efe2'); for (let k = 0; k < 4; k++) g.fillRect(w * 0.6, 16 + k * 20, w * (0.34 - 0.05 * (k % 2)), 9); }],
  },
  glows: [['N', 16, 1.4, 4, 2.1, 2.4, 2.7], ['C', 2.6, 1.6, 3.6, 2.1, 2.4, 2.7], ['W', 5, 2, 4, 2.6, 2.4, 2]],
};

// ---- the bank: cream and salmon, with grey shutters and a round bay
const BONE = 0xe9e2cf, SALMON = 0xd58a78, G6 = 5.5, H6 = 3.4, y6 = (k) => G6 + H6 * k, NL = 13.62, CL = 5.19, RL = 3.41, BLIND = '#59636e', RAIL = 0x2c3b40;
const N6 = [[1.2, 2.6], [4.4, 9.8], [11.2, 12.9]].flatMap(([a, z]) => up(3, (k) => [balcony('N', a, z, y6(k), z - a > 3 ? 0.95 : 0.6, 0xcfc7b4, RAIL, 'bars')])), C6 = up(3, (k) => [balcony('C', 1.65, 3.55, y6(k), 0.55, 0xcfc7b4, RAIL, 'bars')]);
const bank = {
  name: 'dimitriou-venizelou bank', at: AT, seed: 2352, levels: 4, gf: G6, fh: H6, back: 0, first: 9, paint: BONE,
  ring: [[2, 26.4, 1], [4.9, 22.1, 1], [16.2, 29.7, 0], [10.6, 37.9, 0], [4, 39, 0], [-1.4, 33.7, 0], [-0.2, 29, 1]], frames: { C: { wall: 0 }, N: { wall: 1 }, R: { wall: 6 } }, storeys: { 0: [[CL, 'blind']], 1: [[NL, 'blind']], 6: [[RL, 'blind']] },
  plain: [['N', 0, null, -0.8, G6, 0, 0xb9b3a4], ['C', 0, null, -0.8, G6, 0, 0xb9b3a4], ['R', 0, null, -0.8, G6, 0, 0xb9b3a4], ['N', 3.7, 10.5, G6 + 0.1, y6(3) - 0.35, 0.03, SALMON]],
  panes: [
    ...up(3, (k) => [4.9, 6.55, 8.2].map((u) => ['N', u, u + 1.05, y6(k) + 0.1, y6(k) + 2.6, 0.08, BIG, OFFICE, 1, k + 1])),
    ['N', 8.6, 12.7, 0.2, 3, 0.06, BIG, OFFICE, 3], ['N', 3.7, 7.8, 0.2, 3, 0.06, BIG, OFFICE, 3], ['N', 0.7, 2.9, 0, 3, 0.06, BIG, SMALL, 1], ['C', 0.7, 4.5, 0.1, 3, 0.06, BIG, OFFICE, 3], ['R', 0.4, 3, 0.2, 3, 0.06, BIG, OFFICE, 2], ['N', 0.7, 6.4, 4.3, 5.2, 0.06, BIG, OFFICE, 4, 1], ['N', 7, 13, 4.3, 5.2, 0.06, BIG, OFFICE, 4, 1], ['C', 0.5, 4.7, 4.3, 5.2, 0.06, BIG, OFFICE, 3, 1],
  ],
  boxes: [
    ...N6.map((b) => b.box), ...C6.map((b) => b.box), ...['N', 'C'].flatMap((f) => [[f, -0.3, (f === 'N' ? NL : CL) + 0.3, y6(3) - 0.2, y6(3) + 0.02, 0, 0.8, 0x8d4a3e], [f, -0.35, (f === 'N' ? NL : CL) + 0.35, y6(3) + 0.02, y6(3) + 0.35, 0, 0.95, 0x6a6661], [f, 0, f === 'N' ? NL : CL, 3.3, 4.1, 0, 1.1, 0x8e8b86], [f, 0, f === 'N' ? NL : CL, G6 - 0.15, G6 + 0.05, 0, 0.12, 0x8f9aa2]]), ['R', 0, RL, 3.3, 4.1, 0, 1.1, 0x8e8b86],
    ...up(3, (k) => [4.6, 6.1, 7.75, 9.4].map((u) => ['N', u - 0.02, u + 0.3, y6(k) + 0.1, y6(k) + 2.65, 0.03, 0.12, 0x59636e])), ...[0, 3.1, 8.05, 13.1].map((u) => ['N', u, u + 0.45, -0.4, 3.3, 0, 0.15, 0xd8d3c6]), ['C', 0, 0.45, -0.4, 3.3, 0, 0.15, 0xd8d3c6], ['C', 4.7, 5.17, -0.4, 3.3, 0, 0.15, 0xd8d3c6],
  ],
  rounds: [
    ['R', 1.7, 0, 1.68, G6, y6(3) - 0.2, SALMON, -90, 90, null], ['R', 1.7, 0, 1.95, y6(3) - 0.2, y6(3) + 0.35, 0x6a6661, -90, 90],
    ...up(3, (k) => [['R', 1.7, 0, 1.71, y6(k) + 0.7, y6(k) + 2.6, 0, -62, 62, BIG, 3, OFFICE, k + 1], ['R', 1.7, 0, 1.85, y6(k) + 0.1, y6(k) + 0.65, RAIL, -70, 70]]),
  ],
  rails: [...N6, ...C6].map((b) => b.rail),
  boards: [...up(3, (k) => [['N', 1.15, 2.65, y6(k) + 0.08, y6(k) + 2.65, 0.04, 'door'], ['N', 11.3, 12.8, y6(k) + 0.08, y6(k) + 2.65, 0.04, 'door'], ['C', 1.8, 3.4, y6(k) + 0.08, y6(k) + 2.65, 0.04, 'door']]), ['N', 5, 9.8, 3.35, 4.05, 1.14, 'alpha', 0.5], ['C', 0.4, 4.8, 3.35, 4.05, 1.14, 'alpha', 0.5]],
  pictures: { door: door('#e5decb', BLIND, '#f0efea'), alpha: [480, 72, (g, w, h) => { ground(g, w, h, '#7d7f84'), (g.fillStyle = '#1f3a6e'), g.fillRect(14, 10, 50, 52), (g.strokeStyle = '#e8ecf2'), (g.lineWidth = 5), g.beginPath(), g.arc(39, 36, 15, 0.6, 5.7), g.stroke(), says(g, 'ALPHA BANK', w * 0.57, h * 0.53, w * 0.72, 'didot', 52, '#23376a'); }] },
  glows: [['N', 10.6, 1.4, 3.4, 2.5, 2.4, 2.1], ['C', 2.6, 1.4, 3, 2.5, 2.4, 2.1]],
};

// ---- the yellow house beside the bank
const YOLK = 0xeac67c, G7 = 5, H7 = 3.35, y7 = (k) => G7 + H7 * k, L7 = 10.9;
const yellow = {
  name: 'dimitriou-venizelou yellow', at: AT, seed: 5206, levels: 4, gf: G7, fh: H7, back: 0, first: 9, paint: YOLK, worn: 0.15,
  ring: [[16.2, 29.7, 1], [25.3, 35.7, 0], [7.7, 50.3, 0], [6.8, 43.3, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[L7, 'blind']] },
  plain: [['N', 0, null, -0.8, G7, 0, 0xc9a765]],
  panes: [...up(3, (k) => [['N', 4.6, 6.3, y7(k) + 0.1, y7(k) + 2.5, 0.41, BIG, OFFICE, 2, k + 1], ['N', 7.3, 9, y7(k) + 0.1, y7(k) + 2.5, 0.41, BIG, OFFICE, 2, k + 1], ['N', 0.9, 2.5, y7(k) + 0.1, y7(k) + 2.5, 0.05, BIG, OFFICE, 2, k + 1]]), ['N', 0.6, 3.6, 0, 2.9, 0.06, BIG, CAFE, 2], ['N', 4.3, 6.9, 0, 2.9, 0.06, BIG, CAFE, 2], ['N', 8.8, 10.4, 0.1, 2.9, 0.06, BIG, SMALL, 1], ...[1, 3.2, 5.4, 7.6, 9.4].map((u) => ['N', u, u + 1, 4, 4.75, 0.05, BIG, OFFICE, 1, 1])],
  boxes: [
    ['N', 3.6, 10.1, G7 + 0.3, y7(3) - 0.1, 0, 0.36, YOLK], ...up(3, (k) => [['N', 3.9, 9.8, y7(k) - 0.14, y7(k) + 0.06, 0, 1.35, 0xd9cdb0], ['N', 0.2, 3.3, y7(k) - 0.14, y7(k) + 0.06, 0, 1, 0xd9cdb0]]), ['N', -0.1, L7, y7(3) - 0.1, y7(3) + 0.1, 0, 0.75, 0xe9dcb8], ['N', -0.1, L7, y7(3) + 0.1, y7(3) + 0.28, 0, 0.85, 0x9a5442],
    ['N', 0, L7, 3.25, 3.55, 0, 1.6, 0x7a7467], ...[0, 3.75, 7.1, 8.35, 10.5].map((u) => ['N', u, u + 0.38, -0.4, 3.25, 0, 0.18, 0xe2bd74]), ['N', 7.45, 8.4, -0.2, 2.9, 0, 0.1, 0x4c3a28], ...up(3, (k) => [['N', 7.05, 7.27, y7(k) + 0.1, y7(k) + 2.5, 0.36, 0.44, 0x9fa596], ['N', 9.03, 9.25, y7(k) + 0.1, y7(k) + 2.5, 0.36, 0.44, 0x9fa596]]),
  ],
  rails: up(3, (k) => [['N', 3.95, 9.75, y7(k) + 0.06, 0.95, 1.3, 'bars', 0x2b2d2f], ['N', 0.25, 3.25, y7(k) + 0.06, 0.95, 0.96, 'bars', 0x2b2d2f]]),
  cloths: [['N', 4.2, 6.6, y7(2) + 2.75, 1.3, 0.75, 0xb9b3a4, 0.4], ['N', 6.9, 9.5, y7(2) + 2.75, 1.3, 0.75, 0xb9b3a4, 0.4], ['N', 0.3, 7, 3.2, 3, 0.55, 0x2e3034, 0.3]],
  // the flag that hangs there on every day of the year
  boards: [['N', 2.4, 3.8, y7(0) + 1.2, y7(0) + 2.1, 1.3, 'flag']],
  pictures: { flag: [100, 66, (g, w, h) => { for (let k = 0; k < 9; k++) (g.fillStyle = k % 2 ? '#e8ecf2' : '#2f62ae'), g.fillRect(0, (k * h) / 9, w, h / 9 + 1); (g.fillStyle = '#2f62ae'), g.fillRect(0, 0, 37, 37), (g.fillStyle = '#e8ecf2'), g.fillRect(15, 0, 7, 37), g.fillRect(0, 15, 37, 7); }] },
  glows: [['N', 3.4, 1.4, 3.6, 2.7, 2, 1.1]],
};

// ---- the long flats behind the small lawn on Βενιζέλου
const SAND = 0xe2d9c8, G8 = 4.6;
const lawn = {
  name: 'dimitriou-venizelou lawn', at: AT, seed: 2351, levels: 7, gf: G8, fh: 3.05, back: 0, first: 1, paint: SAND, slab: [0.24, 0xe4ddcf], flats: { rail: 'wall', iron: 0x7b7d80, cloth: 0xe2dbc9 },
  ring: [[-22.6, 28.7, 1], [-16.7, 27, 1], [-2.1, 28, 0], [-0.2, 30.1, 0], [-3.1, 38.8, 0], [-2.9, 42, 0], [-9.7, 45.7, 0], [-12.4, 52.2, 0], [-18.5, 55.6, 0], [-24.6, 59.5, 1], [-31.9, 47.6, 1], [-30.9, 41, 1]], frames: { C: { wall: 0 }, N: { wall: 1 }, V: { wall: 9 }, M: { wall: 10 }, W: { wall: 11 } },
  storeys: { 0: [[6.14, 'flats']], 1: [[14.63, 'flats']], 9: [[13.96, 'flats']], 10: [[6.68, 'blind']], 11: [[14.84, 'flats']] },
  plain: ['C', 'N', 'V', 'M', 'W'].map((f) => [f, 0, null, -0.8, G8, 0, 0x4b4c50]),
  panes: [['N', 1, 3.4, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['N', 4.1, 6.3, 0, 2.8, 0.06, BIG, SMALL, 2], ['N', 9.2, 11.6, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['C', 0.6, 2.8, 0.1, 2.9, 0.06, BIG, SMALL, 1], ['C', 3.4, 5.6, 0.1, 2.9, 0.06, BIG, CLOTHES, 1], ['W', 0.6, 4.2, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['W', 5, 9, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['W', 9.8, 14.2, 0.1, 2.9, 0.06, BIG, CLOTHES, 3], ['V', 0.7, 4.6, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['V', 5.4, 9, 0.1, 2.9, 0.06, BIG, MARKET, 2], ['V', 9.8, 13.3, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['M', 1.2, 5.4, 0.1, 2.9, 0.06, BIG, SMALL, 2]],
  boxes: [
    ['N', 0, 14.63, 3.9, 4.25, 0, 1.7, 0xd9d2c4], ['C', 0, 6.14, 3.9, 4.25, 0, 1.7, 0xd9d2c4], ['W', 0, 14.84, 3.9, 4.25, 0, 1.5, 0xd9d2c4], ['V', 0, 13.96, 3.9, 4.25, 0, 1.5, 0xd9d2c4],
    ...[0, 3.6, 6.5, 8.75, 11.8, 14.2].map((u) => ['N', u, u + 0.4, -0.4, 3.9, 0, 0.18, 0x3a3b40]), ...[0, 2.95, 5.75].map((u) => ['C', u, u + 0.38, -0.4, 3.9, 0, 0.18, 0x3a3b40]), ...[0, 4.4, 9.2, 14.4].map((u) => ['W', u, u + 0.4, -0.4, 3.9, 0, 0.18, 0x3a3b40]), ...[0, 4.8, 9.2, 13.5].map((u) => ['V', u, u + 0.4, -0.4, 3.9, 0, 0.18, 0x3a3b40]),
  ],
  boards: [['N', 9, 11.8, 3.05, 3.75, 0.14, 'hair', 0.5], ['C', 0.4, 2.9, 0.1, 2.9, 0.09, 'red', 0.4], ['N', 0.9, 3.5, 3, 3.7, 0.12, 'gold', 0.5], ['N', 7, 8.7, 0, 2.9, 0.06, 'door']],
  pictures: {
    hair: [290, 72, (g, w, h) => { ground(g, w, h, '#3a3b40'), says(g, 'HAIR STUDIO', w * 0.46, h * 0.55, w * 0.78, 'round', 36, '#ecebe6', 400); }],
    red: [180, 200, (g, w, h) => { ground(g, w, h, '#a32a26'), (g.fillStyle = 'rgba(30,8,8,.35)'), g.fillRect(8, 8, w - 16, h * 0.8), (g.strokeStyle = '#f0ece6'), (g.lineWidth = 4); for (let k = 0; k < 4; k++) { const x = 44 + k * 32; g.beginPath(), g.arc(x, 74, 5, 0, 7), g.moveTo(x, 80), g.lineTo(x, 106), g.lineTo(x - 7, 126), g.moveTo(x, 106), g.lineTo(x + 8, 126), g.moveTo(x - 11, 78 - 6 * (k % 2)), g.lineTo(x, 90), g.lineTo(x + 11, 76), g.stroke(); } }],
    gold: plate(260, 70, '#2c2b2a', [['ΦΩΤΟ', 0.52, 'wide', 40, '#e2a23a']]), door: [130, 210, (g, w, h) => { ground(g, w, h, '#4b4c50'), (g.fillStyle = '#23262a'), g.fillRect(8, 12, w / 2 - 11, h - 12), g.fillRect(w / 2 + 3, 12, w / 2 - 11, h - 12), (g.fillStyle = '#5a6a74'), g.fillRect(14, 20, w / 2 - 23, h * 0.5), g.fillRect(w / 2 + 9, 20, w / 2 - 23, h * 0.5); }],
  },
  glows: [['N', 5, 1.4, 3.4, 2.6, 2.3, 1.7], ['N', 10.4, 1.4, 3, 2.6, 2.3, 1.7], ['C', 4.4, 1.4, 2.6, 2.6, 2.3, 1.7]],
};

export const PORTRAITS = { '22_23': { 28983: cream, 28982: oriel, 28984: island, 17338: mikel, 5142: aigaion, 2352: bank, 5206: yellow, 2351: lawn } };
