// Κουντουριώτου and Βότση with the west half of the port gate, measured on panoramas of Saturday 8 August 2026 (mapillary 2653548728393083, 1317859767093017, 1967388523858971, 1060742859743439, 3966485873488208, 1068065189579774).
// The east half of the gate is in nikis-dragoumi.js.
import { BAKERY, BIG, CAFE, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-338, -182], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const FAN = [48, 36, (g, w, h) => { ground(g, w, h, '#dcdcd6'), (g.fillStyle = '#4a4c4c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.4, 0, 7), g.fill(), (g.fillStyle = '#8b8d8c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.12, 0, 7), g.fill(); }];
const cooler = (f, u, y, o) => [f, u, u + 0.85, y, y + 0.62, o, o + 0.36, 0xdededa], fan = (f, u, y, o) => [f, u + 0.02, u + 0.83, y + 0.02, y + 0.6, o + 0.38, 'fan'];
const shutter = (col, line) => [60, 90, (g, w, h) => { ground(g, w, h, col), (g.fillStyle = line); for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.6); }];
/** Scribbles that say nothing. */
const tags = (g, list) => list.forEach(([x, y, s, col, k]) => { (g.strokeStyle = col), (g.lineWidth = s / 9), g.beginPath(), g.moveTo(x, y); for (let n = 1; n < 9; n++) g.quadraticCurveTo(x + s * (n * 0.34 - 0.2), y + (n % 2 ? -s : s) * (0.5 + ((n * k) % 5) / 8), x + s * n * 0.34, y + ((n * k) % 3) * s * 0.16); g.stroke(); });

// ---- Ιντερσαλόνικα over the snack bar, the goat's milk ice cream and the souvenirs
const BAND = 0xcdc4b0, F0 = 6.25, FH = 2.8, YEL = 0xf0cf1d, DARK = 0x2a2c2d, STEEL = 0x34506f;
const AIR = [[1.6, 0], [9.2, 0], [13.6, 0], [16.4, 0], [17.6, 0], [20.4, 0], [5.5, 2], [12.8, 2], [17, 2], [3, 3], [9.4, 3], [13.4, 3], [14.8, 3], [19, 3], [4, 4], [9.8, 4], [13, 4], [14.6, 4], [6, 5], [13.9, 5], [8.5, 6], [12.4, 6], [20, 6]];
const inter = {
  name: 'ladadika-votsi inter', at: AT, seed: 18004, levels: 8, gf: F0, fh: FH, back: 0, first: 9, paint: BAND, worn: { S: 0.4, W: 0.7 },
  ring: [[44, 3.1, 0], [37.7, 11.1, 1], [20.6, -2.3, 1], [26.9, -10.3, 0]], frames: { S: { wall: 1 }, W: { wall: 2 } }, storeys: { 1: [[21.72, 'blind']], 2: [[10.18, 'blind', { tint: 0x9d9c97 }]] },
  plain: [['S', 0, 9, -0.8, F0, 0, 0x5d5e5e], ['S', 9, null, -0.8, F0, 0, 0xc9c6bf], ['W', 0, null, -0.8, F0, 0, 0x4a4a4a]],
  panes: [
    ...up(7, (k) => [['S', 0.15, 21.6, F0 + FH * k + 0.75, F0 + FH * k + 2.4, 0.04, BIG, OFFICE, 18, k + 1]]),
    ['S', 0.45, 2.1, 0, 2.9, 0.05, BIG, BAKERY, 1], ['W', 3, 9.6, 0.9, 2.9, 0.05, BIG, BAKERY, 3], ['S', 2.95, 5.55, 4.4, 5.15, 0.05, BIG, OFFICE, 2], ['S', 6.15, 8.7, 3.7, 5.4, 0.05, BIG, OFFICE, 2], ['S', 6.2, 8.8, 0, 2.9, 0.05, BIG, OFFICE, 3],
    ['S', 9.45, 11.9, 0.9, 2.4, 0.05, BIG, BAKERY, 1], ['S', 12.55, 14.85, 0, 2.4, 0.05, BIG, CAFE, 1], ['S', 9.6, 15, 3.35, 5.1, 0.05, BIG, OFFICE, 6], ['S', 15.6, 18, 0, 2.6, 0.05, BIG, SMALL, 1], ['S', 18.7, 19.9, 0, 3, 0.05, BIG, SMALL, 1],
  ],
  boxes: [
    ...up(8, (k) => [['S', -0.05, 21.72, F0 + FH * k - (k ? 0.35 : 0.8), F0 + FH * k + (k ? 0.32 : 0.35), 0, k ? 0.5 : 1.05, k ? BAND : 0xbdb5a3]]), ['W', 0, 10.22, F0 - 0.8, F0 + 0.35, 0, 1.05, 0x8f8e89], ['S', -1.05, 0, F0 - 0.8, F0 + 0.35, 0, 1.05, 0x8f8e89],
    ...up(7, (k) => [['S', 0.1, 21.6, F0 + FH * k + 0.98, F0 + FH * k + 1.05, 0.05, 0.12, 0xe2e1dc]]), ['S', 0, 21.72, F0 + 7 * FH + 0.32, F0 + 7 * FH + 1, -0.3, 0.1, 0xc4bca9],
    ['S', 0, 21.72, 8.75, 9.55, 0.5, 0.62, 0x2c62b4], ['S', 0, 21.72, 8.66, 8.75, 0.5, 0.64, 0xb03038],
    ['S', 0, 2.5, 3.5, 5.4, 0, 0.14, YEL], ['S', 0, 0.42, 1.1, 3.5, 0, 0.14, YEL], ['S', 0, 0.42, -0.4, 1.1, 0, 0.14, DARK], ['S', 2.14, 2.5, 1.1, 3.5, 0, 0.14, YEL], ['S', 2.14, 2.5, -0.4, 1.1, 0, 0.14, DARK], ['W', 0, 10.18, 3.5, 5.4, 0, 0.14, YEL], ['W', 9.65, 10.18, 1.1, 3.5, 0, 0.14, YEL], ['W', 9.65, 10.18, -0.4, 1.1, 0, 0.14, DARK], ['W', 2.4, 2.95, -0.4, 3.5, 0, 0.14, YEL], ['W', 3, 9.6, -0.4, 0.9, 0, 0.3, 0x8a5a34],
    ['S', 5.7, 6.1, -0.4, 5.45, 0, 0.35, 0x8a8983], ['S', 6.1, 9, 3, 3.65, 0, 0.12, 0x6d6c67],
    ['S', 9, 9.45, -0.4, 5.45, 0, 0.16, 0x2b2e2f], ['S', 11.92, 12.52, -0.4, 5.45, 0, 0.16, 0x2b2e2f], ['S', 14.88, 15.15, -0.4, 5.45, 0, 0.16, 0x2b2e2f], ['S', 9.1, 15.15, 2.95, 3.25, 0, 0.75, 0x4f9ba0], ['S', 9.45, 11.9, -0.4, 0.9, 0, 0.4, 0xa9865a],
    ['S', 15.2, 15.6, -0.4, 5.45, 0, 0.22, 0xe4e3de], ['S', 18, 18.35, -0.4, 5.45, 0, 0.22, 0xe4e3de], ['S', 15.6, 18, 4.9, 5.45, 0, 0.15, 0xe4e3de], ['S', 15.35, 18.2, 2.62, 2.74, 0.1, 0.9, 0xf0efea], cooler('S', 15.3, 4.95, 0.2),
    ['S', 18.35, 18.65, -0.4, 5.45, 0, 0.2, STEEL], ['S', 21.2, 21.72, -0.4, 5.45, 0, 0.2, STEEL], ['S', 18.65, 21.2, 3, 3.75, 0, 0.15, STEEL], ['S', 21.3, 21.6, 1.3, 2.2, 0.2, 0.34, 0x3f6592],
    // stands with postcards before the souvenirs
    ...[[15.4, 0.7], [17.5, 0.8]].map(([u, o]) => ['S', u, u + 0.55, -0.1, 1.75, o, o + 0.5, 0xd8d8d2]), ['S', 9.05, 9.4, 1.9, 2.4, 0.18, 0.45, 0xd9b98a],
    ...AIR.map(([u, k]) => cooler('S', u, F0 + FH * k + 0.36, 0.13)),
  ],
  cloths: [['S', -0.9, 2.5, 3.5, 0.9, 0.35, 0x26272a, 0.14], ['W', 2.4, 10.18, 3.5, 0.9, 0.35, 0x26272a, 0.14]],
  boards: [
    ...AIR.map(([u, k]) => fan('S', u, F0 + FH * k + 0.36, 0.13)), fan('S', 15.3, 4.95, 0.2),
    ['S', 3.2, 16.2, 8.78, 9.52, 0.65, 'band', 0.5], ['S', 0, 1.25, 3.85, 5.1, 0.2, 'yellow', 0.7], ['W', 8.95, 10.2, 3.85, 5.1, 0.2, 'yellow', 0.7], ['S', 1.5, 2.1, 0.9, 2.5, 0.08, 'poster', 0.4], ['S', 1.7, 2.3, 2.95, 3.12, 1.06, 'coke', 0.1],
    ['S', 2.6, 5.7, 3.2, 3.75, 0.2, 'inter', 0.8], ['S', 2.85, 5.55, 0, 3.15, 0.06, 'shut'],
    ['S', 11.2, 12.3, 3.35, 4.65, 0.22, 'goat', 0.8], ['S', 9.45, 11.9, 2.45, 2.85, 0.1, 'ice', 0.4], ['S', 12.55, 14.85, 2.45, 2.85, 0.1, 'milk', 0.4], ['S', 9, 9.45, 0, 2.9, 0.18, 'ribs'], ['S', 11.92, 12.52, 0, 2.9, 0.18, 'ribs'], ['S', 14.88, 15.15, 0, 2.9, 0.18, 'ribs'],
    ['S', 15.55, 18.1, 4, 4.88, 0.24, 'fans', 0.8], ['S', 15.55, 18.1, 2.92, 3.98, 0.24, 'miss', 0.8], ['S', 15.62, 18, 0.2, 2.6, 0.12, 'toys', 0.4],
    ['S', 18.65, 21.2, 3.75, 5.45, 0.1, 'slats'], ['S', 18.95, 21, 3.1, 4.4, 0.3, 'grecos', 0.7], ['S', 19.9, 21.15, 0.1, 3, 0.07, 'cards', 0.4], ['S', 15.42, 15.93, 0.2, 1.7, 1.22, 'cards', 0.1], ['S', 17.52, 18.03, 0.2, 1.7, 1.32, 'cards', 0.1],
  ],
  pictures: {
    fan: FAN, shut: shutter('#3b4044', '#23272a'), slats: shutter('#33383d', '#1b1f22'), ribs: shutter('#a9b8b8', '#5e6b6c'),
    band: [620, 36, (g, w, h) => { ground(g, w, h, '#2c62b4'), (g.fillStyle = '#d9dde4'), g.beginPath(), g.arc(16, 18, 13, 0, 7), g.fill(), (g.fillStyle = '#2c62b4'), g.beginPath(), g.arc(20, 18, 7, 0, 7), g.fill(); [...'ΙΝΤΕΡΣΑΛΟΝΙΚΑ'].forEach((c, k) => says(g, c, 62 + k * 44.5, 19, 40, 'plain', 34, '#f2f3f5')); }],
    yellow: [130, 130, (g, w, h) => { ground(g, w, h, '#191a1a'), (g.strokeStyle = '#c9b52b'), (g.lineWidth = 2), g.beginPath(), g.arc(65, 65, 56, 0, 7), g.stroke(), says(g, 'PREMIUM COFFEE', 65, 32, 80, 'plain', 11, '#d9c53a'), says(g, 'YELLOW', 65, 68, 116, 'comic', 40, '#f0d324'), says(g, 'QUALITY BY ALBETA', 65, 100, 84, 'plain', 10, '#d9c53a'); }],
    poster: [60, 160, (g, w, h) => { ground(g, w, h, '#b7252b'), (g.fillStyle = '#d99a52'), g.beginPath(), g.ellipse(30, 82, 22, 14, 0, 0, 7), g.fill(), (g.fillStyle = '#f2e6da'), g.fillRect(10, 18, 40, 5), g.fillRect(16, 28, 28, 5), g.fillRect(10, 134, 40, 6); }],
    coke: plate(70, 20, '#26272a', [['Coca-Cola', 0.55, 'brush', 17, '#ecebe8']]),
    inter: [330, 58, (g, w, h) => { ground(g, w, h, '#27488f'), (g.fillStyle = '#b8323c'), g.fillRect(0, h - 7, w, 7), says(g, 'ΙΝΤΕΡΣΑΛΟΝΙΚΑ', w / 2, 27, w * 0.94, 'plain', 38, '#f3f4f6'); }],
    goat: [120, 140, (g, w, h) => {
      ground(g, w, h, '#2b2e2f'), (g.fillStyle = '#1fa5b5'), g.beginPath(), g.ellipse(w / 2, h / 2, 57, 68, 0, 0, 7), g.fill(), (g.fillStyle = '#20282c'), g.beginPath(), g.moveTo(38, 56), g.quadraticCurveTo(62, 66, 88, 48), g.lineTo(92, 40), g.lineTo(94, 58), g.quadraticCurveTo(88, 78, 80, 82), g.lineTo(80, 98), g.lineTo(72, 98), g.lineTo(70, 82), g.lineTo(54, 82), g.lineTo(52, 98), g.lineTo(44, 98), g.lineTo(42, 78), g.lineTo(34, 58), g.lineTo(20, 60), g.lineTo(18, 52), g.lineTo(32, 40), g.quadraticCurveTo(44, 42, 40, 56), g.fill();
      (g.strokeStyle = '#f2f4f2'), (g.lineWidth = 3), g.beginPath(), g.arc(42, 38, 9, 2.6, 5.6), g.stroke(), (g.fillStyle = '#f2f4f2'), g.fillRect(43, 95, 10, 6), g.fillRect(71, 95, 10, 6), says(g, 'aega', w / 2, 116, 56, 'round', 24, '#20282c');
    }],
    ice: [250, 40, (g, w, h) => { ground(g, w, h, '#1b1d1e'), (g.fillStyle = '#1fa5b5'), g.beginPath(), g.ellipse(16, 20, 9, 13, 0, 0, 7), g.fill(), says(g, 'traditional ice cream', 104, 21, 130, 'round', 17, '#dfe3e2', 400), says(g, 'coffee', 220, 21, 50, 'round', 17, '#dfe3e2', 400); }],
    milk: [250, 40, (g, w, h) => { ground(g, w, h, '#1b1d1e'), (g.fillStyle = '#1fa5b5'), g.beginPath(), g.ellipse(16, 20, 9, 13, 0, 0, 7), g.fill(), says(g, 'sweets', 58, 21, 50, 'round', 17, '#dfe3e2', 400), says(g, 'goat milk products', 184, 21, 120, 'round', 17, '#dfe3e2', 400); }],
    fans: [255, 88, (g, w, h) => { ground(g, w, h, '#f3f1ec'), (g.fillStyle = '#d8a09a'), g.fillRect(8, 42, w - 16, 2), g.fillRect(8, 50, w - 16, 2), (g.fillStyle = '#3a4a42'); for (let k = 0; k < 7; k++) g.beginPath(), g.moveTo(98 + k * 10, 34), g.lineTo(100 + k * 9.5, 8 + ((k * 5) % 9)), g.lineTo(106 + k * 9, 34), g.fill(); says(g, 'Fans', w / 2, 42, 70, 'brush', 32, '#c8403c'), says(g, 'Corner', w / 2, 64, 84, 'brush', 32, '#c8403c'); }],
    miss: [255, 106, (g, w, h) => { ground(g, w, h, '#1d74d2'), says(g, 'miss', 46, 50, 62, 'brush', 38, '#f2f5fa'), says(g, 'S', 92, 44, 30, 'soft', 52, '#e05070'), says(g, 'ouvenir', 154, 48, 104, 'soft', 42, '#f2f5fa'), says(g, 'Authentic Greek Souvenirs', 138, 80, 170, 'soft', 16, '#f2f5fa'), (g.strokeStyle = '#f2f5fa'), (g.lineWidth = 3), g.strokeRect(220, 34, 22, 34), g.beginPath(), g.moveTo(220, 50), g.lineTo(242, 50), g.moveTo(226, 34), g.lineTo(226, 26), g.lineTo(236, 26), g.lineTo(236, 34), g.stroke(); }],
    toys: [240, 240, (g, w, h) => { ground(g, w, h, '#3b3f3a'), (g.fillStyle = '#fff3d6'), g.fillRect(70, 8, 90, 5); const c = ['#c9372f', '#e8e4d8', '#6fb1d8', '#d6b25a', '#3d5b9a', '#d98aa0', '#7da05a']; for (let r = 0; r < 9; r++) for (let k = 0; k < 14; k++) if ((r * 3 + k * 5) % 4 || r > 5) (g.fillStyle = c[(r * 4 + k * 3) % 7]), g.fillRect(4 + k * 17, 66 + r * 19, 12, 13); (g.fillStyle = '#c9372f'), g.fillRect(6, 16, 34, 40), (g.fillStyle = '#8fc4e4'), g.fillRect(100, 18, 36, 42), says(g, '8', 118, 40, 20, 'plain', 24, '#26324a'), (g.fillStyle = '#eeeae2'), g.fillRect(180, 18, 44, 34), (g.fillStyle = '#d9a23c'), g.beginPath(), g.ellipse(56, 72, 24, 8, 0, 0, 7), g.fill(); }],
    grecos: [210, 132, (g, w, h) => { ground(g, w, h, '#e3e2dd'), (g.strokeStyle = '#55585a'), (g.lineWidth = 3), g.strokeRect(6, 6, w - 12, h - 12), (g.strokeStyle = '#3a3d3f'), (g.lineWidth = 7), g.beginPath(), g.arc(38, 54, 13, 0.1, 5.4), g.lineTo(38, 54), g.stroke(), says(g, 'GRECOS', 118, 50, 108, 'wide', 27, '#3a3d3f'), says(g, 'TRAVEL', 100, 74, 72, 'plain', 18, '#7b7e80', 400), (g.fillStyle = '#7b7e80'), g.fillRect(118, 108, 74, 3); }],
    cards: [100, 230, (g, w, h) => { ground(g, w, h, '#4c5458'); const c = ['#5aa7d6', '#e9e6de', '#d08a4a', '#7cc0dc', '#b9574c', '#9cc07a']; for (let r = 0; r < 13; r++) for (let k = 0; k < 4; k++) (g.fillStyle = c[(r * 5 + k * 3 + ((r * k) % 2)) % 6]), g.fillRect(5 + k * 24, 6 + r * 17, 19, 12); }],
  },
  street: [['clear', 'S', 6, 5, 3, 'tree'], ['mulberry', 'S', 6.4, 5, 1]],
  glows: [['S', 1.2, 1.4, 3, 2.2, 1.8, 1], ['W', 6.5, 1.4, 3.2, 2.6, 2.1, 1.3], ['S', 12, 1.4, 3.4, 2, 1.9, 1.6], ['S', 16.8, 1.4, 3, 2.4, 2.3, 2], ['S', 20, 1.2, 2.8, 1.9, 1.9, 1.8]],
};

// ---- the Red Cross behind the port gate, and the west half of the gate
const SKIN = 0xeadcc0, FOOT = 0xb38d62, WOOD = 0x8a6534, SILL = 0xf1e8d4;
const cross = {
  // style 2, or the game takes a low house for a home and puts a garden fence before it
  name: 'ladadika-votsi cross', at: AT, seed: 23599, style: 2, levels: 2, gf: 4.9, fh: 3.7, back: 0, first: 9, paint: SKIN,
  ring: [[0, 18.7, 1], [1.4, 17.1, 1], [9.3, 23.8, 2], [1.1, 33.3, 2], [-1, 31.5, 2], [-4.6, 35.7, 2], [-2.2, 37.8, 2], [-10.4, 47.3, 2], [-23.9, 35.7, 1], [-5.3, 14.2, 1]], frames: { N: { wall: 1 }, D: { wall: 9 }, W: { wall: 8 }, E: { wall: 2 }, T: { wall: 0 } },
  storeys: { 0: [[2.13, 'blind']], 1: [[10.36, 'blind']], 2: [[12.55, 'blind']], 8: [[28.43, 'blind']], 9: [[6.95, 'blind']] },
  plain: ['N', 'D', 'W', 'E', 'T'].map((f) => [f, 0, null, -0.8, 4.9, 0, SKIN]),
  panes: [['D', 1.5, 4.5, 5.6, 7.4, 0.05, BIG, OFFICE, 3, 1], ['D', 5, 6.5, 1.6, 3.4, 0.05, BIG, OFFICE, 2], ['W', 2.2, 3.6, 1.8, 2.7, 0.05, WINDOW], ...[8, 10.4, 12.9, 17.6, 20.6, 24].map((u) => ['W', u, u + 1.4, 1.7, 3.4, 0.05, WINDOW]), ...[16.4, 19.2, 23.2].map((u) => ['W', u, u + 1.9, 5.7, 7.3, 0.05, WINDOW, 0, 1, 1]), ...[2, 6, 9.6].flatMap((u) => [['E', u, u + 1.5, 1.7, 3.4, 0.05, WINDOW], ['E', u, u + 1.5, 5.7, 7.3, 0.05, WINDOW, 0, 1, 1]])],
  boxes: [
    ...[['N', 10.36], ['D', 6.95], ['W', 28.43], ['E', 12.55]].flatMap(([f, z]) => [[f, 0, z, -0.8, 1.3, 0, 0.05, FOOT]]), ['T', 0, 2.13, -0.8, 1.3, 0, 0.05, FOOT],
    ...[[1.7, 3.15], [3.65, 5.75], [6.35, 8.05]].flatMap(([a, z]) => [['N', a, z, 5.75, 7.95, 0, 0.05, WOOD], ['N', a, z, 1.65, 3.7, 0, 0.05, WOOD]]), ['N', 1.3, 8.45, 5.5, 5.7, 0, 0.16, SILL], ['N', 1.3, 8.45, 1.42, 1.6, 0, 0.16, SILL], ['N', 1.3, 8.45, 8, 8.12, 0, 0.12, SILL], ['N', 9.95, 10.07, 0, 8.4, 0, 0.12, 0xa8876a],
    ['N', 0.62, 0.86, 4.15, 5.05, 0.02, 0.1, 0xb8353c], ['N', 0.29, 1.19, 4.48, 4.72, 0.02, 0.1, 0xb8353c],
    ['D', 0, 6.95, 4.6, 4.95, 0, 1.1, SILL], ['D', 0.8, 1, 0, 3.4, 0, 0.12, SILL], ['D', 2.9, 3.1, 0, 3.4, 0, 0.12, SILL], ['D', 0.8, 3.1, 3.2, 3.4, 0, 0.14, SILL],
    ...[7, 9.7, 12.7].map((u) => ['W', u, u + 1.8, 5.7, 7.3, 0, 0.05, WOOD]), ['W', 6.7, 25.5, 5.45, 5.62, 0, 0.16, SILL], ['W', 0.6, 0.74, 0, 8.4, 0, 0.12, 0xcbbfa6],
  ],
  rails: [['D', 0, 6.95, 4.95, 0.95, 1.05, 'bars', 0x8a7a62]],
  boards: [['N', 1.25, 9.6, 4.6, 5.15, 0.05, 'name'], ['N', 1.35, 5.4, 4.1, 4.5, 0.05, 'part'], ['D', 1, 2.9, 0, 3.2, 0.05, 'door'], ['D', 3.7, 4.5, 1.6, 2.5, 0.05, 'badge'], ['W', 2.2, 2.9, 4.4, 7.7, 0.04, 'slit'], ['W', 3.5, 4.2, 4.4, 7.7, 0.04, 'slit'], ...[1.7, 3.65, 6.35].flatMap((u, k) => [['N', u, [3.15, 5.75, 8.05][k], 5.75, 7.95, 0.07, 'blind'], ['N', u, [3.15, 5.75, 8.05][k], 1.65, 3.7, 0.07, 'blind']])],
  pictures: {
    blind: shutter('#7d5c30', '#5f4421'),
    name: [560, 37, (g, w, h) => { ground(g, w, h, '#e6d8bc'), [...'ΕΛΛΗΝΙΚΟΣ ΕΡΥΘΡΟΣ ΣΤΑΥΡΟΣ'].forEach((c, k) => { says(g, c, 13 + k * 21.4, 21, 20, 'plain', 27, '#8d8272'), says(g, c, 11 + k * 21.4, 18, 20, 'plain', 27, '#5f5a52'); }); }],
    part: plate(250, 25, '#e6d8bc', [['Τμήμα Θεσσαλονίκης', 0.52, 'plain', 19, '#6b655a']]),
    door: [100, 170, (g, w, h) => { ground(g, w, h, '#4a2f22'), (g.fillStyle = '#1f1a18'); for (const x of [8, 54]) for (const y of [38, 80, 122]) g.fillRect(x, y, 38, 34); g.fillRect(8, 6, 84, 24); }],
    badge: [60, 68, (g, w, h) => { ground(g, w, h, '#e9e4d8'), (g.fillStyle = '#b8353c'), g.fillRect(26, 10, 8, 26), g.fillRect(17, 19, 26, 8), (g.fillStyle = '#77736a'), g.fillRect(8, 46, 44, 3), g.fillRect(14, 54, 32, 3); }],
    slit: [30, 140, (g, w, h) => { ground(g, w, h, '#c9bda3'), (g.fillStyle = '#4a5252'), g.fillRect(5, 5, 20, 130), (g.fillStyle = '#d8ccb2'); for (const y of [36, 70, 104]) g.fillRect(5, y, 20, 3); }],
  },
  street: [['clear', 'N', 2, 3, 3, 'stuff']],
};
const LIME = 0xf0e8d4, LEDGE = 0xf2ecdc, IRON = 0x23282b;
/** Broad dark slats one over the other, with air between them. */
const slats = (f, a, z, o0, o1, y) => [...up(5, (k) => { const l = y + 0.12 + 0.39 * k, h = l + 0.1; return [[f, a - 0.1, z + 0.1, l, h, o1 - 0.06, o1 + 0.1, 0x2a2523], [f, a - 0.1, z + 0.1, l, h, o0 - 0.1, o0 + 0.06, 0x2a2523], [f, a - 0.1, a + 0.06, l, h, o0 + 0.06, o1 - 0.06, 0x2a2523], [f, z - 0.06, z + 0.1, l, h, o0 + 0.06, o1 - 0.06, 0x2a2523]]; }), ...[a, z - 0.1, (a + z) / 2].flatMap((u) => [[f, u, u + 0.1, y, y + 1.9, o0, o0 + 0.1, 0x2a2523], [f, u, u + 0.1, y, y + 1.9, o1 - 0.1, o1, 0x2a2523]])];
const gate = {
  name: 'ladadika-votsi gate', at: AT, seed: 23601, style: 2, levels: 1, gf: 4.3, fh: 3, back: 0, first: 9, paint: LIME, slab: [0.12, LEDGE],
  // a corner of the house is open: there the tower stands on a post over the way for walkers
  ring: [[14.99, 34.58, 1], [11.1, 39, 2], [4.1, 33, 2], [9.8, 26.3, 1], [14.7, 30.51, 1], [12.81, 32.71, 1]], frames: { N: { wall: 3 }, G: { wall: 0 }, P: { wall: 4 }, Q: { wall: 5 }, L: { wall: 3, from: [-2.1, -3.3], to: [-2.7, -0.25] }, Y: { wall: 2 } },
  storeys: { 0: [[5.89, 'blind']], 2: [[8.8, 'blind']], 3: [[6.46, 'blind']], 4: [[2.9, 'blind']], 5: [[2.87, 'blind']] },
  plain: ['N', 'G', 'P', 'Q', 'Y'].map((f) => [f, 0, null, -0.8, 4.3, 0, LIME]),
  panes: [['P', 0.8, 1.7, 0, 2.3, 0.05, DOOR], ['G', 1.4, 2.4, 1.6, 3.1, 0.05, WINDOW], ['G', 3.6, 4.6, 1.6, 3.1, 0.05, WINDOW]],
  boxes: [
    ['N', -3.05, 6.6, 3.7, 3.86, 0, 0.18, LEDGE], ['G', 0, 8.8, 3.7, 3.86, 0, 0.18, LEDGE], ['N', -2.9, 0, 3.3, 5.2, -2.9, 0, LIME], ['N', -2.9, -2.46, -0.4, 3.3, -0.43, 0, 0xe9e5da], ['N', -2.9, -0.65, 5.2, 7.2, -2.35, -0.02, LIME], ['N', -3.25, -0.3, 7.2, 7.33, -2.7, 0.33, LEDGE], ...slats('N', -2.85, -0.7, -2.3, -0.07, 7.33),
    ...[1.1, 4.1].flatMap((a) => [['N', a - 0.25, a + 1.25, 3.05, 3.17, 0, 0.14, LEDGE], ['N', a - 0.25, a + 1.25, 1.39, 1.53, 0, 0.14, LEDGE]]), ['N', 0.12, 0.24, 0, 3.7, 0, 0.12, 0xcfc8b6], ['N', 3, 3.9, 5, 5.7, -2.2, -1.5, LIME],
    // the small gate for walkers is shut, the great one stands open into the yard
    ['N', -2.46, 0, -0.1, 1.15, -0.25, -0.18, IRON], ['L', 0, 3.1, -0.1, 0.75, -0.04, 0.04, IRON], ['L', 0, 0.08, -0.1, 2.2, -0.05, 0.05, IRON], ['L', 3.02, 3.1, -0.1, 3.1, -0.05, 0.05, IRON],
  ],
  rails: [['N', -2.46, 0, 1.15, 1.3, -0.2, 'bars', IRON], ['L', 2.1, 3.1, 0.75, 2.25, 0, 'bars', IRON], ['L', 1.1, 2.1, 0.75, 1.8, 0, 'bars', IRON], ['L', 0, 1.1, 0.75, 1.45, 0, 'bars', IRON]],
  boards: [['N', 1.1, 2.1, 1.55, 3.05, 0.05, 'grille'], ['N', 4.1, 5.1, 1.55, 3.05, 0.05, 'grille'], ['N', -2, -1.5, 5.75, 6.25, 0.01, 'hole'], ['N', -2.92, -2.44, 1.4, 1.88, 0.03, 'walk', 0.1], ['N', -2.92, -2.44, 1.95, 2.43, 0.03, 'noride', 0.1], ['N', -1.95, -0.75, 1.2, 2.3, -0.15, 'notice', 0.1]],
  pictures: {
    grille: [70, 105, (g, w, h) => { ground(g, w, h, '#e4decf'), (g.fillStyle = '#27302f'), g.fillRect(5, 5, w - 10, h - 10), (g.fillStyle = '#46524f'), g.fillRect(9, 9, 24, 40), (g.fillStyle = '#0e1112'); for (let x = 9; x < w - 5; x += 9) g.fillRect(x, 0, 2.5, h); for (const y of [22, 52, 82]) g.fillRect(3, y, w - 6, 2.5); }],
    hole: [44, 44, (g, w, h) => { ground(g, w, h, '#f0e8d4'), (g.fillStyle = '#17191a'), g.beginPath(), g.arc(22, 22, 20, 0, 7), g.fill(); }],
    walk: [50, 50, (g, w, h) => { ground(g, w, h, '#e9e5da'), (g.fillStyle = '#1f4fa0'), g.beginPath(), g.arc(25, 25, 24, 0, 7), g.fill(), (g.fillStyle = '#ffffff'); for (const [x, y, k] of [[19, 13, 1], [32, 21, 0.7]]) g.beginPath(), g.arc(x, y, 3.5 * k, 0, 7), g.fill(), g.fillRect(x - 4 * k, y + 4 * k, 8 * k, 12 * k), g.fillRect(x - 4 * k, y + 16 * k, 3 * k, 9 * k), g.fillRect(x + 1 * k, y + 16 * k, 3 * k, 9 * k); }],
    noride: [50, 50, (g, w, h) => { ground(g, w, h, '#e9e5da'), (g.fillStyle = '#c4262d'), g.beginPath(), g.arc(25, 25, 24, 0, 7), g.fill(), (g.fillStyle = '#f4f2ee'), g.beginPath(), g.arc(25, 25, 18, 0, 7), g.fill(), (g.strokeStyle = '#1b1c1e'), (g.lineWidth = 3), g.beginPath(), g.arc(17, 30, 5, 0, 7), g.moveTo(38, 30), g.arc(33, 30, 5, 0, 7), g.moveTo(17, 30), g.lineTo(26, 21), g.lineTo(33, 30), g.stroke(); }],
    notice: [110, 100, (g, w, h) => { ground(g, w, h, '#e2b21c'), (g.fillStyle = '#26324a'), g.fillRect(0, 0, w, 14), (g.fillStyle = '#9b4a22'); for (let y = 24; y < 92; y += 9) g.fillRect(10, y, 60 + ((y * 7) % 30), 3); }],
  },
  street: [['clear', 'N', 2, 2, 3, 'stuff'], ['clear', 'N', 2, 2, 4, 'tree'], ...[-1, 2.6, 6.2].map((u) => ['bollard', 'N', u, 4.6])],
};

// ---- grey offices on the other corner, half of their ground floor empty
const WALL = 0xd9d5ca, W0 = 7.4, WH = 3.05, NB = [[0.7, 6.5, 4], [7.3, 13.6, 4], [14.1, 17.4, 2]];
const HUM = [['N', 4.6, 0], ['N', 9.8, 0], ['N', 12, 0], ['N', 9.2, 1], ['N', 12.6, 1], ['N', 8.4, 2], ['N', 14.3, 2], ['N', 15.8, 2], ['N', 14.4, 3], ['N', 16.2, 3], ['N', 9.6, 5], ['E', 1.5, 1], ['E', 5, 2], ['E', 8.8, 2], ['E', 12, 4], ['E', 6, 5], ['E', 12.8, 5]];
const times = {
  name: 'ladadika-votsi times', at: AT, seed: 5919, levels: 7, gf: W0, fh: WH, back: 0, first: 9, paint: WALL, worn: { N: 0.5, E: 0.2 },
  ring: [[-35.7, -1.3, 0], [-25.9, -11.7, 1], [-12.8, 0.5, 1], [-22.7, 10.9, 0]], frames: { N: { wall: 1 }, E: { wall: 2 } }, storeys: { 1: [[17.9, 'blind']], 2: [[14.36, 'blind', { tint: 0xe9e7e0 }]] },
  plain: [['N', 0, null, -0.8, W0, 0, 0xc4c0b4], ['E', 0, null, -0.8, 4.6, 0, 0x6b6d6e], ['E', 0, null, 4.6, W0, 0, 0xe9e7e0]],
  panes: [
    ...up(6, (k) => [...NB.map(([a, z, n]) => ['N', a, z, W0 + WH * k + 0.7, W0 + WH * k + 2.3, 0.04, BIG, OFFICE, n, k + 1]), ...up(4, (n) => [['E', 0.6 + 3.4 * n, 3.7 + 3.4 * n, W0 + WH * k + 0.6, W0 + WH * k + 2.2, 0.04, BIG, OFFICE, 4, k + 1]])]),
    ['N', 0.8, 3.4, 5.5, 6.5, 0.05, BIG, OFFICE, 2], ['N', 7, 9.8, 0, 3.4, 0.05, BIG, OFFICE, 4], ['N', 10.6, 13.1, 0.1, 3.4, 0.05, BIG, CAFE, 2], ['N', 13.9, 16.2, 0.1, 3.4, 0.05, BIG, CAFE, 2], ...up(4, (n) => [['E', 0.6 + 3.4 * n, 3.7 + 3.4 * n, 5.4, 6.5, 0.05, BIG, OFFICE, 4]]),
  ],
  boxes: [
    ...up(6, (k) => [['N', 0, 17.9, W0 + WH * k + 2.4, W0 + WH * k + 2.6, 0, 0.3, 0xc9c5b9], ['N', 0.4, 17.6, W0 + WH * k + 0.5, W0 + WH * k + 0.65, 0, 0.14, 0xeae8e2], ['E', 0.3, 14, W0 + WH * k + 0.42, W0 + WH * k + 0.55, 0, 0.14, 0xf3f2ed]]), ['N', 0, 0.5, W0, W0 + 6 * WH, 0, 0.2, 0xcfcabd], ['N', 17.5, 17.9, W0, W0 + 6 * WH, 0, 0.2, 0xcfcabd], ['N', 0, 17.9, W0 + 6 * WH, W0 + 6 * WH + 0.6, -0.3, 0.35, 0xbfbbaf],
    ['N', -1.5, 7.4, 4.35, 5.35, 0, 1.5, 0x5b5d60], ['E', 0, 14.36, 4.5, 5.2, 0, 1.5, 0x77797a], ['N', 7.4, 17.9, 4.2, 5, 0, 1.3, 0xd6cfbd],
    ['N', 0.05, 0.95, -0.4, 4.35, 0, 0.2, 0x7e7f7c], ['N', 5.3, 5.55, -0.4, 4.35, 0, 0.12, 0x2d2f30], ['N', 6.3, 6.95, -0.4, 4.35, 0, 0.15, 0x3a3c3d], ['N', 9.85, 10.55, -0.4, 4.2, 0, 0.18, 0xd8cba9], ['N', 13.15, 13.85, -0.4, 4.2, 0, 0.18, 0xd8cba9], ['N', 16.25, 17.9, -0.4, 4.2, 0, 0.18, 0xd8cba9], ['N', 10.55, 16.25, 3.4, 4.2, 0, 0.12, 0xd8cba9], ['N', 10, 10.35, 0.9, 2.4, 0.18, 0.4, 0x6f7272],
    ['N', 7.35, 17.8, 5.95, 7.25, 0.4, 0.6, 0xe8e7e3], cooler('N', 12.9, 5.05, 0.35), cooler('N', 14.6, 5.05, 0.35), ['E', 0, 0.4, -0.4, 4.5, 0, 0.2, 0xa5a7a6], ['E', 4.6, 5, -0.4, 4.5, 0, 0.2, 0xa5a7a6], ['E', 9.3, 9.7, -0.4, 4.5, 0, 0.2, 0xa5a7a6], ['E', 13.7, 14.36, -0.4, 4.5, 0, 0.2, 0xa5a7a6],
    ...HUM.map(([f, u, k]) => cooler(f, u, W0 + WH * k + 0.12, 0.14)),
  ],
  boards: [
    ...HUM.map(([f, u, k]) => fan(f, u, W0 + WH * k + 0.12, 0.14)), fan('N', 12.9, 5.05, 0.35), fan('N', 14.6, 5.05, 0.35),
    ['N', 7.35, 17.8, 5.95, 7.25, 0.62, 'times', 0.7], ['N', 1, 5.3, 0.4, 3.9, 0.06, 'paper'], ['N', 5.55, 6.3, 0.4, 3.9, 0.06, 'board'], ['N', 10, 17.6, 3.98, 4.16, 1.32, 'line', 1.2],
    ['E', 0.4, 4.6, 0, 4, 0.06, 'shut'], ['E', 5, 9.3, 0, 4, 0.06, 'marks'], ['E', 9.7, 13.7, 0, 4, 0.06, 'shut'],
  ],
  pictures: {
    fan: FAN, shut: shutter('#72787a', '#50575a'),
    times: [640, 80, (g, w, h) => { ground(g, w, h, '#ebeae6'), (g.strokeStyle = '#b8923c'), (g.lineWidth = 3); for (const r of [24, 16, 8]) g.beginPath(), g.arc(56, 40, r, 0, 7), g.stroke(); says(g, 'TRIMMATIS', 180, 33, 150, 'didot', 34, '#b8923c'), says(g, 'GROUP', 180, 60, 60, 'didot', 15, '#b8923c'), (g.fillStyle = '#b8923c'), g.fillRect(340, 22, 3, 36), says(g, 'GR', 478, 42, 50, 'wide', 34, '#2b2c55'), says(g, 'TIMES', 562, 42, 116, 'wide', 34, '#a32a48'); }],
    // boarded up, with sheets of red paper pasted on
    paper: [330, 270, (g, w, h) => { ground(g, w, h, '#1c1e20'); for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) if ((r * 8 + c) % 13 !== 5) (g.fillStyle = ['#4a1411', '#40110f', '#501713'][(r * 3 + c) % 3]), g.fillRect(12 + c * 39, 34 + r * 70, 36, 62), (g.fillStyle = '#6f625b'), g.fillRect(16 + c * 39, 39 + r * 70, 28, 5), g.fillRect(16 + c * 39, 47 + r * 70, 22, 5), (g.fillStyle = '#5e2e18'), g.fillRect(18 + c * 39, 62 + r * 70, 24, 14), (g.fillStyle = '#54473f'), g.fillRect(16 + c * 39, 84 + r * 70, 26, 3); }],
    board: plate(60, 270, '#34373a', [['', 0.5, 'plain', 10, '#34373a']]), line: plate(300, 8, '#ff9a4a', [['', 0.5, 'plain', 5, '#ff9a4a']]),
    marks: [260, 240, (g, w, h) => { ground(g, w, h, '#8b9294'), (g.fillStyle = '#6b7376'); for (let x = 0; x < w; x += 65) g.fillRect(x, 0, 4, h); (g.fillStyle = '#d5d6d0'), g.fillRect(80, 60, 30, 42), g.fillRect(200, 70, 28, 38), tags(g, [[20, 170, 34, '#26343a', 3], [140, 150, 46, '#3b5a4a', 2]]); }],
  },
  glows: [['N', 12, 1.4, 3.2, 2.4, 1.9, 1.3], ['N', 15, 1.4, 3.2, 2.4, 1.9, 1.3]],
};

// ---- the old house black with soot behind the hoarding, and the low cafe on the other side
const SOOT = 0x86827a, EDGE = 0xa09a8f, BAYS = [1.7, 4.2, 7, 9.3, 12, 14.5];
const old = {
  name: 'ladadika-votsi old', at: AT, seed: 1689, levels: 3, gf: 4.9, fh: 4.1, back: 0, first: 9, paint: SOOT, worn: 0.9,
  ring: [[-47, 10.7, 0], [-35.7, -1.3, 0], [-22.7, 10.9, 1], [-33.9, 22.9, 0]], frames: { E: { wall: 2 } }, storeys: { 2: [[16.4, 'blind']] },
  plain: [['E', 0, null, -0.8, 4.9, 0, 0x7a766e, 0.9]],
  boxes: [
    ...[0, 3.1, 5.6, 10.6, 13.1, 15.8].map((u) => ['E', u, u + 0.55, 4.9, 12.6, 0, 0.28, EDGE]), ...[4.7, 8.8].map((y) => ['E', 0, 16.4, y, y + 0.25, 0, 0.45, EDGE]), ['E', 0, 16.4, 12.5, 12.85, 0, 0.5, EDGE], ['E', 0, 16.4, 12.85, 13.2, 0, 0.9, 0x6f6b64], ['E', 0, 16.4, 13.2, 14, -0.3, 0.15, SOOT],
    // the gable over the middle, round as far as steps can be
    ['E', 5.6, 11.15, 14, 14.4, -0.4, 0.3, EDGE], ['E', 6.3, 10.45, 14.4, 14.8, -0.4, 0.3, EDGE], ['E', 7.2, 9.55, 14.8, 15.1, -0.4, 0.3, EDGE], ...[0.1, 4.8, 11.3, 15.7].map((u) => ['E', u, u + 0.5, 14, 14.6, -0.3, 0.2, EDGE]),
    ...BAYS.flatMap((u) => [5.5, 9.5].flatMap((y) => [['E', u - 0.8, u + 0.8, y + 2.45, y + 2.7, 0, 0.35, EDGE], ['E', u - 0.85, u + 0.85, y - 0.25, y, 0, 0.55, EDGE]])),
    ['E', -0.2, 16.6, -0.4, 3.4, 1.4, 1.5, 0x2f6ca8],
  ],
  rails: BAYS.flatMap((u) => [5.5, 9.5].map((y) => ['E', u - 0.83, u + 0.83, y, 0.8, 0.52, 'ornate', 0x2a2826])),
  boards: [...BAYS.flatMap((u, k) => [5.5, 9.5].map((y, r) => ['E', u - 0.55, u + 0.55, y, y + 2.4, 0.05, (k + r) % 4 ? 'red' : 'hole'])), ...[2, 7.5, 13].map((u) => ['E', u - 1, u + 1, 0, 3.8, 0.05, 'hole']), ['E', -0.2, 16.6, -0.2, 3.4, 1.52, 'sheet']],
  pictures: {
    red: [60, 130, (g, w, h) => { ground(g, w, h, '#4a423c'); for (const x of [4, 31]) { (g.fillStyle = '#7a4438'), g.fillRect(x, 4, 25, 122), (g.fillStyle = '#5a3028'); for (let y = 8; y < 124; y += 6) g.fillRect(x + 3, y, 19, 2.5); } }],
    hole: [50, 100, (g, w, h) => { ground(g, w, h, '#3b3733'), (g.fillStyle = '#121110'), g.fillRect(4, 4, w - 8, h - 4), (g.fillStyle = '#4d4438'), g.fillRect(4, h * 0.55, w - 8, 6); }],
    sheet: [560, 120, (g, w, h) => { ground(g, w, h, '#2f6ca8'), (g.fillStyle = '#275c92'); for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2.5, h); (g.fillStyle = '#8fa9bd'), g.fillRect(120, 30, 40, 26), g.fillRect(400, 24, 30, 34), tags(g, [[210, 80, 34, '#dfe6ea', 2], [470, 84, 26, '#1f2a33', 4]]); }],
  },
};
const cafe = {
  name: 'ladadika-votsi cafe', at: AT, seed: 3472, levels: 1, gf: 4.3, fh: 3, back: 0, first: 9, paint: 0xded6c4,
  ring: [[-35.1, -20.4, 1], [-25.9, -11.7, 0], [-31.5, -5.8, 0], [-40.7, -14.5, 2]], frames: { N: { wall: 0 } }, storeys: { 0: [[12.66, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, 0xded6c4]], panes: [['N', 5, 8.6, 0, 3, 0.05, BIG, CAFE, 3], ['N', 8.9, 12.3, 0, 3, 0.05, BIG, CAFE, 3], ['N', 2.6, 3.6, 0, 2.5, 0.05, BIG, CAFE, 1]],
  boxes: [['N', 0, 12.66, 3.3, 3.45, 0, 2.8, 0xe9e7e1], ...[0.1, 4.3, 8.4, 12.5].map((u) => ['N', u, u + 0.1, -0.2, 3.3, 2.6, 2.7, 0x3a3c3c]), ['N', 0, 12.66, 0.8, 0.88, 2.62, 2.7, 0x3a3c3c]],
  rails: [['N', 0, 12.66, -0.1, 0.9, 2.66, 'bars', 0x3a3c3c]],
  boards: [['N', 0.4, 1.3, 1, 2.9, 0.05, 'niche'], ['N', 1.5, 2.4, 1, 2.9, 0.05, 'niche'], ['N', 3.8, 4.7, 1, 2.9, 0.05, 'niche'], ['N', 0.3, 12.4, 3.1, 3.28, 2.72, 'lamps', 0.9]],
  pictures: { niche: [50, 105, (g, w, h) => { ground(g, w, h, '#ded6c4'), (g.fillStyle = '#8f4a35'), g.beginPath(), g.moveTo(4, h), g.lineTo(4, 26), g.arc(25, 26, 21, Math.PI, 0), g.lineTo(46, h), g.fill(), (g.fillStyle = '#b06a50'); for (let y = 14; y < h; y += 8) for (let x = 8 + ((y / 8) % 2) * 6; x < 42; x += 12) g.fillRect(x, y, 10, 5); }], lamps: [400, 8, (g, w, h) => { ground(g, w, h, '#e9e7e1'), (g.fillStyle = '#ffdca6'); for (let x = 6; x < w; x += 16) g.fillRect(x, 2, 6, 4); }] },
  glows: [['N', 7, 1.6, 3.6, 2.5, 1.9, 1.2]],
};

// ---- the city's house of music with its stairs of glass, and the yellow offices beside it
const BLUE = 0x8797a8, GREY = 0x9aa1a8, IVORY = 0xebe3cf, R0 = 6.2, RH = 3.05, YB = [0.15, 3.75, 7.4, 11.05, 14.55], TOP = 20.6;
const PANE = [[18.5, 22.7, 9.4, 25.6, 4], [22.7, 26.1, 15.8, 22.6, 3], [26.1, 29, 15.8, 19.3, 3], [29, 31.4, 15.8, 16.8, 2]];
const FANS = [[2.2, 2], [6, 2], [0.4, 3], [4.6, 3], [8.4, 3], [6, 4], [3, 1], [9, 5]];
const music = {
  name: 'ladadika-votsi music', at: AT, seed: 30036, levels: 6, gf: 5.6, fh: 3, back: 0, first: 9, paint: IVORY,
  ring: [[10.8, -52.1, 2], [18.1, -53.2, 2], [35.9, -35.1, 1], [12.8, -7.4, 1], [-13.2, -29.4, 2]], frames: { S: { wall: 3 }, E: { wall: 2 } }, storeys: { 3: [[34.06, 'blind']], 2: [[17, 'blind', { tint: 0x8f969c }], [36.07, 'blind', { tint: 0xd6bd7e }]] },
  plain: [['S', 0, 14.6, -0.8, 5.6, 0, 0x343536], ['S', 14.6, 19.4, -0.8, 5.6, 0, 0xddd0b0, 0.4], ['S', 19.4, null, -0.8, 5.6, 0, 0xe6e6e4], ['E', 0, null, -0.8, 5.6, 0, 0x6e5853, 0.6]],
  panes: [
    ...up(6, (k) => YB.slice(0, 4).map((u, n) => ['S', u + 0.35, YB[n + 1] - 0.05, R0 + RH * k + 0.5, R0 + RH * k + 2.15, 0.06, BIG, OFFICE, 4, k + 1])),
    ...PANE.flatMap(([a, z, y, t, n]) => up(Math.round((t - y) / 1.7), (k) => { const q = (t - y) / Math.round((t - y) / 1.7); return [['S', a + 0.05, z - 0.05, y + q * k + 0.06, y + q * (k + 1) - 0.06, 0.12, BIG, OFFICE, n, 1 + (k >> 1)]]; })),
    ['S', 23.4, 33.2, 8, 9.8, 0.1, BIG, OFFICE, 8, 1], ['S', 28.2, 31.9, 4.3, 6.2, 0.45, BIG, OFFICE, 3], ['S', 27.9, 30, 0, 3.3, 0.2, BIG, OFFICE, 2], ['S', 24.75, 25.5, 0, 3.3, 0.1, BIG, OFFICE, 1], ['S', 32.15, 32.8, 0, 6.2, 0.2, BIG, OFFICE, 1],
    ['S', 5, 9, 0, 2.6, 0.05, BIG, SMALL, 3], ['S', 9.8, 13.7, 0, 2.6, 0.05, BIG, SMALL, 3], ['S', 0.4, 3.9, 0.1, 2.5, 0.05, BIG, CAFE, 3],
    ...up(3, (k) => [['E', 1.5, 15.5, 7.6 + 3 * k, 8.3 + 3 * k, 0.05, BIG, OFFICE, 12, k + 1], ['E', 18, 35, 7 + 3 * k, 8.6 + 3 * k, 0.05, BIG, OFFICE, 14, k + 1]]), ['E', 19, 23, 0.1, 3, 0.05, BIG, CAFE, 3], ['E', 24, 28, 0.1, 3, 0.05, BIG, CAFE, 3], ['E', 29, 34, 0.1, 3, 0.05, BIG, CAFE, 3],
  ],
  boxes: [
    // what rises over the lowest eave: the offices, the ivory wall that slants down to the right, the houses behind
    ['S', 0, 14.65, TOP, 25.3, -13, 0, 0xe3dcc6], ['S', 14.65, 26.4, TOP, 27.6, -12, 0.02, IVORY], ...up(6, (k) => [['S', 26.4 + 0.8 * k, 27.2 + 0.8 * k, TOP, 27 - 1.05 * k, -12, 0.02, IVORY]]), ['E', 16.5, 36.07, TOP, 23.5, -11, -0.05, 0xd6bd7e],
    ...YB.map((u) => ['S', u, u + 0.32, R0, 25, 0, 0.3, 0xe9e4d4]), ...up(6, (k) => [['S', 0, 14.65, R0 + RH * k - 0.3, R0 + RH * k + 0.42, 0, k ? 0.22 : 0.9, k ? 0xe9e4d4 : 0xcfc8b6], ['S', 0.4, 14.6, R0 + RH * k + 2.17, R0 + RH * k + 2.75, 0, 0.1, 0xd6c65c]]), ['S', 0, 14.65, 24.6, 25.3, 0, 0.4, 0xe3dcc6], ['S', 0, 14.4, 25.35, 25.5, -3, 0.5, 0x3c3e40],
    ...PANE.map(([a, z, y, t]) => ['S', a - 0.1, z + 0.1, y - 0.1, t + 0.15, 0, 0.1, 0x3f4852]),
    ['S', 22.3, 33.5, 9.95, 15.75, 0, 1, GREY], ['S', 22.3, 33.6, 6.4, 7.9, 0, 0.55, BLUE], ['S', 32.95, 34.06, -0.4, 16.5, 0, 0.55, BLUE],
    ['S', 26, 27.8, -0.4, 6.4, 0, 0.4, 0xe9e9e7], ['S', 30.05, 32.1, -0.4, 4.2, 0, 0.4, 0xe9e9e7], ['S', 27.8, 30.05, 3.35, 4.2, 0, 0.4, 0xe9e9e7], ['S', 27.8, 32.1, 4.2, 6.4, 0, 0.4, 0x4a545e], ['S', 25.55, 26, -0.4, 6.4, 0, 0.7, 0xdfe0df],
    ['S', 19.3, 19.8, -0.4, 5.6, 0, 0.5, 0xe6e6e4], ['S', 19.8, 24.7, 3.6, 5.6, 0, 0.45, 0xe6e6e4], ['S', 24, 24.7, -0.4, 3.6, 0, 0.4, 0x8a4a32], ['S', 19.8, 24, -0.4, 3.6, 0, 0.05, 0x8a4a32], ...up(4, (k) => [['S', 19.8, 24.2, -0.4, 0.62 - 0.17 * k, 0.05, 0.5 + 0.32 * k, 0xcfc8b8]]),
    ...[[4.05, 4.95], [9.05, 9.75], [13.75, 14.6]].map(([a, z]) => ['S', a, z, -0.4, 5.7, 0, 0.16, 0x3b3a3b]), ['S', 4.95, 13.75, 2.7, 3.45, 0, 0.12, 0xb06a28], ['S', 4.95, 9.05, 5, 5.3, 0.1, 0.5, 0x2a2a2b], ['S', 9.75, 13.75, 5, 5.3, 0.1, 0.5, 0x2a2a2b],
    ...[0.2, 5.6, 11, 16.4, 23.3, 28.4, 34.5].map((u) => ['E', u, u + 0.7, -0.4, 5.4, 0, 0.3, 0xcfc9bf]), ['E', 0, 36.07, 5.1, 5.6, 0, 1, 0x8d9297], ...FANS.map(([u, k]) => cooler('S', u, R0 + RH * k + 0.42, 0.06)),
  ],
  street: [['plane', 'S', 18.6, 3.2, 0.5], ['plane', 'S', 26.2, 3.4, 0.55], ['mulberry', 'S', 8.5, 3, 0.5], ['basket', 'S', 33.4, 1.6]],
  cloths: [['S', -0.1, 4.05, 3.15, 1.4, 0.75, 0x2350a0]],
  boards: [
    ...FANS.map(([u, k]) => fan('S', u, R0 + RH * k + 0.42, 0.06)), ...up(6, (k) => [['S', 15.7, 16.9, 7.2 + 3.1 * k, 7.6 + 3.1 * k, 0.05, 'pair']]),
    ['S', 28.4, 33.1, 6.75, 7.5, 0.58, 'music'], ['S', 22.4, 26, 6.6, 7.7, 0.58, 'city'], ['S', 20.8, 23, 0.9, 3.4, 0.08, 'bills', 0.1], ['S', 0.05, 4, 3.15, 5.2, 0.1, 'sea', 0.3], ['S', -0.1, 4.05, 1.95, 2.35, 1.46, 'cod', 0.2], ['S', 5, 9, 3.5, 4.95, 0.05, 'barred'], ['S', 9.8, 13.7, 3.5, 4.95, 0.05, 'barred'], ['S', 4.95, 13.75, 2.7, 3.45, 0.14, 'planks'],
    ['E', 1.2, 5.4, 0, 3.8, 0.05, 'wall'], ['E', 6.5, 10.8, 0, 3.8, 0.05, 'wall2'], ['E', 12, 16.2, 0, 3.8, 0.05, 'wall'],
  ],
  pictures: {
    fan: FAN, pair: [70, 24, (g, w, h) => { ground(g, w, h, '#ebe3cf'), (g.fillStyle = '#4a4038'), g.fillRect(4, 3, 24, 18), g.fillRect(42, 3, 24, 18); }],
    music: [420, 67, (g, w, h) => { ground(g, w, h, '#8797a8'); [...'ΜΟΥΣΙΚΗΣ'].forEach((c, k) => { says(g, c, 34 + k * 50, 38, 46, 'plain', 46, '#5f6c7a'), says(g, c, 31 + k * 50, 34, 46, 'plain', 46, '#e6e9ec'); }); }],
    city: [250, 76, (g, w, h) => { ground(g, w, h, '#8797a8'), says(g, 'ΔΗΜΟΣ', 62, 22, 100, 'plain', 28, '#e6e9ec'), says(g, 'ΘΕΣΣΑΛΟΝΙΚΗΣ', 122, 55, 230, 'plain', 28, '#e6e9ec'); }],
    bills: [130, 150, (g, w, h) => { ground(g, w, h, '#6b3524'), (g.fillStyle = '#26282a'); for (const [x, y] of [[4, 4], [44, 4], [84, 4], [44, 52], [84, 52], [84, 100]]) { (g.fillStyle = '#26282a'), g.fillRect(x, y, 40, 48), (g.fillStyle = ['#3f7a86', '#d9c9a4', '#a8483c'][(x + y) % 3]), g.fillRect(x + 6, y + 6, 28, 36), (g.fillStyle = '#efe9dc'), g.fillRect(x + 10, y + 12, 18, 4); } }],
    sea: [300, 155, (g, w, h) => { ground(g, w, h, '#e6e9e6'), says(g, 'στο λιμάνι', 106, 34, 170, 'brush', 36, '#3c4a4e'), (g.fillStyle = '#c8343a'), g.beginPath(), g.arc(244, 50, 34, 0, 7), g.fill(), says(g, 'Coca-Cola', 244, 51, 58, 'brush', 17, '#ffffff'), (g.strokeStyle = '#4b9a9c'), (g.lineWidth = 9), g.beginPath(), g.arc(130, 100, 14, 1, 6.6), g.stroke(), g.beginPath(), g.arc(130, 98, 30, 2.4, 6.4), g.stroke(), (g.lineWidth = 6), g.beginPath(), g.moveTo(10, 146), g.quadraticCurveTo(100, 152, 158, 128), g.quadraticCurveTo(190, 146, 292, 140), g.stroke(); }],
    cod: plate(380, 36, '#2350a0', [['ΤΑ ΜΠΑΚΑΛΙΑΡΑΚΙΑ ΣΤΟ ΛΙΜΑΝΙ', 0.55, 'plain', 21, '#eef1f6']]),
    barred: [260, 95, (g, w, h) => { ground(g, w, h, '#262626'), (g.fillStyle = '#6f746e'), g.fillRect(6, 6, w - 12, h - 12), (g.fillStyle = '#8f958e'), g.fillRect(6, 6, 90, 40), (g.fillStyle = '#2a2a2a'); for (let x = 6; x < w; x += 18) g.fillRect(x, 0, 3, h); g.fillRect(0, 44, w, 4); }],
    planks: [500, 40, (g, w, h) => { ground(g, w, h, '#c07a33'), (g.fillStyle = '#9d5f24'); for (const y of [9, 19, 29, 38]) g.fillRect(0, y, w, 1.5); }],
    wall: [210, 190, (g, w, h) => { ground(g, w, h, '#33221f'), (g.fillStyle = '#281a18'), g.fillRect(0, h * 0.7, w, h * 0.3), tags(g, [[20, 70, 46, '#5a5c5a', 2], [90, 140, 40, '#2b2c30', 3]]); }],
    wall2: [210, 190, (g, w, h) => { ground(g, w, h, '#352a27'), (g.fillStyle = '#1f1e1e'), g.fillRect(20, 20, 90, 60), tags(g, [[70, 130, 52, '#43525a', 4], [20, 170, 24, '#5a4147', 2]]); }],
  },
  glows: [['S', 2, 1.6, 3.2, 2.2, 1.8, 1.3], ['S', 22, 1.4, 3, 1.6, 1.4, 1.1], ['S', 29, 1.4, 3.2, 1.8, 1.8, 1.6], ['E', 21, 1.4, 3, 2.3, 1.8, 1.2], ['E', 31, 1.4, 3, 2.3, 1.8, 1.2]],
};

export const PORTRAITS = { '19_26': { 18004: inter, 23599: cross, 23601: gate, 5919: times, 1689: old, 3472: cafe, 30036: music } };
