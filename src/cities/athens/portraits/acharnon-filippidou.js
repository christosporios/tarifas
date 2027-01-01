// Αχαρνών with Φιλιππίδου. Measured on Mapillary 1104053510140655, 1222690094802126, 166282089172267, 184062853960736, 3226451257680986, 664540311302914 and 397698428579863 (April 2022).
// The photos lie one to two metres off the map along Αχαρνών: the fronts are fitted to the walls of the map, not taken over metre by metre.
// The signs of the battery shop and of the house entrance carry surnames; those lines are left as strokes on purpose.
import { BIG, CAFE, DOOR, OFFICE, SMALL, WINDOW, ground, says } from './draw.js';

const AT = [-673, -2084];
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** A picture drawn in centimetres of the wall, so that its sharpness can be changed without touching the drawing. */
const pic = (w, h, ppm, draw) => [Math.round(w * ppm), Math.round(h * ppm), (g) => { g.save(), g.scale(ppm / 100, ppm / 100), draw(g, w * 100, h * 100), g.restore(); }];
const box = (g, x, y, w, h, col) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const glass = (g, x, y, w, h, a = '#46525a', b = '#15191d') => { const f = g.createLinearGradient(x, y, x + w * 0.4, y + h); f.addColorStop(0, a), f.addColorStop(1, b), box(g, x, y, w, h, f); };
const strokes = (g, x, y, w, h, col, seed) => { const r = dice(seed); for (let u = x; u < x + w - h * 0.4; ) { const a = h * (0.35 + 0.4 * r()); box(g, u, y, a, h * 0.16, col), box(g, u, y, h * 0.14, h, col), r() > 0.5 && box(g, u, y + h * 0.84, a, h * 0.16, col), (u += a + h * 0.2); } };
const scrawl = (g, x, y, w, h, col, seed, thick = 4) => { const r = dice(seed); (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = 'round'); for (let u = x; u < x + w; u += h * 0.55) { g.beginPath(), g.moveTo(u, y + h * r()); for (let k = 0; k < 4; k++) g.quadraticCurveTo(u + h * r() * 0.8, y + h * r(), u + h * r() * 0.7, y + h * r()); g.stroke(); } };
const slats = (g, x, y, w, h, col, dark, step = 9) => { box(g, x, y, w, h, col); for (let k = y + 3; k < y + h; k += step) box(g, x, k, w, 3, dark); };
const lattice = (g, x, y, w, h, col, step = 14) => { g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), (g.strokeStyle = col), (g.lineWidth = 2), g.beginPath(); for (let k = -h; k < w; k += step) g.moveTo(x + k, y), g.lineTo(x + k + h, y + h), g.moveTo(x + k + h, y), g.lineTo(x + k, y + h); g.stroke(), g.restore(); };
const goods = (g, x, y, w, h, cols, seed) => { const r = dice(seed); for (let v = y; v < y + h - 8; v += 24) for (let u = x; u < x + w - 8; u += 13) box(g, u, v + 6 * r(), 10, 17, cols[Math.floor(r() * cols.length)]); };
const MIXED = ['#b8433a', '#d8c9a4', '#3f7f86', '#d9a03a', '#55704a', '#c8c8c4'];

const tyres = (g, x, y, w, h) => { glass(g, x, y, w, h, '#2f3230', '#121414'), box(g, x + w * 0.06, y + h * 0.05, w * 0.88, h * 0.55, '#201d18'), says(g, 'ΜΠΑΤΑΡΙΕΣ', x + w / 2, y + h * 0.16, w * 0.8, 'plain', 21, '#f3a51f', 800); (g.fillStyle = '#e79a1c'), g.beginPath(), g.moveTo(x + w * 0.1, y + h * 0.56), g.lineTo(x + w * 0.9, y + h * 0.24), g.lineTo(x + w * 0.66, y + h * 0.56), g.fill(); box(g, x + 6, y + h * 0.64, w - 12, h * 0.3, '#d8b93a'), strokes(g, x + 14, y + h * 0.7, w - 30, 14, '#3a3320', 5), strokes(g, x + 14, y + h * 0.81, w - 40, 14, '#3a3320', 8); };
function battery(g, w, h) {
  ground(g, w, h, '#e6c51d'), box(g, 0, 0, w, 98, '#e8e4da');
  says(g, 'ΜΠΑΤΑΡΙΕΣ', w / 2, 27, w * 0.95, 'plain', 54, '#b3202c', 800), says(g, 'ΑΥΤΟΚΙΝΗΤΩΝ', w / 2, 58, w * 0.72, 'plain', 25, '#b3202c', 800), strokes(g, w * 0.08, 74, w * 0.86, 19, '#25306f', 3);
  glass(g, 30, 112, w - 60, 32), tyres(g, 30, 150, w * 0.5, h - 165), glass(g, w * 0.62, 150, w * 0.29, h - 152), box(g, w * 0.7, 250, 24, 30, '#ecebe4');
}
const tyreSide = (g, w, h) => { ground(g, w, h, '#e6c51d'), glass(g, 20, 20, w - 40, h - 40, '#34362f', '#141513'), box(g, 34, 95, w - 68, h - 150, '#c9b96a'); for (let k = 0; k < 4; k++) strokes(g, 48, 108 + k * 34, w - 100, 20, '#23231c', 11 + k); };
function books(g, w, h) {
  ground(g, w, h, '#837b6f'), box(g, 0, 0, w, 100, '#b8b19f'), says(g, 'ΛΟΓΙΣΤΙΚΟ', w * 0.42, 20, w * 0.6, 'slab', 19, '#3d4657'), says(g, 'ΦΟΡΟΤΕΧΝΙΚΟ', w * 0.5, 47, w * 0.6, 'slab', 19, '#3d4657'), says(g, 'ΓΡΑΦΕΙΟ', w * 0.62, 74, w * 0.5, 'slab', 19, '#3d4657');
  box(g, 28, 112, w - 56, h - 112, '#c0bbae'), box(g, 40, 118, w - 80, h - 122, '#1b2a63'), box(g, 40, 118, w - 80, 50, '#23262b'), lattice(g, 40, 118, w * 0.44, h - 130, 'rgba(205,205,200,.55)', 17), box(g, w * 0.56, 118, 9, h, '#c0bbae');
  for (const y of [178, 212, 240]) strokes(g, 52, y, w * 0.36, 9, y === 212 ? '#d0463c' : '#c9cfe2', y); strokes(g, w * 0.64, 190, w * 0.18, 9, '#c9cfe2', 4), box(g, w * 0.7, 225, 26, 20, '#e6e6e0');
}
const roller = (g, w, h) => { slats(g, 0, 0, w, h, '#85827c', '#5f5c57', 10), box(g, 0, 0, w, 16, '#9c9a94'), scrawl(g, 30, 75, w - 80, 44, '#5b2f45', 5, 4), scrawl(g, 16, 125, w - 60, 62, '#211f22', 9, 8), scrawl(g, 26, 200, w * 0.6, 30, '#5b2f45', 13, 4); };

const TAUPE = 0x9d8f80, SLAB = 0x8d867a;
const batteries = {
  name: 'acharnon-filippidou batteries', at: AT, seed: 29276, levels: 6, gf: 4.3, fh: 3.1, back: 0, first: 1, paint: TAUPE, slab: [0.2, SLAB], worn: 0.45,
  flats: { rail: 'bars', iron: 0x2e2c2a, cloth: false },
  ring: [[-25.7, -12, 0], [-9.3, -11.9, 1], [-10.2, 1.9, 1], [-25.9, 1.7, 0]],
  frames: { W: { wall: 1 }, S: { wall: 2 } },
  storeys: { 1: [[0.3, 'blind'], [4.9, 'flats', { deep: 1.2 }], [8.5, 'blind'], [13.2, 'flats', { deep: 1.2 }], [13.8, 'blind']], 2: [[6, 'flats'], [11, 'blind'], [15.4, 'flats', { deep: 1.2 }], [15.7, 'blind']] },
  plain: [['W', 0, null, -0.8, 4.3, 0, 0x857a6d, 0.4], ['S', 0, null, -0.8, 4.3, 0, 0x877b6e, 0.5]],
  panes: [['W', 7.95, 9.25, 0.1, 2.55, 0.1, DOOR], ['S', 8.2, 9.3, 0, 2.4, 0.05, DOOR],
    ...[0, 1, 2, 3, 4].flatMap((k) => [['W', 5.45, 7.95, 4.3 + 3.1 * k, 7.38 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1], ['S', 7.3, 9.8, 4.3 + 3.1 * k, 7.38 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [
    ['W', 7.1, 9.9, -0.8, 3.1, 0, 0.06, 0xb9b3a6], ['W', 6.55, 7.35, 3.15, 3.75, 0.05, 0.4, 0xc9c7c0], ['W', 4.9, 8.5, 4.1, 4.3, 0, 1.2, SLAB], ['W', 0.35, 4.6, 4.34, 5.25, 1.24, 1.28, 0x1c1c1f],
    ['W', 10.1, 13.3, 3, 3.18, 0, 0.3, 0x8a8780], ['W', 13.35, 13.75, -0.8, 4.05, 0, 0.12, 0x77736b], ['W', 0, 13.7, 19.8, 20, 0, 0.9, SLAB], ['S', 0, 15.7, 19.81, 19.99, 0, 0.9, SLAB], ['S', 10, 10.7, 2.9, 3.4, 0, 0.35, 0xc9c7c0],
  ],
  rails: [['W', 4.9, 8.5, 4.3, 0.95, 1.16, 'bars', 0x2e2c2a], ['W', 0.2, 13.5, 20, 0.9, 0.8, 'bars', 0x8b93a8]],
  cloths: [['W', 0.5, 4.8, 13.4, 1.6, 1.3, 0x1f6b5b], ['W', 8.7, 13.1, 13.4, 1.6, 1.1, 0x1f6b5b], ['W', 0.6, 4.4, 16.5, 1.5, 0.9, 0x23705f], ['W', 8.8, 13.1, 16.5, 1.5, 0.8, 0x23705f], ['S', 0.4, 5.6, 13.4, 1.5, 1.1, 0x4f8f78], ['S', 0.4, 5.6, 16.5, 1.5, 1.1, 0x4f8f78], ['W', 10.2, 13.2, 3.55, 0.5, 0.3, 0xa8662a]],
  boards: [['W', 0.02, 3.77, 0, 3.95, 0.08, 'acf battery', 0.12], ['W', 4, 6.9, 0, 3.9, 0.07, 'acf books'], ['W', 10.1, 13.3, 0, 3, 0.06, 'acf roller'], ['S', 12.7, 15.68, 0, 3.1, 0.07, 'acf tyres', 0.06], ['S', 2, 5.2, 0, 3, 0.06, 'acf roller']],
  pictures: { 'acf battery': pic(3.75, 3.95, 100, battery), 'acf books': pic(2.9, 3.9, 80, books), 'acf roller': pic(3.2, 3, 70, roller), 'acf tyres': pic(2.98, 3.1, 70, tyreSide) },
  street: [['clear', 'W', 14.1, 5.8, 1.5, 'tree'], ['mulberry', 'W', 9.8, 4.2, 1], ['bollard', 'W', 4.4, 4.6], ['bollard', 'W', 7.8, 4.6], ['bollard', 'W', 12, 4.6]],
  glows: [['W', 1.9, 1.2, 2.6, 1.8, 1.8, 0.9]],
};

function travel(g, w, h) {
  const f = g.createLinearGradient(0, 0, 0, 120); f.addColorStop(0, '#a9c9d6'), f.addColorStop(1, '#dfe3d2'); ground(g, w, h, '#d9dedd'), box(g, 0, 0, w, 122, f);
  (g.fillStyle = '#7fa08d'); for (const [x, a, b] of [[40, 9, 62], [84, 16, 40], [130, 7, 74], [180, 20, 44], [236, 8, 66], [285, 14, 50]]) g.beginPath(), g.moveTo(x - a, 118), g.lineTo(x, 118 - b), g.lineTo(x + a, 118), g.fill(); box(g, 0, 104, w, 18, '#6f9a63');
  box(g, 0, 124, w, 54, '#3f84b4'), box(g, 0, 124, w, 7, '#d7e6ee'), (g.fillStyle = '#e8eef0'); for (const x of [55, 262]) g.beginPath(), g.ellipse(x, 154, 38, 5, -0.15, 0, 7), g.fill(); (g.fillStyle = '#c1272d'), g.beginPath(), g.arc(w / 2, 151, 22, 0, 7), g.fill(), (g.strokeStyle = '#fff'), (g.lineWidth = 6), g.beginPath(), g.arc(w / 2, 151, 11, 0.4, 5), g.stroke();
  box(g, 0, 182, 112, h - 182, '#2c4f86'), box(g, 8, 192, 96, 70, '#b8cddb'), box(g, 8, 270, 96, 60, '#4a7fb5'), box(g, 8, 338, 96, 60, '#d7dfe4'), glass(g, 118, 182, 130, h - 182), box(g, 122, 188, 122, 22, '#1a0f12'), strokes(g, 130, 193, 104, 12, '#ff4a3d', 7), goods(g, 125, 226, 50, 170, MIXED, 3), box(g, 254, 182, w - 254, h - 182, '#c6c4bb'), goods(g, 260, 192, w - 272, 200, MIXED, 6);
}
function gasSign(g, w, h) {
  ground(g, w, h, '#ece02a'), box(g, 0, h * 0.72, w, h * 0.28, '#2d2a5c'); for (const x of [58, 104]) box(g, x - 19, 22, 38, 68, '#4a3a86'), box(g, x - 9, 9, 18, 14, '#4a3a86'), box(g, x - 10, 42, 20, 22, '#d5b53a');
  says(g, 'ΠΕΤΡΟΓΚΑΖ', w * 0.57, 37, w * 0.72, 'slab', 68, '#3b2b25', 700), box(g, w * 0.24, 68, w * 0.4, 7, '#c3262b'), says(g, 'EXPRESS', w * 0.82, 74, w * 0.24, 'slab', 25, '#3b2b25'), says(g, 'ΦΙΑΛΕΣ ΥΓΡΑΕΡΙΟΥ - ΣΥΣΚΕΥΕΣ - SERVICE', w * 0.5, h * 0.865, w * 0.9, 'plain', 21, '#eceaf2');
}
const stoves = (g, w, h) => { ground(g, w, h, '#707a83'), glass(g, 10, 8, w - 20, h - 12, '#586058', '#1c1e1c'), box(g, 10, 8, w - 20, 34, '#c79a22'), strokes(g, 30, 17, w * 0.5, 15, '#4a3412', 2); for (let k = 0; k < 4; k++) box(g, 24 + k * 64, h - 104 - 12 * (k % 2), 50, 90, ['#d3d4d0', '#4a4d4f', '#b9bcb9', '#30505f'][k]), box(g, 30 + k * 64, h - 78, 38, 26, '#1b1d1f'); };

const BROWN = 0x9c8776;
const gas = {
  name: 'acharnon-filippidou gas', at: AT, seed: 29286, levels: 6, gf: 4.9, fh: 3.05, back: 0, first: 1, paint: BROWN, slab: [0.2, 0x9a9287], worn: 0.4,
  flats: { rail: 'bars', iron: 0x4a4744, cloth: false },
  ring: [[-35.2, 7.3, 1], [-10.8, 7, 1], [-10.7, 18.9, 1], [-21, 19.2, 2], [-21.1, 16.4, 2], [-26.2, 16.6, 2], [-26.3, 14.6, 2], [-34.9, 14.8, 0]],
  frames: { N: { wall: 0 }, W: { wall: 1 } },
  storeys: { 0: [[1.8, 'blind'], [6.4, 'flats'], [9, 'blind'], [14.5, 'flats'], [17, 'blind'], [24.1, 'flats'], [24.4, 'blind']], 1: [[0.3, 'blind'], [3.7, 'flats'], [6.9, 'blind'], [11.2, 'flats'], [11.84, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.9, 0, 0x8b7a6b, 0.45], ['W', 0, null, -0.8, 4.9, 0, 0x7d8388]],
  panes: [['N', 1.4, 3.6, 0.6, 2.8, 0.05, BIG, SMALL], ['N', 7.2, 8.4, 0, 2.5, 0.05, DOOR], ...[0, 1, 2, 3, 4].flatMap((k) => [['W', 4.05, 6.55, 4.9 + 3.05 * k, 7.93 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['N', 6.5, 8.9, 4.9 + 3.05 * k, 7.93 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['W', 3.45, 11.3, 2.98, 3.14, 0, 0.16, 0x8f8a80], ['W', 0, 11.84, 20.15, 20.4, 0, 0.9, 0x9a9287], ['N', 0, 24.4, 20.16, 20.39, 0, 0.9, 0x9a9287], ['N', 0, 1.1, -0.8, 3, 0, 0.05, 0x7d8388]],
  rails: [['W', 0.1, 11.7, 20.4, 0.9, 0.8, 'bars', 0x7f8ba0]],
  cloths: [['W', 0.5, 3.5, 19.95, 1.4, 0.5, 0x2a6a55], ['W', 7.1, 11, 19.95, 1.4, 0.5, 0x2a6a55], ['W', 0.5, 3.5, 16.9, 1.3, 0.4, 0x30584c]],
  boards: [['W', 0.02, 3.38, 0, 4.5, 0.1, 'acf travel', 0.25], ['W', 3.55, 11, 3.2, 4.45, 0.12, 'acf gas', 0.35], ['W', 4, 6.9, 0, 2.9, 0.06, 'acf stoves', 0.12], ['W', 7.7, 10.6, 0, 2.9, 0.06, 'acf stoves', 0.12]],
  pictures: { 'acf travel': pic(3.36, 4.5, 80, travel), 'acf gas': pic(7.45, 1.25, 92, gasSign), 'acf stoves': pic(2.9, 2.9, 70, stoves) },
  street: [['clear', 'W', 6.4, 5.7, 1.5, 'tree'], ['mulberry', 'W', 5.6, 4.2, 1.1], ['bollard', 'W', 9.6, 4.6]],
  glows: [['W', 1.8, 1.2, 2.6, 1.8, 1.9, 1.2], ['W', 7.3, 1.2, 4, 1.8, 2, 0.8]],
};

function flight(g, w, h) {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#5f86bd'), f.addColorStop(1, '#c7c3bd'), ground(g, w, h, f);
  box(g, 0, h * 0.8, w, h * 0.2, '#8d7f70'), (g.fillStyle = '#6d5a50'); for (const [x, a, b] of [[120, 14, 60], [175, 8, 88], [215, 20, 46], [262, 11, 70]]) g.fillRect(x - a, h * 0.84 - b, 2 * a, b), g.beginPath(), g.moveTo(x - a, h * 0.84 - b), g.lineTo(x, h * 0.84 - b - 22), g.lineTo(x + a, h * 0.84 - b), g.fill();
  (g.strokeStyle = '#23407c'), (g.lineWidth = 9), g.beginPath(), g.arc(48, 52, 25, 3, 6.6), g.stroke(), box(g, 34, 52, 9, 46, '#23407c'); (g.fillStyle = '#f0f2f4'), g.beginPath(), g.ellipse(76, h * 0.74, 60, 13, -0.12, 0, 7), g.fill(); strokes(g, 140, 24, 130, 12, '#f0f2f4', 9), strokes(g, 160, 44, 90, 11, '#f0f2f4', 4);
}
const agency = (g, w, h) => { ground(g, w, h, '#d5d8d8'), glass(g, 12, 34, w - 24, h - 40, '#6f8da5', '#1c2630'), box(g, 0, 0, w, 28, '#2b5f9e'), strokes(g, 14, 8, w * 0.6, 13, '#e9eef2', 6), box(g, 12, h - 84, w - 24, 78, '#3d9aa8'), box(g, w * 0.78, 50, 42, 56, '#e8d532'), (g.fillStyle = '#eef2f3'), g.beginPath(), g.ellipse(w * 0.4, 100, 44, 6, -0.3, 0, 7), g.fill(), box(g, w * 0.5, 34, 7, h, '#e3e4e1'); };
const mini = (g, w, h) => { ground(g, w, h, '#3a3a38'), goods(g, 10, 30, w - 20, h - 90, MIXED, 21), glass(g, w * 0.3, 30, w * 0.28, h - 30, '#25282a', '#0c0d0e'), box(g, 12, 6, w - 24, 20, '#101430'), strokes(g, 22, 10, w * 0.5, 11, '#4a6cff', 3), goods(g, 6, h - 58, w - 12, 54, ['#d9a03a', '#b8433a', '#55704a'], 8), (g.fillStyle = '#c23a6e'), g.beginPath(), g.arc(w - 18, h * 0.5, 17, 0, 7), g.fill(); };
const paned = (g, w, h) => { ground(g, w, h, '#4d4a45'), box(g, 0, 0, w, 60, '#2c2b2a'), lattice(g, 0, 0, w, 60, '#77736b', 13), box(g, 8, 68, w - 16, h - 72, '#b9b9ae'); for (let x = 8; x < w; x += (w - 16) / 4) box(g, x - 3, 64, 6, h, '#6d6a62'); const r = dice(4); for (let k = 0; k < 26; k++) box(g, 14 + (w - 50) * r(), 76 + (h - 120) * r(), 24, 30, ['#d3d3c8', '#a5a79e', '#c4bfa9'][k % 3]); };
const taxShutter = (g, w, h) => { ground(g, w, h, '#8a7758'), lattice(g, 0, 0, w, h, '#3a3027', 12), box(g, w * 0.32, 0, 9, h, '#4d4439'), strokes(g, w * 0.44, h * 0.36, w * 0.42, 12, '#7c2f2a', 6), strokes(g, w * 0.4, h * 0.46, w * 0.5, 12, '#7c2f2a', 9); };
const shopSign = (g, w, h) => { ground(g, w, h, '#c3beb4'), says(g, 'ΝΕΩΤΕΡΙΣΜΟΙ', w * 0.5, 17, w * 0.85, 'slab', 27, '#8d3a38'), says(g, 'ΨΙΛΙΚΑ - ΤΣΙΓΑΡΑ', w * 0.5, 43, w * 0.9, 'plain', 25, '#2c3f86', 800); };
const taxSign = (g, w, h) => { ground(g, w, h, '#bdbab2'); ['TAX SERVICES', 'CUSTOMER SERVICE', 'ACCOUNTING'].forEach((t, k) => says(g, t, w * 0.25, 11 + 19 * k, w * 0.44, 'plain', 16, '#3f5675')), ['ΦΟΡΟΛΟΓΙΚΑ', 'ΕΞΥΠΗΡΕΤΗΣΗ ΠΕΛΑΤΩΝ', 'ΛΟΓΙΣΤΙΚΑ'].forEach((t, k) => says(g, t, w * 0.75, 11 + 19 * k, w * 0.46, 'plain', 16, '#a83a34')); };

const SAND = 0xb0a390, EDGE = 0xa89d8b;
const wing = {
  name: 'acharnon-filippidou agency', at: AT, seed: 13666, levels: 6, gf: 4.9, fh: 3.1, back: 1, first: 1, paint: SAND, slab: [0.24, EDGE], worn: 0.3,
  flats: { rail: 'bars', iron: 0xb9b6ae, cloth: false },
  ring: [[25.9, 1.1, 0], [25.9, 11.7, 2], [21.1, 11.8, 2], [21, 16.8, 0], [7.5, 17.1, 1], [7.8, 0.9, 1]],
  frames: { E: { wall: 4 }, N: { wall: 5 } },
  storeys: { 4: [[3.2, 'flats', { deep: 1.3 }], [5.3, 'blind'], [11.8, 'flats', { deep: 1.3 }], [16.2, 'blind']], 5: [[3.6, 'blind'], [9.6, 'flats', { deep: 1.3 }], [12.3, 'blind'], [18.14, 'flats', { deep: 1.3 }]] },
  plain: [['E', 0, null, -0.8, 4.9, 0, 0x7d766b, 0.3], ['N', 0, null, -0.8, 4.9, 0, 0xab9470, 0.35]],
  panes: [['E', 6.5, 8.3, 0, 2.5, 0.05, DOOR], ['N', 7.7, 9.3, 3.1, 4.4, 0.05, BIG, OFFICE, 3], ['N', 10, 11.6, 3.1, 4.4, 0.05, BIG, OFFICE, 3],
    ...[0, 1, 2, 3].flatMap((k) => [['E', 3.15, 5.35, 4.9 + 3.1 * k, 7.98 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1], ['E', 12.5, 15, 4.9 + 3.1 * k, 7.98 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1], ['N', 9.75, 12.2, 4.9 + 3.1 * k, 7.98 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [
    ['E', 3.2, 5.3, 4.66, 4.9, 0, 1.3, EDGE], ['E', 11.8, 16.2, 4.66, 4.9, 0, 1.3, EDGE], ['N', 9.6, 12.3, 4.66, 4.9, 0, 1.3, EDGE],
    ['E', 0, 0.22, -0.8, 4.66, 0, 0.12, 0xd8d5cc], ['N', 17.9, 18.14, -0.8, 4.66, 0, 0.12, 0xd8d5cc], ['N', 14.95, 15.2, -0.8, 4.66, 0, 0.12, 0xb59b72], ['N', 11.95, 12.2, -0.8, 4.66, 0, 0.12, 0xb59b72], ['N', 9.5, 9.75, -0.8, 4.66, 0, 0.12, 0xb59b72], ['N', 7.2, 7.45, -0.8, 4.66, 0, 0.12, 0xb59b72],
    ['E', 2.75, 3.45, 3.5, 4.1, 0, 0.4, 0xc9c7c0], ['E', 5.45, 6.15, 3.7, 4.3, 0, 0.4, 0xc9c7c0], ['E', 5.85, 6.15, -0.8, 4.6, 0, 0.14, 0x9a9488], ['E', 8.75, 9.2, -0.8, 4.6, 0, 0.14, 0x9a9488], ['E', 12.3, 12.6, -0.8, 3.2, 0, 0.14, 0x9a9488],
  ],
  rails: [['E', 3.2, 5.3, 4.9, 0.95, 1.26, 'bars', 0xb9b6ae], ['E', 11.8, 16.1, 4.9, 0.95, 1.26, 'bars', 0xb9b6ae], ['N', 9.6, 12.3, 4.9, 0.95, 1.26, 'bars', 0xb9b6ae]],
  cloths: [['E', 0.2, 3, 2.75, 1, 0.35, 0xd6d3ca], ['E', 3.4, 5.7, 2.75, 0.9, 0.3, 0x8d918f], ['E', 9.3, 16.1, 3.25, 1.1, 0.4, 0x8f918c], ['E', 5.5, 11.6, 10.85, 1.7, 0.9, 0xb9bab2], ['E', 0.2, 3, 7.75, 1.6, 0.7, 0xc3beb1], ['E', 0.2, 3, 13.95, 1.6, 0.8, 0x4fa3bd], ['N', 3.8, 9.4, 7.75, 1.5, 0.8, 0x35506e], ['N', 3.8, 9.4, 10.85, 1.5, 1, 0x2f5f96], ['N', 3.8, 9.4, 13.95, 1.5, 1, 0x2f5f96], ['E', 12.4, 15.6, 7.75, 1.2, 0.5, 0x8296a0]],
  boards: [['E', 0.24, 2.7, 2.85, 4.5, 0.07, 'acf flight', 0.15], ['N', 15.22, 17.88, 2.85, 4.6, 0.07, 'acf flight', 0.15], ['N', 12.22, 14.93, 2.85, 4.6, 0.07, 'acf flight', 0.15], ['E', 0.24, 3, 0, 2.7, 0.06, 'acf agency', 0.25], ['N', 15.22, 17.88, 0, 2.8, 0.06, 'acf agency', 0.25], ['N', 12.22, 14.93, 0, 2.8, 0.06, 'acf agency', 0.25],
    ['E', 3.35, 5.8, 0, 2.65, 0.06, 'acf mini', 0.35], ['E', 3.6, 5.4, 3, 4.4, 0.05, 'acf bars'], ['E', 6.2, 8.7, 2.9, 4.4, 0.05, 'acf bars'], ['E', 9.3, 12.2, 0, 2.95, 0.06, 'acf paned'], ['E', 12.7, 16, 0, 2.95, 0.06, 'acf tax'], ['E', 9.3, 12.5, 3.35, 3.95, 0.12, 'acf shopsign'], ['E', 12.55, 16.15, 3.35, 3.95, 0.12, 'acf taxsign'], ['N', 7.5, 9.45, 0, 2.95, 0.06, 'acf gate'], ['N', 9.8, 11.9, 0, 2.95, 0.06, 'acf gate'], ['N', 3.4, 6.4, 0, 2.95, 0.06, 'acf gate']],
  pictures: { 'acf flight': pic(2.9, 1.7, 90, flight), 'acf agency': pic(2.8, 2.75, 70, agency), 'acf mini': pic(2.45, 2.65, 80, mini), 'acf paned': pic(2.9, 2.95, 60, paned), 'acf tax': pic(3.3, 2.95, 60, taxShutter), 'acf shopsign': pic(3.2, 0.6, 100, shopSign), 'acf taxsign': pic(3.6, 0.6, 110, taxSign), 'acf bars': pic(2, 1.4, 50, (g, w, h) => { ground(g, w, h, '#2b2a29'), lattice(g, 0, 0, w, h, '#8a8378', 16); }), 'acf gate': pic(2.2, 2.95, 45, (g, w, h) => { slats(g, 0, 0, w, h, '#68665f', '#504e49', 12); }) },
  street: [['clear', 'E', 12.2, 4, 1.5, 'tree'], ['mulberry', 'E', 4.3, 3.4, 0.75], ['mulberry', 'E', 10.4, 3.4, 1], ['bollard', 'E', 7.4, 3.8], ['bollard', 'E', 13.6, 3.8]],
  glows: [['E', 1.6, 1.2, 2.4, 1.8, 1.9, 1.2], ['E', 4.6, 1.2, 2.2, 1.6, 1.9, 1.4], ['N', 15, 1.2, 4.6, 1.8, 1.9, 1]],
};

function slavSign(g, w, h) {
  ground(g, w, h, '#6d8294'); const red = '#a92b30';
  says(g, 'СЛОВ’ЯНКА', w * 0.6, 88, w * 0.52, 'slab', 66, red, 800), says(g, 'ПРОДУКТИ', w * 0.6, 156, w * 0.32, 'plain', 38, '#ddd9d6', 800);
  box(g, w - 52, 6, 40, h - 50, '#e4dfd8'); for (let y = 12; y < h - 60; y += 22) for (const [a, b] of [[0, 0], [7, 7], [-7, 7], [0, 14]]) box(g, w - 36 + a, y + b, 7, 7, red);
  box(g, 0, h - 38, w - 16, 34, red), says(g, 'MINI МАРКЕТ', w * 0.3, h - 20, w * 0.3, 'plain', 28, '#f0ebe6', 800), says(g, 'ΑΧΑΡΝΩΝ 94', w * 0.78, h - 20, w * 0.24, 'plain', 22, '#f0ebe6');
}
const slavShop = (g, w, h) => { ground(g, w, h, '#566a7c'); for (const [x, a] of [[14, 270], [380, 240]]) glass(g, x, 6, a, h - 20, '#39424a', '#14181b'), goods(g, x + 6, h - 100, a - 12, 84, ['#c23a30', '#e4c25a', '#d9d3c4', '#8f2f2a', '#d98a3a'], x + 3); glass(g, 294, 6, 76, h - 6, '#23282c', '#0b0d0e'), scrawl(g, w - 22, 40, 14, 100, '#1d2023', 4, 3); };
function outlet(g, w, h) {
  ground(g, w, h, '#8e8a83'), box(g, 0, 105, w, 72, '#26221f'), says(g, 'B1 OUTLET', w * 0.5, 143, w * 0.4, 'plain', 48, '#cfcac3', 700), box(g, 0, 178, w, h - 178, '#17171a');
  const r = dice(12); for (let k = 0; k < 26; k++) box(g, 14 + k * 22, 200 + 10 * r(), 17, 70 + 40 * r(), ['#c98c2e', '#d9d5cc', '#3c5570', '#5c2f36', '#8fa3ad', '#2c2c30'][Math.floor(r() * 6)]); for (let k = 0; k < 5; k++) box(g, 200 + k * 66, 300, 28, 80, ['#caa8a2', '#48628f', '#d8d4cc', '#9a4a5c', '#33363c'][k]);
}
function entrance(g, w, h) {
  ground(g, w, h, '#4a4843'), glass(g, 10, 6, w * 0.6, 86, '#33383a', '#17191a'), box(g, 6, 98, w * 0.64, 52, '#c7c2ae'), says(g, 'New Xenia', w * 0.33, 126, w * 0.55, 'brush', 42, '#6b7a35'), box(g, w * 0.68, 98, w * 0.31, 74, '#a4423a'), box(g, w * 0.72, 112, w * 0.23, 40, '#5e8f7c');
  glass(g, 10, 156, w * 0.62, h - 156, '#565c5b', '#1d1f1f'), strokes(g, 24, 172, 100, 14, '#b9b5a8', 6), says(g, '94', w * 0.52, 180, 40, 'plain', 22, '#c9c5b8'); for (let k = 0; k < 4; k++) box(g, 10 + k * w * 0.205, 156, 6, h, '#8f8c84'); box(g, w * 0.68, 180, w * 0.3, h - 180, '#8c7358'), box(g, w * 0.73, 215, w * 0.18, 60, '#cfd0c8');
}
const tags = (g, w, h) => { ground(g, w, h, '#a5824f'), box(g, 0, 0, w, h * 0.35, '#8d7350'), scrawl(g, 20, h * 0.42, w * 0.7, 46, '#33291f', 6, 5), scrawl(g, 10, h * 0.58, w - 60, 80, '#2a2422', 17, 9), scrawl(g, 60, h * 0.5, w * 0.5, 30, '#8f3a2c', 23, 4); };
const posters = (g, w, h) => { ground(g, w, h, '#8f989b'), box(g, 8, 110, w - 20, 76, '#3f7fb5'), box(g, 14, 118, w - 34, 30, '#dcdedb'), box(g, 20, 40, 22, 28, '#e6e5e0'), scrawl(g, 8, 210, w - 26, 46, '#2b2c2e', 5, 3), scrawl(g, 6, 280, w - 26, 40, '#e9e9e6', 15, 3); };

const CREAM = 0xe4e0d4, HONEY = 0xb09468, BLUE = 0x6d8294, F = 3.1, G = 5.6;
const floors5 = [0, 1, 2, 3, 4];
const offices = {
  name: 'acharnon-filippidou offices', at: AT, seed: 15707, levels: 6, gf: G, fh: F, back: 0, first: 9, paint: CREAM, slab: [0.2, CREAM],
  ring: [[27.4, -29.9, 2], [27.3, -17.6, 2], [32.3, -17.5, 2], [32.2, -5.8, 1], [14.4, -5.9, 1], [14.4, -9.5, 1], [10.1, -9.5, 1], [10.2, -30, 0]],
  frames: { S: { wall: 3 }, C: { wall: 4 }, K: { wall: 5 }, W: { wall: 6 }, A: { wall: 6, from: [0, -4.3], to: [24.08, -4.3] }, end: { wall: 6, from: [2.2, 0], to: [2.2, -4.3] } },
  storeys: { 3: [[17.88, 'blind']], 4: [[3.62, 'blind']], 5: [[4.28, 'blind']], 6: [[20.48, 'blind']] },
  plain: [['S', 0, null, -0.8, G, 0, BLUE, 0.2], ['A', 2.2, 17.5, -0.8, G, 0, 0x7f7a70], ['A', 17.5, null, -0.8, G, 0, BLUE], ['W', 0, 2.2, -0.8, G, 0, 0x8b8a84], ['end', 0, null, -0.8, G, 0, HONEY]],
  panes: [
    ...floors5.flatMap((k) => [['W', 2.5, 20.2, G + 0.55 + F * k, G + 2.65 + F * k, 0.04, BIG, OFFICE, 16, k + 1], ['C', 0.8, 2.9, G + 0.75 + F * k, G + 2.5 + F * k, 0.04, BIG, OFFICE, 2, k + 1], ['S', 5.2, 8.6, G + 0.75 + F * k, G + 2.5 + F * k, 0.04, BIG, OFFICE, 3, k + 1], ['S', 11.2, 14.6, G + 0.75 + F * k, G + 2.5 + F * k, 0.04, BIG, OFFICE, 3, k + 1]]),
    ['W', 0.35, 1.7, 0, 2.6, 0.05, DOOR],
  ],
  boxes: [
    ...floors5.flatMap((k) => Array.from({ length: 9 }, (_, n) => ['W', 2.46 + n * 2.2125, 2.54 + n * 2.2125, G + 0.5 + F * k, G + 2.7 + F * k, 0.02, 0.22, 0xe8e4d8])),
    ...floors5.map((k) => ['W', 2.3, 20.48, G + 0.3 + F * k, G + 0.5 + F * k, 0, 0.2, 0xefece2]),
    ['W', 0, 20.48, G + 5 * F, G + 5 * F + 1, -0.25, 0.02, CREAM], ['K', 0, 4.28, G + 5 * F, G + 5 * F + 0.98, -0.25, 0.02, CREAM], ['C', 0, 3.6, G + 5 * F, G + 5 * F + 0.96, -0.25, 0.02, CREAM], ['S', 0, 17.88, G + 5 * F, G + 5 * F + 0.94, -0.25, 0.02, CREAM],
    ...[2.2, 8, 14, 19.75].map((u) => ['W', u, u + 0.72, -0.8, G, -0.72, 0, HONEY]), ['W', 2.93, 19.74, G - 0.35, G, -0.3, 0, 0x9c9688],
    ['W', 0.2, 1.9, 2.75, 2.95, 0, 0.12, 0xa19e96], ['W', 8.75, 9.25, 0, 1.95, -0.55, -0.1, 0xd1a51d],
    ['S', 0.5, 1.25, 3.5, 4.1, 0, 0.4, 0xc4c3bc], ['S', 5.4, 9, -0.6, 3, 0, 0.04, 0x5c7083],
  ],
  floors: [['W', [[2.2, 0], [20.48, 0], [20.48, -4.3], [2.2, -4.3]], G - 0.02, false, 0x8f897d]],
  cloths: [['A', 17.7, 23.8, 2.75, 1.3, 0.5, 0x8c9092]],
  boards: [['A', 17.6, 24.02, 2.85, 5.5, 0.08, 'acf slav', 0.15], ['A', 17.6, 24.02, 0, 2.5, 0.06, 'acf slavshop', 0.25], ['A', 5.2, 11.2, 0, 4.2, 0.06, 'acf outlet', 0.2], ['A', 11.4, 16.6, 0, 4.4, 0.06, 'acf entrance', 0.1], ['end', 0.75, 4.25, 0, 3.6, 0.05, 'acf tags'], ['W', 0.1, 2.1, 3.1, 5, 0.05, 'acf brick'], ['W', 15.2, 20.2, G + F - 0.32, G + F + 0.22, 0.03, 'acf letters'], ['W', 15.2, 20.2, G + 2 * F - 0.32, G + 2 * F + 0.22, 0.03, 'acf letters'], ['W', 19.77, 20.45, 0, 3.4, 0.03, 'acf posters'], ['K', 0.03, 0.69, 0, 3.4, 0.03, 'acf posters']],
  pictures: { 'acf slav': pic(6.42, 2.65, 95, slavSign), 'acf slavshop': pic(6.42, 2.5, 65, slavShop), 'acf outlet': pic(6, 4.2, 60, outlet), 'acf entrance': pic(4, 4.4, 60, entrance), 'acf tags': pic(3.5, 3.6, 50, tags), 'acf letters': pic(5, 0.54, 50, (g, w, h) => { ground(g, w, h, '#e4e0d4'), strokes(g, 14, 14, w - 28, 27, '#3c5fa8', 19); }), 'acf posters': pic(0.68, 3.4, 70, posters), 'acf brick': pic(2, 1.9, 60, (g, w, h) => { ground(g, w, h, '#26282a'); for (let y = 0, n = 0; y < h; y += 16, n++) for (let x = -12 * (n % 2); x < w; x += 24) box(g, x, y, 18, 6, '#b9b7ae'), box(g, x + 6, y, 6, 15, '#b9b7ae'); }) },
  street: [['clear', 'W', 18.7, 5, 1.5, 'tree'], ['mulberry', 'W', 5.8, 3.6, 1.1], ['mulberry', 'W', 16.6, 3.6, 1.15], ['bollard', 'W', 2, 4], ['bollard', 'W', 13.2, 4], ['bollard', 'W', 19.6, 4], ['bollard', 'W', 21.4, 3.6]],
  glows: [['A', 20.8, 1.3, 5, 2, 1.9, 1.2], ['A', 8.2, 1.3, 4.6, 2, 2, 1.1]],
};

function ekoBand(g, w, h) { ground(g, w, h, '#e2e2de'), (g.fillStyle = '#c4202c'), g.beginPath(), g.moveTo(w * 0.5, 0), g.lineTo(w, 0), g.lineTo(w, h), g.lineTo(w * 0.46, h), g.fill(), says(g, 'EKO', w * 0.17, h * 0.53, w * 0.22, 'plain', h * 0.82, '#1f3f83', 800); }
function garage(g, w, h) {
  ground(g, w, h, '#5f605e'), box(g, 0, 0, w, 74, '#262728'), says(g, 'parking', w * 0.12, 36, 110, 'plain', 28, '#8f908e', 400), says(g, 'car wash', w * 0.72, 36, 130, 'plain', 28, '#8f908e', 400), (g.strokeStyle = '#8f908e'), (g.lineWidth = 3), g.beginPath(), g.arc(w * 0.59, 36, 20, 0, 7), g.stroke();
  for (let x = 0; x < w; x += w / 7) box(g, x, 74, 4, h, '#3f403f'), box(g, x + w / 14, 74, w / 14, h, 'rgba(255,255,255,.05)'); scrawl(g, w * 0.3, h * 0.55, w * 0.5, 46, '#2a2a2b', 31, 4);
}
const totem = (g, w, h) => { ground(g, w, h, '#dfe0de'), says(g, 'EKO', w / 2, 27, w * 0.6, 'plain', 46, '#1f3f83', 800), box(g, 16, 54, w - 32, 26, '#55585b'), says(g, 'parking', w / 2, 67, w * 0.6, 'plain', 22, '#dfe0de', 400), box(g, 0, 92, w, 78, '#26211f'), says(g, '24', w / 2, 118, w * 0.5, 'plain', 48, '#e0a52c', 800), says(g, 'Hours', w / 2, 152, w * 0.6, 'plain', 24, '#cdd3dc', 700); };

const PINK = 0xb8276b, TOP = 4.7;
const garageHouse = {
  name: 'acharnon-filippidou garage', at: AT, seed: 29275, levels: 7, gf: TOP, fh: 3.15, back: 1, first: 1, paint: 0x9d9285, slab: [0.24, 0xb3aea3], worn: 0.25,
  flats: { rail: 'bars', iron: 0x9a9c9b, cloth: false },
  // The map draws the pink two-storey house beside it as one with this one: the ring ends at the party wall, and the pink house is a box beyond it.
  ring: [[-25.7, -12, 0], [-25.6, -20.5, 2], [-9.25, -20.4, 1], [-9.3, -11.9, 0]],
  frames: { W: { wall: 2 }, T: { wall: 2, from: [9.4, 0.7], to: [9.4, 2.6] }, Z: { wall: 2, from: [9.4, 2.6], to: [9.4, 0.7] } },
  storeys: { 2: [[7.5, 'flats', { deep: 1.2 }], [8.5, 'blind']] },
  plain: [['W', 0, null, -0.8, TOP, 0, 0x5a5b59]],
  panes: [['W', 8.95, 9.95, 0, 2.5, 0.06, DOOR], ['W', 9.2, 10.4, 4.7, 6.2, 0.05, BIG, SMALL], ['W', 10.3, 11.2, 0.8, 2.6, 0.06, BIG, CAFE]],
  boxes: [['W', 8.52, 11.24, -0.8, 7.4, -12, 0.02, PINK], ['W', 8.52, 11.24, 7.4, 7.6, -12, 0.2, 0xa8537c], ['W', 8.75, 10.6, 3, 3.16, 0, 0.7, 0xa8a49b], ['W', 0, 7.9, 4, 4.66, 0, 1.3, 0xdcdcd8], ['W', 9.2, 9.38, -0.5, 6.2, 1.5, 1.8, 0xd5d6d4], ['W', 9.3, 9.38, 3.4, 5.1, 0.7, 2.6, 0xdfe0de]],
  cloths: [['W', 0.2, 7.3, 10.65, 1.5, 0.4, 0xa9742c], ['W', 0.2, 3.8, 13.8, 1.6, 1.1, 0xb07a30], ['W', 4, 7.3, 13.8, 1.6, 1.3, 0xb07a30], ['W', 0.2, 7.3, 16.95, 1.5, 0.5, 0x9b9a95], ['W', 0.2, 7.3, 20.1, 1.5, 0.5, 0x9b8f8a]],
  boards: [['W', 0, 7.9, 4.01, 4.65, 1.33, 'acf eko', 0.25], ['W', 0.1, 7.9, 0, 3.95, 0.06, 'acf garage'], ['T', 0, 1.9, 3.4, 5.1, 0.13, 'acf totem', 0.2], ['Z', 0, 1.9, 3.4, 5.1, 0.13, 'acf totem', 0.2]],
  pictures: { 'acf eko': pic(7.9, 0.64, 80, ekoBand), 'acf garage': pic(7.8, 3.95, 55, garage), 'acf totem': pic(1.9, 1.7, 90, totem) },
  street: [['clear', 'W', 0, 5.8, 1.5, 'tree'], ['clear', 'W', 2, 4.9, 2.4, 'stuff']],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '15_18': { 29276: batteries, 29286: gas, 13666: wing, 15707: offices, 29275: garageHouse } };
