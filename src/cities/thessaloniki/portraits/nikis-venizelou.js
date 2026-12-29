// Νίκης and Βενιζέλου at Πλατεία Ελευθερίας, measured on panoramas of Saturday 8 August 2026 (mapillary 1338594768255288, 1406814501328244, 1022713557044281, 1034235629222596, 1036566195954884, 1029649126711705).
import { BIG, CAFE, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-220, -92], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const FAN = [48, 36, (g, w, h) => { ground(g, w, h, '#dcdcd6'), (g.fillStyle = '#4a4c4c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.4, 0, 7), g.fill(), (g.fillStyle = '#8b8d8c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.12, 0, 7), g.fill(); }];
const cooler = (f, u, y, o) => [f, u, u + 0.85, y, y + 0.62, o, o + 0.36, 0xdededa], fan = (f, u, y, o) => [f, u + 0.02, u + 0.83, y + 0.02, y + 0.6, o + 0.38, 'fan'];

// ---- grey offices over the gyros
const SIDING = 0x8d8f91, POST = 0x77797b, WHITE = 0xe2e0da, SOOT = 0x1b1b1c, F0 = 6.3, FH = 2.95;
const SBAY = [0.1, 3.55, 7, 10.45, 13.75], WBAY = up(8, (k) => [k * 3.48]);
const AIR = [['S', 6, 0], ['S', 7.2, 0], ['S', 12.8, 0], ['S', 0.3, 1], ['S', 6.1, 1], ['S', 7.3, 1], ['S', 6, 2], ['S', 7.2, 2], ['S', 12.8, 2], ['S', 6, 3], ['S', 12.7, 3], ['S', 7.2, 4], ['S', 12.7, 4], ['S', 6, 5], ['S', 7.2, 5], ['S', 12.7, 5], ['S', 6, 6], ['W', 23.3, 0], ['W', 15, 0], ['W', 23.3, 1], ['W', 17.6, 1], ['W', 14.2, 2], ['W', 23.2, 3], ['W', 17.6, 3], ['W', 9, 4], ['W', 23.3, 5], ['W', 14.2, 5], ['W', 7, 2]];
const grey = {
  name: 'nikis-venizelou grey', at: AT, seed: 25099, levels: 8, gf: F0, fh: FH, back: 0, first: 9, paint: SIDING,
  ring: [[37.6, -18, 2], [26.8, -4.2, 0], [30.3, -1.4, 0], [23.6, 7.2, 1], [11.8, -2, 1], [29.4, -24.4, 0]], frames: { S: { wall: 3 }, W: { wall: 4 } }, storeys: { 3: [[14.96, 'blind']], 4: [[28.49, 'blind']] },
  plain: [['S', 0, 7.8, -0.8, F0, 0, SOOT], ['S', 7.8, null, -0.8, F0, 0, 0xcfccc4], ['W', 0, 14.2, -0.8, F0, 0, 0xb9b3a4, 0.6], ['W', 14.2, null, -0.8, F0, 0, SOOT]],
  panes: [
    ...up(7, (k) => [...SBAY.slice(0, 4).map((u, n) => ['S', u + 0.3, SBAY[n + 1] - 0.08, F0 + FH * k + 1, F0 + FH * k + 2.4, 0.05, BIG, OFFICE, 4, k + 1]), ...WBAY.slice(0, 7).map((u) => ['W', u + 0.3, u + 3.42, F0 + FH * k + 1, F0 + FH * k + 2.4, 0.05, BIG, OFFICE, 4, k + 1])]),
    ['S', 0.55, 1.9, 0.1, 2.9, 0.05, BIG, CAFE, 4], ['S', 2.2, 3.35, 0.1, 2.7, 0.05, BIG, CAFE, 1], ['S', 4.95, 7.7, 1, 3.1, 0.05, BIG, CAFE, 1], ['S', 0.5, 2, 4.75, 5.35, 0.05, BIG, OFFICE, 1], ['S', 2.4, 4.2, 4.75, 5.35, 0.05, BIG, OFFICE, 1],
    ['S', 7.95, 11.2, 3.1, 4.1, 0.05, BIG, SMALL, 3], ['S', 11.75, 13.85, 0, 4.6, 0.05, BIG, OFFICE, 3],
    ['W', 24.8, 27.3, 1.05, 2.8, 0.05, BIG, CAFE, 1], ['W', 24.2, 26, 4.75, 5.35, 0.05, BIG, OFFICE, 1], ['W', 15.2, 19.2, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['W', 10.2, 13.6, 0.1, 2.9, 0.05, BIG, MARKET, 2], ['W', 6.1, 9.7, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['W', 0.6, 4.9, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['W', 0.6, 13.6, 4.5, 5.6, 0.05, BIG, OFFICE, 8],
  ],
  boxes: [
    ...SBAY.map((u) => ['S', u, u + 0.2, F0, F0 + 7 * FH, 0, 0.28, POST]), ...WBAY.map((u) => ['W', u, u + 0.2, F0, F0 + 7 * FH, 0, 0.28, POST]),
    ...up(7, (k) => [['S', 0.1, 13.9, F0 + FH * k + 0.88, F0 + FH * k + 1, 0, 0.12, 0xd6d6d2], ['W', 0, 24.4, F0 + FH * k + 0.88, F0 + FH * k + 1, 0, 0.12, 0xd6d6d2]]),
    // the blind strip at the corner, and the white one with the pipes towards the neighbour
    ['W', 24.6, 28.49, F0, F0 + 7 * FH, 0, 0.1, 0xd9d1bd], ['S', 13.95, 14.96, -0.4, F0 + 7 * FH, 0, 0.12, WHITE], ['S', 14.1, 14.22, 0.4, 26, 0.12, 0.24, 0xc9c4b8], ['S', 14.4, 14.5, 0.4, 26, 0.12, 0.22, 0xb9b2a4],
    ['S', -0.85, 14.96, 5.85, F0, 0, 0.85, 0xdad5c8], ['W', 0, 28.49, 5.85, F0, 0, 0.85, 0xdad5c8],
    // the frame of thin beams round the roof
    ['S', -0.9, 14, 28.1, 28.25, 0.75, 0.9, POST], ['W', 0, 28.49, 28.1, 28.25, 0.75, 0.9, POST], ...up(12, (k) => [['S', 0.2 + 1.2 * k, 0.32 + 1.2 * k, 28.02, 28.2, -1.8, 0.8, POST]]), ...up(16, (k) => [['W', 0.4 + 1.8 * k, 0.52 + 1.8 * k, 28.02, 28.2, -1.8, 0.8, POST]]), ...[0.3, 7, 13.6].map((u) => ['S', u, u + 0.14, 26.9, 28.1, -0.4, -0.26, POST]), ...[4, 14, 24].map((u) => ['W', u, u + 0.14, 26.9, 28.1, -0.4, -0.26, POST]),
    // the black roof over the tables, round the corner
    ['S', -1.3, 4.5, 3.95, 4.45, 0, 1.3, 0x232324], ['W', 14.4, 28.49, 3.95, 4.45, 0, 1.3, 0x232324],
    ['S', 0, 0.45, -0.4, 5.85, 0, 0.15, 0x222223], ['S', 1.92, 2.18, -0.4, 3.9, 0, 0.12, 0x222223], ['S', 4.35, 4.85, -0.4, 5.85, 0, 0.15, 0x222223], ['S', 4.9, 7.75, -0.4, 1.02, 0, 0.4, 0xeceae4], ['S', 4.5, 7.75, 3.25, 3.4, 1.28, 1.36, 0xf1f0ec],
    ['S', 11.3, 11.65, -0.4, 5.85, 0, 0.2, 0xe9e8e4], ['S', 11.65, 13.95, 4.62, 5.85, 0, 0.12, 0xd3cfc3], ...[11.65, 12.38, 13.15, 13.85].map((u) => ['S', u, u + 0.08, -0.2, 4.62, 0.04, 0.12, 0x26312f]), ...[2.45, 3.55].map((y) => ['S', 11.7, 13.9, y, y + 0.08, 0.04, 0.12, 0x26312f]),
    ['W', 24.7, 27.4, -0.4, 1, 0, 0.3, 0xe0d5c2], ['W', 21.9, 24.6, -0.4, 3.95, 0, 0.1, 0x313031], ['W', 14.2, 14.9, -0.4, 5.85, 0, 0.1, 0xcfc9ba], ['W', 9.75, 10.15, -0.4, 4.4, 0, 0.12, 0xd9cfb4], ['W', 5.6, 6.05, -0.4, 4.4, 0, 0.12, 0x23352c], ['W', 10.2, 11.9, -0.2, 1.3, 0.3, 0.95, 0x2f78a8],
    ...AIR.map(([f, u, k]) => cooler(f, u, F0 + FH * k + 0.12, 0.05)),
  ],
  cloths: [['S', 4.5, 7.75, 3.95, 1.3, 0.45, 0x202021], ['S', 7.65, 11.55, 5.7, 1.35, 1.1, 0x26376e], ['W', 5.7, 13.8, 4.2, 1.3, 0.7, 0x4d4b47]],
  rails: [['S', 4.9, 7.7, 4.55, 1.15, 0.12, 'bars', 0x2a2a2b]],
  boards: [
    ...AIR.map(([f, u, k]) => fan(f, u, F0 + FH * k + 0.12, 0.05)),
    ['S', 7.7, 11.5, 3.95, 4.6, 1.42, 'meze', 0.2], ['S', 7.95, 11.25, 0, 3.05, 0.05, 'faces', 0.1], ['S', 4.95, 7.7, 0, 0.98, 0.42, 'enjoy', 0.3], ['S', 3.45, 4.25, 0.3, 2.85, 0.05, 'blind'], ['S', 2.35, 3.15, 2.95, 3.2, 0.06, 'pick', 0.4], ['S', 3.4, 4.2, 2.95, 3.2, 0.06, 'dine', 0.4], ['S', 5.6, 7, 2.3, 3, 0.09, 'food', 0.6],
    ['S', 0.02, 0.43, 2.1, 2.95, 0.17, 'tall', 0.5], ['W', 27.5, 28.4, 2.1, 2.95, 0.06, 'tiles', 0.5], ['W', 26.5, 27.6, 4.5, 5.85, 0.06, 'tall', 0.6], ['W', 25.2, 26.9, 2.95, 3.75, 0.06, 'wide', 0.4], ['W', 19.9, 21.5, 0.9, 2.75, 0.06, 'menu', 0.3], ['W', 1, 4.6, 3.1, 4.2, 0.3, 'red', 0.7],
  ],
  pictures: {
    fan: FAN,
    meze: [400, 68, (g, w, h) => { ground(g, w, h, '#26376e'), says(g, 'MEZE', w * 0.5, h * 0.42, w * 0.55, 'wide', 50, '#ffffff'), (g.fillStyle = '#ffffff'), g.fillRect(0, h * 0.84, w, 4); }],
    faces: [340, 310, (g, w, h) => {
      ground(g, w, h, '#e9e8e3'), (g.strokeStyle = '#c9c8c2'), (g.lineWidth = 2); for (const x of [0.2, 0.4, 0.6, 0.8]) g.beginPath(), g.moveTo(w * x, 0), g.lineTo(w * x, h), g.stroke();
      (g.strokeStyle = '#2b2c30'), (g.lineWidth = 3), g.beginPath(), g.moveTo(75, 30), g.quadraticCurveTo(120, 10, 125, 60), g.lineTo(108, 92), g.lineTo(124, 98), g.quadraticCurveTo(104, 118, 122, 124), g.quadraticCurveTo(120, 165, 70, 160), g.stroke();
      g.beginPath(), g.arc(194, 62, 24, Math.PI, 0), g.lineTo(218, 100), g.moveTo(170, 62), g.lineTo(170, 100), g.moveTo(232, 90), g.lineTo(232, 205), g.lineTo(218, 210), g.stroke(), g.beginPath(), g.ellipse(292, 58, 24, 11, 0, 0, 7), g.moveTo(322, 40), g.quadraticCurveTo(330, 200, 280, 222), g.moveTo(20, 150), g.quadraticCurveTo(60, 130, 66, 170), g.quadraticCurveTo(60, 230, 20, 240), g.stroke(), (g.fillStyle = '#2b2c30'), g.beginPath(), g.arc(292, 58, 7, 0, 7), g.arc(96, 48, 5, 0, 7), g.fill();
      (g.strokeStyle = '#5b9bd0'), (g.lineWidth = 4); for (const x of [178, 190, 202]) { g.beginPath(), g.moveTo(x, 120); for (let y = 130; y < 250; y += 10) g.lineTo(x + ((y / 10) % 2 ? 5 : -5), y); g.stroke(); } g.beginPath(), g.moveTo(12, 24), g.lineTo(34, 44), g.lineTo(56, 26), g.stroke(), (g.fillStyle = '#3d8fd6'), g.beginPath(), g.arc(292, 112, 13, 0, 7), g.fill();
    }],
    enjoy: [280, 100, (g, w, h) => { ground(g, w, h, '#eeece6'), says(g, 'ENJOY', w * 0.16, h * 0.22, w * 0.3, 'round', 22, '#202020'), says(g, 'OUR GYRO', w * 0.2, h * 0.45, w * 0.36, 'round', 22, '#202020'), says(g, 'MAKE IT', w * 0.82, h * 0.6, w * 0.3, 'round', 20, '#202020'), says(g, 'YOUR WAY', w * 0.82, h * 0.82, w * 0.32, 'round', 20, '#202020'), (g.fillStyle = '#8a8a86'), g.fillRect(w * 0.44, h * 0.35, 34, 34); }],
    blind: [60, 190, (g, w, h) => { ground(g, w, h, '#d9d7cd'), (g.fillStyle = '#77766f'); for (let y = 0; y < h; y += 13) g.fillRect(0, y, w, 4); }],
    pick: plate(100, 32, '#eceae6', [['PICK-UP POINT', 0.54, 'plain', 13, '#3a3a3a']]), dine: plate(100, 32, '#eceae6', [['DINE-IN AREA', 0.54, 'plain', 13, '#3a3a3a']]),
    food: [150, 75, (g, w, h) => { ground(g, w, h, '#25408f'); for (const [x, c] of [[0.2, '#d9a040'], [0.45, '#b5462c'], [0.7, '#e2c26a']]) (g.fillStyle = c), g.beginPath(), g.ellipse(w * x, h * 0.6, 20, 12, 0, 0, 7), g.fill(); (g.fillStyle = '#d02c2c'), g.fillRect(w * 0.86, h * 0.3, 14, 36); }],
    tall: [80, 120, (g, w, h) => { ground(g, w, h, '#efeee9'), (g.fillStyle = '#efeee9'), says(g, 'MO', w / 2, 18, 66, 'round', 34, '#19191a'), says(g, 'NO', w / 2, 44, 66, 'round', 34, '#19191a'), (g.fillStyle = '#19191a'), g.fillRect(0, 58, w, 4), says(g, 'GY', w / 2, 78, 66, 'round', 34, '#19191a'), says(g, 'RO', w / 2, 104, 66, 'round', 34, '#19191a'); }],
    tiles: [100, 100, (g, w, h) => { ground(g, w, h, '#19191a'); for (const [x, a, b] of [[0, 'MO', 'NO'], [1, 'MO', 'NO']]) (g.fillStyle = '#efeee9'), g.fillRect(3 + 49 * x, 3, 45, 45), says(g, a, 25 + 49 * x, 16, 38, 'round', 17, '#19191a'), says(g, b, 25 + 49 * x, 36, 38, 'round', 17, '#19191a'); for (const x of [0, 1]) (g.fillStyle = '#efeee9'), g.fillRect(3 + 49 * x, 52, 45, 45), says(g, 'GY', 25 + 49 * x, 65, 38, 'round', 17, '#19191a'), says(g, 'RO', 25 + 49 * x, 85, 38, 'round', 17, '#19191a'); }],
    wide: [180, 80, (g, w, h) => { ground(g, w, h, '#19191a'), (g.strokeStyle = '#dcdad2'), (g.lineWidth = 4), g.strokeRect(6, 6, w - 12, h - 12), says(g, 'MONO', w / 2, 27, 150, 'round', 32, '#efeee9'), says(g, 'GYRO', w / 2, 57, 150, 'round', 32, '#efeee9'); }],
    menu: [130, 150, (g, w, h) => { ground(g, w, h, '#1b1b1c'); for (const y of [4, 78]) { (g.fillStyle = '#dcd8cc'), g.fillRect(6, y, w - 12, 68), (g.fillStyle = '#8a877e'); for (let k = 0; k < 6; k++) g.fillRect(14, y + 9 + k * 10, 44, 3), g.fillRect(72, y + 9 + k * 10, 44, 3); } }],
    red: [260, 80, (g, w, h) => { ground(g, w, h, '#a3202a'), (g.strokeStyle = '#f4dede'), (g.lineWidth = 5); for (const x of [0.2, 0.42, 0.64]) g.beginPath(), g.moveTo(w * x, 52), g.lineTo(w * x + 14, 26), g.lineTo(w * x + 30, 52), g.stroke(); g.fillStyle = '#f4dede', g.fillRect(w * 0.16, 62, w * 0.68, 4); }],
  },
  glows: [['S', 2, 1.4, 3, 2.2, 1.9, 1.4], ['S', 6.3, 1.5, 3, 2.6, 2.2, 1.6], ['W', 26, 1.4, 3, 2.4, 2, 1.5], ['W', 12, 1.4, 3, 2, 1.9, 1.5]],
};

// ---- S&S Security and the bookshop's passage
const TILE = 0xe6e6e1, G0 = 6, C0 = 9.35, CH = 2.75, FINS = up(22, (k) => [k * 1.2]);
const HUM = [[1.6, 0], [4.4, 0], [8, 0], [11.7, 0], [13, 0], [16.6, 0], [23.4, 0], [4.4, 1], [8, 1], [13, 1], [16.6, 1], [20.4, 1], [2, 2], [8.2, 2], [11.8, 2], [13.1, 2], [16.8, 2], [23.6, 2], [4.6, 3], [11.9, 3], [20.6, 3], [7.9, 4], [9.2, 4], [13, 4], [18.6, 4], [1.8, 5], [5.6, 5], [14.4, 5], [18.8, 5]];
const glass = {
  name: 'nikis-venizelou glass', at: AT, seed: 25100, levels: 8, gf: G0, fh: 3, back: 0, first: 9, paint: 0xb6bcc0,
  ring: [[30.3, -1.4, 0], [26.8, -4.2, 0], [30.8, -9.4, 2], [35.2, -6, 2], [41.8, -14.4, 2], [59.1, -0.9, 2], [49.1, 11.8, 2], [51.9, 14, 0], [44.4, 23.4, 1], [23.6, 7.2, 0]], frames: { S: { wall: 8 } }, storeys: { 8: [[26.36, 'blind']] },
  plain: [['S', 0, null, -0.8, G0, 0, 0x565a5e]],
  panes: [
    ...up(6, (k) => [['S', 0.05, 25.2, C0 + CH * k + 0.1, C0 + CH * k + 2, 0.05, BIG, OFFICE, 21, k + 2]]), ['S', 18.9, 25.1, 6.45, 8.35, 0.05, BIG, OFFICE, 5, 1],
    ['S', 0.5, 5.4, 0, 3, 0.05, BIG, CAFE, 4], ['S', 5.7, 10.5, 0, 3, 0.05, BIG, CAFE, 4], ['S', 12.6, 15, 0, 2.7, 0.05, BIG, OFFICE, 3], ['S', 16.3, 18.9, 0, 2.9, 0.05, BIG, SMALL, 2], ['S', 19.4, 21.4, 0.9, 3.6, 0.05, BIG, CAFE, 2], ['S', 21.8, 25, 0.5, 3.6, 0.05, BIG, CAFE, 4],
  ],
  boxes: [
    ...FINS.map((u) => ['S', u - 0.04, u + 0.06, C0, C0 + 6 * CH, 0, 0.32, 0xc3c8ca]), ...up(6, (k) => up(7, (n) => [['S', 3.6 * n + 0.06, 3.6 * n + 3.6, C0 + CH * k + 2, C0 + CH * (k + 1) + 0.1, 0, 0.1, [0x3c4a63, 0x5b7288, 0x44546c, 0x7f97a6][(k * 2 + n) % 4]]])),
    ['S', 25.2, 26.36, G0, 26.9, 0, 0.35, TILE], ['S', 0, 26.36, 8.45, C0, 0, 0.4, TILE], ['S', 0, 26.36, C0 + 6 * CH, 27, 0, 0.45, TILE], ['S', 7.4, 8, 6.2, 8.45, 0, 0.12, 0xb9bcba], ['S', 18.1, 18.85, 6.2, 8.45, 0, 0.12, 0xb9bcba],
    ['S', 0, 26.36, 5.35, 6.15, 0, 1.2, TILE], ['S', 0, 26.36, 5.2, 5.35, 0, 1.05, 0x3a2723],
    ['S', 0, 6.5, 28.4, 28.6, -1.2, 0.3, 0x4c3f45], ['S', 6.6, 26, 28.6, 28.72, 0.2, 0.32, 0xc9ccce], ...up(16, (k) => [['S', 6.8 + 1.2 * k, 6.9 + 1.2 * k, 28.5, 28.64, -2, 0.3, 0xb5b9bb]]), ...[0.3, 6.6, 13, 19.5, 25.6].map((u) => ['S', u, u + 0.12, 27, 28.5, -0.5, -0.38, 0xb5b9bb]),
    ['S', 0, 0.45, -0.4, 5.2, 0, 0.12, 0x6d7175], ['S', 5.4, 5.7, -0.4, 5.2, 0, 0.12, 0x6d7175], ['S', 10.6, 11.6, -0.4, 5.2, 0, 0.9, 0x6d7175], ['S', 11.6, 12.5, -0.4, 3.5, 0, 0.15, 0x8c8e90],
    ['S', 15.1, 16.2, -0.4, 5.2, 0, 0.45, 0xe4e1d8], ['S', 18.95, 19.35, -0.4, 4.4, 0, 0.3, 0xe9e7e0], ['S', 21.4, 21.8, -0.4, 4.4, 0, 0.3, 0xe9e7e0], ['S', 25.05, 26.36, -0.4, 5.2, 0, 0.3, 0xe9e7e0], ['S', 19.35, 25.05, 3.6, 4.6, 0, 0.12, 0xe9e7e0], ['S', 19.35, 21.4, -0.4, 0.85, 0, 0.12, 0xe9e7e0],
    // white flower boxes before the tables, and what the gift shop has put out
    ['S', 20, 25.9, -0.3, 0.42, 2.7, 3.05, 0xeeede8], ['S', 20, 25.9, 0.98, 1.06, 2.8, 2.88, 0xeeede8], ...[20, 22.9, 25.8].map((u) => ['S', u, u + 0.08, 0.4, 1, 2.8, 2.88, 0xeeede8]), ['S', 16.3, 17.1, -0.2, 0.45, 0.5, 1.1, 0xb98d55], ['S', 17.3, 18, -0.2, 0.55, 0.6, 1.2, 0xc79c63], ['S', 18.2, 18.9, -0.2, 0.9, 0.5, 1.1, 0xe8e4d8], ['S', 15.2, 15.7, -0.2, 1.6, 0.9, 1.3, 0xe2d8c0],
    ...HUM.map(([u, k]) => cooler('S', u, C0 + CH * k + 0.05, 0.3)),
  ],
  cloths: [['S', -0.1, 11.5, 5.1, 2.7, 1.75, 0x181716], ['S', 15.2, 19.05, 4.9, 2.1, 0.75, 0x2f97b8], ['S', 19.15, 26.3, 5, 2.4, 0.95, 0x1c1b19]],
  hedges: [['S', 20.2, 25.8, 2.85, 0.75]],
  boards: [
    ...HUM.map(([u, k]) => fan('S', u, C0 + CH * k + 0.05, 0.3)),
    ['S', 0.3, 7.4, 6.4, 8.4, 0.06, 'poster', 0.12], ['S', 8, 18.1, 6.4, 8.4, 0.06, 'big', 0.12], ['S', 0, 26.36, 5.35, 6.15, 1.22, 'seams', 0.05],
    ['S', -0.1, 11.5, 3.37, 5.08, 0, 'name', 0, 'cloth'], ['S', 11.62, 15.08, 3.5, 4.75, 0.6, 'book', 0.7], ['S', 15.2, 19.05, 3.2, 3.98, 2.16, 'gift', 0.3], ['S', 15.2, 16.1, 1.75, 2.75, 0.47, 'nu', 0.3], ['S', 10.75, 11.45, 1.9, 2.6, 0.92, 'plate', 0.3], ['S', 17.2, 17.9, 1, 2, 0.1, 'shirt', 0.3],
  ],
  pictures: {
    fan: FAN,
    poster: [360, 102, (g, w, h) => { ground(g, w, h, '#d3d24a'), says(g, 'S&S', 42, 28, 60, 'wide', 32, '#5d5f55'), says(g, 'SECURITY', 66, 80, 110, 'wide', 26, '#5d5f55'), says(g, 'ΥΠΗΡΕΣΙΩΝ', 150, 24, 90, 'plain', 15, '#5d5f55'), says(g, 'ΑΣΦΑΛΕΙΑΣ', 150, 44, 90, 'plain', 15, '#5d5f55'), (g.strokeStyle = '#5d5f55'), (g.lineWidth = 3); for (const x of [225, 262, 300, 336]) for (const y of [28, 72]) g.strokeRect(x - 12, y - 14, 24, 24); (g.fillStyle = '#9da09a'); for (const x of [118, 204, 281]) g.fillRect(x, 0, 3, h); }],
    big: [500, 100, (g, w, h) => { ground(g, w, h, '#d3d24a'), says(g, 'S&S', 105, 26, 110, 'wide', 50, '#6b6d60'), says(g, 'SECURiTY', 295, 62, 370, 'wide', 74, '#6b6d60'), (g.fillStyle = '#9da09a'); for (let k = 1; k < 7; k++) g.fillRect((w * k) / 7, 0, 3, h); }],
    seams: [560, 17, (g, w, h) => { ground(g, w, h, '#e6e6e1'), (g.fillStyle = '#a5a59f'); for (let k = 0; k < 21; k++) g.fillRect((w * k) / 21, 0, 1.5, h); }],
    name: [700, 160, (g, w, h) => { ground(g, w, h, '#201f1d'), says(g, '191', 72, 112, 60, 'thin', 44, '#0a0a0b', 400), says(g, '7', 111, 112, 26, 'thin', 44, '#5f9ccc', 400), says(g, 'Thessaloniki', 212, 112, 170, 'brush', 34, '#0a0a0b'), (g.fillStyle = '#0c0c0d'), g.fillRect(140, 132, 150, 2), (g.fillStyle = '#3a3835'); for (const x of [175, 350, 525]) g.fillRect(x, 0, 1.5, h); }],
    book: [350, 126, (g, w, h) => { ground(g, w, h, '#eceae4'), says(g, 'Πρωτοπορία', w / 2, 45, w * 0.92, 'slab', 64, '#c3242c'), (g.fillStyle = '#3a3a3c'), g.fillRect(w * 0.25, 78, w * 0.5, 17), says(g, 'ΒΙΒΛΙΑ-ΠΕΡΙΟΔΙΚΑ-ΚΟΜΙΚΣ', w / 2, 87, w * 0.46, 'plain', 13, '#ffffff'), says(g, 'Bookstore', w * 0.2, 110, w * 0.3, 'plain', 19, '#0a0a0b', 400); }],
    gift: [385, 78, (g, w, h) => { ground(g, w, h, '#2fa79e'), says(g, 'GIFT STORE', w * 0.26, h * 0.52, w * 0.42, 'plain', 32, '#f1f7f5', 400), says(g, 'ART SOUVENIRS', w * 0.75, h * 0.52, w * 0.44, 'plain', 32, '#f1f7f5', 400), (g.fillStyle = '#f1f7f5'), g.fillRect(w * 0.487, h * 0.3, 10, h * 0.42); }],
    nu: [90, 100, (g, w, h) => { ground(g, w, h, '#202122'); [['NU', 22], ['MODERN', 48], ['GREEK', 74]].forEach(([s, y]) => says(g, s, w / 2, y, w * 0.8, 'plain', 21, '#e9e7e0', 400)); }],
    plate: [70, 70, (g, w, h) => { ground(g, w, h, '#eef0f2'), (g.fillStyle = '#4d7fb8'), g.fillRect(8, 8, 18, 12), (g.fillStyle = '#5a5e66'), g.fillRect(8, 40, 46, 3), g.fillRect(8, 50, 34, 2); }],
    shirt: [70, 100, (g, w, h) => { ground(g, w, h, '#d8d2c2'), (g.fillStyle = '#c9a368'), g.beginPath(), g.arc(w / 2, 20, 17, 0, 7), g.fill(), (g.fillStyle = '#f2f1ee'), g.fillRect(16, 44, 38, 50), (g.fillStyle = '#5f9ccc'), g.fillRect(28, 62, 14, 14); }],
  },
  glows: [['S', 5, 1.4, 3.6, 2.4, 2, 1.5], ['S', 13.8, 1.2, 2.6, 1.6, 1.4, 1.1], ['S', 17.5, 1.4, 3, 2.4, 2.1, 1.6], ['S', 22.6, 1.4, 3.4, 2.2, 1.9, 1.4]],
};

export const PORTRAITS = { '20_26': { 25099: grey, 25100: glass } };
