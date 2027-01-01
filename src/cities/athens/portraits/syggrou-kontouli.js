// Ανδρέα Συγγρού with Στρατηγού Κοντούλη. Measured on Mapillary 1356769822769073, 839750539007293, 2490535228009226, 1136854088516288, 1243016197857777, 1399602878177308, 1155069870092515 and 1532686781210760 (November 2025),
// and on 1191552871661273, 310087867896578, 114774601197724, 653010832816301 (February 2022) and 653030975766839 (March 2022) for what trees and cars hid later.
// The map has a block of flats where the filling station is: its shop is one storey high, and the brick wall behind it shows. The hotel stands on pillars, with a low glass room in its notch.
import { BIG, CAFE, CREAM, DOOR, GAS, MARKET, OFFICE, SHOP, TEAL, WINDOW, gasBand, gasMark, ground, says } from './draw.js';

const AT = [-645, 1144];
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const scrawl = (g, w, h, col, seed, n, thick) => { const r = dice(seed); (g.strokeStyle = col), (g.lineWidth = thick), (g.lineCap = 'round'), (g.lineJoin = 'round'), g.beginPath(); for (let k = 0; k < n; k++) { const x = w * (0.08 + (0.8 * k) / n); g.moveTo(x, h * (0.25 + 0.2 * r())), g.quadraticCurveTo(x + w * 0.16 * r(), h * r(), x + w * 0.09, h * (0.6 + 0.25 * r())), g.quadraticCurveTo(x + w * 0.02, h * 0.5, x + w * 0.14 * r(), h * (0.3 + 0.3 * r())); } g.stroke(); };
const roller = (col, dark, open = 0) => (g, w, h) => { ground(g, w, h, col), (g.fillStyle = dark); for (let y = 3; y < h; y += 7) g.fillRect(0, y, w, 2.5); if (open) (g.fillStyle = '#15161a'), g.fillRect(0, h * (1 - open), w, h * open); };

/** The two letters of the hotel, as strokes: a turned N and an arch. */
const mark = (g, x, y, s, col) => { (g.strokeStyle = col), (g.lineWidth = s * 0.17), g.beginPath(), g.moveTo(x, y), g.lineTo(x, y + s), g.lineTo(x + s * 0.65, y), g.lineTo(x + s * 0.65, y + s), g.moveTo(x + s, y + s), g.lineTo(x + s, y), g.lineTo(x + s * 1.65, y), g.lineTo(x + s * 1.65, y + s), g.stroke(); };
const curtains = (g, w, h) => {
  ground(g, w, h, '#5f7f7a'); const r = dice(9);
  for (let x = 0; x < w; x += 7) (g.fillStyle = `rgba(${r() > 0.5 ? '190,215,205' : '40,62,62'},${0.12 + 0.3 * r()})`), g.fillRect(x, 0, 4, h);
  (g.fillStyle = '#2a2d2e'), g.fillRect(0, 0, w, 6), g.fillRect(0, h - 7, w, 7); for (let k = 0; k <= 4; k++) g.fillRect((w * k) / 4 - 2, 0, 4, h);
};
const shelves = (g, w, h) => {
  ground(g, w, h, '#1c2022'); const r = dice(5); (g.fillStyle = '#8d9490');
  for (let j = 1; j < 6; j++) g.fillRect(w * 0.06, h * (0.16 * j), w * 0.88, 3);
  for (let j = 1; j < 6; j++) for (let k = 0; k < 16; k++) (g.fillStyle = ['#46543f', '#7a3f36', '#a8a18a', '#5b6b74'][(j * 3 + k) % 4]), g.fillRect(w * (0.08 + 0.053 * k), h * 0.16 * j - 12 - 8 * r(), 6, 12);
  (g.fillStyle = '#3b3f41'); for (const x of [0, 0.33, 0.66, 0.985]) g.fillRect(w * x, 0, 4, h);
};

const WHITE = 0xd6d4cc, BLACK = 0x2c2d2e, SPAN = 0x55564f;
const up = [0, 1, 2, 3, 4, 5].map((k) => [4.7 + 3.05 * k, k]);
const hotel = {
  name: 'syggrou-kontouli hotel', at: AT, seed: 16982, levels: 7, gf: 4.7, fh: 3.05, back: 0, first: 1, paint: WHITE, slab: [0.2, WHITE],
  ring: [[-27.7, -6.7, 0], [-20.1, -13.1, 1], [-13.9, -7.7, 1], [-16.2, -4.7, 1], [-12.5, -1.6, 1], [-17.6, 4.1, 0]],
  frames: { K: { wall: 1 }, L: { wall: 2 }, M: { wall: 3 }, S: { wall: 4 }, A: { wall: 4, from: [0, -3], to: [7.64, -3] }, end: { wall: 4, from: [0.02, 0], to: [0.02, -3] }, P: { wall: 2, from: [0, 3.2], to: [3.78, 3.2] }, Q: { wall: 3, from: [1.62, 3.78], to: [4.82, 3.78] } },
  storeys: { 1: [[8.22, 'blind']], 2: [[3.78, 'blind']], 3: [[4.82, 'blind']], 4: [[7.64, 'blind']] },
  plain: [['K', 0, null, -0.8, 4.7, 0, WHITE], ['L', 0, null, -0.8, 4.7, 0, WHITE], ['M', 3, null, -0.8, 4.7, 0, WHITE], ['A', 0, null, -0.8, 4.7, 0, 0x6f6c66], ['end', 0, null, -0.8, 4.7, 0, 0x8b8880], ['P', 0, null, -0.8, 3.1, 0, 0x4a4d4d], ['Q', 0, null, -0.8, 3.1, 0, 0x4a4d4d]],
  panes: [
    ...up.flatMap(([y, k]) => [['K', 0.45, 7.75, y + 0.95, y + 2.95, 0.04, BIG, OFFICE, 4, k + 1], ['S', 0.4, 7.3, y + 0.95, y + 2.95, 0.04, BIG, OFFICE, 4, k + 1], ['L', 2.9, 3.4, y + 0.5, y + 2.95, 0.04, WINDOW, 0, 1, k + 1]]),
    ['K', 0.6, 7.6, 3.82, 4.6, 0.04, BIG, OFFICE, 4], ['L', 0.3, 3.5, 3.82, 4.6, 0.04, BIG, OFFICE, 2], ['Q', 0.1, 3.15, 0.15, 3, 0.05, BIG, CAFE, 2], ['A', 1.9, 3.4, 0.05, 2.7, 0.05, SHOP, CAFE], ['A', 3.7, 5, 0, 2.7, 0.05, DOOR], ['A', 5.2, 7.4, 0.2, 2.8, 0.05, BIG, CAFE, 2],
  ],
  boxes: [
    ...up.slice(1).flatMap(([y]) => [['K', 0.4, 7.8, y - 0.1, y + 0.85, 0, 0.12, SPAN], ['S', 0.35, 7.35, y - 0.1, y + 0.85, 0, 0.12, SPAN]]),
    ['K', 0, 8.22, 4.72, 5.55, 0, 0.14, WHITE], ['K', 0, 8.22, 3.05, 3.75, 0, 0.55, WHITE], ['K', 7.1, 7.6, 0.6, 1.1, 0, 0.05, 0x5b4a40], ['K', 7.1, 7.6, 1.6, 2.1, 0, 0.05, 0x5b4a40],
    ['M', 1.2, 4.82, 3.06, 3.76, 0.02, 4.33, WHITE],
    ['S', 0, 0.5, -0.8, 4.7, -0.55, 0, BLACK], ['S', 3.5, 4, -0.8, 4.7, -0.55, 0, BLACK], ['S', 6.95, 7.62, -0.8, 4.7, -0.6, -0.02, BLACK], ['A', 0, 7.6, 2.95, 3.65, 0, 0.5, WHITE],
    ['S', 0, 7.64, 22.98, 23.4, -0.3, 0.05, WHITE], ['K', 0, 8.22, 22.98, 23.4, -0.3, 0.05, WHITE], ['M', 0, 4.82, 22.99, 23.39, -0.3, 0.04, WHITE],
    ['M', 3.2, 3.24, 4.8, 22.9, 0, 0.02, 0x77766f],
  ],
  floors: [['S', [[0, 0], [7.64, 0], [7.64, -3.05], [0, -3.05]], 4.68, false, 0x34343a]],
  rails: [['S', 0.2, 5.4, -0.1, 0.95, 4.7, 'bars', 0x2f3032]],
  boards: [['K', 1, 6.7, 0.15, 3, 0.06, 'curtains', 0.12], ['P', 0.1, 3.7, 0.1, 3, 0.06, 'shelves', 0.12], ['L', 0.3, 3.5, 3.16, 3.66, 4.36, 'cafe', 0.15], ['A', 0.6, 3.4, 3.02, 3.58, 0.54, 'hotels', 0.2], ['end', 0.9, 2, 1.7, 2.6, 0.05, 'logo', 0.3], ['M', 3.5, 4.5, 9.6, 10.6, 0.05, 'logo', 0.35]],
  pictures: {
    curtains: [456, 228, curtains], shelves: [324, 261, shelves],
    logo: [110, 100, (g, w, h) => { ground(g, w, h, '#23272c'), mark(g, w * 0.2, h * 0.32, h * 0.38, '#e9e9e6'); }],
    hotels: [336, 67, (g, w, h) => { ground(g, w, h, '#d6d4cc'), mark(g, 24, 16, 34, '#3a3a38'), says(g, 'Hotels', w * 0.62, h * 0.52, w * 0.5, 'plain', 42, '#3a3a38'); }],
    cafe: [320, 50, (g, w, h) => { ground(g, w, h, '#d6d4cc'), scrawl(g, w, h * 0.7, '#4a4844', 21, 13, 3), (g.fillStyle = '#4a4844'), g.fillRect(w * 0.44, h * 0.8, w * 0.12, 4); }],
  },
  glows: [['A', 4, 1.4, 3.4, 3.5, 2, 1.1]],
  street: [['clear', 'S', 5.8, 4, 2, 'tree'], ['pine', 'S', 5.9, 4.1, 1.35], ['planter', 'S', 2.4, 1.1], ['planter', 'S', 5.2, 1.1], ['planter', 'S', 8.6, 1.4], ['planter', 'M', 0.6, 2.4]],
};

const BEIGE = 0xc7b48d, STEEL = 0x8b96a2;
const lab = {
  name: 'syggrou-kontouli lab', at: AT, seed: 16974, levels: 7, gf: 4.6, fh: 3.05, back: 1, first: 1, sun: true, paint: BEIGE, slab: [0.22, 0xcdbd9a],
  ring: [[-27.7, -6.7, 0], [-17.6, 4.1, 1], [-29.7, 16.3, 2], [-39, 1.1, 0]],
  frames: { I: { wall: 1 }, W: { wall: 2 } },
  flats: { rail: 'bars', iron: 0xb9b2a2, cloth: 0x57524a },
  storeys: { 1: [[0.4, 'blind'], [8.6, 'flats'], [16.8, 'flats'], [17.18, 'blind']] },
  plain: [['I', 0, 7, -0.8, 4.6, 0, 0xa3adb8], ['I', 7, null, -0.8, 4.6, 0, 0x8a8172], ['W', 0, null, -0.8, 4.6, 0, 0x6f6a62, 0.8]],
  panes: [['I', 2.75, 3.75, 0, 2.7, 0.05, DOOR], ['I', 4.4, 6, 0, 2.9, 0.05, SHOP, OFFICE], ['I', 13.2, 16.9, 0.1, 3, 0.05, BIG, CAFE, 3]],
  boxes: [
    ...[0, 1, 2, 3, 4].map((k) => ['I', 0, 7, 3.4 + 0.22 * k, 3.54 + 0.22 * k, 0, 0.16, STEEL]), ['I', 0, 7, 3.52, 3.62, 0, 0.18, 0x2b3a86],
    ['I', 3.9, 4.3, -0.8, 3.35, 0, 0.12, 0xc9b89c], ['I', 6.2, 6.9, -0.8, 3.35, 0, 0.12, 0xc9b89c], ['I', 9.8, 10.3, -0.8, 4.5, 0, 0.12, 0xc9b89c], ['I', 12.6, 13.1, -0.8, 4.5, 0, 0.12, 0x4a4742],
    ['I', 12.9, 13.1, -0.6, 2.75, 2.4, 2.6, BLACK], ['I', 16.7, 16.9, -0.6, 2.75, 2.4, 2.6, BLACK],
  ],
  cloths: [['I', 12.7, 17, 3.9, 2.6, 1.1, 0x2b2927]],
  rails: [['I', 12.4, 17.1, -0.1, 0.95, 4.7, 'bars', 0x2f3032]],
  boards: [['I', 0.8, 2.3, 3.36, 4.56, 0.24, 'sign', 0.3], ['I', 0.05, 1.9, 0, 2.9, 0.06, 'spray'], ['I', 1.98, 2.6, 0.5, 2.9, 0.06, 'plates'], ['I', 7.05, 9.7, 0.7, 3.2, 0.06, 'purple', 0.1], ['I', 10.4, 12.5, 0, 3.2, 0.06, 'shut'], ['I', 13.4, 16.6, 2.76, 3.1, 2.68, 'cup', 0.25]],
  pictures: {
    sign: [180, 144, (g, w, h) => { ground(g, w, h, '#eef0f1'), says(g, 'IntraLab', w / 2, h * 0.27, w * 0.86, 'plain', 40, '#27357f', 800), says(g, 'ΔΙΑΓΝΩΣΤΙΚΑ', w / 2, h * 0.58, w * 0.86, 'plain', 23, '#b5343a'), says(g, 'ΕΡΓΑΣΤΗΡΙΑ', w / 2, h * 0.8, w * 0.8, 'plain', 23, '#b5343a'); }],
    spray: [204, 320, (g, w, h) => { ground(g, w, h, '#6b6a5c'), scrawl(g, w, h, '#1f2a3c', 3, 5, 22), scrawl(g, w, h, '#8fa7a4', 3, 5, 11), scrawl(g, w, h * 0.5, '#2a2622', 8, 4, 4); }],
    plates: [70, 270, (g, w, h) => { ground(g, w, h, '#a3adb8'), (g.fillStyle = '#2f5ea8'), g.fillRect(4, 4, w - 8, 34); for (let k = 0; k < 6; k++) { (g.fillStyle = '#e9ebec'), g.fillRect(4, 44 + 37 * k, w - 8, 32), (g.fillStyle = '#5c6a8c'); for (let j = 0; j < 3; j++) g.fillRect(10, 51 + 37 * k + 8 * j, 36 + 7 * ((k + j) % 3), 3); } }],
    purple: [292, 275, (g, w, h) => { ground(g, w, h, '#4b3c78'); const r = dice(12); for (let k = 0; k < 30; k++) (g.fillStyle = ['#8a63b8', '#b99bd6', '#3a5fa0', '#e0d5ea'][k % 4]), (g.globalAlpha = 0.55), g.beginPath(), g.ellipse(w * r(), h * 0.62 * r(), 12 + 34 * r(), 8 + 12 * r(), 3 * r(), 0, 7), g.fill(); (g.globalAlpha = 1), (g.fillStyle = '#3c4350'), g.fillRect(0, h * 0.64, w, h * 0.36), g.fillRect(w * 0.49, 0, 6, h); }],
    shut: [150, 220, roller('#77736b', '#504d47')],
    cup: [320, 34, (g, w, h) => { ground(g, w, h, '#2b2927'), says(g, 'CUP', w * 0.62, h * 0.55, w * 0.3, 'plain', 27, '#d9d4c8'), scrawl(g, w * 0.5, h, '#8f8b82', 6, 4, 3); }],
  },
  glows: [['I', 15, 1.4, 3, 3, 2, 1.1]],
  street: [['clear', 'I', 3.7, 4.1, 2, 'tree'], ['clear', 'I', 13.2, 4.1, 2, 'tree'], ['pine', 'I', 3.6, 4, 1.35], ['pine', 'I', 15.2, 4.1, 1.2], ['clear', 'I', 9.4, 3, 2.2], ['kiosk', 'I', 9.4, 3, 2.8]],
};

const PALE = 0xd2cfc6;
const pumps = [6.6, 8.4, 10.2];
const station = {
  name: 'syggrou-kontouli station', at: AT, seed: 13718, levels: 1, gf: 4.9, fh: 3, back: 0, first: 1, paint: PALE, slab: [0.2, PALE],
  ring: [[-10.6, -18.7, 1], [-16.6, -25.2, 0], [-8.4, -33.1, 0], [0.3, -40.1, 2], [1.4, -37.4, 0], [5.1, -32.8, 1]],
  frames: {
    C: { wall: 0 }, E: { wall: 5 }, F: { wall: 5, from: [4, 11.54], to: [13.5, 11.54] }, R: { wall: 5, from: [13.54, 11.5], to: [13.54, 2] }, G: { wall: 5, from: [3.96, 2], to: [3.96, 11.5] },
    T: { wall: 5, from: [4.22, 17], to: [4.22, 14.6] }, U: { wall: 5, from: [3.78, 14.6], to: [3.78, 17] },
  },
  storeys: { 0: [[8.84, 'blind']], 5: [[21.1, 'blind']] },
  plain: [['C', 0, null, -0.8, 4.9, 0, 0xd9dbda], ['E', 0, null, -0.8, 4.9, 0, PALE]],
  panes: [['E', 1.6, 8, 0.1, 3.5, 0.05, BIG, MARKET, 4], ['E', 8.3, 11.2, 0.1, 3.5, 0.05, BIG, MARKET, 2], ['C', 3, 3.8, 0, 2.2, 0.05, DOOR]],
  boxes: [
    ['C', 0, 8.84, -0.8, 0.6, 0, 0.04, 0x5d6b78], ['C', 4.8, 5.4, -0.8, 4.4, 0, 0.35, 0xdfe1e0], ['C', 7.9, 8.5, -0.8, 4.4, 0, 0.35, 0xdfe1e0], ['C', 5.4, 7.9, 3.4, 4.4, 0, 0.35, 0xdfe1e0],
    ['E', 0, 12.5, 3.75, 3.95, 0, 0.2, GAS.paint], ['E', 12.5, 21.1, 3.35, 4.85, 0, 0.18, 0xc9c5ba], ['E', 12.4, 12.95, -0.8, 3.35, 0, 0.18, 0xc9c5ba], ['E', 16.1, 17.9, -0.8, 3.35, 0, 0.18, 0xa9a59b],
    ['E', 4, 13.5, 4.75, 5.95, 2, 11.5, 0xd8d8d4], ['E', 5, 5.45, -0.6, 4.75, 6.8, 7.2, 0xd8d8d4], ['E', 11.6, 12.05, -0.6, 4.75, 6.8, 7.2, 0xd8d8d4], ['E', 5, 12.1, -0.5, 0.16, 6.3, 7.7, 0x8a8a86],
    ...pumps.flatMap((u) => [['E', u, u + 0.95, 0.16, 1.85, 6.75, 7.25, 0xdedfdc], ['E', u - 0.14, u, 0.16, 2.6, 6.8, 7.2, 0x8f9296], ['E', u + 0.95, u + 1.09, 0.16, 2.6, 6.8, 7.2, 0x8f9296], ['E', u - 0.14, u + 1.09, 2.6, 2.75, 6.8, 7.2, 0xb9bbba]]),
    ['E', 3.8, 4.2, 3.1, 8.9, 14.6, 17, 0xe4e4e1], ['E', 3.85, 4.15, -0.6, 3.1, 14.95, 15.3, 0xb5b5b1],
  ],
  boards: [
    ['F', 0, 9.5, 4.78, 5.92, 0.03, 'band', 0.45], ['R', 0, 9.5, 4.78, 5.92, 0.03, 'band', 0.45], ['G', 0, 9.5, 4.78, 5.92, 0.03, 'band', 0.45],
    ['T', 0.04, 2.36, 3.15, 8.85, 0.04, 'totem', 0.5], ['U', 0.04, 2.36, 3.15, 8.85, 0.04, 'totem', 0.5],
    ...pumps.map((u) => ['E', u + 0.03, u + 0.92, 0.2, 1.82, 7.29, 'pump', 0.12]), ['E', 6.5, 8, 3.3, 4.5, 7.3, 'power', 0.35], ['E', 9.3, 10.8, 3.3, 4.5, 7.3, 'power', 0.35],
    ['E', 11.35, 12.3, 1, 3.2, 0.06, 'poster', 0.1], ['E', 13, 16.05, 0, 3.32, 0.07, 'bay'], ['E', 17.95, 21, 0, 3.32, 0.07, 'bay'], ['C', 5.42, 7.88, 0, 3.38, 0.06, 'wash'], ['E', 16, 18, 3.7, 4.5, 0.24, 'plinto', 0.3], ['E', 16.75, 17.45, 0.05, 1.3, 0.24, 'slate'],
  ],
  pictures: {
    band: [760, 92, gasBand(GAS.says)],
    totem: [232, 570, (g, w, h) => {
      ground(g, w, h, '#e9e9e6'), gasMark(g, w, h * 0.32);
      ['1.889', '1.528', '1.698'].forEach((p, k) => { const y = h * (0.42 + 0.19 * k); (g.fillStyle = '#c9ccca'), g.fillRect(8, y + 48, w - 16, 3), (g.fillStyle = '#8b3a35'), g.fillRect(14, y - 14, 70, 7), g.fillRect(14, y + 2, 52, 7), (g.fillStyle = '#2a0d0c'), g.fillRect(w * 0.42, y - 30, w * 0.54, 60), says(g, p, w * 0.69, y + 2, w * 0.5, 'plain', 50, '#ff4a38'); });
    }],
    pump: [90, 164, (g, w, h) => { ground(g, w, h, '#e4e4e0'), (g.fillStyle = '#2a3034'), g.fillRect(14, 14, w - 28, 30), (g.fillStyle = '#9db3a2'), g.fillRect(20, 19, w - 40, 11), (g.fillStyle = TEAL), g.fillRect(0, h * 0.52, w * 0.6, h * 0.42), (g.fillStyle = CREAM), g.fillRect(w * 0.6, h * 0.52, w * 0.4, h * 0.42), (g.strokeStyle = '#17191b'), (g.lineWidth = 5), g.beginPath(), g.moveTo(12, 56), g.quadraticCurveTo(4, 140, 34, 120), g.moveTo(w - 12, 56), g.quadraticCurveTo(w - 6, 146, w - 36, 118), g.stroke(); }],
    power: [180, 144, (g, w, h) => { ground(g, w, h, CREAM), (g.fillStyle = TEAL), g.fillRect(0, 0, w, h * 0.48), says(g, 'PREMIUM', w / 2, h * 0.25, w * 0.8, 'plain', 34, CREAM), says(g, 'ΧΩΡΙΣ ΝΕΡΟ', w / 2, h * 0.72, w * 0.84, 'plain', 28, TEAL); }],
    poster: [95, 220, (g, w, h) => { ground(g, w, h, TEAL), (g.fillStyle = '#e8d9d0'); for (let k = 0; k < 6; k++) g.fillRect(14, 24 + 24 * k, w - 28 - 9 * (k % 3), k === 1 ? 14 : 6); (g.fillStyle = '#0a3338'), g.fillRect(12, 172, w - 24, 34); }],
    bay: [244, 266, (g, w, h) => { roller('#b9b7b0', '#8d8b85', 0.68)(g, w, h), (g.fillStyle = '#2b2d30'), g.fillRect(w * 0.1, h * 0.5, w * 0.24, h * 0.42), (g.fillStyle = '#3a2b28'), g.fillRect(w * 0.62, h * 0.66, w * 0.2, h * 0.28); }],
    wash: [170, 234, roller('#4b525a', '#363c43')],
    plinto: [240, 96, (g, w, h) => { ground(g, w, h, '#c9c5ba'), (g.lineJoin = 'round'), says(g, 'Plinto', w / 2, h * 0.5, w * 0.84, 'brush', 80, '#4a3550'), (g.strokeStyle = '#3f2c47'), (g.lineWidth = 13), g.strokeText('Plinto', w / 2, h * 0.5, w * 0.84), says(g, 'Plinto', w / 2, h * 0.5, w * 0.84, 'brush', 80, '#e6d6e8'); }],
    slate: [70, 125, (g, w, h) => { ground(g, w, h, '#1d1f20'), (g.fillStyle = '#d5d5cf'); for (let k = 0; k < 6; k++) g.fillRect(12, 16 + 17 * k, 28 + 9 * (k % 3), 4); }],
  },
  glows: [['E', 8.4, 7, 4.6, 8, 1, 1.4], ['E', 6, 1.4, 3.6, 4, 2, 1.2]],
  street: [['fan', 'C', 1.4, 1.2, 0.16], ['fan', 'C', 2.6, 1.4, 0.22], ['bush', 'C', 2, 1.1, 0.6]],
};

const AZURE = 0xa1a9b2, SEA = 0x6c9290;
const grey = {
  name: 'syggrou-kontouli grey', at: AT, seed: 16983, levels: 4, gf: 4, fh: 3.1, back: 0, first: 1, sun: false, paint: AZURE, slab: [0.26, 0x98a1ab],
  ring: [[-27.7, -6.7, 0], [-36.9, -14.4, 2], [-34.5, -17.1, 2], [-36.2, -18.2, 0], [-31.6, -22.9, 1], [-20.1, -13.1, 0]],
  frames: { N: { wall: 4 } },
  flats: { rail: 'wall', iron: 0x9aa3ad, cloth: false },
  storeys: { 4: [[2.2, 'blind'], [8.6, 'flats'], [15.1, 'flats']] },
  plain: [['N', 0, null, -0.8, 4, 0, 0x9299a0, 0.4]],
  panes: [['N', 0.5, 1.5, 0.2, 2.6, 0.05, DOOR], ['N', 2.6, 3.7, 0, 2.8, 0.05, SHOP, OFFICE], ['N', 4, 5.1, 0.5, 2.8, 0.05, SHOP, OFFICE], ['N', 5.8, 7.1, 0.5, 2.8, 0.05, SHOP, OFFICE], ['N', 7.6, 8.9, 0.5, 2.8, 0.05, SHOP, OFFICE], ['N', 9.7, 11.2, 0.5, 2.8, 0.05, SHOP, OFFICE], ['N', 12.6, 13.7, 0.2, 2.6, 0.05, DOOR],
    ...[2.6, 4, 5.8, 7.6, 9.7].map((u) => ['N', u, u + 1.1, 3.1, 3.55, 0.05, SHOP, OFFICE]), ...[0, 1, 2].map((k) => ['N', 0.4, 1.8, 4 + 3.1 * k, 7.1 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1])],
  boxes: [['N', 0, 2.2, 2.8, 2.98, 0, 0.95, SEA], ['N', 11.9, 14.6, 2.8, 2.98, 0, 0.95, SEA], ['N', 0, 15.1, 13.3, 13.5, -0.2, 0.25, 0x98a1ab]],
  rails: [['N', 0, 15.1, 13.5, 0.85, 0.1, 'bars', 0xc3c7ca]],
  boards: [], pictures: {},
  street: [['orange', 'N', 7.6, 1.8, 1.3], ['orange', 'N', 10.2, 1.8, 1.3]],
};

const BRICK = 0xbd9482, BAND = 0xe0d8cc;
const brick = {
  name: 'syggrou-kontouli brick', at: AT, seed: 13719, levels: 7, gf: 3.8, fh: 3.05, back: 0, first: 1, sun: true, paint: 0xc4b2a2, slab: [0.24, 0xd3d5d4],
  ring: [[-11.3, -30.4, 0], [-19.9, -22, 1], [-28.3, -31.3, 0], [-17.8, -40.9, 2], [-15.2, -38.8, 2], [-17.4, -36.7, 2]],
  frames: { B: { wall: 0 }, D: { wall: 1 } },
  flats: { rail: 'ornate', iron: 0xb5c0c8, cloth: 0x6b4a3a },
  storeys: { 1: [[6.2, 'flats'], [12.3, 'flats'], [12.53, 'blind']] },
  plain: [['D', 0, null, -0.8, 3.8, 0, 0x98918a, 0.6], ['B', 0, null, -0.8, 22, 0.04, BRICK]],
  panes: [['D', 9.6, 11, 0, 2.6, 0.05, DOOR]],
  boxes: [...[1, 2, 3, 4, 5, 6].map((k) => ['B', 0, 12.02, 3.6 + 3.05 * (k - 1), 4.05 + 3.05 * (k - 1), 0, 0.1, BAND])],
  boards: [['B', 0.8, 4.4, 1.5, 3.4, 0.08, 'tag'], ['D', 0.8, 4.4, -0.05, 2.7, 0.06, 'garage'], ['D', 5, 9, -0.05, 2.7, 0.06, 'garage']],
  pictures: { tag: [360, 190, (g, w, h) => { ground(g, w, h, '#bd9482'), scrawl(g, w, h, '#3b3440', 14, 5, 34), scrawl(g, w, h, '#b9a9b8', 14, 5, 20); }], garage: [180, 140, (g, w, h) => { ground(g, w, h, '#17181a'), (g.fillStyle = '#2b2b2b'), g.fillRect(0, h * 0.7, w, h * 0.3), (g.fillStyle = '#4a4641'), g.fillRect(w * 0.48, 0, 9, h); }] },
};

const IVORY = 0xd0cabb;
const block = {
  name: 'syggrou-kontouli block', at: AT, seed: 16088, levels: 7, gf: 5.2, fh: 3.1, back: 0, first: 1, paint: IVORY, slab: [0.2, IVORY],
  ring: [[9.2, -43.6, 2], [3.7, -50.4, 2], [8.9, -54.6, 2], [14.4, -47.7, 2], [16.7, -49.5, 0], [25.8, -38.9, 1], [11, -25.4, 1], [1.4, -37.4, 2]],
  frames: { V: { wall: 5 }, H: { wall: 6 } },
  storeys: { 5: [[20.03, 'blind']], 6: [[15.36, 'blind']] },
  plain: [['V', 0, null, -0.8, 5.2, 0, 0xb0a48e], ['H', 0, null, -0.8, 5.2, 0, 0xd4d1c7]],
  panes: [0, 1, 2, 3, 4, 5].map((k) => ['V', 1.6, 19.4, 5.2 + 3.1 * k + 0.7, 5.2 + 3.1 * k + 2.8, 0.04, BIG, OFFICE, 10, k + 1]),
  boxes: [
    ...[1, 2, 3, 4, 5, 6].map((k) => ['H', 0, 15.36, 5.2 + 3.1 * (k - 1) - 0.03, 5.2 + 3.1 * (k - 1) + 0.03, 0, 0.02, 0x9d988c]), ...Array.from({ length: 11 }, (_, k) => ['V', 1.5 + 1.78 * k, 1.66 + 1.78 * k, 5.2, 23.8, 0, 0.35, 0xbab6aa]),
    ['H', 0, 15.36, -0.8, 0.6, 0, 0.05, 0x47565a], ['V', 5, 15, 4.3, 4.6, 0, 2.2, 0xb9b3a4], ['V', 3.9, 4.4, -0.8, 5.2, 0, 0.2, 0xc6bba6],
  ],
  boards: [['H', 9, 13.4, 5.5, 8.3, 0.05, 'tags'], ['V', 0.9, 3.7, 0, 3, 0.06, 'gate'], ['V', 4.6, 11.4, 0, 3.8, 0.06, 'shutter'], ['V', 11.8, 19, 0, 3.8, 0.06, 'shutter']],
  pictures: { tags: [330, 210, (g, w, h) => { ground(g, w, h, '#d0cabb'), scrawl(g, w, h, '#4a4a4a', 31, 7, 5); }], gate: [130, 140, roller('#7d807e', '#646765')], shutter: [260, 146, roller('#b8a67f', '#92835f')] },
  street: [['clear', 'V', 10, 3.6, 2, 'tree'], ['clear', 'V', 17.5, 3.6, 2, 'tree'], ['pine', 'V', 10, 3.6, 1.35], ['pine', 'V', 17.6, 3.6, 1.25]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '15_31': { 16982: hotel, 16974: lab, 13718: station, 16983: grey, 13719: brick, 16088: block } };
