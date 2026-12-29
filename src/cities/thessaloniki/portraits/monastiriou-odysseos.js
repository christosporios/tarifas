// Μοναστηρίου and Οδυσσέως, with the west side of the square: panoramas of August 2026 from the square (mapillary 1377807751084925, 1518703393367317, 1429174875869426, 1721621766374031, 1794402158218941) and pictures out of cars of September 2025 (1108327214487962, 1872166863675839, 1890575748204519, 1349254269917188, 1622863149097770, 2260791227766395, 1538949747140081) and December 2018 (172457824760925, 159425042851974, 943098259812707).
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [-579, -964], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Curtain wall: the panes of the game are too pale and too full of blinds for glass that mirrors the sky. */
const sky = (cols, rows, deep = 0) => [cols * 22, rows * 30, (g, w, h) => { ground(g, w, h, '#22384e'); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const q = (((r * 5 + c * 3 + ((r * c) % 5)) % 7) / 7 + (1 - r / rows)) / 2 - deep; (g.fillStyle = `rgb(${Math.round(58 + 50 * q)},${Math.round(104 + 62 * q)},${Math.round(144 + 66 * q)})`), g.fillRect(c * 22 + 1, r * 30 + 1, 20, 28); } }];
const strokes = (w, h, back, col, rows) => [w, h, (g) => { ground(g, w, h, back), (g.fillStyle = col); rows.forEach(([x, y, q, t = 0.14]) => g.fillRect(w * x, h * y, w * q, h * t)); }];

// ---- the blue glass block of the clinics
const B0 = 5.4, BH = 3.1, WHITE = 0xe4e4e0, BT = B0 + 8 * BH, LOW = B0 + 3 * BH, SKY = 0x4f86ad;
const DRUM = 24.6, rim = (y0, y1, r, col) => ['S', DRUM, -2.4, r, y0, y1, col, -62, 62];
const blue = {
  name: 'monastiriou-odysseos blue', at: AT, seed: 2282, levels: 9, gf: B0, fh: BH, back: 0, first: 12, paint: WHITE,
  ring: [[78.9, -15.8, 2], [87.1, -29.8, 1], [92.5, -26.3, 1], [92.3, -17.7, 1], [95.5, -17.7, 1], [95.5, 4.8, 1], [67.7, 17.6, 1], [61.1, 12.3, 2], [65.5, 5.7, 2], [70.1, 8.7, 2], [74.9, 0.1, 2], [79.1, 3.6, 2], [84.6, -3.3, 2], [85.4, -10.6, 2], [80, -15.1, 2]],
  frames: { E: { wall: 4 }, S: { wall: 5 }, W: { wall: 6 } }, storeys: { 4: [[22.5, 'blind']], 5: [[30.6, 'blind']], 6: [[8.46, 'blind']] },
  plain: [['S', 0, null, -0.8, B0, 0, 0x3a2624], ['E', 0, null, -0.8, B0, 0, 0x3f3431], ['W', 0, null, -0.8, B0, 0, 0x3a2624]],
  panes: [
    ...[[0.8, 2.8], [3.6, 8.4], [9.4, 12.6]].map(([a, z]) => ['S', a, z, B0 + 2 * BH + 0.8, B0 + 2 * BH + 2.3, 0.05, BIG, OFFICE, 3, 3]), ['S', 0.8, 12.6, B0 + BH + 0.9, B0 + BH + 2.2, 0.05, BIG, OFFICE, 8, 2], ['S', 0.4, 13, B0 + 0.3, B0 + 1.7, 0.05, BIG, OFFICE, 9, 1],
    ...up(5, (k) => [['S', 17.6, 20.8, LOW + BH * k + 0.9, LOW + BH * k + 2.4, 0.05, BIG, OFFICE, 3, k + 4]]), ...up(3, (k) => [[0.8, 4.2], [6.4, 9.4], [11, 14.4]].map(([a, z]) => ['E', a, z, B0 + BH * k + 0.8, B0 + BH * k + 2.4, 0.05, BIG, OFFICE, 3, k + 1])), ...up(4, (k) => [['E', 1, 3.2, LOW + BH * k + 0.8, LOW + BH * k + 2.4, 0.05, BIG, OFFICE, 2, k + 4]]),
    ['S', 1, 6.4, 0.2, 3.4, 0.05, BIG, CAFE, 4], ['S', 7.2, 13, 0.2, 3.4, 0.05, BIG, CAFE, 4], ['S', 14, 16.6, 0, 3, 0.05, BIG, OFFICE, 2], ['S', 18, 29.6, 0.2, 3.4, 0.05, BIG, CAFE, 7], ['E', 1, 10, 0.2, 3.4, 0.05, BIG, CAFE, 6], ['E', 11.4, 21.4, 0.2, 3.4, 0.05, BIG, SMALL, 6], ['W', 0.8, 7.7, 0.2, 3.2, 0.05, BIG, CAFE, 5],
  ],
  rounds: [
    ['S', DRUM, -2.4, 4.6, B0, 12, SKY, -62, 62], rim(B0 - 0.6, B0 + 0.3, 4.85, WHITE), rim(11.7, 13.5, 4.8, 0xdcd9d0), rim(14.6, 16.4, 4.9, WHITE), ['S', DRUM, -2.4, 4.1, 16.4, 21.6, SKY, -58, 58], rim(19.2, 20.1, 4.6, WHITE), rim(22.4, 24.2, 4.6, WHITE), ['S', DRUM, -2.4, 4, 24.2, 27.4, SKY, -56, 56], rim(27.4, 28.6, 4.4, WHITE), rim(17.9, 18.1, 5.1, WHITE),
    // the game's round panes are dark and full of blinds: plain blue with the bars of the frame comes nearer
    ...up(5, (k) => [rim(6.7 + 1.1 * k, 6.77 + 1.1 * k, 4.63, 0x2c4a63)]), ...up(8, (k) => [['S', DRUM, -2.4, 4.63, B0, 11.7, 0x2c4a63, -56 + 16 * k, -55 + 16 * k]]),
  ],
  boxes: [
    ['S', 0, 13.6, LOW - 0.1, LOW + 0.5, 0, 0.5, WHITE], ['S', 0, 17.4, B0 - 0.9, B0, 0, 2, 0xc9c3b2], ['E', 0, 22.5, B0 - 0.7, B0, 0, 0.8, 0xd2cfc6], ['W', 0, 8.46, B0 - 0.9, B0, 0, 1.2, 0xc9c3b2],
    ['S', 3.2, 17.4, BT, BT + 0.5, -0.3, 0.2, 0xb9b7a8], ['S', 0, 3.2, BT, BT + 1.2, -0.3, 0.12, WHITE], ['S', 17.4, 30.6, BT, BT + 0.9, -0.3, 0.12, WHITE], ['E', 0, 4.4, BT, BT + 0.9, -0.3, 0.12, WHITE],
    ...up(5, (k) => [['E', 5.2 + 2.6 * k, 5.5 + 2.6 * k, BT + 1.1, BT + 1.4, -1.8, 0.3, WHITE]]), ['E', 4.8, 16.4, BT + 1.1, BT + 1.4, 0.1, 0.4, WHITE], ['E', 16.4, 17.3, LOW, BT + 0.4, 0, 0.3, WHITE], ['E', 17.5, 22.3, BT - 6.2, BT - 5.9, 0, 1.6, 0x55707a], ['E', 17.6, 22.2, BT - 5.9, BT + 0.4, 0, 1.4, 0x33506a],
    ...[0.2, 6.6, 13.2, 17.2, 30].map((u) => ['S', u, u + 0.6, -0.8, B0 - 0.9, 1.2, 1.8, 0xd8d6cf]), ...[0.2, 5, 10.4, 16, 21.8].map((u) => ['E', u, u + 0.6, -0.8, B0 - 0.7, 0, 0.6, 0xd8d6cf]),
  ],
  cloths: [['S', 0.4, 6.4, 4.2, 2, 0.6, 0x4b2725], ['S', 7.4, 13, 4.2, 2, 0.6, 0x4b2725], ['S', 18, 29.8, 3.9, 2.6, 0.5, 0x7c3a2e], ['W', 0.4, 8.1, 3.5, 2.2, 0.6, 0x8a8178]],
  boards: [
    ['S', 3.2, 17.4, LOW + 0.5, BT, 0.06, 'glass', 0], ['S', 13.5, 17.4, B0 + 0.1, LOW + 0.5, 0.05, 'stairs', 0], ['S', 0.6, 2.7, 15.4, BT + 0.8, 0.14, 'upright', 0.25], ['E', 4.6, 16.3, LOW + 0.2, BT, 0.06, 'glass', 0], ['E', 17.6, 22.2, BT - 5.9, BT + 0.4, 1.42, 'bay', 0], ['E', 17.6, 22.2, BT + 0.4, BT + 2.6, 1.42, 'fan', 0], ['E', 17.6, 22.2, LOW - 4, BT - 6.2, 0.06, 'bay', 0],
    ['S', 22.6, 26.6, 11.95, 13.2, 2.45, 'group', 0.5], ['E', 0.6, 3, 4.75, 5.35, 0.83, 'detox', 0.4], ['S', 9.2, 12.8, B0 + 1.9, B0 + 2.9, 0.1, 'medusa', 0.4], ['S', 1, 8.4, B0 + 1.95, B0 + 2.7, 0.1, 'office', 0.1], ['S', 7.8, 12.4, 4.5, 5.4, 2.03, 'taverna', 1],
    ['W', 2, 6.6, 3.6, 4.45, 0.1, 'taverna', 1], ['W', 1.2, 3, B0 + 0.6, BT - 1, 0.06, 'slit', 0], ['W', 5, 6.8, B0 + 0.6, BT - 1, 0.06, 'slit', 0],
  ],
  pictures: {
    glass: sky(13, 10), stairs: sky(4, 5, 0.45), bay: sky(5, 5, 0.1), slit: [40, 330, (g, w, h) => { ground(g, w, h, '#4f8f8a'); (g.fillStyle = '#2c5550'); for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 2); g.fillRect(w / 2 - 1, 0, 2, h); }],
    fan: [110, 54, (g, w, h) => { ground(g, w, h, '#8fb4d2'), (g.fillStyle = '#3f6d92'), g.beginPath(), g.ellipse(w / 2, h, w / 2 - 2, h - 3, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#d9dcda'), (g.lineWidth = 3), g.stroke(); for (let k = 1; k < 6; k++) g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2 - Math.cos((k * Math.PI) / 6) * w * 0.48, h - Math.sin((k * Math.PI) / 6) * h * 0.94), g.stroke(); }],
    // these letters are the name of a doctor, so they are not to be read
    upright: strokes(60, 380, '#e4e4e0', '#d2452f', up(5, (k) => [[0.18, 0.05 + 0.19 * k, 0.62, 0.035], [0.18 + 0.2 * (k % 2), 0.1 + 0.19 * k, 0.4, 0.03], [0.24, 0.145 + 0.19 * k, 0.3 + 0.12 * (k % 3), 0.03]])),
    detox: plate(200, 50, '#d2cfc6', [['DE-TOX', 0.54, 'wide', 40, '#3b4350']]), group: plate(260, 80, '#c8443a', [['MEDICAL Group', 0.52, 'plain', 34, '#f6efe8']]), medusa: plate(230, 64, '#26303c', [['MEDUSA', 0.54, 'wide', 38, '#e2e6ea']]), office: strokes(300, 32, '#dcdcd6', '#4a4d52', [[0.02, 0.3, 0.3, 0.4], [0.38, 0.3, 0.2, 0.4], [0.62, 0.3, 0.32, 0.4]]),
    taverna: plate(260, 50, '#241614', [['Βαρδάρης', 0.52, 'brush', 46, '#e03a2c']]),
  },
  glows: [['S', 6.6, 2, 3.6, 5.4, 1.6, 1.1], ['S', 24, 3, 3.6, 4.6, 1.4, 1.1], ['E', 6, 1.6, 3.2, 4, 1.3, 1.1], ['W', 4.2, 1.4, 3, 3, 1.3, 1.1]],
};

// ---- the red block of the American market
const A0 = 4.6, AH = 3.02, BEIGE = 0xc9bba2, MOSAIC = 0xa55a50, FIN = 0xe0dbcf, AL = 28.58;
const market = {
  name: 'monastiriou-odysseos market', at: AT, seed: 27174, levels: 8, gf: A0, fh: AH, back: 0, first: 12, paint: BEIGE,
  ring: [[57.6, 11.2, 1], [33.4, -4, 1], [37.9, -11.2, 2], [62.2, 4.1, 0]], frames: { S: { wall: 0 }, W: { wall: 1 } }, storeys: { 0: [[AL, 'blind']], 1: [[8.49, 'blind', { tint: 0xc0a898 }]] },
  plain: [['S', 0, null, -0.8, A0, 0, 0x5a554e, 0.3], ['W', 0, null, -0.8, A0, 0, 0x6a5a52, 0.3]],
  panes: [...up(7, (k) => [['S', 0.1, AL - 0.1, A0 + AH * k + 0.85, A0 + AH * k + 2.35, 0.05, BIG, OFFICE, 20, k + 1], ['W', 1.2, 7.4, A0 + AH * k + 0.85, A0 + AH * k + 2.35, 0.05, BIG, OFFICE, 4, k + 1]]), ['S', 0.8, 5.4, 0.2, 3, 0.05, BIG, CLOTHES, 3], ['S', 6, 9, 0.2, 3, 0.05, BIG, SMALL, 2], ['S', 9.6, 11.2, 0, 2.8, 0.05, DOOR], ['S', 12, 18.6, 0.2, 3, 0.05, BIG, CLOTHES, 5], ['S', 19.4, 27.6, 0.2, 3, 0.05, BIG, CLOTHES, 5], ['W', 1, 7.4, 0.2, 3, 0.05, BIG, CLOTHES, 4]],
  boxes: [
    ...up(7, (k) => [['S', 0, AL, A0 + AH * k + 0.42, A0 + AH * k + 0.85, 0, 0.2, 0xd6cab2], ['S', 0, AL, A0 + AH * k - 0.3, A0 + AH * k + 0.42, 0, 0.08, MOSAIC], ['S', 0, AL, A0 + AH * k + 2.35, A0 + AH * (k + 1) - 0.3, 0, 0.1, 0xb9ab93]]), ...up(11, (k) => [['S', Math.min(AL - 0.24, 2.84 * k), Math.min(AL, 2.84 * k + 0.24), A0, A0 + 7 * AH + 0.6, 0, 0.55, FIN]]), ['S', 0, AL, A0 + 7 * AH - 0.3, A0 + 7 * AH + 0.6, -0.3, 0.3, 0xd6cab2], ['W', 0, 8.49, A0 + 7 * AH, A0 + 7 * AH + 0.6, -0.3, 0.2, 0xd6cab2],
    ...[[4, 1], [9, 1], [14.6, 2], [20.4, 1], [23.4, 3], [7, 4], [17.6, 5], [26.2, 2]].map(([u, k]) => ['S', u, u + 0.85, A0 + AH * k - 0.2, A0 + AH * k + 0.4, 0.08, 0.5, 0xdcdad3]), ['S', 0.4, 11.4, A0 - 0.3, A0, 0, 2.4, 0x9a9184], ['S', 11.6, 26.2, 3.5, 5.1, 0, 0.6, 0xe2dcd6],
  ],
  cloths: [['S', 0.5, 11.2, 3.9, 1.8, 0.8, 0xc9bfa9], ['S', 11.7, 26, 3.5, 2, 0.9, 0xe9e4de]],
  boards: [['S', 11.7, 26.1, 3.55, 5.05, 0.62, 'america', 0.5], ['S', 26.3, 28.4, 3.4, 5, 0.6, 'camo', 0.2], ['S', 4.2, 7.8, A0 + 0.1, A0 + 1.5, 2, 'leather', 0.4], ['S', 0.6, 3.6, A0 + 1.2, A0 + 2.4, 0.6, 'blue', 0.3], ['S', 12.6, 17, 2.7, 3.35, 0, 'pink', 0.05, 'cloth']],
  pictures: {
    america: [700, 74, (g, w, h) => { ground(g, w, h, '#ded8d4'), says(g, 'ΑΜΕΡΙΚΑΝΙΚΗ', w * 0.35, h * 0.54, w * 0.52, 'plain', 56, '#c22f86'), says(g, 'ΑΓΟΡΑ', w * 0.82, h * 0.54, w * 0.24, 'plain', 56, '#c22f86'), (g.fillStyle = '#c22f86'), g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, r = k % 2 ? 10 : 25; g[k ? 'lineTo' : 'moveTo'](w * 0.655 + r * Math.cos(a), h * 0.52 + r * Math.sin(a)); } g.fill(); }],
    pink: plate(360, 54, '#e9e4de', [['ΑΜΕΡΙΚΑΝΙΚΗ', 0.54, 'plain', 40, '#cf3f62']]), camo: [160, 120, (g, w, h) => { ground(g, w, h, '#6b6a48'); for (let k = 0; k < 16; k++) (g.fillStyle = ['#8d8660', '#3f4430', '#a59b74'][k % 3]), g.beginPath(), g.ellipse((k * 47) % w, (k * 31) % h, 24, 13, k, 0, 7), g.fill(); says(g, 'ΑΜΕΡΙΚΑΝΙΚΗ', w / 2, h * 0.4, w * 0.9, 'plain', 24, '#f2eee4'), says(g, 'ΑΓΟΡΑ', w / 2, h * 0.64, w * 0.6, 'plain', 24, '#f2eee4'); }],
    leather: [300, 116, (g, w, h) => { ground(g, w, h, '#ece6de'), says(g, 'ΔΕΡΜΑΤΙΝΑ', w / 2, h * 0.36, w * 0.92, 'plain', 50, '#b3283a'), says(g, 'ΘΕΟΔΩΡΟΥ', w / 2, h * 0.76, w * 0.88, 'plain', 44, '#2c2a30'); }], blue: strokes(200, 80, '#243f86', '#eceef4', [[0.1, 0.18, 0.8, 0.2], [0.16, 0.52, 0.66, 0.24]]),
  },
  glows: [['S', 5.4, 1.6, 3.2, 4, 1.6, 1.5], ['S', 16, 1.6, 3.2, 4, 1.8, 1.7], ['S', 23, 1.6, 3.2, 4, 1.8, 1.7]],
};

// ---- the cream offices of narrow bays, with the pharmacy
const C0 = 4.6, CH = 3.05, CREAM = 0xd9d2c0, OLIVE = 0x8f8d78, PIER = 0xc4bfb2;
const bays = { S: [21.11, 8], E: [16.91, 7] };
const offices = {
  name: 'monastiriou-odysseos offices', at: AT, seed: 27651, levels: 8, gf: C0, fh: CH, back: 0, first: 12, paint: CREAM, worn: 0.15,
  ring: [[22.3, -29.8, 1], [14.3, -14.9, 1], [-3.2, -26.7, 0], [5.5, -39, 2], [12, -34.6, 2], [13.8, -36.9, 2], [17.8, -34, 2], [20.1, -39.6, 0], [24.5, -37, 1]], frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[16.91, 'blind']], 1: [[21.11, 'blind']] },
  plain: [['S', 0, null, -0.8, C0, 0, 0x4a4743], ['E', 0, null, -0.8, C0, 0, 0x4a4743]],
  panes: [...Object.entries(bays).flatMap(([f, [len, n]]) => up(7, (k) => [[f, 0.15, len - 0.15, C0 + CH * k + 1, C0 + CH * k + 2.65, 0.05, BIG, OFFICE, n * 2, k + 1]])), ['S', 0.5, 4.2, 0.2, 2.8, 0.05, BIG, CLOTHES, 3], ['S', 5, 7.9, 0.2, 2.8, 0.05, BIG, CLOTHES, 2], ['S', 8.6, 11.6, 0.2, 2.9, 0.05, BIG, PHARMACY, 2], ['S', 12.4, 20.6, 0.2, 2.9, 0.05, BIG, CAFE, 5], ['E', 0.5, 8.6, 0.2, 2.9, 0.05, BIG, CAFE, 5], ['E', 9.6, 10.8, 0, 2.7, 0.05, DOOR], ['E', 11.6, 16.2, 0.2, 2.8, 0.05, BIG, SMALL, 3]],
  boxes: [
    ...Object.entries(bays).flatMap(([f, [len, n]]) => [...up(7, (k) => [[f, 0, len, C0 + CH * k + 0.3, C0 + CH * k + 1, 0, 0.12, OLIVE], ...up(n, (b) => ((b + k) % 2 ? [[f, (len / n) * b + 0.35, (len / n) * (b + 1) - 0.1, C0 + CH * k + 0.1, C0 + CH * k + 0.5, 0, 0.55, 0xd9cfb4]] : []))]), ...up(n + 1, (b) => [[f, Math.min(len - 0.3, (len / n) * b), Math.min(len, (len / n) * b + 0.3), C0, C0 + 7 * CH + 0.7, 0, 0.6, PIER]]), [f, 0, len, C0 - 0.35, C0 + 0.3, 0, 1.4, 0xd8cbae], [f, 0, len, C0 + 7 * CH, C0 + 7 * CH + 0.7, -0.3, 0.3, CREAM]]),
    ...[[3.2, 1], [8.8, 2], [11.2, 1], [16.6, 3], [6, 4], [13.8, 5]].map(([u, k]) => ['S', u, u + 0.85, C0 + CH * k + 0.35, C0 + CH * k + 0.95, 0.12, 0.6, 0xdcdad3]),
  ],
  cloths: [['S', 0.3, 4.5, 3.9, 1.6, 0.9, 0x232224], ['S', 4.7, 8.1, 3.9, 1.6, 0.9, 0x2c2a2c], ['S', 12.2, 20.9, 3.8, 1.9, 0.8, 0x55534f], ['E', 0.2, 9, 3.8, 1.9, 0.8, 0x55534f]],
  boards: [['S', 0.6, 4.2, 3.1, 3.8, 0, 'army', 0.1, 'cloth'], ['S', 4.9, 7.9, 3.1, 3.8, 0, 'agora', 0.1, 'cloth'], ['S', 8.3, 11.8, 3, 3.9, 0.2, 'pharmacy', 0.9], ['S', 8.4, 9.3, 4.95, 5.85, 1.5, 'cross', 1], ['S', 1.2, 5, 4.3, 4.9, 1.43, 'yellow', 0.4], ['S', 18.6, 20.8, C0 + 1, C0 + 2.6, 0.62, 'poster', 0.1], ['E', 0.4, 1.2, C0 + 0.9, C0 + 5 * CH, 0.63, 'maroon', 0.3]],
  pictures: {
    army: plate(330, 78, '#232224', [['HERCULES', 0.32, 'plain', 38, '#ece8e0'], ['ARMY ACTION', 0.76, 'plain', 29, '#e08a2c']]), agora: plate(260, 72, '#2c2a2c', [['ΑΜΕΡΙΚΑΝΙΚΗ', 0.3, 'plain', 28, '#e4e0d8'], ['ΑΓΟΡΑ', 0.72, 'plain', 28, '#e4e0d8']]), pharmacy: plate(320, 82, '#23302a', [['φαρμακείο', 0.48, 'round', 54, '#8fd63c']]),
    cross: [70, 70, (g, w, h) => { ground(g, w, h, '#33413a'), (g.fillStyle = '#35c07a'), g.fillRect(w * 0.34, 4, w * 0.32, h - 8), g.fillRect(4, h * 0.34, w - 8, h * 0.32); }], yellow: plate(280, 44, '#e2a52c', [['ΘΕΟΔΩΡΟΥ', 0.54, 'wide', 36, '#5a2418']]),
    poster: strokes(170, 124, '#3a86c2', '#f0e06a', [[0.1, 0.14, 0.8, 0.2], [0.1, 0.5, 0.5, 0.12], [0.1, 0.72, 0.64, 0.1]]), maroon: strokes(50, 500, '#6d2030', '#e9dcd8', up(9, (k) => [[0.3, 0.06 + 0.1 * k, 0.4, 0.055]])),
  },
  glows: [['S', 4.2, 1.5, 3, 3.4, 1.6, 1.4], ['S', 10, 1.4, 3, 1.8, 1.8, 2], ['S', 16.5, 1.6, 3, 4, 1.7, 1.1], ['E', 4.6, 1.6, 3, 4, 1.6, 1.1]],
};

// ---- the hotel of deep balconies
const H0 = 4.9, HH = 3, HL = 29.88, SHELL = 0xddd5c3;
const inn = {
  name: 'monastiriou-odysseos inn', at: AT, seed: 27653, levels: 8, gf: H0, fh: HH, back: 0, first: 12, paint: 0xb9b2a2,
  ring: [[-3.2, -26.7, 1], [-27.7, -43.8, 2], [-17.3, -58.5, 2], [-10.3, -53.6, 2], [-8.2, -56.6, 2], [-12.6, -59.6, 2], [-1.4, -75.4, 2], [-4.9, -77.9, 2], [5.4, -92.4, 1], [17.2, -84.2, 2], [-6.2, -51.1, 2], [7.3, -41.7, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[HL, 'blind']] },
  plain: [['S', 0, null, -0.8, H0, 0, 0x34312f]],
  panes: [...up(7, (k) => [['S', 0.1, HL - 0.1, H0 + HH * k + 0.1, H0 + HH * k + 2.5, 0.05, BIG, OFFICE, 18, k + 1]]), ['S', 0.8, 12.6, 0.1, 3.8, 0.05, BIG, CAFE, 7], ['S', 16.6, 29, 0.1, 3.8, 0.05, BIG, CAFE, 7], ['S', 13.4, 15.8, 0, 3.2, 0.05, BIG, OFFICE, 2]],
  boxes: [...up(8, (k) => [['S', 0, HL, H0 + HH * k - 0.35, H0 + HH * k + 0.05, 0, 1.3, SHELL]]), ...up(10, (k) => [['S', Math.min(HL - 0.35, 3.28 * k), Math.min(HL, 3.28 * k + 0.35), H0, H0 + 7 * HH, 0, 1.35, SHELL]]), ...[0, 6.5, 13, 16, 22.9, 29.2].map((u) => ['S', u, u + 0.65, -0.8, H0 - 0.35, 0.6, 1.3, 0xe6e0d2]), ...up(10, (k) => [['S', 0.4 + 3.2 * k, 0.55 + 3.2 * k, H0 + 7 * HH + 1.5, H0 + 7 * HH + 1.7, -2, 1.5, 0x35507c], ['S', 0.4 + 3.2 * k, 0.55 + 3.2 * k, H0 + 7 * HH, H0 + 7 * HH + 1.5, 1.2, 1.35, 0x35507c]]), ['S', 0, HL, H0 + 7 * HH + 1.35, H0 + 7 * HH + 1.5, 1.2, 1.35, 0x35507c], ['S', 26.4, 28.8, H0 + 5 * HH, H0 + 7 * HH + 1.6, 1.35, 1.7, 0xeceae2]],
  rails: up(7, (k) => [['S', 0.1, HL - 0.1, H0 + HH * k + 0.05, 0.9, 1.2, 'glass', 0x5d7396]]),
  boards: [['S', 26.45, 28.75, H0 + 5 * HH + 0.1, H0 + 7 * HH + 1.5, 1.73, 'tall', 0.6], ['S', 12.8, 16.6, 3.6, 4.4, 1.36, 'inn', 0.8]],
  pictures: { tall: [100, 330, (g, w, h) => { ground(g, w, h, '#eceae2'), (g.fillStyle = '#3f9a4a'), g.fillRect(w * 0.22, 14, w * 0.56, 54), g.save(), g.translate(w / 2, h * 0.6), g.rotate(Math.PI / 2), says(g, 'Holiday Inn', 0, 0, h * 0.7, 'brush', 56, '#3f9a4a'), g.restore(); }], inn: plate(300, 62, '#f0efe8', [['Holiday Inn', 0.5, 'brush', 48, '#3f9a4a']]) },
  glows: [['S', 14.6, 2, 3.6, 5, 1.7, 1.1]],
};

// ---- the south side: white tiles with glass bays, and its bare wall over the low shops
const D0 = 4.6, DH = 3.05, TILE = 0xd8d9d4, BARE = 0xc9ccc9, DT = D0 + 7 * DH;
const tiles = {
  name: 'monastiriou-odysseos tiles', at: AT, seed: 20861, levels: 8, gf: D0, fh: DH, back: 0, first: 12, paint: TILE,
  ring: [[-30.1, -3.1, 1], [-13.3, 7.6, 1], [-19.7, 17.8, 2], [-36.8, 6.9, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[19.92, 'blind']], 1: [[12.04, 'blind', { tint: BARE, worn: 0.5 }]] },
  plain: [['N', 0, null, -0.8, D0, 0, 0x55534f], ['E', 0, null, -0.8, D0, 0, BARE, 0.6]],
  panes: [...up(7, (k) => [12.8, 14.9, 17].map((u) => ['N', u, u + 0.95, D0 + DH * k + 1, D0 + DH * k + 2.1, 0.05, BIG, OFFICE, 1, k + 1])), ['N', 0.8, 6, 0.2, 3, 0.05, BIG, OFFICE, 3], ['N', 7, 11.8, 0.2, 3, 0.05, BIG, SMALL, 3], ['N', 12.8, 14, 0, 2.8, 0.05, DOOR], ['N', 15, 19, 0.2, 3, 0.05, BIG, SMALL, 2]],
  boxes: [['N', 1.2, 5.2, D0 + 0.4, DT - 0.6, 0, 0.5, 0x35607c], ['N', 6.6, 10.6, D0 + 0.4, DT - 0.6, 0, 0.5, 0x35607c], ['N', 1, 5.4, D0 + 2 * DH, D0 + 2 * DH + 0.5, 0, 1, 0x55595a], ['N', 6.4, 10.8, D0 + 4 * DH, D0 + 4 * DH + 0.5, 0, 1, 0x55595a], ['N', 0, 19.92, D0 - 0.4, D0, 0, 1.2, 0xbfc0ba], ['N', 0, 19.92, DT, DT + 0.7, -0.3, 0.3, TILE], ['E', 0, 12.04, DT, DT + 0.6, -0.3, 0.05, BARE], ['E', 11.75, 12.04, D0, DT + 0.6, 0, 0.12, 0x3f7f96]],
  boards: [['N', 1.25, 5.15, D0 + 0.45, DT - 0.65, 0.53, 'bay', 0], ['N', 6.65, 10.55, D0 + 0.45, DT - 0.65, 0.53, 'bay', 0], ['E', 6.4, 11, 4.4, 7.4, 0.06, 'tag', 0]],
  pictures: { bay: sky(4, 14, 0.25), tag: [260, 170, (g, w, h) => { ground(g, w, h, '#a9aba7'), (g.lineCap = 'round'); for (const [col, t] of [['#23403a', 26], ['#4f9a84', 16]]) { (g.strokeStyle = col), (g.lineWidth = t), g.beginPath(); for (let k = 0; k < 4; k++) g.moveTo(40 + 56 * k, 130), g.quadraticCurveTo(22 + 56 * k, 60, 66 + 56 * k, 44), g.quadraticCurveTo(88 + 56 * k, 96, 48 + 56 * k, 112); g.stroke(); } }] },
  glows: [['N', 5, 1.4, 3, 4, 1.4, 1.5]],
};
// The map guesses seven storeys here; in 2018, 2025 and 2026 there is one, and the bare wall behind shows over it.
const S0 = 3.6;
const shops = {
  name: 'monastiriou-odysseos shops', at: AT, seed: 20862, levels: 1, gf: S0, fh: 3, back: 0, first: 12, paint: 0x9a9184, worn: 0.6,
  ring: [[-13.3, 7.6, 1], [8.7, 21.9, 1], [3.6, 47.4, 0], [-14.3, 36.9, 2], [-9.6, 28.8, 2], [-5.6, 31.4, 2], [-2.4, 26.5, 2], [-18.6, 16, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: {},
  plain: [['N', 0, null, -0.8, S0, 0, 0x5b554d, 0.6], ['E', 0, null, -0.8, S0, 0, 0x7a7368, 0.6]],
  panes: [...up(6, (k) => (k === 3 ? [] : [['N', 0.7 + 4.36 * k, 4.2 + 4.36 * k, 0.2, 2.5, 0.05, BIG, k % 2 ? SMALL : CLOTHES, 2]])), ...[1, 6.2, 16.4].map((u) => ['E', u, u + 4.2, 0.2, 2.5, 0.05, BIG, SMALL, 2])],
  boxes: [...up(7, (k) => [['N', Math.min(25.9, 4.36 * k), Math.min(26.24, 4.36 * k + 0.35), -0.4, S0 - 0.3, 0, 0.2, 0x8a8175]]), ['N', -0.1, 26.3, S0 - 0.1, S0 + 0.2, -3, 0.9, 0x3b3835], ['E', 0, 26, S0 - 0.1, S0 + 0.2, -3, 0.6, 0x3b3835]],
  cloths: [['N', 0.2, 8.6, 3.45, 2.4, 0.8, 0xa09582], ['N', 8.8, 17.2, 3.45, 2.2, 0.7, 0x8d8474], ['N', 17.4, 26, 3.45, 2.4, 0.8, 0xa89c86], ['E', 0.6, 11, 3.4, 1.8, 0.7, 0x978c7a]],
  boards: [['N', 13.8, 17.3, 0, 2.6, 0.05, 'roll', 0], ['E', 11.4, 15.4, 0, 2.6, 0.05, 'roll', 0]],
  pictures: { roll: [150, 110, (g, w, h) => { ground(g, w, h, '#77746d'), (g.fillStyle = '#5c5952'); for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 2); }] },
  glows: [['N', 6, 1.3, 2.7, 4, 1.4, 1.2], ['N', 21, 1.3, 2.7, 4, 1.4, 1.2]],
};

// ---- the grey block with balconies of sea green, and circles painted on its bare side
const G0 = 4, GH = 2.95, CONCRETE = 0x8f938e, SEA = 0x4f7a80, GT = G0 + 8 * GH, PALE = 0xc6c6c0;
const sea = {
  name: 'monastiriou-odysseos sea', at: AT, seed: 4919, levels: 9, gf: G0, fh: GH, back: 0, first: 12, paint: CONCRETE, worn: 0.3,
  // the map leaves a notch behind the bare side, which in truth is one wide wall
  ring: [[29.3, 35, 1], [40.7, 42.3, 1], [37.3, 47.4, 1], [33.4, 48, 0], [24.4, 41.4, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, W: { wall: 4 } }, storeys: { 0: [[13.54, 'blind']], 1: [[6.13, 'blind', { tint: PALE }]], 4: [[8.07, 'blind']] },
  plain: [['N', 0, null, -0.8, G0, 0, 0x5a5c5a, 0.3], ['E', 0, null, -0.8, G0, 0, PALE, 0.4], ['W', 0, null, -0.8, G0, 0, 0x6a6c69, 0.4]],
  panes: [...up(8, (k) => [[[0.8, 4.4], 3], [[5.8, 8.2], 2], [[9.8, 12.6], 2]].map(([[a, z], n]) => ['N', a, z, G0 + GH * k + 0.3, G0 + GH * k + 2.4, 0.05, BIG, OFFICE, n, k + 1]).concat([1.4, 4.8].map((u) => ['W', u, u + 1.6, G0 + GH * k + 0.9, G0 + GH * k + 2.1, 0.05, BIG, OFFICE, 1, k + 1]))), ['N', 0.8, 6, 0.2, 2.9, 0.05, BIG, CAFE, 3], ['N', 7, 12.6, 0.2, 2.9, 0.05, BIG, SMALL, 3]],
  rounds: up(8, (k) => [['N', 2.4, 0, 1.7, G0 + GH * k - 0.2, G0 + GH * k + 0.85, k % 2 ? SEA : CONCRETE, -90, 90], ['N', 11.4, 0, 1.6, G0 + GH * k - 0.2, G0 + GH * k + 0.85, k % 3 ? CONCRETE : SEA, -90, 90]]),
  boxes: [...[4.7, 8.6].map((u) => ['N', u, u + 0.7, G0, GT + 0.6, 0, 0.7, 0x9da09a]), ...up(8, (k) => [['N', 5.4, 8.6, G0 + GH * k - 0.2, G0 + GH * k + 0.3, 0, 0.6, SEA]]), ['N', 0, 13.54, GT, GT + 0.9, -0.3, 0.8, CONCRETE], ['E', 0, 6.13, GT, GT + 1.6, -0.3, 0.05, PALE]],
  cloths: [['N', 0.4, 8, 3.7, 1.7, 0.6, 0x9c3436]],
  boards: [['N', 5.3, 8.7, G0 + 0.35, G0 + 1.15, 0.75, 'words', 0.3], ['N', 5.5, 8.5, G0 + 2 * GH + 0.35, G0 + 2 * GH + 0.9, 0.75, 'works', 0.05], ['E', 0.4, 5.7, 8.5, GT + 0.4, 0.05, 'circles', 0]],
  pictures: { words: plate(320, 76, '#e6ebee', [['Literatus', 0.34, 'slab', 40, '#2f7fb8'], ['ΜΕΤΑΦΡΑΣΕΙΣ', 0.77, 'wide', 24, '#3a4a58']]), works: plate(280, 50, '#e8e2de', [['ΑΝΑΚΑΙΝΙΣΕΙΣ', 0.54, 'plain', 36, '#b8323a']]), circles: [116, 420, (g, w, h) => { ground(g, w, h, '#c2c2bc'), (g.fillStyle = '#7d8a90'), g.fillRect(w * 0.46, 0, w * 0.08, h); for (const y of [0.16, 0.9]) g.beginPath(), g.ellipse(w / 2, h * y, 50, 38, 0, 0, 7), g.fill(); for (const x of [0.21, 0.79]) g.beginPath(), g.ellipse(w * x, h * 0.48, 21, 30, 0, Math.PI, 0), g.fill(), g.fillRect(w * x - 21, h * 0.48, 42, 100); (g.fillStyle = '#c2c2bc'); for (const y of [0.16, 0.9]) g.beginPath(), g.ellipse(w / 2, h * y, 34, 22, 0, 0, 7), g.fill(); }] },
  glows: [['N', 4, 1.4, 2.8, 3, 1.5, 1.2]],
};
const behind = {
  name: 'monastiriou-odysseos behind', at: AT, seed: 4918, levels: 9, gf: G0, fh: GH, back: 0, first: 1, paint: 0xc2bdae, slab: [0.25, 0xcfcabc], flats: { rail: 'wall', iron: 0xcac5b8, cloth: false },
  ring: [[24.4, 41.4, 0], [33.9, 48.4, 1], [30.1, 53.5, 1], [20.6, 46.5, 1]], frames: { E: { wall: 1 }, S: { wall: 2 }, W: { wall: 3 } }, storeys: { 1: [[6.36, 'flats']], 2: [[11.8, 'flats']], 3: [[6.36, 'blind']] },
  plain: [['E', 0, null, -0.8, G0, 0, 0x77736a], ['S', 0, null, -0.8, G0, 0, 0x77736a], ['W', 0, null, -0.8, G0, 0, 0x77736a]], panes: [['E', 0.8, 5.4, 0.2, 2.8, 0.05, BIG, SMALL, 3], ['S', 1, 10.4, 0.2, 2.8, 0.05, BIG, SMALL, 5]], pictures: {},
};

export const PORTRAITS = { '19_23': { 2282: blue }, '18_23': { 27174: market, 27651: offices, 20861: tiles, 20862: shops, 4919: sea, 4918: behind }, '18_22': { 27653: inn } };
