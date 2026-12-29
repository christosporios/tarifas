// Εγνατία at Παλαιολόγου, measured on panoramas of 4 May 2026 (mapillary 819910157849248, 850612791402780, 1475647440684592, 2050598053006331, 2150693915780797)
// and 11 August 2026 (891991920259921, 908716515625041, 1039101478956709, 1088118620393646, 1721148205803763). All were taken on working days. See src/world/portrait.js for what the numbers are.
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, MARKET, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [775, -47], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Tags that say nothing: fat loops in some colours. */
const tags = (seed, back, cols) => (g, w, h) => {
  const r = dice(seed); ground(g, w, h, back), (g.fillStyle = 'rgba(0,0,0,.12)'); for (let y = 3; y < h; y += 8) g.fillRect(0, y, w, 2);
  g.lineCap = g.lineJoin = 'round';
  for (let k = 0; k < cols.length; k++) for (const [q, c] of [[13, '#1d1c1f'], [8, cols[k]]]) { const s = dice(seed * 31 + k * 7); let x = w * 0.06, y = h * (0.35 + 0.4 * s()); (g.lineWidth = q), (g.strokeStyle = c), g.beginPath(), g.moveTo(x, y); while (x < w * 0.92) { const a = x + w * (0.05 + 0.08 * s()), b = h * (0.15 + 0.7 * s()); g.quadraticCurveTo(x + w * 0.1, h * s(), a, b), (x = a); } g.stroke(); }
  (g.fillStyle = 'rgba(255,255,255,.2)'); for (let k = 0; k < 12; k++) g.fillRect(w * r(), h * r(), 14, 3);
};

// ---- BLACK's Spot and CIGNAL under the pale flats
const PALE = 0xf0eee8, EDGE = 0x7d828b, BLK = 0x1c1c1e;
const spot = {
  name: 'egnatia-palaiologou spot', at: AT, seed: 24418, levels: 8, gf: 4.7, fh: 3, back: 0, first: 1, paint: PALE, worn: 0.1, slab: [0.3, EDGE], flats: { rail: 'bars', iron: 0xb9bfc2, cloth: false },
  ring: [[-22.8, -1.7, 1], [-12.3, 5.4, 1], [-21.4, 18.5, 0], [-33.9, 9.4, 0], [-26.1, -1.2, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, C: { wall: 4 } }, storeys: { 0: [[2.4, 'blind'], [12.67, 'flats', { deep: 1.5 }]], 1: [[7.5, 'flats'], [13.6, 'flats'], [15.96, 'blind']], 4: [[3.34, 'flats', { deep: 1.5 }]] },
  plain: [['N', 0, null, -0.8, 4.7, 0, 0x77716a], ['E', 0, null, -0.8, 4.7, 0, 0xb9b3a8], ['C', 0, null, -0.8, 4.7, 0, 0x857d73]],
  panes: [['N', 1, 4.1, 0.05, 2.7, 0.05, BIG, MARKET, 2], ['N', 5, 7, 1, 2.7, 0.05, BIG, CAFE, 1], ['N', 8.3, 12.2, 0.1, 2.9, 0.05, BIG, CLOTHES, 2], ['C', 0.9, 2.4, 0, 2.8, 0.05, DOOR], ['E', 12.3, 15.4, 0.8, 2.7, 0.05, BIG, CAFE, 2], ['E', 1, 3.6, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['E', 5, 6.3, 0, 2.7, 0.05, DOOR], ['E', 7.4, 10.4, 0.1, 2.8, 0.05, BIG, SMALL, 2]],
  boxes: [
    ['N', -0.6, 7.9, 3.35, 4.35, 0, 1, BLK], ['E', 11.6, 16.9, 3.35, 4.35, 0, 1, BLK], ['N', 0, 0.9, -0.6, 3.35, 0, 0.16, BLK], ['N', 4.15, 4.95, -0.6, 3.35, 0, 0.16, BLK], ['N', 7.05, 7.8, -0.6, 3.35, 0, 0.16, BLK], ['N', 5, 7.05, 0, 0.95, 0, 0.12, 0xb9beba], ['E', 11.6, 12.2, -0.6, 3.35, 0, 0.16, BLK], ['E', 12.2, 15.5, -0.2, 0.75, 0, 0.14, BLK], ['E', 15.5, 15.96, -0.6, 3.35, 0, 0.16, BLK],
    ['N', 7.9, 12.67, 4.35, 4.7, 0, 1.2, 0x6c7078], ['C', 0, 3.3, 4.35, 4.7, 0, 1.2, 0x6c7078], ['N', 7.95, 8.25, -0.6, 4.3, 0, 0.14, 0x8c857b], ['N', 12.25, 12.67, -0.6, 4.3, 0, 0.14, 0x8c857b],
    // the newspapers on their stands
    ['N', 0.1, 0.8, 0, 2.2, 0.16, 0.45, 0x5a5c60], ['N', 4.2, 4.9, 0, 1.7, 0.16, 0.45, 0x5a5c60],
  ],
  cloths: [['N', 1.2, 7.7, 3.3, 1.5, 0.6, 0xe9e7e1, 0.2]], sun: true,
  // the thin iron bow over the black sign
  rails: up(6, (k) => [['N', 0.2 + 1.2 * k, 1.4 + 1.2 * k, 4.35, 0.25 + 0.16 * Math.min(k, 5 - k) + 0.1, 0.9, 'bars', 0x1c1c1e]]),
  boards: [['N', -0.55, 7.85, 3.4, 4.3, 1.02, 'spot', 0.7], ['E', 11.7, 16.8, 3.4, 4.3, 1.02, 'spot2', 0.5], ['N', 1.2, 7.7, 2.75, 3.28, 0, 'stripes', 0, 'cloth'], ['N', 0.12, 0.78, 0.1, 2.15, 0.47, 'papers', 0.1], ['N', 4.22, 4.88, 0.1, 1.65, 0.47, 'papers', 0.1], ['N', 9.1, 11.5, 3.35, 4.1, 0.1, 'cignal', 0.7], ['E', 12.4, 13.6, 0.9, 2.6, 0.07, 'menu', 0.3]],
  pictures: {
    spot: [640, 69, (g, w, h) => { ground(g, w, h, '#1c1c1e'), says(g, 'BLACK’s', w * 0.26, h * 0.52, w * 0.22, 'slab', 44, '#efece4'), says(g, 'Spot', w * 0.42, h * 0.5, w * 0.1, 'brush', 42, '#d5a640'), (g.strokeStyle = '#d5a640'), (g.lineWidth = 4), g.beginPath(), g.arc(w * 0.12, h * 0.42, 14, 0.9, 2.3, true), g.lineTo(w * 0.12, h * 0.9), g.closePath(), g.stroke(); }],
    spot2: [380, 67, (g, w, h) => { ground(g, w, h, '#1c1c1e'), says(g, 'BLACK’s', w * 0.4, h * 0.52, w * 0.4, 'slab', 44, '#efece4'), says(g, 'Spot', w * 0.7, h * 0.5, w * 0.2, 'brush', 42, '#d5a640'); }],
    stripes: [400, 60, (g, w, h) => { ground(g, w, h, '#eceae4'), (g.fillStyle = '#2b2b2d'); for (let x = 0; x < w; x += 20) g.fillRect(x, 0, 10, h); }],
    papers: [66, 200, (g, w, h) => { const r = dice(8); ground(g, w, h, '#6b6d70'); for (let y = 4; y < h; y += 28) for (let x = 3; x < w; x += 21) (g.fillStyle = ['#e9e4d6', '#c9b9a4', '#9fb0bd', '#d8b98c', '#f3f1ea', '#b8564c'][Math.floor(6 * r())]), g.fillRect(x, y, 18, 24), (g.fillStyle = 'rgba(30,30,30,.5)'), g.fillRect(x + 2, y + 4, 14, 3); }],
    cignal: plate(240, 75, '#a3252e', [['CIGNAL', 0.54, 'wide', 44, '#f2ebe6']]), menu: [120, 170, (g, w, h) => { ground(g, w, h, '#3a1714'), (g.fillStyle = '#c4362b'), g.fillRect(6, 6, w - 12, h * 0.18), (g.fillStyle = '#c98a4a'); for (const y of [0.4, 0.62, 0.84]) g.beginPath(), g.ellipse(w * 0.5, h * y, w * 0.3, h * 0.07, 0, 0, 7), g.fill(); }],
  },
  street: [['clear', 'N', 11.7, 2.5, 2, 'tree']],
  glows: [['N', 2.6, 1.5, 3, 2.3, 2.1, 1.7], ['N', 6, 1.5, 3, 2.3, 2.1, 1.6], ['N', 10.2, 1.4, 3, 2.4, 2, 1.6], ['E', 13.8, 1.5, 3, 2.3, 2, 1.5]],
};

// ---- the shop painted blue
const BLUE = 0x2b2c80;
const blue = {
  name: 'egnatia-palaiologou blue', at: AT, seed: 31608, levels: 8, gf: 4.7, fh: 3, back: 0, first: 1, paint: 0xdddbd4, worn: 0.3, slab: [0.3, EDGE], flats: { rail: 'bars', iron: 0x8b9297, cloth: false },
  ring: [[-40.1, 0.8, 1], [-26.1, -1.2, 0], [-35.6, 11.6, 0], [-38.9, 9.2, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[4.4, 'flats'], [7.2, 'blind'], [14.14, 'flats']] },
  plain: [['N', 0, null, -0.8, 4.7, 0, BLUE, 0.2]],
  panes: [['N', 3.4, 6.4, 0.6, 3, 0.05, BIG, SMALL, 2], ['N', 7.2, 10.1, 0.6, 3, 0.05, BIG, SMALL, 2], ['N', 11, 12.2, 0, 2.7, 0.05, DOOR], ['N', 12.7, 13.9, 0.5, 2.9, 0.05, BIG, SMALL, 1], ...up(7, (k) => [['N', 5, 6.4, 5.6 + 3 * k, 7 + 3 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['N', 0, 14.1, 4.35, 4.7, 0, 1.2, 0x6c7078], ['N', 6.5, 7.1, -0.6, 3.6, 0, 0.12, 0x24256e], ['N', 10.2, 10.8, -0.6, 3.6, 0, 0.12, 0x24256e], ['N', 0, 14.1, 3.6, 3.75, 0, 0.1, 0x222360]],
  boards: [['N', 0.3, 3.2, 0.2, 2.4, 0.04, 'scribble'], ['N', 12.6, 14, 2.95, 3.5, 0.06, 'note', 0.15]],
  pictures: { scribble: [220, 166, (g, w, h) => { const r = dice(77); ground(g, w, h, '#2b2c80'), (g.lineCap = 'round'), (g.lineWidth = 3); for (let k = 0; k < 7; k++) { (g.strokeStyle = k % 3 ? '#cfd2ea' : '#8fd6d2'), g.beginPath(); let x = w * r() * 0.7, y = h * (0.2 + 0.7 * r()); g.moveTo(x, y); for (let q = 0; q < 6; q++) (x += 8 + 14 * r()), g.quadraticCurveTo(x - 8, y - 26 * r(), x, y + 14 * (r() - 0.5)); g.stroke(); } }], note: plate(120, 47, '#d9d4c4', [['▬▬ ▬ ▬', 0.5, 'plain', 16, '#4a4c52']]) },
  glows: [['N', 5, 1.3, 3, 2, 2, 1.9], ['N', 8.6, 1.3, 3, 2, 2, 1.9]],
};

// ---- the yellow public building with its stairs, its fence and the shut kiosk before it
const YOLK = 0xdfc58c, CORN = 0xe9dfc4, SHUT = '#3e4642';
const shutters = (g, w, h) => { ground(g, w, h, '#e6dcc2'), (g.fillStyle = SHUT), g.fillRect(w * 0.12, h * 0.03, w * 0.76, h * 0.94), (g.fillStyle = '#2c3230'); for (let y = h * 0.06; y < h * 0.94; y += 7) g.fillRect(w * 0.15, y, w * 0.32, 3), g.fillRect(w * 0.53, y, w * 0.32, 3); (g.fillStyle = '#5a625d'), g.fillRect(w * 0.485, h * 0.03, 4, h * 0.94); };
const EN = [[1.6, 3], [5.2, 6.6], [16.6, 18]], WN = [[2, 3.4], [7.2, 8.6], [12.4, 13.8]];
const school = {
  name: 'egnatia-palaiologou school', at: AT, seed: 21950, levels: 2, gf: 5.6, fh: 4.9, back: 0, first: 9, paint: YOLK, worn: 0.25,
  ring: [[0.3, 14, 1], [17.2, 25.7, 2], [8.7, 37.8, 2], [3.3, 34.1, 2], [0.5, 38.1, 2], [-5.1, 34.1, 1], [-2.9, 31, 1], [-8.8, 26.9, 1]], frames: { N: { wall: 0 }, W: { wall: 7 } }, storeys: { 0: [[20.56, 'blind']], 7: [[15.78, 'blind']] },
  plain: [['N', 0, null, -0.8, 5.6, 0, YOLK], ['W', 0, null, -0.8, 5.6, 0, YOLK]],
  boxes: [
    ...['N', 'W'].flatMap((f) => { const l = f === 'N' ? 20.56 : 15.78; return [[f, 0, l, -0.6, 1.35, 0, 0.14, 0xcfc5ab], [f, 0, l, 1.35, 1.55, 0, 0.22, CORN], [f, 0, l, 5.35, 5.75, 0, 0.26, CORN], [f, 0, l, 10, 10.5, 0, 0.4, CORN], [f, 0, 0.8, 1.55, 10, 0, 0.14, CORN], [f, l - 0.8, l, 1.55, 10, 0, 0.14, CORN]]; }), ['N', 8.6, 9.3, 1.55, 10, 0, 0.14, CORN], ['N', 14.6, 15.3, 1.55, 10, 0, 0.14, CORN],
    ...EN.concat([[9.9, 11.1], [12.8, 14]]).map(([a, z]) => ['N', a - 0.35, z + 0.35, 9.2, 9.4, 0, 0.2, CORN]), ...EN.map(([a, z]) => ['N', a - 0.35, z + 0.35, 4.75, 4.95, 0, 0.2, CORN]), ...WN.flatMap(([a, z]) => [['W', a - 0.35, z + 0.35, 4.75, 4.95, 0, 0.2, CORN], ['W', a - 0.35, z + 0.35, 9.2, 9.4, 0, 0.2, CORN]]),
    // the stairs between their low walls
    ...up(6, (k) => [['N', 9.6, 14.3, -0.3, 1.4 - 0.23 * k, 0, 0.5 + 0.32 * k, 0xd2ccbe]]), ['N', 9.2, 9.6, -0.3, 1.75, 0, 1.6, 0xe6dfcc], ['N', 14.3, 14.7, -0.3, 1.75, 0, 1.6, 0xe6dfcc],
    // the fence of Παλαιολόγου
    ['W', 1, 15.6, -0.3, 0.85, 1.9, 2.2, 0xd6bf8c], ...up(6, (k) => [['W', 0.9 + 2.9 * k, 1.4 + 2.9 * k, -0.3, 2.3, 1.8, 2.3, 0xdcc798]]), ['W', 11, 11.7, 11.3, 12.6, -3, -2.3, 0xa8653f],
    // the kiosk, shut and painted all over
    ['W', -2.1, 0.4, -0.2, 2.5, 0.5, 3.1, 0x9b9c98], ['W', -1.8, 0.1, 3.05, 3.45, 0.8, 2.8, 0xe4e2da],
  ],
  cloths: [['N', -0.4, 21, 11.5, 3.5, 1, 0x99553c, -3], ['W', -0.4, 16.2, 11.5, 3.5, 1, 0x99553c, -3], ['W', -2.9, 1.2, 3.1, 1.3, 0.55, 0xe9e6dc, 2.9]],
  floors: [['W', [[-2.9, 0.3], [1.2, 0.3], [1.2, 3], [-2.9, 3]], 3.05, true, 0xe9e6dc], ['W', [[-2.9, 0.3], [1.2, 0.3], [1.2, 3], [-2.9, 3]], 2.6, false, 0xcfcabd]],
  rails: up(5, (k) => [['W', 1.4 + 2.9 * k, 3.8 + 2.9 * k, 0.85, 1.3, 2.05, 'bars', 0x25272a]]),
  boards: [...EN.flatMap(([a, z]) => [['N', a, z, 2, 4.7, 0.05, 'shut'], ['N', a, z, 6.4, 9.15, 0.05, 'shut']]), ['N', 9.9, 11.1, 6.4, 9.15, 0.05, 'shut'], ['N', 12.8, 14, 6.4, 9.15, 0.05, 'shut'], ...WN.flatMap(([a, z]) => [['W', a, z, 2, 4.7, 0.05, 'shut'], ['W', a, z, 6.4, 9.15, 0.05, 'shut']]), ['N', 9.6, 14.3, 1.4, 5.3, 0.04, 'hall', 0.1], ['W', -2.05, 0.35, 0, 2.45, 3.13, 'star'], ['N', 21.1, 23.6, 0, 2.45, 2.13, 'star'], ...[1.6, 6.2, 10].map((u) => ['N', u, u + 1, 0.2, 0.75, 0.16, 'grate'])],
  pictures: {
    shut: [110, 210, shutters], grate: [60, 34, (g, w, h) => { ground(g, w, h, '#26282a'), (g.fillStyle = '#8b8779'); for (let x = 5; x < w; x += 9) g.fillRect(x, 0, 2, h); }],
    hall: [330, 270, (g, w, h) => { ground(g, w, h, '#8f7a4c'), (g.fillStyle = '#b89c5e'), g.fillRect(0, 0, w * 0.2, h), g.fillRect(w * 0.8, 0, w * 0.2, h), (g.fillStyle = '#2a221b'), g.fillRect(w * 0.36, h * 0.16, w * 0.28, h * 0.84), (g.fillStyle = '#493a2b'), g.fillRect(w * 0.38, h * 0.3, w * 0.11, h * 0.7), g.fillRect(w * 0.51, h * 0.3, w * 0.11, h * 0.7), (g.fillStyle = '#e8e2d2'), g.fillRect(w * 0.7, h * 0.5, w * 0.06, h * 0.12); }],
    star: [230, 245, tags(23, '#a9aaa5', ['#d9552c', '#e9e6dc', '#4f9fb0', '#d0383a'])],
  },
  glows: [['N', 12, 1.6, 2.6, 1.6, 1.3, 0.8]],
};

// ---- across the avenue: the flats with the bakery Γεωργιάδης, and Blue Motos round the corner
const SAND = 0xefe5cd, YEL = 0xd9ab1f;
const flats = {
  name: 'egnatia-palaiologou flats', at: AT, seed: 14153, levels: 8, gf: 4.4, fh: 3.05, back: 1, first: 1, paint: SAND, worn: 0.15, slab: [0.2, 0xe2dac6], flats: { rail: 'wall', iron: 0xddd3bc, cloth: 0xcfc8b4, stripes: false },
  ring: [[-6.8, -38.6, 2], [12.3, -25.8, 1], [4.6, -14.5, 1], [-2.6, -14.6, 1], [-16.7, -24.1, 0]], frames: { S: { wall: 3 }, C: { wall: 2 }, E: { wall: 1 } }, storeys: { 3: [[7.6, 'flats'], [15.6, 'flats'], [17, 'blind']], 2: [[7.2, 'blind']], 1: [[5.5, 'flats', { rail: 'ornate', iron: 0xb9b4a5 }], [11, 'flats'], [13.67, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.4, 0, 0x5b5751, 0.3], ['C', 0, null, -0.8, 4.4, 0, 0xeae7de], ['E', 0, null, -0.8, 4.4, 0, 0x4a4b4d]],
  panes: [['S', 0.4, 3, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['S', 3.7, 6.4, 0.1, 2.8, 0.05, BIG, CAFE, 2], ['S', 8.6, 11.4, 0.1, 2.9, 0.05, BIG, BAKERY, 2], ['S', 12.3, 13.7, 0, 2.6, 0.05, DOOR], ['S', 14.5, 16.7, 0.1, 2.8, 0.05, BIG, SMALL, 1], ['C', 0.7, 2.5, 0, 2.8, 0.05, BIG, SMALL, 1], ['C', 3.7, 6.2, 1, 2.8, 0.05, BIG, SMALL, 2], ['E', 4.4, 5.8, 0, 2.7, 0.05, DOOR], ...up(6, (k) => [['E', 12, 13.1, 5.2 + 3.05 * k, 6.8 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [
    ['S', 0, 3.3, 3, 3.9, 0, 0.3, 0x2c5a3c], ['S', 0.2, 3, 2.7, 3, 0, 0.3, YEL], ['S', 3.5, 6.9, 3, 3.9, 0, 0.3, YEL], ['S', 8, 12, 3.1, 4.1, 0, 0.25, 0xcdbd92], ['S', 8, 8.5, -0.5, 3.1, 0, 0.2, YEL], ['S', 11.5, 12, -0.5, 3.1, 0, 0.2, YEL], ['S', 14.2, 17, 2.9, 3.9, 0, 0.2, 0x1d1c1e], ['S', 0, 17, 4.1, 4.4, 0, 1, 0xcfc6b0], ['C', 0, 7.2, 4.1, 4.4, 0, 0.9, 0xeceae2], ['E', 0, 8, 4.1, 4.4, 0, 1, 0xcfc6b0], ['E', 0.3, 6.6, 3, 4, 0, 0.12, 0x3f4042],
    ['C', 2.95, 3.35, 2.1, 2.7, 0, 0.1, 0xc23a30], ['C', 6.4, 6.8, 2.1, 2.7, 0, 0.1, 0xc23a30], ['C', 0, 7.2, 23, 23.3, 0, 0.5, 0xb39a7a],
  ],
  cloths: [['C', 0.1, 2.8, 4, 1.4, 1, 0xe9e6dc], ['C', 3, 7.1, 4, 1.4, 1, 0xe9e6dc]], sun: true,
  boards: [...up(6, (k) => [['C', 2.9, 4.5, 5.2 + 3.05 * k, 6.9 + 3.05 * k, 0.04, 'brown']]), ['C', 0.1, 2.8, 3.05, 3.95, 0, 'stripes', 0, 'cloth'], ['C', 3, 7.1, 3.05, 3.95, 0, 'stripes', 0, 'cloth'], ['S', 8.1, 11.9, 3.15, 4.05, 0.27, 'bakery', 0.4], ['S', 3.6, 6.8, 3.05, 3.85, 0.32, 'yellow', 0.3], ['S', 14.6, 16.6, 3.1, 3.7, 0.22, 'vape', 1], ['E', 0.4, 3.9, 0.1, 3.4, 0.14, 'motos', 0.2]],
  pictures: {
    stripes: [260, 90, (g, w, h) => { ground(g, w, h, '#ebe8df'), (g.fillStyle = '#4c4744'); for (let x = 0; x < w; x += 17) g.fillRect(x, 0, 8, h); }], bakery: plate(380, 90, '#cdbd92', [['▬▬▬▬ ▬▬▬', 0.52, 'plain', 40, '#3a2a1a']]), yellow: plate(200, 50, '#d9ab1f', [['▬▬▬ ▬ ▬▬', 0.5, 'plain', 22, '#7a2a1c']]), vape: plate(200, 60, '#1d1c1e', [['vape', 0.5, 'round', 46, '#e8433c']]),
    brown: [90, 96, (g, w, h) => { ground(g, w, h, '#a5745a'), (g.fillStyle = '#82553f'); for (let y = 4; y < h; y += 7) g.fillRect(5, y, w / 2 - 8, 3), g.fillRect(w / 2 + 3, y, w / 2 - 8, 3); }],
    motos: [350, 330, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#d3d6d8'), f.addColorStop(0.5, '#9aa2a8'), f.addColorStop(1, '#4b5054'), (g.fillStyle = f), g.fillRect(0, 0, w, h), says(g, 'BLUE MOTOS', w * 0.42, h * 0.1, w * 0.7, 'wide', 36, '#2b2e33'), (g.fillStyle = '#c8322c'), g.fillRect(w * 0.8, h * 0.05, w * 0.14, h * 0.08), (g.fillStyle = 'rgba(40,44,48,.55)'), g.beginPath(), g.moveTo(0, h * 0.7), g.lineTo(w * 0.3, h * 0.45), g.lineTo(w * 0.55, h * 0.58), g.lineTo(w * 0.8, h * 0.4), g.lineTo(w, h * 0.55), g.lineTo(w, h), g.lineTo(0, h), g.fill(); }],
  },
  glows: [['S', 5, 1.3, 3, 2.4, 2, 1.2], ['S', 10, 1.3, 3, 2.5, 2, 1.1], ['S', 15.6, 1.2, 2.6, 2.3, 1.4, 1.3], ['C', 4.8, 1.3, 3, 2.3, 2, 1.5]],
};

// ---- the building site behind green sheets, with an old tiled roof
const green = {
  name: 'egnatia-palaiologou site', at: AT, seed: 14156, levels: 1, gf: 2.3, fh: 2.3, back: 0, first: 9, paint: 0x35604e, worn: 0.5,
  ring: [[17.8, -24.1, 2], [26, -19.1, 0], [19.1, -7.7, 1], [10.6, -12.6, 1]], frames: { S: { wall: 2 }, W: { wall: 3 }, E: { wall: 1 }, N: { wall: 0 } }, storeys: { 0: [[9.6, 'blind']], 1: [[13.33, 'blind']], 2: [[9.81, 'blind']], 3: [[13.57, 'blind']] },
  plain: ['S', 'W', 'E', 'N'].map((f) => [f, 0, null, -0.8, 2.3, 0, 0x35604e]),
  boxes: [['S', 0, 9.8, -0.4, 3.35, 0, 0.08, 0x35604e], ['W', 0, 13.5, -0.4, 3.35, 0, 0.08, 0x35604e], ['S', 1, 9, 2.3, 3.6, -11, -1.5, 0xb5a98f]],
  cloths: [['S', 0.4, 9.6, 5, 5.4, 1.5, 0xa5583c, -6.3], ['N', 0.2, 9.4, 5, 5.4, 1.5, 0xa5583c, -7.1]],
  boards: [['S', 0.05, 9.75, 0, 3.3, 0.1, 'sheets'], ['W', 0.05, 13.5, 0, 3.3, 0.1, 'sheets'], ['S', 6.2, 9.4, 1.2, 3.5, 0.16, 'firm']],
  pictures: {
    sheets: [480, 160, (g, w, h) => { ground(g, w, h, '#37634f'), (g.fillStyle = 'rgba(0,0,0,.14)'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 3, h); (g.lineCap = g.lineJoin = 'round'), (g.lineWidth = 5); [[0.06, '#d9cf3a'], [0.3, '#dfe4df'], [0.52, '#dfe4df'], [0.78, '#cdd6cf']].forEach(([u, c], k) => { const r = dice(41 + 9 * k); let x = w * u, y = h * 0.6; (g.strokeStyle = c), g.beginPath(), g.moveTo(x, y); for (let q = 0; q < 7; q++) { const a = x + 4 + 16 * r(), b = h * (0.35 + 0.45 * r()); g.bezierCurveTo(x + 26 * r(), h * 0.3, a - 26 * r(), h * 0.85, a, b), (x = a); } g.stroke(); }); }],
    firm: [320, 230, (g, w, h) => { ground(g, w, h, '#eceeed'), (g.fillStyle = '#d23a34'), g.beginPath(), g.moveTo(16, h * 0.22), g.lineTo(60, 6), g.lineTo(48, h * 0.22), g.fill(), g.fillRect(0, h * 0.88, w, h * 0.12), ['ΜΕΛΕΤΗ - ΕΠΙΒΛΕΨΗ', 'ΑΝΑΚΑΙΝΙΣΕΙΣ', 'ΘΕΡΜΟΠΡΟΣΟΨΗ'].forEach((s, k) => says(g, s, w / 2, h * (0.38 + 0.18 * k), w * 0.92, 'plain', 32, '#4a4d52')); }],
  },
};

// ---- the old two-storey house that stands empty, its shutters painted over, and the open plot beside it
const OLD = 0xf0e6c8, WH = 0xf6f1e4, BAY = [[0.9, 4], [5.1, 8.2], [9.3, 12.4]];
const ruin = {
  name: 'egnatia-palaiologou ruin', at: AT, seed: 3736, levels: 2, gf: 4.9, fh: 4.4, back: 0, first: 9, paint: OLD, worn: 0.1,
  ring: [[30.5, -1.2, 2], [19.1, -7.7, 0], [31.1, -27.6, 2], [37.6, -23.7, 2], [33.6, -17.2, 2], [38.5, -14.3, 2]], frames: { S: { wall: 0 }, E: { wall: 5 } }, storeys: { 0: [[13.12, 'blind']], 5: [[15.35, 'blind', { worn: 0.8 }]] },
  plain: [['S', 0, null, -0.8, 4.9, 0, 0xdccb8c, 0.6], ['E', 0, null, -0.8, 4.9, 0, 0xcfc8b6, 0.8]],
  boxes: [
    ...[0.2, 4.25, 8.45, 12.5].flatMap((u) => [['S', u, u + 0.55, -0.6, 4.2, 0, 0.22, WH], ['S', u - 0.05, u + 0.6, 4.2, 4.5, 0, 0.32, WH], ['S', u + 0.05, u + 0.5, 5, 8.9, 0, 0.16, WH]]), ['S', 0, 13.1, 4.5, 4.95, 0, 0.45, WH], ['S', 0, 13.1, 8.8, 9.25, 0, 0.5, WH], ...BAY.map(([a, z]) => ['S', a, z, 3.4, 3.8, 0, 0.3, 0xd8c9a0]),
    ...BAY.flatMap(([a, z]) => [['S', a + 0.6, z - 0.6, 8, 8.25, 0, 0.28, WH], ['S', a + 0.5, z - 0.5, 5, 5.15, 0, 0.9, WH]]), ['S', 0, 13.1, 9.25, 9.45, -0.2, 0.15, WH], ['S', 0, 13.1, 10.15, 10.35, -0.2, 0.15, WH], ...up(4, (k) => [['S', 0.2 + 4.1 * k, 0.8 + 4.1 * k, 9.4, 10.6, -0.25, 0.2, WH]]),
    ['S', 13.2, 19.6, -0.4, 2.3, -0.2, 0.05, 0xd9d6cc],
  ],
  rails: [...BAY.map(([a, z]) => ['S', a + 0.5, z - 0.5, 5.15, 0.95, 0.86, 'ornate', 0x3b3a38]), ['S', 0, 13.1, 9.45, 0.7, 0, 'ornate', 0xe6dfcc]],
  boards: [...BAY.map(([a, z], k) => ['S', a, z, 0, 3.35, 0.05, ['one', 'two', 'three'][k]]), ...BAY.map(([a, z]) => ['S', a + 0.85, z - 0.85, 5.2, 7.95, 0.05, 'shut']), ['S', 13.3, 19.5, 0, 2.2, 0.08, 'long']],
  pictures: {
    one: [230, 250, tags(3, '#c96a2a', ['#efe9e4', '#d8b3c4', '#e9e6da'])], two: [230, 250, tags(5, '#c9682c', ['#dfe9ee', '#7fb7cf'])], three: [230, 250, tags(9, '#c7702f', ['#a58fd0', '#6cc07a', '#e6e1ee'])], long: [420, 150, tags(12, '#d5d2c8', ['#d0483a', '#4c8fc0', '#e0a63a', '#8a5fae'])],
    shut: [90, 190, (g, w, h) => { ground(g, w, h, '#b7ab8c'), (g.fillStyle = '#988d72'); for (let y = 5; y < h; y += 7) g.fillRect(4, y, w / 2 - 7, 3), g.fillRect(w / 2 + 3, y, w / 2 - 7, 3); }],
  },
};
export const PORTRAITS = { '24_26': { 24418: spot, 21950: school, 14153: flats, 14156: green, 3736: ruin }, '23_26': { 31608: blue } };
