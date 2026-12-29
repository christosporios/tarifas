// Σταδίου with Δραγατσανίου. Measured on Mapillary 1823741441613870, 25329028306746166 and 1922918201591192 (December 2025), 5173440476112611 and 1443440896141252 (August 2022), 693474641799648 (April 2022), 1242307053289983 and 4126528397609401.
import { BIG, CAFE, DOOR, OFFICE, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-282, -506];
const steps = (n, f) => Array.from({ length: n }, (_, k) => f(k));

const LIME = 0xc6c1b5, YELLOW = 0xd8c598, TRIM = 0xd3cab6, MARBLE = 0x9a9d9f;
const course = (g, w, h, every) => { ground(g, w, h, '#c6c1b5'); (g.fillStyle = '#a09b8f'); for (let y = 0; y < h; y += every) g.fillRect(0, y, w, 3); };
function arch(g, w, h) {
  course(g, w, h, h / 7); const r = w * 0.36, x = w / 2;
  const hole = (a, col) => { (g.fillStyle = col), g.beginPath(), g.moveTo(x - r - a, h), g.lineTo(x - r - a, r + h * 0.1), g.arc(x, r + h * 0.1, r + a, Math.PI, 0), g.lineTo(x + r + a, h), g.fill(); };
  hole(w * 0.09, '#d9d4c8'), hole(0, '#20262a'); (g.strokeStyle = '#4c5355'), (g.lineWidth = 3), g.beginPath();
  for (let k = 1; k < 6; k++) g.moveTo(x - r + (2 * r * k) / 6, h * 0.17), g.lineTo(x - r + (2 * r * k) / 6, h); for (let y = h * 0.4; y < h; y += h * 0.13) g.moveTo(x - r, y), g.lineTo(x + r, y); g.stroke();
  (g.fillStyle = '#b5afa2'), g.fillRect(x - w * 0.06, 0, w * 0.12, h * 0.1);
}
function portal(g, w, h) {
  ground(g, w, h, '#cfcbc0'); const x = w / 2, r = w * 0.31, top = h * 0.32;
  const hole = (a, col) => { (g.fillStyle = col), g.beginPath(), g.moveTo(x - r - a, h), g.lineTo(x - r - a, top), g.arc(x, top, r + a, Math.PI, 0), g.lineTo(x + r + a, h), g.fill(); };
  hole(w * 0.13, '#aaa598'), hole(w * 0.07, '#dedad0'), hole(0, '#4f5750');
  (g.fillStyle = '#2b302d'), g.beginPath(), g.arc(x, top, r * 0.85, Math.PI, 0), g.fill(), (g.strokeStyle = '#8b8f84'), (g.lineWidth = 4), g.beginPath(); for (let k = 1; k < 6; k++) g.moveTo(x, top), g.lineTo(x - Math.cos((k * Math.PI) / 6) * r * 0.85, top - Math.sin((k * Math.PI) / 6) * r * 0.85); g.stroke();
  (g.fillStyle = '#cfcbc0'), g.fillRect(x - r, top, r * 2, h * 0.035), (g.fillStyle = '#0f1112'), g.fillRect(x - r * 0.55, h * 0.4, r * 1.1, h * 0.6);
}
function balusters(g, w, h) { ground(g, w, h, '#d3cab6'); (g.fillStyle = '#827b6c'); for (let x = 8; x < w - 6; x += 14) g.fillRect(x, h * 0.24, 6, h * 0.56); }
function ethniki(g, w, h) {
  ground(g, w, h, '#ddd6c6'); says(g, 'ΕΘΝΙΚΗ', w * 0.21, h * 0.54, w * 0.38, 'plain', h * 0.66, '#23282c'), says(g, 'ΤΡΑΠΕΖΑ', w * 0.77, h * 0.54, w * 0.43, 'plain', h * 0.66, '#23282c');
  (g.fillStyle = '#1787a5'), g.beginPath(), g.ellipse(w * 0.475, h * 0.52, w * 0.055, h * 0.33, 0, 0, 7), g.fill(), (g.fillStyle = '#bfe0e6'), g.fillRect(w * 0.435, h * 0.48, w * 0.08, h * 0.07);
}
const lone = [1.3, 13.4, 26.4, 38.2, 43], pairs = [[6.1, 8.6], [30.9, 33.4]], columns = [3.4, 11, 16.1, 24, 28.7, 35.8, 40.7];
const upper = [...lone, ...pairs.flat(), 18.1, 19.9, 21.7];
const balconies = [...lone.map((u) => [u - 1.2, u + 1.2]), ...pairs.map(([a, b]) => [a - 1.1, b + 1.1]), [17, 22.8]];
const bank = {
  name: 'stadiou-dragatsaniou ethniki', at: AT, seed: 11281, levels: 4, gf: 7.2, fh: 5.8, back: 0, first: 9, paint: YELLOW, slab: [0.2, TRIM],
  // A point in the middle of the long front: the tests want every part of a house within twenty metres of a corner of it.
  ring: [[-16.6, -42, 2], [10.4, -59.8, 2], [12.2, -57.2, 2], [14.6, -58.8, 2], [35.7, -27.4, 2], [30.3, -23.7, 2], [32.2, -20.9, 0], [7.7, -4.5, 1], [-4.45, -23.25, 1]],
  frames: { N: { wall: 8, from: [0, 0], to: [44.68, 0] } }, storeys: { 7: [[22.34, 'blind']], 8: [[22.34, 'blind']] },
  plain: [['N', 0, null, -0.8, 7.2, 0, LIME]],
  panes: [
    ...[[8, 11.1], [14.9, 17.9], [19.9, 22.6]].flatMap(([a, b], k) => upper.map((u) => ['N', u - 0.7, u + 0.7, a, b, 0.05, BIG, OFFICE, 1, k + 1])),
    ['N', 42.7, 44.2, 0, 3.7, 0.16, DOOR],
  ],
  boxes: [
    ['N', 0, 18.4, -0.8, 1.9, 0, 0.12, MARBLE], ['N', 22.5, 42.2, -0.8, 1.9, 0, 0.12, MARBLE], ['N', 42.2, 42.65, -0.8, 4.4, 0, 0.22, 0xdedbd2], ['N', 44.25, 44.7, -0.8, 4.4, 0, 0.22, 0xdedbd2], ['N', 42.65, 44.25, 3.75, 4.4, 0, 0.2, 0xdedbd2],
    ...[2.7, 3.45, 4.2, 4.95, 5.7].map((y) => ['N', 0, 42.2, y, y + 0.05, 0, 0.03, 0x9d978a]),
    ['N', 0, 44.68, 6.65, 7.25, 0, 0.3, TRIM], ['N', 0, 44.68, 12.75, 14.45, 0, 0.3, 0xddd6c6], ['N', 0, 44.68, 14.45, 14.7, 0, 0.5, TRIM], ['N', 0, 44.68, 23.6, 24.1, 0, 0.45, TRIM], ['N', 0, 44.68, 24.1, 24.7, 0, 1, TRIM],
    ...columns.flatMap((u) => [['N', u - 0.45, u + 0.45, 7.25, 12.75, 0, 0.2, TRIM], ['N', u - 0.45, u + 0.45, 14.7, 23.6, 0, 0.2, TRIM], ['N', u - 0.6, u + 0.6, 22.6, 23.6, 0, 0.34, 0xc4bba6], ['N', u - 0.6, u + 0.6, 12, 12.75, 0, 0.27, 0xc4bba6]]),
    ...balconies.flatMap(([a, b]) => [['N', a, b, 7.25, 8.1, 0.02, 0.8, TRIM], ['N', a + 0.2, b - 0.2, 11.5, 11.8, 0, 0.4, TRIM], ['N', a + 0.2, b - 0.2, 18.75, 18.95, 0, 0.35, TRIM]]),
    ['N', 17, 22.8, 18.95, 19.75, 0.02, 0.8, TRIM],
    ...[7, 9.2, 27, 32.6, 34.1].map((u) => ['N', u - 0.75, u + 0.75, 0.4, 1.4, 0.12, 0.15, 0x2b3032]), ['N', 23.7, 24.7, 2.9, 4.2, 0, 0.1, 0x4e5450],
  ],
  boards: [
    ...[1.3, 6.4, 9.2, 13.4, 26.7, 31.4, 33.6, 38.4].map((u) => ['N', u - 1.05, u + 1.05, 2.1, 6.5, 0.07, 'sd arch']), ['N', 18.4, 22.5, -0.05, 6.6, 0.14, 'sd portal'],
    ...balconies.map(([a, b]) => ['N', a, b, 7.25, 8.1, 0.83, b - a > 3 ? 'sd rail long' : 'sd rail']), ['N', 17, 22.8, 18.95, 19.75, 0.83, 'sd rail long'], ['N', 16.9, 23.5, 13.05, 14.1, 0.34, 'sd ethniki'],
  ],
  pictures: { 'sd arch': [190, 398, arch], 'sd portal': [340, 550, portal], 'sd rail': [170, 60, balusters], 'sd rail long': [350, 60, balusters], 'sd ethniki': [560, 89, ethniki] },
  rails: [['N', 5, 8.4, -0.1, 0.95, 4.7, 'bars', 0x4a3a34], ['N', 9.2, 22.3, -0.1, 0.95, 4.7, 'bars', 0x4a3a34]],
  // The game's mulberries are bare in winter, and in the December photographs these trees are green: hence large orange trees.
  street: [['clear', 'N', 5.7, 4.4, 1.5, 'tree'], ['clear', 'N', 15.2, 4.3, 1.5, 'tree'], ['clear', 'N', 24.7, 4.2, 1.5, 'tree'], ['orange', 'N', 11.6, 4.1, 1.7], ['orange', 'N', 14.8, 4.1, 1.7], ['orange', 'N', 18.7, 4.1, 1.7], ['orange', 'N', 41.6, 3, 1.7]],
};

const BETON = 0xa8a297, SHADE = 0x8d8377;
const F = 3.2, floor = (k) => 5.3 + F * k;
const louvre = (g, w, h) => { ground(g, w, h, '#a57f52'); (g.fillStyle = '#f3e6c4'); for (const y of [0.12, 0.44, 0.76]) g.fillRect(0, h * y, w, h * 0.12); };
const alpha = {
  name: 'stadiou-dragatsaniou alpha', at: AT, seed: 23325, levels: 7, gf: 5.3, fh: F, back: 1, first: 9, paint: BETON, slab: [0.2, BETON],
  // The map draws the house over the paved corner where the kiosk stands: it ends five metres earlier.
  ring: [[7.7, -4.5, 0], [29, -18.8, 2], [33, -12.9, 2], [41.6, -18.7, 0], [48.9, -7.9, 1], [18.6, 12.2, 1]],
  frames: { N: { wall: 5 }, S: { wall: 4 }, A: { wall: 5, from: [0, -3.5], to: [19.9, -3.5] }, end: { wall: 5, from: [0, 0], to: [0, -3.5] } },
  storeys: { 5: [[19.94, 'blind']], 4: [[36.4, 'blind']] },
  plain: [['A', 0, null, -0.8, 5.3, 0, 0xc2bbb0], ['end', 0, null, -0.8, 5.3, 0, 0xa9acb0], ['S', 3.5, null, -0.8, 5.3, 0, 0xb3aca1]],
  panes: [
    ...steps(5, (k) => ['N', 0.5, 19.5, floor(k) + 0.75, floor(k) + 3.05, 0.05, BIG, OFFICE, 11, k + 1]), ...steps(5, (k) => ['S', 1, 35, floor(k) + 1.2, floor(k) + 2.9, 0.05, BIG, OFFICE, 14, k + 1]),
    ['A', 1.75, 5.5, 0.15, 4, 0.05, BIG, SMALL, 2], ['A', 5.7, 9.1, 0.15, 4, 0.05, BIG, SMALL, 2], ['A', 9.8, 12.2, 0.15, 4, 0.05, SHOP, SMALL], ['A', 12.3, 14.5, 0, 4, 0.05, DOOR], ['A', 14.6, 16.8, 0.15, 4, 0.05, SHOP, SMALL], ['A', 17.5, 18.6, 0, 3.9, 0.05, DOOR],
    ['S', 5, 14, 0.2, 3.8, 0.05, BIG, SMALL, 4],
  ],
  boxes: [
    ...steps(18, (k) => ['N', 0.35 + k * 1.12, 0.55 + k * 1.12, 5.35, 21.2, 0, 0.85, k % 2 ? 0xb3a99b : 0xa79c8e]),
    ...steps(6, (k) => ['N', 0, 19.94, floor(k) - (k ? 0.1 : 0), floor(k) + 0.65, 0, 0.6, BETON]),
    ...steps(5, (k) => ['S', 0.4, 7, floor(k), floor(k) + 1.1, 0, 1.9, 0xc9c4bb]), ...steps(5, (k) => ['S', 7, 36, floor(k), floor(k) + 0.9, 0, 0.5, BETON]),
    ['S', 0.2, 20, 4.6, 5, 0, 2.4, 0xb9b2a7],
    ['N', 1, 2.6, 4.3, 5.28, -3.4, 0.5, SHADE], ['N', 16.9, 18.6, 4.3, 5.28, -3.4, 0.5, SHADE], ...[4.8, 7.6, 10.4, 13.2].map((u) => ['N', u, u + 0.25, 4.95, 5.27, -3.45, -0.05, SHADE]),
    ['A', 0.05, 1.45, -0.8, 4.1, 0, 0.08, 0x33363f], ['A', 9.2, 9.7, -0.8, 4.1, 0, 0.25, 0xcdc6ba], ['A', 16.9, 17.4, -0.8, 5, 0, 0.3, 0xcdc6ba], ['A', 18.8, 19.85, -0.8, 5.2, 0, 0.35, 0xcdc6ba],
    ['N', 0.3, 19.6, 21.5, 24.1, -13, -2.2, 0x5f574f], ['N', 1.1, 2.8, 21.9, 26.4, -2.2, 0.35, 0x86694f], ['N', 16.9, 18.6, 21.9, 26.4, -2.2, 0.35, 0x86694f],
    ['N', 0, 19.94, 24.1, 26.8, -14, 0.2, BETON], ['N', 0.4, 8.6, 27.4, 29.3, -12, 0.3, 0xb5ab9e], ['N', 0.8, 19, 26.8, 27.6, -11, -1.5, SHADE], ['N', 14, 19.9, 27.4, 29, -12, 0.3, 0xb5ab9e],
  ],
  floors: [['N', [[0, 0], [19.94, 0], [19.94, -3.52], [0, -3.52]], 5.28, false, 0x9b9184]],
  boards: [['A', 1.5, 16.85, 4.12, 4.5, 0.12, 'sd louvre', 0.3], ['A', 11.5, 14.3, 4.2, 4.85, 0.2, 'sd kotso', 0.8], ['N', 5.4, 13.6, 24.6, 26.2, 0.25, 'sd alpha', 0.1]],
  pictures: { 'sd louvre': [256, 40, louvre], 'sd kotso': plate(340, 79, '#c1202f', [['ΚΩΤΟΒΟΛΟΣ', 0.54, 'plain', 50, '#ffffff']]), 'sd alpha': plate(560, 109, '#aaa093', [['ALPHA BANK', 0.54, 'plain', 86, '#31407c']]) },
  glows: [['A', 5.5, 1.3, 3, 3, 2.4, 1], ['A', 13, 1.3, 3, 3, 2.4, 1]],
  rails: [['N', 14, 25.5, -0.1, 0.95, 4.8, 'bars', 0x4a3a34]],
  street: [['clear', 'N', 11.7, 3.7, 1.5, 'tree'], ['clear', 'N', 21.1, 3.7, 1.5, 'tree'], ['kiosk', 'S', 2.6, 5.7, 3], ['bench', 'end', 1.6, 0.7], ['cabinet', 'N', 11.4, 4.2], ['cabinet', 'N', 12.8, 4.2]],
};

const SALMON = 0xc0876a, BUTTER = 0xe5d59a, SILL = 0xa3ad9c, CANOPY = 0xc9c2b3, PIER = 0xa38b78;
const BAYS = 9, up = (k) => 5.4 + F * k, TOP = up(7);
const facade = (f, long) => {
  const b = long / BAYS;
  return {
    panes: steps(7, (k) => [f, 0.1, long - 0.1, up(k) + 0.15, up(k) + 2.6, 0.04, WINDOW, 0, BAYS, k + 1]),
    boxes: [
      ...steps(BAYS, (k) => [f, k * b + 0.15, k * b + b * 0.4, up(0), TOP, 0, 0.09, SALMON]), ...steps(7, (k) => [f, 0, long, up(k) + 2.6, up(k + 1) - 0.12, 0, 0.1, SALMON]),
      ...steps(BAYS + 1, (k) => [f, Math.max(0, k * b - 0.17), Math.min(long, k * b + 0.17), up(0), TOP, 0, 1.2, BUTTER]), ...steps(7, (k) => [f, 0, long, up(k) - 0.12, up(k) + 0.1, 0, 1.08, SILL]),
      [f, 0, long, TOP, TOP + 0.35, 0, 1.9, 0xa9a792], [f, 0, long, 4.95, 5.27, 0, 2.3, CANOPY],
    ],
    rails: steps(7, (k) => [f, 0.1, long - 0.1, up(k) + 0.1, 0.95, 1.04, 'bars', 0x8f9a90]),
  };
};
const d = facade('D', 25.4), s = facade('S', 25.49);
const scrawl = (g, pts, col, wide) => { (g.strokeStyle = col), (g.lineWidth = wide), g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke(); };
const shutter = (col) => (g, w, h) => { ground(g, w, h, '#d5c8a4'); (g.fillStyle = '#aa9d7d'); for (let y = 4; y < h; y += 9) g.fillRect(0, y, w, 2.5); if (col) for (let k = 0; k < 3; k++) scrawl(g, steps(7, (i) => [w * (0.14 + 0.25 * k + 0.17 * ((i * 5) % 7) / 7), h * (0.35 + 0.4 * ((i * 3 + k) % 5) / 5)]), col, 7); };
function books(g, w, h) {
  ground(g, w, h, '#8f4d1f'); (g.fillStyle = '#2a1d15'); for (const [x, a] of [[0.05, 0.42], [0.51, 0.2], [0.75, 0.2]]) g.fillRect(w * x, h * 0.24, w * a, h * 0.66);
  for (let k = 0; k < 40; k++) (g.fillStyle = ['#c9b48a', '#7d3b2c', '#e0dccf', '#4a6473'][k % 4]), g.fillRect(w * (0.07 + 0.038 * (k % 10)), h * (0.42 + 0.12 * Math.floor(k / 10)), w * 0.028, h * 0.085); (g.fillStyle = '#5c2f14'), g.fillRect(0, h * 0.18, w, h * 0.03);
}
const food = (g, w, h) => { ground(g, w, h, '#1c3430'); for (const x of [0.27, 0.74]) (g.fillStyle = x < 0.5 ? '#b5433a' : '#4e9a62'), g.beginPath(), g.arc(w * (x - 0.16), h * 0.5, h * 0.2, 0, 7), g.fill(), (g.fillStyle = '#dfe3da'), g.fillRect(w * (x - 0.1), h * 0.4, w * 0.2, h * 0.2); };
const hall = (g, w, h) => { ground(g, w, h, '#4a332b'); (g.fillStyle = '#b9b45a'), g.beginPath(), g.ellipse(w / 2, h * 0.2, w * 0.13, h * 0.15, 0, 0, 7), g.fill(), says(g, 'BENETH', w / 2, h * 0.55, w * 0.9, 'plain', h * 0.34, '#f4f1ea'), says(g, 'Food Hall', w / 2, h * 0.84, w * 0.6, 'plain', h * 0.17, '#f4f1ea'); };
const stripes = (g, w, h) => { ground(g, w, h, '#e6e2d8'); (g.fillStyle = '#2b2b2b'); for (let k = 0; k < 13; k += 2) g.fillRect((w * k) / 13, 0, w / 13, h); };
const grille = (g, w, h) => { ground(g, w, h, '#4d463e'); (g.fillStyle = '#26221e'); for (let y = 2; y < h; y += 8) g.fillRect(0, y, w, 4); says(g, 'A', w * 0.3, h * 0.52, w * 0.3, 'plain', h * 0.95, '#c93a2c'); };
const tagged = (g, w, h) => { ground(g, w, h, '#b09a85'); for (let k = 0; k < 4; k++) scrawl(g, steps(7, (i) => [w * (0.15 + 0.7 * ((i * 4 + k) % 7) / 7), h * (0.12 + 0.2 * k + 0.13 * ((i * 3) % 5) / 5)]), k % 2 ? '#2c2a2c' : '#bd3e35', 3); };
const ministry = {
  name: 'stadiou-dragatsaniou ministry', at: AT, seed: 16091, levels: 8, gf: 5.4, fh: F, back: 0, first: 9, paint: SALMON, slab: [0.2, SILL],
  ring: [[-45.8, -15.3, 2], [-47.2, -17.3, 0], [-30.9, -28.2, 1], [-16.7, -7, 1], [-37.8, 7.1, 2], [-50.7, -12, 2]],
  frames: { D: { wall: 3 }, S: { wall: 2 } }, storeys: { 3: [[25.41, 'blind']], 2: [[25.49, 'blind']] },
  plain: [['D', 0, null, -0.8, 5.4, 0, PIER], ['S', 0, null, -0.8, 5.4, 0, 0xab9884]],
  panes: [...d.panes, ...s.panes, ['D', 11.9, 16.3, 0.1, 3.7, 0.05, BIG, CAFE, 2], ['D', 17, 21.4, 0.1, 3.7, 0.05, BIG, CAFE, 2], ['S', 1, 3.6, 0.2, 3.3, 0.05, BIG, SMALL], ['S', 4.4, 5.5, 0, 3.3, 0.05, DOOR], ['S', 5.6, 8.6, 0.3, 3.3, 0.05, BIG, SMALL, 2], ['S', 9.3, 12.3, 1.1, 3.6, 0.05, SHOP, CAFE], ['S', 13, 17, 0.3, 3.4, 0.05, BIG, CAFE, 2]],
  boxes: [
    ...d.boxes, ...s.boxes, ['D', 25.4, 27.3, TOP, TOP + 0.35, 0, 1.9, 0xa9a792],
    // Each front has its fins to the corner itself: this fills the square between them.
    ['D', 25.41, 26.6, up(0) - 0.1, TOP, 0, 1.2, BUTTER],
    ['D', 11.8, 21.5, 3.75, 4.7, 0, 0.1, 0x2b2724], ['D', 21.6, 25.3, -0.8, 1.1, 0, 0.06, 0x8f8f8c], ['S', 1, 3.6, 3.4, 4.2, 0, 0.12, 0x1f1d1e], ['S', 9.3, 12.3, -0.8, 1.05, 0, 0.2, 0x34312e], ['S', 13, 17, 3.5, 4.5, 0, 0.14, 0xb3261f],
    // The stairs with the escalator that lead under the street.
    ['D', 6, 16, -0.3, 0.95, 6.5, 6.75, 0xd9c89a], ['D', 6, 16, -0.3, 0.95, 4.2, 4.45, 0xd9c89a], ['D', 5.75, 6, -0.3, 0.95, 4.2, 6.75, 0xd9c89a], ['D', 6, 16, -0.1, 0.12, 4.45, 6.5, 0x2c2c2d], ['D', 11, 16.6, 0.12, 1.05, 5, 5.14, 0xb4b8ba], ['D', 11, 16.6, 0.12, 1.05, 5.9, 6.04, 0xb4b8ba],
  ],
  rounds: [['D', 25.4, 0, 2.3, 4.95, 5.27, CANOPY, 0, 90]],
  rails: [...d.rails, ...s.rails, ['S', 1, 10, -0.1, 0.95, 4.1, 'bars', 0x4a3a34], ['S', 12, 24, -0.1, 0.95, 4.1, 'bars', 0x4a3a34]],
  cloths: [['D', 11.8, 24.6, 4.7, 2.2, 1.9, 0x4a332b], ['S', 9, 12.6, 4.6, 1.8, 1.4, 0xe6e2d8]],
  boards: [
    ['D', 0.1, 3.2, 0, 4, 0.07, 'sd books', 0.15], ['D', 4.1, 6.2, 0, 3.6, 0.06, 'sd shutter'], ['D', 4.1, 6.2, 3.65, 4.4, 0.07, 'sd dark'], ['D', 6.8, 11.5, 0.7, 3.5, 0.06, 'sd sprayed'], ['D', 6.8, 11.5, 3.55, 4.4, 0.1, 'sd food', 0.15],
    ['D', 15.6, 18.4, 3.75, 4.6, 0, 'sd hall', 0.1, 'cloth'], ['D', 4.6, 12.1, 5.3, 5.95, 2.25, 'sd ministry'],
    ['S', 5.6, 8.6, 3.4, 4.6, 0.12, 'sd grille', 0.05], ['S', 3.65, 4.35, 0, 3.4, 0.05, 'sd tagged'], ['S', 12.35, 12.95, 0, 3.4, 0.05, 'sd tagged'], ['S', 9, 12.6, 3.55, 4.5, 0, 'sd stripes', 0, 'cloth'], ['S', 13.6, 16.4, 2.2, 2.75, 0.1, 'sd piroski', 0.3], ['S', 17.7, 21, 0, 3.5, 0.06, 'sd shutter'], ['S', 21.6, 24.8, 0, 3.5, 0.06, 'sd sprayed'],
  ],
  pictures: {
    'sd books': [310, 400, books], 'sd shutter': [210, 330, shutter()], 'sd sprayed': [420, 260, shutter('#b8453a')], 'sd dark': plate(60, 20, '#22302c', []), 'sd food': [470, 85, food], 'sd hall': [340, 130, hall], 'sd stripes': [260, 60, stripes], 'sd grille': [300, 120, grille], 'sd tagged': [80, 300, tagged],
    'sd ministry': plate(560, 49, '#c9c2b3', [['ΥΠΟΥΡΓΕΙΟ ΕΣΩΤΕΡΙΚΩΝ', 0.55, 'plain', 40, '#4b443c']]), 'sd piroski': plate(280, 55, '#3a1f1c', [['πιροσκί', 0.5, 'plain', 42, '#f4efe6']]),
  },
  glows: [['S', 10.8, 1.2, 2.6, 2, 2.2, 1.6], ['D', 17, 1.3, 3, 3, 2, 1.2]],
  street: [['clear', 'S', 13.9, 3.5, 1.5, 'tree'], ['clear', 'D', -1.7, 8.4, 1.5, 'tree'], ['clear', 'D', 5.8, 8.1, 1.5, 'tree'], ['clear', 'D', 13.3, 7.8, 1.5, 'tree'], ['orange', 'S', 4.6, 3.4, 1.7], ['orange', 'S', 12, 3.4, 1.7], ['orange', 'S', 19.6, 3.4, 1.7], ['planter', 'S', 2.4, 3.3]],
};

/** By piece of the map, and there by the number the map has for the house. The second piece has no house of this corner, but its kiosk, cabinets and trees lie there. */
export const PORTRAITS = { '16_24': { 11281: bank, 23325: alpha, 16091: ministry }, '16_25': {} };
