// The ICAP block with the petrol station on Καλλιρρόης. Measured on Mapillary 767432287670500, 1165135954352199, 6026591114037972, 809454700503668 and 628673202144789 (August 2022).
// The block hangs over an open ground floor on round pillars, so what stands below has frames of its own behind the fronts.
import { BIG, GAS, OFFICE, gasBand, gasMark, ground } from './draw.js';

const AT = [-1604, 1451];
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const WHITE = 0xe2e0da, PILLAR = 0xcfcdc6, GREY = 0x9a9ea0, STEEL = 0xa9b4c0;

// Four rows of windows with darker glass before the floors between them; heights in metres from the foot of the glass.
const ROWS = [0, 3.33, 6.67, 10], TALL = 11.5;
const curtain = (n, seed) => (g, w, h) => {
  const Y = (y) => h - (y / TALL) * h, b = w / n, r = dice(seed);
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#1b2a4a'), f.addColorStop(0.5, '#141d38'), f.addColorStop(1, '#1a2543'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  for (const y of ROWS) for (let k = 0; k < n; k++) {
    (g.fillStyle = ['#2b4672', '#243d68', '#36527c', '#29426b'][Math.floor(r() * 4)]), g.fillRect(k * b, Y(y + 1.5), b, Y(y) - Y(y + 1.5));
    (g.fillStyle = 'rgba(170,195,225,.12)'), g.beginPath(), g.moveTo(k * b, Y(y + 0.3 + r())), g.lineTo(k * b + b, Y(y + 0.5 + 0.8 * r())), g.lineTo(k * b + b, Y(y + 1.5)), g.lineTo(k * b, Y(y + 1.5)), g.fill();
  }
  g.fillStyle = 'rgba(150,170,205,.10)'; for (let k = 0; k < 5; k++) g.beginPath(), g.ellipse(w * r(), h * r(), w * 0.16, h * 0.06, -0.3, 0, 7), g.fill();
  g.fillStyle = 'rgba(16,22,40,.75)'; for (let k = 0; k <= n; k++) g.fillRect(k * b - 1, 0, 2, h);
};
const sash = (g, w, h) => { ground(g, w, h, '#0b0e15'); (g.fillStyle = '#171d29'), g.fillRect(4, 4, w - 8, h - 8); };
// Smoked glass: almost nothing of the hall behind it is seen by day.
const lobby = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#2b3135'), f.addColorStop(0.6, '#1a1e21'), f.addColorStop(1, '#2a2e30'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(190,205,210,.07)'; for (const x of [0.08, 0.3, 0.62, 0.85]) g.beginPath(), g.moveTo(w * x, h), g.lineTo(w * (x + 0.06), 0), g.lineTo(w * (x + 0.11), 0), g.lineTo(w * (x + 0.05), h), g.fill();
  g.fillStyle = '#6d7478'; for (let k = 0; k <= 10; k++) g.fillRect((k * w) / 10 - 1.5, 0, 3, h); g.fillRect(0, h * 0.42, w, 3), g.fillRect(0, 0, w, 3), g.fillRect(0, h - 4, w, 4);
};
const grille = (g, w, h) => { ground(g, w, h, '#8d8f8e'); g.fillStyle = '#5c5f60'; for (let y = 4; y < h - 3; y += 6) g.fillRect(4, y, w - 8, 3); };
const slabs = (n, col, seam, top) => (g, w, h) => {
  ground(g, w, h, col); const r = dice(9);
  for (let k = 0; k < n; k++) (g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,45,50'},${0.05 * r()})`), g.fillRect((k * w) / n, 0, w / n, h);
  g.fillStyle = seam; for (let k = 0; k <= n; k++) g.fillRect((k * w) / n - 1, 0, 2, h);
  if (top) (g.fillStyle = top), g.fillRect(0, 0, w, h * 0.17);
};
// Prices change from day to day: only the glow of the digits is kept.
const prices = (g, w, h) => { ground(g, w, h, '#4c5a68'); for (let k = 0; k < 5; k++) { const y = h * (0.1 + 0.17 * k); (g.fillStyle = '#26303a'), g.fillRect(w * 0.06, y, w * 0.88, h * 0.13), (g.fillStyle = '#c9d0d4'), g.fillRect(w * 0.1, y + h * 0.045, w * 0.32, h * 0.03), (g.fillStyle = '#f08a24'); for (let i = 0; i < 4; i++) g.fillRect(w * (0.54 + 0.09 * i), y + h * 0.025, w * 0.055, h * 0.08); } };

const FOOT = 6.1, HEAD = 17.6, TOP = 20;
const lines = (f, a, z) => ROWS.flatMap((y) => [y, y + 1.5]).slice(1, -1).map((y) => [f, a, z, FOOT + y - 0.03, FOOT + y + 0.03, 0.02, 0.1, STEEL]);
const frame = (f, a, z, end) => [[f, 0, end, 4.4, FOOT, 0, 0.4, WHITE], [f, 0, end, HEAD, TOP, 0, 0.4, WHITE], [f, 0, a, FOOT, HEAD, 0, 0.4, WHITE], [f, z, end, FOOT, HEAD, 0, 0.4, WHITE]];
const open = (f, list) => list.map(([u, row]) => [f, u, u + 2.4, FOOT + ROWS[row] + 0.1, FOOT + ROWS[row] + 1.45, 0.7, 'sash', 0, 0.55]);

// The middles of the two long fronts are corners too: a test wants every part of a house within 20 m of one.
const ring = [[6.6, -6.1, 1], [9.2, -8.6, 1], [7.8, -11.4, 1], [9, -13.5, 1], [11.3, -15, 1], [14.1, -14.2, 1], [18.1, -18.3, 1], [31.65, -3.95, 1], [45.2, 10.4, 1], [35.3, 21.4, 1], [14, 8.25, 1], [-7.3, -4.9, 1], [-3.2, -11.5, 1]];
const long = (k) => { const a = ring[k], b = ring[(k + 1) % ring.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
const BACK = [0, 1, 2, 3, 4, 5], LS = long(9) + long(10), LN = long(6) + long(7);
// The outline as front S sees it, for the ceiling over the open ground floor.
const under = [[0, 0], [50.05, 0], [52.7, -14.5], [14.6, -24.6], [13.3, -19.2], [10.5, -18.4], [9.4, -15.9], [9.45, -13.5], [12.1, -11.8], [11.2, -8.3], [0, -7.75]];

const icap = {
  name: 'kallirois-h6 icap', at: AT, seed: 16675, levels: 6, gf: 4.4, fh: 3.12, back: 0, first: 9, worn: 0, paint: WHITE, slab: [0.2, WHITE], ring,
  frames: {
    S: { wall: 10, from: [0, 0], to: [LS, 0] }, N: { wall: 7, from: [0, 0], to: [LN, 0] }, E: { wall: 8 }, W: { wall: 11 }, R: { wall: 12 }, ...Object.fromEntries(BACK.map((k) => ['B' + k, { wall: k }])),
    G: { wall: 10, from: [6, -3.2], to: [27.5, -3.2] }, H: { wall: 10, from: [6, -8], to: [6, -3.2] }, T: { wall: 10, from: [27.5, -3.2], to: [35.3, -19] },
    Q: { wall: 7, from: [30.2, -5], to: [39.2, -5] }, q: { wall: 7, from: [30.2, 0], to: [30.2, -5] },
  },
  storeys: Object.fromEntries(ring.map((_, k) => [k, [[long(k), 'blind']]])),
  plain: [
    ['R', 0, null, -0.8, 4.4, 0, 0x5b3a33], ...BACK.map((k) => ['B' + k, 0, null, -0.8, 4.4, 0, 0xc6c4bd]),
    ['G', 0, 14.9, -0.8, 4.4, 0, 0x3a3f42], ['G', 14.9, null, -0.8, 4.4, 0, GREY], ['H', 0, null, -0.8, 4.4, 0, 0x5b3a33], ['T', 0, null, -0.8, 4.4, 0, 0xb4b6b4],
    ['N', 18, 30.2, -0.8, 4.4, 0, GREY], ['Q', 0, null, -0.8, 4.4, 0, 0x4a4845], ['q', 0, null, -0.8, 4.4, 0, 0x85898a],
  ],
  panes: [['T', 5, 11, 0.1, 2.9, 0.05, BIG, OFFICE, 3]],
  boxes: [
    ...frame('S', 1.7, 48.9, LS), ...frame('N', 0.3, 37.5, LN), ...lines('S', 1.7, 48.9), ...lines('N', 0.3, 37.5),
    ['N', 5, 22, TOP, 20.7, -0.5, 0, WHITE], ['N', 23, 37.5, TOP, 20.9, -6, 0, WHITE],
    ...[4.4, 7.7, 11, 14.3, 17.6].map((y) => ['W', 0.05, 7.7, y + 0.03, y + 0.09, 0, 0.02, 0xb9b7b0]),
    // the slab over the ramp runs in under the block, as its right end does in the photographs
    ['S', -5, 2.4, 3, 3.7, -7.6, -0.2, 0xd6d4cd], ['S', -4, 5.4, -0.6, 0.55, -0.7, -0.45, 0xdcdad3],
    ['S', 5.6, 10.7, -0.6, 0.75, -2.9, -0.8, 0x4a4543],
    ['S', 11.8, 11.95, -0.4, 2.7, -2, -1.85, 0xf0f0ee], ['S', 14.05, 14.2, -0.4, 2.7, -2, -1.85, 0xf0f0ee], ['S', 11.8, 14.2, 2.7, 2.85, -3.15, -1.85, 0xf0f0ee],
    ['S', 32, 50.3, 3.95, 4.35, -1, 2.4, 0xeceae4], ['S', 31.95, 50.35, 4.35, 5.1, 0.42, 2.45, GAS.paint], ['S', 31.9, 50.4, 4.2, 4.34, 0.42, 2.5, GAS.cream],
    ['N', -0.6, 18.2, 3.95, 4.35, -1, 1.4, 0xeceae4], ['N', -0.65, 18.25, 4.35, 5.1, 0.42, 1.45, GAS.paint], ['N', -0.7, 18.3, 4.2, 4.34, 0.42, 1.5, GAS.cream],
    ...[[37.2, -9], [41.8, -9.5], [46.4, -10]].flatMap(([u, o]) => [['S', u - 0.6, u + 0.6, -0.6, 0.15, o - 2.6, o + 2.6, 0xb9b7b0], ...[-1.7, 1.7].flatMap((d) => [['S', u - 0.35, u + 0.35, 0.15, 1.7, o + d - 0.55, o + d + 0.55, 0xeceae4], ['S', u - 0.37, u + 0.37, 1.7, 2.15, o + d - 0.57, o + d + 0.57, d < 0 ? GAS.paint : GAS.cream]])]),
    ['N', 0.4, 2.9, -0.6, 3.2, 3.5, 3.9, 0x4c5a68], ['N', -2.6, -1, -0.6, 5.2, 3.5, 3.9, GAS.paint], ['N', -2.6, -1, 5.2, 7, 3.5, 3.9, 0xf4f2ec],
    ['N', 17, 18, -0.6, 1.8, 0.3, 0.7, GAS.paint],
  ],
  rounds: [
    ...[1.2, 9.2, 18.3, 26.7, 34.7, 42.4, 49].map((u) => ['S', u, -1.9, 0.62, -0.6, 4.4, PILLAR]), ['S', -4, -5.8, 0.55, -0.6, 3, PILLAR],
    ...[[37.2, -9], [41.8, -9.5], [46.4, -10]].map(([u, o]) => ['S', u, o, 0.45, 0.15, 4.4, PILLAR]), ['N', 38.6, -0.75, 0.6, -0.6, 4.4, PILLAR], ['N', 1, -1.2, 0.6, -0.6, 4.4, PILLAR], ['N', 9.5, -1.2, 0.6, -0.6, 4.4, PILLAR],
  ],
  floors: [['S', under, 4.38, false, 0xd2d0c9]],
  rails: [['N', 6, 22, 20.7, 0.7, -0.3, 'bars', 0x8c8f90], ['N', 23.2, 37.3, 20.9, 0.7, -0.3, 'bars', 0x8c8f90], ['R', 0.3, 5.6, 0, 2.2, 1.5, 'bars', 0xe4e2dc]],
  hedges: [['S', 5.9, 10.4, -1.3, 0.75]],
  boards: [
    ['S', 1.7, 25.3, FOOT, HEAD, 0.03, 'south'], ['S', 25.3, 48.9, FOOT, HEAD, 0.03, 'south'], ['N', 0.3, 18.9, FOOT, HEAD, 0.03, 'north'], ['N', 18.9, 37.5, FOOT, HEAD, 0.03, 'north'],
    ...open('S', [[4.3, 0], [7, 1], [12.2, 1], [17.4, 1], [30.6, 1], [35.8, 1], [41, 1], [38.4, 0]]), ...open('N', [[5.6, 0], [10.9, 0], [16.2, 0], [21.6, 0], [32.1, 0], [16.2, 1], [21.6, 1], [5.6, 3], [27, 3], [32.1, 3]]),
    ...[7.4, 10.7, 14, 17].flatMap((y) => [['S', 0.4, 1.3, y, y + 0.6, 0.43, 'grille'], ['N', 38, 38.9, y, y + 0.6, 0.43, 'grille']]),
    ['G', 0.02, 14.88, 0, 4.36, 0.05, 'lobby', 0.05], ['G', 14.95, 21.45, 0, 4.35, 0.05, 'marble'], ['N', 18.05, 30.15, 0, 4.38, 0.05, 'panels'],
    ['N', 12.6, 15.8, 4.4, 5.06, 1.49, 'gas', 0.6], ['N', 0.45, 2.85, 0.2, 3.1, 3.94, 'prices', 0.4], ['N', -2.55, -1.05, 5.3, 6.9, 3.94, 'mark', 0.6],
  ],
  pictures: {
    south: [700, 340, curtain(9, 21)], north: [560, 340, curtain(7, 5)], lobby: [640, 188, lobby], sash: [48, 28, sash], grille: [60, 40, grille], marble: [330, 220, slabs(5, '#a5a6a3', '#7d7f7d')], panels: [600, 220, slabs(12, '#9da2a6', '#7b8084', '#5d6164')],
    gas: [320, 66, gasBand()], prices: [200, 240, prices], mark: [150, 160, gasMark],
  },
  glows: [['G', 9, 1.2, 4, 3, 2.4, 1], ['S', 41, -6, 6, 5, 3, 1.4]],
  street: [
    ['clear', 'S', 5.5, 2.9, 1.5, 'tree'], ['clear', 'S', 14, 2.2, 1.5, 'tree'], ['clear', 'S', 22.7, 1.7, 1.5, 'tree'], ['clear', 'N', 25.8, 8.5, 1.5, 'tree'], ['clear', 'N', 37.7, 7.5, 1.5, 'tree'],
    ['orange', 'S', 26.9, 3.6, 1.2], ['bush', 'S', 29, 3, 1.1], ['bollard', 'N', 19.4, 3.2], ['bollard', 'N', 20.4, 3.2],
  ],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '11_32': { 16675: icap } };
