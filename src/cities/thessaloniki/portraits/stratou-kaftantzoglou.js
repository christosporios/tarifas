// Λεωφόρος Στρατού and Καυταντζόγλου: ΕΡΤ3, the French institute and the flats opposite, measured on panoramas of 4, 5 and 23 May 2026 (mapillary 2060092434570320, 1718312889525987, 2868804430130422, 1224010059620048, 1487901479544098, 911652265239357, 2466141373888075, 2255115058228577)
// and of Sunday 9 August 2026 (1610019180715504, 1367397734920027, 2081682226071909, 2144219423115844).
import { BIG, CAFE, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [1367, 1170], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const die = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Storeys of flats that are all alike. win: [from, to, foot, top] of the windows, each with a shutter that is down as far as chance has it; bal: [from, to, how far out, 'wall' or a kind of rail, colour of the slab, of the rail]. */
const rows = (f, ks, G, F, win, bal, { shut = 0xd6d2c6, seed = 7, slab = 0.2, high = 0.95 } = {}) => {
  const r = die(seed), s = { panes: [], boxes: [], rails: [] };
  for (const k of ks) {
    const y = G + F * k;
    for (const [a, z, foot = 0.05, top = 2.25] of win) {
      const d = r(), e = r();
      s.panes.push([f, a, z, y + foot, y + top, 0.07, BIG, 0, Math.max(1, Math.round((z - a) / 0.85)), k + 1]), s.boxes.push([f, a - 0.05, z + 0.05, y + top, y + top + 0.17, 0, 0.13, shut]);
      if (d < 0.6) s.boxes.push([f, a, z, y + top - (top - foot) * (d < 0.22 ? 1 : 0.2 + 0.5 * e), y + top, 0.08, 0.12, shut]);
    }
    for (const [a, z, out, kind, col, iron] of bal) {
      s.boxes.push([f, a, z, y - slab, y, 0, out, col]);
      if (kind === 'wall') s.boxes.push([f, a, z, y, y + high, out - 0.1, out, iron], [f, a, a + 0.1, y, y + high, 0, out - 0.1, iron], [f, z - 0.1, z, y, y + high, 0, out - 0.1, iron]);
      else if (kind) s.rails.push([f, a, z, y, high, out - 0.04, kind, iron]), s.boxes.push([f, a, z, y + high, y + high + 0.05, out - 0.07, out - 0.01, iron], [f, a, a + 0.04, y, y + high, 0, out - 0.05, iron], [f, z - 0.04, z, y, y + high, 0, out - 0.05, iron]);
    }
  }
  return s;
};
const all = (l, k) => l.flatMap((s) => s[k] || []);
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
const to = (n, a = 0) => Array.from({ length: n - a }, (_, k) => k + a);

// ---- ΕΡΤ3
const STONE = 0xddd0b4, SAND = 0xe3c994, SILL = 0xc9bda3, TOP = 10.3;
/** Stone with the drips of ochre that the painters let run down it. */
const drips = (g, w, h, r) => { ground(g, w, h, '#e2ca98'); for (let k = 0; k < 60; k++) { const x = w * r(), l = h * (0.1 + 0.5 * r()); (g.fillStyle = `rgba(${r() < 0.6 ? '206,140,58' : '236,214,168'},${0.18 + 0.3 * r()})`), g.fillRect(x, r() < 0.5 ? 0 : h * r() * 0.7, 2 + 5 * r(), l); } (g.fillStyle = 'rgba(110,90,60,.35)'); for (const y of [0.05, 0.36, 0.68]) g.fillRect(0, h * y, w, 2); };
const spots = (g, r, n, cols, x, y, a, b, s) => { for (let k = 0; k < n; k++) { const t = 7 * r(), q = Math.sqrt(r()); (g.fillStyle = cols[Math.floor(cols.length * r())]), g.beginPath(), g.ellipse(x + a * q * Math.cos(t), y + b * q * Math.sin(t), s * (0.5 + r()), s * (0.3 + 0.6 * r()), 3 * r(), 0, 7), g.fill(); } };
const shape = (g, col, pts) => { (g.fillStyle = col), g.beginPath(), pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))), g.closePath(), g.fill(); };
/** The girl in the hood, on 465 by 690. */
/** The same picture on fewer pixels. */
const less = (q, w, h, draw) => [Math.round(w * q), Math.round(h * q), (g) => { g.save(), g.scale(q, q), draw(g, w, h), g.restore(); }];
const girl = (g, w, h) => {
  const r = die(11); drips(g, w, h, r), g.save(), g.translate(w * 0.52, 0), g.scale(1.12, 1);
  shape(g, '#3a3d40', [[-28, 60], [0, 38], [30, 58], [52, 110], [62, 170], [82, 230], [96, 330], [84, 400], [88, 470], [60, 500], [58, 660], [6, 668], [0, 520], [-8, 668], [-60, 660], [-62, 500], [-92, 470], [-88, 390], [-98, 320], [-84, 230], [-62, 170], [-52, 110]]);
  spots(g, r, 150, ['#5a5f63', '#24272a', '#787d80', '#4a4f52'], 0, 300, 80, 170, 15);
  (g.fillStyle = '#b9aca0'), g.beginPath(), g.ellipse(0, 122, 32, 46, 0, 0, 7), g.fill(), (g.fillStyle = '#3b3431'), g.beginPath(), g.ellipse(-12, 114, 6, 3, 0, 0, 7), g.ellipse(13, 114, 6, 3, 0, 0, 7), g.fill(), (g.fillStyle = '#7d6a62'), g.fillRect(-9, 142, 18, 4), g.fillRect(-3, 120, 5, 13);
  spots(g, r, 130, ['#b7aa9b', '#8d8377', '#d8ccba', '#6d665d'], 0, 205, 62, 34, 12), spots(g, r, 90, ['#66743f', '#7e8c50', '#4e5a34'], 0, 300, 44, 52, 13);
  (g.fillStyle = '#b89c8b'); for (const s of [-1, 1]) g.beginPath(), g.ellipse(s * 26, 372, 27, 13, s * -0.4, 0, 7), g.fill();
  for (const s of [-1, 1]) spots(g, r, 90, ['#b3566a', '#7d3448', '#d9a0a6', '#3c2a35', '#8a8f92'], s * 32, 570, 20, 82, 9);
  shape(g, '#26282a', [[-66, 640], [-6, 640], [-6, 676], [-74, 676]]), shape(g, '#26282a', [[6, 640], [64, 640], [74, 676], [6, 676]]), g.restore();
};
/** The man with the hat, on 395 by 690. */
const man = (g, w, h) => {
  const r = die(29); drips(g, w, h, r), g.save(), g.translate(w * 0.55, 0);
  shape(g, '#2b2d36', [[-44, 170], [-20, 140], [40, 145], [92, 180], [122, 260], [140, 420], [136, 560], [120, 676], [-84, 676], [-74, 520], [-96, 430], [-112, 330], [-92, 240]]);
  spots(g, r, 150, ['#3b3e4a', '#1d1f26', '#4c5060', '#33364a'], 16, 400, 92, 230, 17), shape(g, '#4a3f78', [[4, 380], [84, 372], [92, 520], [14, 530]]), shape(g, '#23252e', [[-20, 190], [2, 190], [10, 676], [-28, 676]]), shape(g, '#23252e', [[86, 200], [102, 220], [116, 676], [92, 676]]);
  (g.fillStyle = '#a89c93'), g.beginPath(), g.ellipse(-20, 108, 32, 42, 0.2, 0, 7), g.fill(), shape(g, '#2a2c30', [[-70, 96], [-58, 48], [-30, 30], [22, 38], [38, 76], [30, 130], [4, 140], [8, 92]]);
  (g.fillStyle = '#cfc6bd'), g.beginPath(), g.ellipse(-44, 176, 20, 38, 0.5, 0, 7), g.fill(), (g.strokeStyle = '#6f6761'), (g.lineWidth = 3); for (let k = 0; k < 4; k++) g.beginPath(), g.moveTo(-58 + 9 * k, 146 + 3 * k), g.lineTo(-66 + 9 * k, 186), g.stroke();
  shape(g, '#3d404c', [[-96, 236], [-56, 200], [-30, 230], [-70, 350], [-108, 330]]), g.restore();
};
/** Glass that mirrors the sky, and in the lower storey the trees across the road. */
const mirror = (n, rows, trees, seed) => (g, w, h) => {
  const r = die(seed), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#4d83bb'), f.addColorStop(1, trees ? '#5d86a8' : '#6f9fcb'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  for (let x = 0; x < n; x++) for (let y = 0; y < rows; y++) (g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '20,40,80'},${0.12 * r()})`), g.fillRect((w * x) / n, (h * y) / rows, w / n, h / rows);
  if (trees) for (let k = 0; k < 170; k++) { const x = w * r(), t = 0.42 + 0.16 * Math.sin((x / w) * 11); (g.fillStyle = ['#2c3a30', '#36473a', '#24302a', '#42543f'][Math.floor(4 * r())]), g.beginPath(), g.ellipse(x, h * (t + (1 - t) * r()), 16, 10, 0, 0, 7), g.fill(); }
  (g.fillStyle = '#26364a'); for (let x = 0; x <= n; x++) g.fillRect((w * x) / n - 1.5, 0, 3, h); for (let y = 0; y <= rows; y++) g.fillRect(0, (h * y) / rows - 1.5, w, 3);
};
const oval = (word, digit, col) => [340, 170, (g, w, h) => {
  ground(g, w, h, '#eee1c2'), (g.fillStyle = col === '#1f2a6b' ? col : '#dfe9dc'), g.beginPath(), g.roundRect ? g.roundRect(14, 22, w - 28, h - 44, 56) : g.rect(14, 22, w - 28, h - 44), g.fill(), (g.lineWidth = 6), (g.strokeStyle = col === '#1f2a6b' ? '#c9cde6' : '#7fae8d'), g.stroke();
  says(g, word, w * (digit ? 0.42 : 0.5), h * 0.53, w * 0.5, 'round', 78, col === '#1f2a6b' ? '#f2f3fa' : col);
  if (digit) (g.fillStyle = col), g.fillRect(w * 0.64, h * 0.29, w * 0.17, h * 0.44), says(g, digit, w * 0.725, h * 0.53, w * 0.2, 'round', 66, '#dfe9dc');
}];
const WALL = 0xaaa396;
const ert = {
  name: 'stratou-kaftantzoglou ert', at: AT, seed: 28910, levels: 3, gf: 3.4, fh: 3.45, back: 0, first: 9, paint: STONE, worn: 0.1, style: 1,
  ring: [[13.98, -48.8, 2], [22.8, -20.85, 2], [9.1, -16.6, 1], [0.3, -44.6, 1]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 } }, storeys: { 0: [[29.31, 'blind']], 1: [[14.34, 'blind']], 2: [[29.35, 'blind']], 3: [[14.31, 'blind']] },
  plain: [['S', 0, null, -0.8, 3.4, 0, SAND], ['W', 0, null, -0.8, 3.4, 0, STONE], ['E', 0, null, -0.8, 3.4, 0, STONE]],
  panes: [['W', 16, 17.2, 1.3, 2.6, 0.05, BIG, OFFICE, 1], ['W', 26.2, 27.4, 1.3, 2.6, 0.05, BIG, OFFICE, 1], ['W', 19.7, 20.9, 0.7, 2.75, 0.05, BIG, OFFICE, 1], ['W', 22.9, 24.1, 0.7, 2.75, 0.05, BIG, OFFICE, 1], ['W', 21.05, 22.75, 0, 2.75, 0.05, BIG, OFFICE, 2],
    ...[[14.8, 3.55], [19, 3.55], [25.6, 3.55], [16.9, 6.75], [23.1, 6.75], [27.3, 6.75]].map(([u, y], k) => ['W', u, u + 1.05, y, y + 1.3, 0.09, BIG, OFFICE, 1, k % 2 ? 2 : 1])],
  boxes: [
    // the frame of stone round the two storeys of glass, and the round gable over the door
    ['W', 13.2, 29.35, 9.65, 10.65, -0.4, 0.3, STONE], ['W', 13.2, 13.6, 3.2, 9.65, 0, 0.3, STONE], ['W', 28.95, 29.35, -0.6, 9.65, 0, 0.3, STONE], ['W', 13.6, 28.95, 6.38, 6.62, 0, 0.16, STONE], ['W', 13.2, 29.3, 3.1, 3.4, 0, 0.3, STONE],
    ['W', 18.8, 24.1, 10.65, 10.95, -0.4, 0.34, STONE], ...up(6, (k) => { const a = (k * Math.PI) / 13, c = ((k + 1) * Math.PI) / 13, q = 1.85 * Math.cos((a + c) / 2); return [['W', 21.45 - q, 21.45 + q, 10.95 + 1.55 * Math.sin(a), 10.95 + 1.55 * Math.sin(c), -0.4, 0.3, STONE]]; }), ['W', 21.2, 21.7, 11.35, 11.85, 0.28, 0.32, 0x4a5058],
    ['W', 19.3, 19.65, -0.4, 3.1, 0, 0.35, STONE], ['W', 24.15, 24.5, -0.4, 3.1, 0, 0.35, STONE], ['W', 19.3, 24.5, 2.8, 3.1, 0, 0.4, SILL], ['W', 20.9, 21.05, 0, 2.8, 0, 0.14, 0x2d3034], ['W', 22.75, 22.9, 0, 2.8, 0, 0.14, 0x2d3034], ['W', 19.65, 24.15, -0.4, 0.05, 0, 0.9, SILL],
    // the low wing with the two marks
    ['W', 0, 13.2, -0.6, 2.7, 0, 0.55, 0xc5b9a0], ['W', 0, 13.2, 6.3, 7.3, 0, 0.55, STONE], ...[[0, 1.6], [6.3, 7.5], [12.5, 13.2]].map(([a, z]) => ['W', a, z, 2.7, 6.3, 0, 0.55, STONE]), ['W', -0.1, 13.3, 7.3, 7.45, 0, 0.65, SILL], ['W', 0, 13.2, 10.05, 10.4, 0, 0.12, SILL],
    // the side wall
    ['S', 0, 14.34, 10, 10.65, -0.3, 0.14, SAND], ['S', 6.62, 6.75, 0.3, 10, 0, 0.12, SAND], ['S', 8.55, 8.68, 0.3, 10, 0, 0.12, SAND], ...up(11, (k) => [['S', 0.3 + 1.35 * k, 0.34 + 1.35 * k, 10.65, 11.15, -0.1, -0.06, 0xb9bcbd]]), ['S', 0.3, 13.9, 11.1, 11.15, -0.1, -0.06, 0xb9bcbd],
    // the wall of the yard along the avenue, with the roofs of its sheds looking over it
    ['S', 14.34, 54.1, -0.6, 3.6, -0.35, 0, WALL], ['S', 20, 48, -0.6, 4.4, -9, -2.6, 0xcfc8b8], ['S', 19.7, 34.2, 4.4, 4.6, -9.3, -2.3, 0x9a7a66], ['S', 28.6, 30.2, 0, 2.3, 0, 0.05, 0x77736b],
    // the dish on a shed
    ...[[0.7, 0], [1.25, 0.35], [1.5, 0.8], [1.5, 1.4], [1.25, 1.95], [0.7, 2.4]].map(([q, y]) => ['S', 31.5 - q, 31.5 + q, 4.7 + y, 4.7 + y + 0.62, -5, -4.85, 0xf0f0ec]), ['S', 31.4, 31.6, 4.5, 6, -5.6, -5, 0x9a9d9f],
    // the mast, in red and white, with its platform
    ...up(8, (k) => [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([a, c]) => ['W', 11 + a - 0.05, 11 + a + 0.05, 10.3 + 0.55 * k, 10.85 + 0.55 * k, -7 + c - 0.05, -7 + c + 0.05, k % 2 ? 0xe9e6e0 : 0xb4402f])), ...up(4, (k) => [['W', 10.6, 11.4, 10.8 + 1.1 * k, 10.86 + 1.1 * k, -7.4, -6.6, 0xb4402f]]),
    ['W', 9.4, 12.6, 13.2, 13.28, -8.6, -5.4, 0xb4402f], ...[9.4, 10.95, 12.5].flatMap((u) => [-5.5, -8.6].map((o) => ['W', u, u + 0.1, 13.28, 14.3, o, o + 0.1, 0xb4402f])), ...[-5.5, -8.6].flatMap((o) => [13.75, 14.25].map((y) => ['W', 9.4, 12.6, y, y + 0.06, o, o + 0.06, 0xd8cfc8])),
  ],
  boards: [
    ['S', 0.02, 6.62, 0.15, 9.98, 0.05, 'girl'], ['S', 8.68, 14.3, 0.15, 9.98, 0.05, 'man'], ['S', 6.75, 8.55, 0.3, 10, 0.05, 'strip'], ['W', 13.62, 28.93, 6.62, 9.65, 0.05, 'sky'], ['W', 13.62, 28.93, 3.4, 6.38, 0.05, 'park'], ['W', 3, 13.18, 7.45, 10.05, 0.05, 'wing'],
    ['W', 2.1, 5.8, 3.4, 5.6, 0.06, 'blue', 0.35], ['W', 8.15, 11.85, 3.4, 5.6, 0.06, 'green', 0.35], ['S', 15.2, 27.6, 0.1, 2.4, 0.04, 'paint'], ['S', 30.6, 37.8, 0.1, 2.4, 0.04, 'paint2'],
  ],
  pictures: {
    girl: less(0.74, 465, 690, girl), man: less(0.74, 395, 690, man), strip: [100, 540, mirror(3, 9, true, 5)], sky: [660, 132, mirror(18, 3, false, 3)], park: [660, 130, mirror(18, 3, true, 7)], wing: [440, 112, mirror(12, 3, false, 13)], blue: oval('ΕΡΤ', '', '#1f2a6b'), green: oval('ΕΡΤ', '3', '#2f8a5b'),
    paint: [620, 115, (g, w, h) => scrawl(g, w, h, 41, ['#4a4d4c', '#c9c6be', '#8d3f3a', '#5d7a4a', '#5f6fa0'])], paint2: [420, 134, (g, w, h) => scrawl(g, w, h, 83, ['#5a7f8e', '#3d4143', '#bdb9b0', '#7c5a86', '#a8783f'])],
  },
  street: [['planter', 'W', 15, 1.6], ['planter', 'W', 18, 1.6], ['planter', 'W', 25.6, 1.6], ['planter', 'W', 27.6, 1.6], ['bush', 'W', 26.6, 1.6, 0.8], ['mulberry', 'S', 17.5, 3.2, 0.7], ['mulberry', 'S', 24, 3.2, 0.7], ['mulberry', 'S', 31, 3.2, 0.7], ['mulberry', 'S', 38, 3.2, 0.8], ['mulberry', 'S', 45, 3.2, 0.8]],
  glows: [['W', 21.9, 1.4, 3, 2.2, 1.9, 1.2], ['W', 7, 2.4, 4, 3, 1.8, 0.7]],
};
/** Tags that nobody can read. */
function scrawl(g, w, h, seed, cols) {
  const r = die(seed); ground(g, w, h, '#a29b8f');
  for (let k = 0; k < Math.floor(w / 68); k++) { const x = w * 0.02 + 66 * k, c = cols[k % cols.length], t = h * (0.18 + 0.2 * r()); (g.fillStyle = c), g.beginPath(), g.moveTo(x, h * 0.9), g.quadraticCurveTo(x - 6, t, x + 18, t), g.quadraticCurveTo(x + 60 + 20 * r(), t - 8, x + 62, h * 0.55), g.quadraticCurveTo(x + 66, h * 0.92, x + 30, h * 0.9), g.fill(), (g.strokeStyle = k % 2 ? '#e4e0d6' : '#2a2b2b'), (g.lineWidth = 4), g.stroke(), g.beginPath(), g.moveTo(x + 14, h * 0.75), g.quadraticCurveTo(x + 24, h * 0.2, x + 34, h * 0.7), g.quadraticCurveTo(x + 44, h * 0.3, x + 50, h * 0.6), g.stroke(); }
}

// ---- the flats with the lattice of brick in their balconies, and the shops under them
const WHITE = 0xe9e8e3, GREY = 0x6f757a, YELLOW = 0xe3c987, G1 = 5.3, F1 = 3.05;
const lattice = (g, w, h) => { ground(g, w, h, '#e6e3dc'), (g.fillStyle = '#8a6a5e'), g.fillRect(3, 4, w - 6, h - 8), (g.fillStyle = '#4a3a35'); for (let x = 8; x < w - 12; x += 17) for (let y = 8; y < h - 8; y += 14) g.fillRect(x, y, 11, 9); (g.fillStyle = '#e6e3dc'); for (let x = 0; x < w; x += w / 4) g.fillRect(x - 3, 0, 6, h); };
const cRing = [[18.2, 25.9, 1], [16.4, 20.3, 1], [16.8, 16.4, 1], [19.7, 13, 1], [23, 7.6, 2], [22.6, 6, 1], [29, 4.2, 1], [31.7, 13.5, 2], [30.2, 14, 2], [31.7, 18.8, 2], [28.1, 20, 2], [29.5, 24.3, 0], [22.8, 26.6, 2]];
const RL = far(cRing, 1), TL = far(cRing, 0), PL = far(cRing, 3), QL = far(cRing, 2), NL = far(cRing, 5);
const lace = [['N', 0.1, NL - 0.3, 1.5], ['R', 0.3, RL - 0.2, 1.5], ['T', 0.35, TL - 0.1, 1.6]];
const cOpen = [rows('N', to(6, 1), G1, F1, [[0.8, 2.6], [3.8, 5.6]], []), rows('R', to(6, 1), G1, F1, [[0.7, 3.2]], []), rows('T', to(6, 1), G1, F1, [[0.8, 2.6], [3.4, 5.2]], [], { seed: 5 }), rows('P', to(6, 1), G1, F1, [[1.2, 2.2, 0.8]], [], { seed: 9 }), rows('Q', to(6, 1), G1, F1, [[2.4, 3.4, 0.8]], [], { seed: 3 })];
const disc = (back) => [110, 110, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = '#e9e7e1'), g.beginPath(), g.arc(w / 2, h / 2, 53, 0, 7), g.fill(), (g.strokeStyle = '#2b2d30'), (g.lineWidth = 2), g.beginPath(), g.arc(w / 2, h / 2, 46, 0, 7), g.stroke(), g.beginPath(), g.arc(w / 2, h / 2, 31, 0, 7), g.stroke(), (g.fillStyle = '#2b2d30'); for (let k = 0; k < 26; k++) g.save(), g.translate(w / 2, h / 2), g.rotate(k * 0.2417), g.fillRect(-1.5, -43, 3, 8), g.restore(); g.beginPath(), g.ellipse(w / 2, h / 2 + 3, 13, 19, 0, 0, 7), g.fill(), (g.fillStyle = '#e9e7e1'), g.fillRect(w / 2 - 7, h / 2 - 5, 14, 5); }];
const cube = {
  name: 'stratou-kaftantzoglou cube', at: AT, seed: 28341, levels: 7, gf: G1, fh: F1, back: 0, first: 9, paint: WHITE, ring: cRing, frames: { T: { wall: 0 }, R: { wall: 1 }, Q: { wall: 2 }, P: { wall: 3 }, N: { wall: 5 } }, storeys: bare(cRing, 0, 1, 2, 3, 4, 5),
  plain: [...['T', 'R', 'N'].map((f) => [f, 0, null, -0.8, G1, 0, 0x4a4e52]), ...['P', 'Q'].flatMap((f) => [[f, 0, null, -0.8, G1, 0, 0x26282c], [f, 0, null, G1, G1 + F1, 0.03, YELLOW]])],
  panes: [
    ...all(cOpen, 'panes'), ['P', 0.4, 5.3, 0.15, 2.85, 0.06, BIG, CAFE, 4], ['Q', 0.8, 4, 0.15, 2.7, 0.06, BIG, CAFE, 4], ['R', 0.45, 2.3, 0.9, 3.0, 0.06, BIG, CAFE, 2], ['R', 2.4, 3.7, 0.05, 3.0, 0.06, BIG, CAFE, 1], ['T', 0.45, 2.2, 0.05, 3.0, 0.06, BIG, CAFE, 2], ['T', 2.3, 5.5, 1.15, 3.0, 0.06, BIG, CAFE, 3], ['N', 0.5, 6.1, 0.3, 3.2, 0.06, BIG, SMALL, 4],
    ['R', 0.45, 3.7, 3.85, 4.6, 0.06, BIG, CAFE, 2], ['T', 0.45, 5.5, 3.85, 4.6, 0.06, BIG, CAFE, 3], ...[['R', 0.5, 3.6], ['T', 0.5, 5.5], ['N', 0.5, 6.1]].map(([f, a, z]) => [f, a, z, 6.25, 7.8, 0.06, BIG, OFFICE, 4, 1]), ['P', 1, 1.9, 6.3, 7.4, 0.08, BIG, OFFICE, 1, 1], ['Q', 2.6, 3.5, 6.3, 7.4, 0.08, BIG, OFFICE, 1, 1],
  ],
  boxes: [
    ...all(cOpen, 'boxes'), ...lace.flatMap(([f, a, z, o]) => to(6, 1).flatMap((k) => { const y = G1 + F1 * k; return [[f, a, z, y - 0.25, y, 0, o, WHITE], [f, a, z, y, y + 1, o - 0.12, o, WHITE], [f, a, a + 0.12, y, y + 1, 0, o - 0.12, WHITE], [f, z - 0.12, z, y, y + 1, 0, o - 0.12, WHITE]]; })),
    // the white pillars, and the grey parapet of the first floor
    ...[['R', 0, 0.4], ['R', RL - 0.2, RL], ['T', 0, 0.35], ['T', TL - 0.4, TL], ['N', NL - 0.45, NL], ['P', 0, 0.35], ['Q', QL - 0.4, QL]].map(([f, a, z]) => [f, a, z, -0.6, G1 + 6 * F1, 0, 0.55, WHITE]), ...[['R', 0.4, RL - 0.2], ['T', 0.35, TL - 0.4], ['N', 0, NL - 0.45]].flatMap(([f, a, z]) => [[f, a, z, 5.15, 6.2, 0, 0.5, GREY], [f, a, z, 4.7, 5.15, 0, 0.3, WHITE], [f, a, z, 3.1, 3.8, 0, 0.12, 0x3a3d41]]),
    // the corner pillar of the first shop with its beam and grey boxes for plants
    ['P', 5.65, PL + 0.1, -0.6, 7, 0, 0.3, WHITE], ['Q', -0.1, 0.62, -0.6, 7, 0, 0.3, WHITE], ['P', 0.35, 5.65, 3.95, 4.3, 0, 0.35, WHITE], ['Q', 0.62, 4.05, 3.95, 4.3, 0, 0.35, WHITE], ['P', 0.35, 5.65, 4.55, 5.5, 0.1, 0.6, GREY], ['Q', 0.62, 4.05, 4.55, 5.5, 0.1, 0.6, GREY],
    ...[['P', 1.2, 4], ['Q', 1.9, 3.9]].map(([f, a, z]) => [f, a, z, 4.75, 6.2, 0.62, 0.74, 0x1f56b0]), ['R', 0.45, 2.3, 0, 0.85, 0.05, 0.12, 0xe3ded2], ['R', 0.45, 2.3, 0, 0.18, 0.12, 0.16, 0xc99a3f],
  ],
  // the bay of red tiles over the shop, and the balconies that go round the corner over it
  rounds: [['P', PL, -0.25, 1.35, 5.5, 6.7, 0xa4513f, -95, 80], ['P', PL, -0.25, 1.32, 6.7, 7.6, 0, -95, 80, BIG, 5, OFFICE, 1], ['P', PL, -0.25, 1.4, 7.6, 7.95, 0xa4513f, -95, 80], ...to(6, 1).flatMap((k) => { const y = G1 + F1 * k; return [['P', PL, -0.4, 2.3, y - 0.25, y + 1, WHITE, -95, 80], ['P', PL, -0.4, 2.33, y + 0.3, y + 0.72, 0x7c6158, -92, 77]]; })],
  cloths: [['R', 0.1, RL, 3.8, 2, 0.55, 0x8b8277, 0.15], ['T', 0.1, TL, 3.8, 2, 0.55, 0x8b8277, 0.15], ['Q', 0.7, 4, 3, 0.9, 0.3, 0xcfcbc0, 0.1]], sun: true,
  boards: [
    ...lace.flatMap(([f, a, z, o]) => to(6, 1).map((k) => [f, a + 0.25, z - 0.25, G1 + F1 * k + 0.22, G1 + F1 * k + 0.76, o + 0.02, 'lattice'])), ['P', 0.4, 5.6, 2.9, 3.9, 0.08, 'pata', 0.15], ['Q', 0.65, 4, 2.95, 3.9, 0.08, 'pata2', 0.15], ['P', 4.35, 5.5, 3.25, 4.4, 0.4, 'disc', 0.2], ['Q', 0.8, 1.95, 3.25, 4.4, 0.4, 'disc', 0.2],
    ['P', 1.25, 3.95, 4.8, 6.15, 0.76, 'employ', 0.4], ['Q', 1.95, 3.85, 4.8, 6.15, 0.76, 'employ', 0.4], ['R', RL - 1.7, RL - 0.25, 4.05, 4.55, 0.6, 'cube', 0.5], ['T', 2.3, 5.5, 0.05, 1.1, 0.1, 'navy', 0.1], ['P', 5.75, 6.35, 0.1, 2.5, 0.32, 'cards'], ['Q', 0.02, 0.6, 0.1, 2.5, 0.32, 'cards'],
  ],
  pictures: {
    lattice: [260, 44, lattice], disc: disc('#5b6166'), navy: [260, 86, (g, w, h) => { ground(g, w, h, '#26307c'), says(g, 'Hey, Cubers!', w * 0.74, h * 0.4, w * 0.42, 'round', 20, '#e6e8f4'); }],
    pata: [520, 100, (g, w, h) => { ground(g, w, h, '#1d2430'); PATA(g, w * 0.3, h * 0.55, w * 0.46); }], pata2: [335, 95, (g, w, h) => { ground(g, w, h, '#1d2430'); PATA(g, w * 0.7, h * 0.58, w * 0.52); }],
    employ: [300, 145, (g, w, h) => { ground(g, w, h, '#1f5fc0'), EMPLOY(g, w, h); }], cube: [150, 52, (g, w, h) => { ground(g, w, h, '#4d5358'), says(g, '[cube]', w / 2, h * 0.52, w * 0.94, 'round', 40, '#f1efe9'); }],
    cards: [60, 240, (g, w, h) => { const r = die(17); ground(g, w, h, '#2a2526'); for (let y = 6; y < h - 20; y += 30) for (let x = 5; x < w - 20; x += 27) (g.fillStyle = ['#d9b36a', '#c96f7c', '#e6dcc8', '#8a5a78', '#b98a4a'][Math.floor(5 * r())]), g.fillRect(x, y, 22, 24); }],
  },
  glows: [['P', 3, 1.4, 3, 2.3, 2, 1.4], ['Q', 2.4, 1.4, 3, 2.3, 2, 1.4], ['R', 2, 1.5, 3, 2.4, 2, 1.5], ['T', 3, 1.5, 3, 2.4, 2, 1.5]],
};
function PATA(g, x, y, wide) { says(g, 'pataouga', x, y, wide, 'round', 42, '#eceae4'); }
function EMPLOY(g, w, h) { (g.fillStyle = '#e6ecf7'); g.fillRect(w * 0.2, h * 0.78, w * 0.6, h * 0.08), says(g, 'EMPLOY', w * 0.5, h * 0.3, w * 0.8, 'plain', h * 0.34, '#eef2fa'), says(g, 'EDU', w * 0.62, h * 0.58, w * 0.5, 'plain', h * 0.3, '#eef2fa', 400); }

// ---- the white flats beside it
const G2 = 4.2, F2 = 2.9, PALE = 0xe6e4de, bRing = [[58.1, 33.1, 1], [24.3, 44.9, 1], [18.9, 28, 0], [29.5, 24.3, 1], [51.9, 16.2, 2]], BL = far(bRing, 1), BS = far(bRing, 0), RAIL = 0xc9cbc9;
const bOpen = [rows('W', to(5), G2, F2, [[0.9, 2], [2.9, 3.9], [6, 7.1], [8.7, 9.8], [11.4, 12.6], [14.7, 16.3]], [[0.2, 4.5, 1.2, 'bars', PALE, RAIL], [5.05, 13.5, 1.3, 'bars', PALE, RAIL], [14.15, 17.5, 1.2, 'bars', PALE, RAIL]], { seed: 21 }), rows('S', to(6), G2, F2, [[2, 3.2], [6.2, 7.2, 0.9], [10, 11.6], [14.4, 15.6], [19, 20.2, 0.9], [23, 24.6], [28, 29.4], [32, 33.2, 0.9]], [[9.2, 16.6, 1.1, 'bars', PALE, RAIL], [22.2, 30.4, 1.1, 'bars', PALE, RAIL]], { seed: 33 }), rows('N', to(6), G2, F2, [[16, 17, 0.9], [20, 21, 0.9]], [], { seed: 4 })];
const white = {
  name: 'stratou-kaftantzoglou white', at: AT, seed: 28340, levels: 7, gf: G2, fh: F2, back: 0, first: 9, paint: PALE, worn: 0.3, ring: bRing, frames: { S: { wall: 0 }, W: { wall: 1 }, N: { wall: 3 } }, storeys: bare(bRing, 0, 1, 2, 3),
  plain: [['W', 0, null, -0.8, G2, 0, 0x55534f], ['S', 0, null, -0.8, G2, 0, 0xb9b6ae], ['N', 0, null, -0.8, G2, 0, PALE]],
  panes: [...all(bOpen, 'panes'), ['W', 0.6, 4.4, 0.4, 2.9, 0.06, BIG, SMALL, 3], ['W', 5.7, 7.7, 0.5, 2.9, 0.06, BIG, SMALL, 2], ['W', 8.4, 10.4, 1.4, 2.9, 0.06, BIG, SMALL, 1], ['W', 11, 13.3, 0.2, 2.9, 0.06, BIG, SMALL, 2], ['W', 14.2, 17.2, 0.5, 2.9, 0.06, BIG, SMALL, 2], ['S', 1, 5, 0.6, 2.9, 0.06, BIG, SMALL, 3], ['S', 20, 24, 0.6, 2.9, 0.06, BIG, SMALL, 3], ['W', 5.3, 13.3, G2 + 5 * F2 + 0.1, G2 + 5 * F2 + 2.2, 0.07, BIG, 0, 7, 6]],
  boxes: [
    ...all(bOpen, 'boxes'), ...[[4.6, 5], [13.6, 14.05]].map(([a, z]) => ['W', a, z, G2, G2 + 6 * F2, 0, 0.6, PALE]), ['W', 0, BL, G2 - 0.75, G2 - 0.2, 0, 1.15, PALE], ['W', -0.2, BL + 0.2, G2 + 6 * F2 - 0.1, G2 + 6 * F2 + 0.15, -0.5, 1.3, PALE], ['W', 0.2, 17.5, G2 + 5 * F2 - 0.2, G2 + 5 * F2, 0, 1.3, PALE], ['S', -0.2, BS, G2 + 6 * F2 - 0.1, G2 + 6 * F2 + 0.15, -0.5, 0.5, PALE],
    ...[0, 5.0, 13.6, 17.3].map((u) => ['W', u, u + 0.45, -0.6, G2 - 0.2, 0, 0.28, 0xd9d6ce]), ['W', 5.45, 5.68, 0, 3.3, 0, 0.14, 0x47708c], ['W', 7.72, 7.95, 0, 3.3, 0, 0.14, 0x47708c], ['W', 5.45, 7.95, 0, 0.5, 0, 0.14, 0x47708c],
    ['W', 8, 13.55, 2.95, 3.45, 0, 0.2, 0x7e382e], ['W', 8, 8.35, 0, 2.95, 0, 0.2, 0x7e382e], ['W', 10.45, 10.95, 0, 2.95, 0, 0.2, 0x7e382e], ['W', 13.3, 13.58, 0, 2.95, 0, 0.2, 0x7e382e], ['W', 8.35, 10.45, 0.1, 1.35, 0, 0.12, 0xe9e8e4], ['W', 14.05, 17.3, 2.95, 3.4, 0, 0.15, 0x34363a],
    ...[[6.9, 1], [11, 1], [3.9, 2], [7.7, 2], [7.7, 3], [10.4, 3]].map(([u, k]) => ['W', u + 0.3, u + 1.1, G2 + F2 * k + 1.9, G2 + F2 * k + 2.45, 0.02, 0.34, 0xdedcd6]),
  ],
  rails: [...all(bOpen, 'rails'), ['W', 0.2, 17.5, G2 + 5 * F2, 0.95, 1.26, 'bars', RAIL]],
  cloths: [['W', 5.2, 9, G2 + 2.4, 1.2, 0.5, 0xcfcabc, 0.1], ['W', 5.2, 13.4, G2 + 3 * F2 + 2.5, 1.2, 0.6, 0xc9cbd0, 0.1]], sun: true, boards: [['W', 14.9, 16.6, 2.93, 3.42, 0.17, 'vet', 0.25]], pictures: { vet: plate(170, 49, '#2b2a30', [['ΚΤΗΝΙΑΤΡΕΙΟ', 0.6, 'plain', 22, '#e4e1da']]) },
  street: [['mulberry', 'W', 2.6, 3.4, 0.9], ['lamp', 'W', 16.2, 3]], glows: [['W', 6.7, 1.4, 3, 2.2, 1.9, 1.1], ['W', 11, 1.4, 3, 2.2, 1.9, 1.1], ['W', 15.8, 1.4, 3, 2.2, 1.9, 0.9]],
};

// ---- the French institute: a round hall behind trees, a tall white block, and between it and the long wing a window like a net
const CHALK = 0xe6e2d6, iRing = [[-7.4, 57.4, 2], [-25.4, 63.7, 1], [-28.3, 54.6, 1], [-28.9, 49.4, 1], [-27.8, 44.5, 1], [-25.1, 40.1, 1], [-21.1, 36.9, 1], [-16.3, 35.2, 1], [-10.8, 35.7, 2], [-10.5, 33.1, 1], [-6.3, 34, 1], [-3.4, 36.3, 1], [-4.2, 38.5, 1], [-1.7, 41.3, 1], [2.5, 53.4, 2], [1.3, 53.8, 1], [4.7, 63.5, 0], [-4.1, 66.7, 1]];
const HALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], IL = far(iRing, 13), GL = far(iRing, 15);
const net = (g, w, h) => { ground(g, w, h, '#343a42'); const r = die(19), nx = 15, ny = 9; for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) (g.fillStyle = `rgba(120,140,165,${0.05 + 0.3 * r()})`), g.fillRect((w * x) / nx, (h * y) / ny, w / nx, h / ny); (g.strokeStyle = '#cbc8be'), (g.lineWidth = 3); for (let x = 0; x <= nx; x++) g.beginPath(), g.moveTo((w * x) / nx, 0), g.lineTo((w * x) / nx, h), g.stroke(); for (let y = 0; y <= ny; y++) g.beginPath(), g.moveTo(0, (h * y) / ny), g.lineTo(w, (h * y) / ny), g.stroke(); (g.strokeStyle = '#eceae2'), (g.lineWidth = 5); for (const y of [0.27, 0.75]) for (let k = 0; k < 9; k++) { const x = w * (0.32 + 0.068 * k), a = 12 + 8 * r(); g.beginPath(), g.moveTo(x - 9, h * y - a), g.lineTo(x - 9, h * y + a), g.moveTo(x + 7 * r(), h * y - a), g.lineTo(x + 7, h * y + a), g.moveTo(x - 9, h * y), g.lineTo(x + 7, h * y + 6 - 12 * r()), g.stroke(); } };
const flag = (u, cols, across) => [['c10', u, u + 0.07, 10.2, 14.4, -2, -1.93, 0xd9d9d6], ...cols.map((c, k) => (across ? ['c10', u + 0.07, u + 1.15, 14.3 - 0.2 * (k + 1), 14.3 - 0.2 * k, -1.98, -1.95, c] : ['c10', u + 0.07 + 0.36 * k, u + 0.43 + 0.36 * k, 13.45, 14.3, -1.98, -1.95, c]))];
const institute = {
  name: 'stratou-kaftantzoglou institute', at: AT, seed: 8540, levels: 3, gf: 3.4, fh: 3.4, back: 0, first: 9, paint: CHALK, worn: 0.2, style: 1, ring: iRing, frames: { E: { wall: 13 }, G: { wall: 15 }, S: { wall: 17 }, ...Object.fromEntries(HALL.map((i) => [`c${i}`, { wall: i }])) }, storeys: bare(iRing, ...HALL, 13, 14, 15, 17),
  plain: [...HALL.map((i) => [`c${i}`, 0, null, -0.8, 3.4, 0, CHALK]), ['E', 0, null, -0.8, 3.4, 0, CHALK], ['G', 0, null, -0.8, 3.4, 0, CHALK], ['S', 0, null, -0.8, 3.4, 0, CHALK]],
  panes: [...HALL.filter((i) => ![8, 11].includes(i)).flatMap((i) => [[`c${i}`, 0.25, far(iRing, i) - 0.25, 8.3, 9.3, 0.06, BIG, OFFICE, 4, 2], [`c${i}`, 0.3, far(iRing, i) - 0.3, 0.9, 2.6, 0.06, BIG, OFFICE, 3]]), ['E', 1.2, 2.4, 5.6, 6.5, 0.06, BIG, OFFICE, 1, 1], ['E', 1, 4.6, 0.2, 3, 0.06, BIG, OFFICE, 3], ['E', 6, 11.8, 0.9, 2.7, 0.06, BIG, OFFICE, 5], ...[0.9, 3.2, 5.5, 7.8].map((u) => ['G', u, u + 1.5, 0.1, 2.7, 0.06, BIG, OFFICE, 2])],
  boxes: [
    // the block stands higher than the rest
    ['E', 0, IL, 10.2, 13.4, -9.5, 0.02, CHALK], ['E', -0.05, IL + 0.05, 13.4, 13.55, -9.6, 0.1, 0xd3cfc3], ['E', 0, 0.9, -0.6, 4.2, 0, 0.35, CHALK], ['E', 4.7, 5.3, -0.6, 4.2, 0, 0.35, CHALK], ['E', 0, 5.3, 3.1, 4.2, 0, 0.35, CHALK],
    ['G', 0, GL, 9.7, 10.35, 0, 0.3, CHALK], ['G', 0, GL, 3.2, 4.1, 0, 0.3, CHALK], ['G', 0, 0.55, -0.6, 9.7, 0, 0.3, CHALK], ['G', GL - 0.3, GL, -0.6, 9.7, 0, 0.3, CHALK], ...[2.55, 4.85, 7.15].map((u) => ['G', u, u + 0.5, -0.6, 3.2, 0, 0.2, CHALK]),
    ...HALL.flatMap((i) => [[`c${i}`, -0.05, far(iRing, i) + 0.05, 9.5, 10.25, 0, 0.3, CHALK], [`c${i}`, -0.05, far(iRing, i) + 0.05, 7.6, 7.85, 0, 0.12, 0xcfcabb]]),
    ...flag(-0.6, [0x2b3f8f, 0xeeece6, 0xb83a3a]), ...flag(1.2, [0x2b479f, 0x2b479f, 0x2b479f]), ...flag(3, [0x3a78b8, 0xeeece6, 0x3a78b8, 0xeeece6], true),
  ],
  boards: [['G', 0.56, GL - 0.31, 4.1, 9.7, 0.06, 'net', 0.05]], pictures: { net: less(0.74, 560, 335, net) },
};

// ---- the brown block on its lawn
const MUD = 0x9a8260, OCHRE = 0xc9ab66, G4 = 3.9, F4 = 2.72, tRing = [[-37.7, 31.7, 1], [-73, 46, 2], [-74.2, 35.5, 2], [-71.8, 34, 2], [-69.2, 33.7, 2], [-69.9, 28.5, 2], [-75.2, 29.2, 2], [-76.6, 18.7, 1], [-39.6, 15.1, 1]], HW = far(tRing, 8), HN = far(tRing, 7), HS = far(tRing, 0);
const tOpen = [rows('E', to(8), G4, F4, [[2.1, 3.3], [5.4, 6.5], [8, 9, 0.8], [10, 10.8, 0.8], [12.6, 14.4]], [[1.3, HW - 1.3, 1.3, 'bars', 0x8d7a5e, 0x6b6153]], { seed: 13, shut: 0xc2bba8 }), ...['N', 'S'].map((f, k) => rows(f, to(8), G4, F4, [[3, 4.4], [8, 9.2], [12, 13.6], [17, 18.2], [22, 23.6], [27, 28.2], [32, 33.4]], [[2, 10.4, 1.2, 'bars', 0x8d7a5e, 0x6b6153], [16, 24.6, 1.2, 'bars', 0x8d7a5e, 0x6b6153]], { seed: 14 + k, shut: 0xc2bba8 }))];
const tower = {
  name: 'stratou-kaftantzoglou tower', at: AT, seed: 10065, levels: 9, gf: G4, fh: F4, back: 0, first: 9, paint: OCHRE, worn: 0.3, ring: tRing, frames: { S: { wall: 0 }, N: { wall: 7 }, E: { wall: 8 } }, storeys: bare(tRing, 0, 7, 8),
  plain: [['E', 0, null, -0.8, G4, 0, 0x8c8474], ['N', 0, null, -0.8, G4, 0, MUD], ['S', 0, null, -0.8, G4, 0, MUD]],
  panes: [...all(tOpen, 'panes'), ['E', 1.6, 6.6, 0.4, 2.7, 0.06, BIG, CAFE, 4], ['E', 7.4, 9.6, 0.05, 2.6, 0.06, BIG, CAFE, 2], ['E', 10.4, 15.2, 0.4, 2.7, 0.06, BIG, CAFE, 4]],
  boxes: [
    ...all(tOpen, 'boxes'), ['E', 0, 1.25, -0.6, G4 + 8 * F4, 0, 1.3, MUD], ['E', HW - 1.25, HW, -0.6, G4 + 8 * F4, 0, 1.3, MUD], ['E', -0.1, HW + 0.1, G4 + 8 * F4 - 0.2, G4 + 8 * F4 + 0.25, -0.5, 1.5, MUD], ['N', 0, HN, G4 + 8 * F4 - 0.2, G4 + 8 * F4 + 0.2, -0.3, 0.3, MUD], ['S', 0, HS, G4 + 8 * F4 - 0.2, G4 + 8 * F4 + 0.2, -0.3, 0.3, MUD],
    ['E', 2, HW - 2, G4 + 8 * F4 + 1.9, G4 + 8 * F4 + 2.05, -5, 0.6, 0x7a6b52], ...[2.4, 8, 14].map((u) => ['E', u, u + 0.25, G4 + 8 * F4 + 0.2, G4 + 8 * F4 + 1.9, 0, 0.25, 0x7a6b52]),
    ...[1.25, 6.7, 9.8, 15.1].map((u) => ['E', u, u + 0.5, -0.6, 3.2, 0.9, 1.3, 0xbdb3a0]), ...[1.4, 5.2, 9, 12.9].map((u, k) => ['E', u - 0.4 + 0.02 * k, u + 3.3, 3.1 + 0.01 * k, 3.35 + 0.01 * k, 0, 3.4, 0xb7b1a4]),
  ],
  rails: all(tOpen, 'rails'), cloths: [1, 2, 4, 6].map((k) => ['E', 1.4, HW - (k % 2 ? 1.4 : 7), G4 + F4 * k + 2.5, 1.2, 0.35, 0xcfc8b4, 0.1]), sun: true,
  boards: [['E', 8.2, 12.5, 3.95, 5.05, 1.36, 'grill', 0.4]], pictures: { grill: [344, 88, (g, w, h) => { ground(g, w, h, '#d6d3ca'), says(g, 'τηγανιές', w * 0.45, h * 0.3, w * 0.7, 'round', 42, '#5d6266'), says(g, '&σχάρες', w * 0.45, h * 0.72, w * 0.7, 'round', 42, '#5d6266'); }] }, street: [['cypress', 'E', -3, 6, 1], ['pine', 'E', 19.5, 7, 0.9]], glows: [['E', 5, 2, 4, 2.6, 2.3, 1.1], ['E', 11.5, 2, 4, 2.6, 2.3, 1.1]],
};

export const PORTRAITS = { '26_31': { 28910: ert, 28341: cube, 28340: white, 8540: institute, 10065: tower } };
