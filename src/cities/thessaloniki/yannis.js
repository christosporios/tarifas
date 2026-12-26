// Μπουγάτσα Γιάννης, Μητροπόλεως 106, near the Λευκός Πύργος. Open from eight in the evening until three in the afternoon, and at four in the morning there is a queue.
// What is known of it (dnews.gr 11 May 2026, bestofthessaloniki.com, reviews): since the middle of the nineties, two brothers, small, a few tables outside, reggae on the speakers; on a yellow
// wall by the entrance five dancing Rastafarians, further in a singer painted on the wall and a photograph of another. Cream, cheese, mince, spinach, and cream with chocolate on top; mince comes
// with yoghurt over it. How the board over the door looks nobody could show us: its colours are ours, `BOARD`.
import { type } from '../../world/letters.js';

const YELLOW = 0xeeb62c, RED = '#b3261e', GOLD = '#f3c11b', GREEN = '#1f7a3c', INK = '#17181b';
const BOARD = { back: '#f6c21c', ink: '#1d1a17' };
const STEEL = 0xb4b9bb, MARBLE = 0xece9e2, WOOD = 0x7a4e2c, BLACK = 0x1d1e20, PIE = 0xd99a45, CRUST = 0xb97428;
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const WIDE = 6.3, DEEP = 5, HIGH = 3.15, DOOR = 2.38; // metres; the last: up to here the front is open

/** Its place on the map, and what the wall is opened for: src/world/inside.js. */
const ROOM = { name: 'Yannis', x: 724.6, z: 506, wide: WIDE, deep: DEEP, high: HIGH, wall: YELLOW, floor: 0xa9a196 };
/** The tables outside, against the wall, before the next house front: metres along from the right end of the shop. */
const TABLES = [0.95, 2.45];
/** The front runs from the corner of Φιλικής Εταιρείας up the street. */
const CORNER = [734.42, 513.06], ALONG = [-0.8135, -0.5815], OUT = [0.5815, -0.8135], FROM = 9.44; // where its left end is, in metres from the corner
/** A place at the shop in metres of the world: u from its left end, o out of the wall. */
export const at = (u, o) => [CORNER[0] + ALONG[0] * (FROM + u) + OUT[0] * o, CORNER[1] + ALONG[1] * (FROM + u) + OUT[1] * o];

/** Nobody parks before the door, so that a cab can stop there: of the cars and scooters that the map has along this front, none is left. */
function tend(c) {
  for (const kind of ['cars', 'stuff']) {
    const S = c.s[kind];
    if (!S || c.ox !== 500 || c.oz !== 500) continue;
    c.s[kind] = S.filter((_, k) => {
      const q = k - (k % 4), x = c.ox + S[q] / 50 - CORNER[0], z = c.oz + S[q + 1] / 50 - CORNER[1], u = x * ALONG[0] + z * ALONG[1], o = x * OUT[0] + z * OUT[1];
      return !(u > 0.5 && u < 20 && o > 0 && o < 4.2);
    });
  }
}

function furnish(P, L, s, want, flat, fine) {
  const { r, n } = s, m = s.u1 - s.u0, N = [n[0], 0, n[1]], R = [r[0], 0, r[1]], LEFT = [-r[0], 0, -r[1]], IN = [-n[0], -n[1]];
  /** u from the left end of the shop, d into it, v up from its floor. */
  const p = (u, d, v) => { const [x, z] = s.at(s.u0 + u, -d); return [x, s.y + 0.02 + v, z]; };
  const box = (u, d, v, hu, hd, h, col, layer = L.plain, front, fc) => P.box(p(u, d, v), r, n, hu, hd, h, layer, col, front, fc);
  const face = (u0, u1, d, v0, v1, layer, col) => P.quad(p(u0, d, v0), p(u1, d, v0), p(u1, d, v1), p(u0, d, v1), N, layer, col);
  const lamp = (u, d, v, hu, hd, col) => P.quad(p(u - hu, d + hd, v), p(u + hu, d + hd, v), p(u + hu, d - hd, v), p(u - hu, d - hd, v), DOWN, L.globe, col);
  /** A picture to be hung up; coarser where memory is short. */
  const f = fine ? 1 : 0.6, art = (key, w, h, draw) => want('yannis-' + key, Math.round(w * f), Math.round(h * f), (g) => (g.scale(f, f), draw(g, w, h)));
  const picture = (key, w, h, draw, u, d, v, hw, hh, lit) => flat(art(key, w, h, draw), ...p(u, d, v), r, hw, hh, lit);

  // ---- inside: the dancers on the wall to the left, for that is the one a driver sees who comes along the street
  flat(art('dance', 560, 348, dance), ...p(0.03, DEEP / 2, HIGH / 2), IN, DEEP / 2, HIGH / 2, 0.34);
  picture('back', 640, 320, back, m / 2, DEEP - 0.03, HIGH / 2, m / 2, HIGH / 2, 0.34);
  flat(art('side', 400, 252, side), ...p(m - 0.03, DEEP / 2, HIGH / 2), n, DEEP / 2, HIGH / 2, 0.3);
  if (fine) for (let u = 0; u < 7; u++) for (let d = 0; d < 5; d++) if ((u + d) % 2) { // the floor: light and dark tiles
    const w = m / 7, e = DEEP / 5;
    P.quad(p(u * w, d * e + e, 0.006), p(u * w, d * e, 0.006), p(u * w + w, d * e, 0.006), p(u * w + w, d * e + e, 0.006), UP, L.plain, 0x6f675d);
  }
  // the counter, and what comes out of the oven
  const c0 = 1.75, mid = (c0 + m) / 2, half = (m - c0) / 2 - 0.02, C = 3.45;
  box(mid, C, 0, half, 0.34, 0.92, WOOD), box(mid, C, 0.92, half + 0.03, 0.38, 0.05, MARBLE);
  picture('counter', 384, 72, counter, mid, C - 0.35, 0.46, half, 0.42, 0.12);
  for (let k = 0, all = 5, w = (half * 2 - 0.3) / all; k < all; k++) tray(c0 + 0.17 + w * (k + 0.5), C, 0.97, w / 2 - 0.05, 0.27, k);
  for (const u of [c0 + 0.05, mid, m - 0.07]) box(u, C + 0.3, 0.97, 0.018, 0.018, 0.55, STEEL);
  box(mid, C + 0.1, 1.5, half, 0.26, 0.03, STEEL), lamp(mid, C + 0.08, 1.495, half - 0.05, 0.05, 0xffd08a);
  // the oven, with its trays behind glass, and beside it the drinks
  box(m - 0.85, DEEP - 0.42, 0, 0.62, 0.36, 2.05, 0x8d9294);
  for (let k = 0; k < 4; k++) {
    const v = 0.62 + k * 0.34;
    face(m - 1.36, m - 0.5, DEEP - 0.79, v, v + 0.27, L.globe, 0xe0852c);
    face(m - 1.3, m - 0.56, DEEP - 0.8, v + 0.05, v + 0.12, L.plain, CRUST);
  }
  box(1.1, DEEP - 0.38, 0, 0.37, 0.34, 1.95, 0xd5d8d9, L.plain, L.fridge, 0xffffff);
  // a shelf to lean on under the dancers, and stools
  box(0.2, 2.1, 1.02, 0.17, 1.35, 0.04, WOOD);
  for (const d of [1.1, 2.0, 2.9]) box(0.62, d, 0.66, 0.16, 0.16, 0.05, 0xb3261e), box(0.62, d, 0, 0.03, 0.03, 0.66, BLACK), box(0.62, d, 0, 0.16, 0.16, 0.025, BLACK);
  // lamps over everything, and the two speakers
  for (const [u, d] of [[1.5, 1.2], [3.3, 2.1], [4.9, 1.2], [1.6, 3.1], [4.6, 3.6]]) { box(u, d, HIGH - 0.5, 0.008, 0.008, 0.5, BLACK), box(u, d, HIGH - 0.72, 0.1, 0.1, 0.2, 0xffe3ae, L.globe), box(u, d, HIGH - 0.53, 0.13, 0.13, 0.05, BLACK); }
  for (const u of [0.32, m - 0.32]) box(u, DEEP - 0.3, HIGH - 0.62, 0.17, 0.16, 0.5, BLACK);

  // ---- the front: the door on the left stands open, on the right one looks at the bench where the pies are cut
  const frame = 0x24201d, W = m / 2 + 0.05;
  for (const u of [0.05, W, m - 0.05]) box(u, 0.02, 0, 0.05, 0.06, DOOR, frame);
  box((W + m) / 2, 0.02, 0, (m - W) / 2, 0.05, 0.62, frame), box((W + m) / 2, 0.02, 0.62, (m - W) / 2, 0.08, 0.05, STEEL);
  // the leaf of the door, turned inwards
  for (const [d, v, hd, h] of [[0.08, 0, 0.03, DOOR - 0.05], [0.98, 0, 0.03, DOOR - 0.05], [0.53, 0, 0.45, 0.22], [0.53, DOOR - 0.13, 0.45, 0.08], [0.53, 1.02, 0.45, 0.05]]) box(W - 0.09, d, v, 0.02, hd, h, frame);
  // above it a strip of light that says what there is
  box(m / 2, 0.04, DOOR, m / 2, 0.07, 0.62, frame);
  picture('list', 640, 60, list, m / 2, -0.045, DOOR + 0.31, m / 2 - 0.06, 0.27, 0.75);
  picture('hours', 100, 100, hours, W + 0.42, -0.04, 0.42, 0.19, 0.19, 0.05);
  // the bench: marble, two trays, the round knife, sugar and cinnamon, boxes to take away
  const b0 = W + 0.2, b1 = m - 0.12;
  box((b0 + b1) / 2, 0.68, 0, (b1 - b0) / 2, 0.36, 0.88, STEEL), box((b0 + b1) / 2, 0.68, 0.88, (b1 - b0) / 2 + 0.02, 0.39, 0.05, MARBLE);
  tray(b0 + 0.5, 0.66, 0.93, 0.42, 0.29, 0), tray(b0 + 1.45, 0.66, 0.93, 0.42, 0.29, 3);
  for (let k = 0; k < (fine ? 6 : 3); k++) box(b1 - 0.27, 0.62, 0.93 + k * 0.055 * (fine ? 1 : 2), 0.17, 0.2, 0.05 * (fine ? 1 : 2), k % 2 ? 0xf3efe4 : 0xe7e0cf);
  if (fine) for (const [u, col] of [[b0 + 0.98, 0xf7f7f4], [b0 + 1.06, 0x8a4a22]]) box(u, 0.42, 0.93, 0.032, 0.032, 0.17, col), box(u, 0.42, 1.1, 0.034, 0.034, 0.03, STEEL);
  lamp((b0 + b1) / 2, 0.7, DOOR - 0.02, (b1 - b0) / 2 - 0.1, 0.06, 0xffe0a8);

  // ---- outside: the board over the whole front, and one that is read from down the street
  const y = HIGH + 0.03, h = 0.84, deep = 0.17, edge = 0x2a2623;
  P.box(p(m / 2, -deep / 2, y), r, n, m / 2 + 0.05, deep / 2, h, L.plain, edge);
  picture('board', 720, 92, board, m / 2, -deep - 0.012, y + h / 2, m / 2 + 0.02, h / 2 - 0.03, 0.95);
  const B = [-0.52, 2.95]; // how far out its middle is, and how high
  P.box(p(m - 0.12, B[0], B[1] - 0.44), n, LEFT.filter((_, k) => k !== 1), 0.36, 0.05, 0.88, L.plain, edge);
  for (const e of [-1, 1]) flat(art('blade', 96, 116, blade), ...p(m - 0.12 + e * 0.057, B[0], B[1]), e < 0 ? IN : n, 0.34, 0.41, 0.95);
  // tables on the pavement, small ones: a slab of marble on one leg, two chairs
  const ground = (u, d) => s.rise(s.u0 + u, -d) - 0.02;
  for (const t of TABLES) {
    const u = m + t, d = -0.5, g = ground(u, d);
    box(u, d, g + 0.7, 0.27, 0.27, 0.03, MARBLE), box(u, d, g, 0.03, 0.03, 0.7, BLACK), box(u, d, g, 0.19, 0.19, 0.03, BLACK);
    if (fine) box(u - 0.08, d + 0.05, g + 0.73, 0.1, 0.07, 0.02, 0xf4f1e8), box(u - 0.08, d + 0.05, g + 0.75, 0.07, 0.045, 0.03, PIE), box(u + 0.14, d - 0.1, g + 0.73, 0.03, 0.03, 0.12, 0xf7f5ee);
    for (const e of [-1, 1]) { box(u + e * 0.5, d, g + 0.43, 0.18, 0.18, 0.03, WOOD), box(u + e * 0.68, d, g + 0.46, 0.015, 0.17, 0.4, WOOD); for (const a of [-0.15, 0.15]) for (const q of [-0.15, 0.15]) box(u + e * 0.5 + a, d + q, g, 0.013, 0.013, 0.43, BLACK); }
  }

  /** A black tray with a pie in it, cut or whole. kind: 0 and 1 cream, under sugar and cinnamon, 2 cheese, 3 mince, 4 chocolate. */
  function tray(u, d, v, hu, hd, kind) {
    box(u, d, v, hu, hd, 0.035, BLACK), box(u, d, v + 0.035, hu - 0.025, hd - 0.025, 0.04, CRUST);
    const top = (u0, u1, d0, d1, up, col) => P.quad(p(u0, d1, v + 0.076 + up), p(u0, d0, v + 0.076 + up), p(u1, d0, v + 0.076 + up), p(u1, d1, v + 0.076 + up), UP, L.plain, col);
    const cols = fine ? 4 : 1, rows = fine ? 2 : 1, w = ((hu - 0.03) * 2) / cols, e = ((hd - 0.03) * 2) / rows;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      if (fine && (a * 3 + b * 5 + kind * 2) % 7 === 6) continue; // somebody has had that one
      const u0 = u - hu + 0.03 + a * w, d0 = d - hd + 0.03 + b * e, gap = fine ? 0.012 : 0;
      top(u0 + gap, u0 + w - gap, d0 + gap, d0 + e - gap, 0, kind === 4 ? 0x4a2614 : (a + b) % 2 ? PIE : 0xe3ad5a);
      if (fine && kind < 2) top(u0 + 0.03, u0 + w - 0.03, d0 + 0.05, d0 + e - 0.04, 0.003, 0xf6ead2), top(u0 + 0.05, u0 + w - 0.06, d0 + e * 0.45, d0 + e * 0.62, 0.006, 0xb0703c);
    }
  }
}
/** Lamps inside, and what falls out on the pavement. */
const glows = () => [[1.7, -1.6, 2.2, 4.6, 5.2, 4.0, 2.4], [4.6, -1.5, 2.2, 4.6, 5.2, 4.0, 2.4], [3.2, -3.9, 1.8, 3.6, 4.2, 3.1, 1.7], [3.1, 1.3, 0.2, 4.4, 3.4, 2.6, 1.5]].map(([u, ...more]) => [u + FROM, ...more]);
/** What nobody walks through, from the left end of the shop. */
const spots = TABLES.map((t) => [FROM + WIDE + t, 0.5, 0.75]);

// ---------------------------------------------------------------- what is painted and written there
const rect = (g, x, y, w, h, col) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const words = (g, text, face, size, ink, x, y, most, align = 'center', weight = 700) => ((g.fillStyle = ink), (g.textAlign = align), (g.font = type(face, size, weight)), g.fillText(text, x, y, most));
const limb = (g, col, wide, ...pts) => ((g.strokeStyle = col), (g.lineWidth = wide), (g.lineCap = g.lineJoin = 'round'), g.beginPath(), pts.forEach(([x, y]) => g.lineTo(x, y)), g.stroke());
const disc = (g, x, y, a, b, col) => ((g.fillStyle = col), g.beginPath(), g.ellipse(x, y, a, b, 0, 0, 7), g.fill());
/** Old paint on plaster: warmer and darker towards the floor. */
function plaster(g, w, h) {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#f2bd31'), s.addColorStop(0.6, '#efb227'), s.addColorStop(1, '#d1921c'), (g.fillStyle = s), g.fillRect(0, 0, w, h);
}
const stripes = (g, w, y, h) => [RED, GOLD, GREEN].forEach((col, k) => rect(g, 0, y + k * h, w, h + 0.5, col));

/** Somebody who dances. up: how tall, from the feet to the crown; angles in radians from straight down, positive to the right: [shoulder, elbow] of each arm, [hip, knee] of each leg. */
function dancer(g, x, foot, up, { lean = 0, arms, legs, hair = 0, shirt, trousers, skin, hat }) {
  const go = ([a, b], t, l) => [a + Math.sin(t) * l * up, b + Math.cos(t) * l * up];
  const reach = legs.map(([a, b]) => Math.cos(a) * 0.25 + Math.cos(b) * 0.25), hip = [x, foot - Math.max(...reach) * up - 0.01 * up], neck = go(hip, Math.PI - lean, 0.32), head = go(neck, Math.PI - lean * 1.3, 0.095);
  for (const [a, b] of legs) { const k = go(hip, a, 0.25), f = go(k, b, 0.25); limb(g, trousers, up * 0.075, hip, k, f), limb(g, '#2b221c', up * 0.045, f, [f[0] + (b >= 0 ? 0.05 : -0.05) * up, f[1]]); }
  // the hair swings behind the head
  for (let k = -4; k <= 4; k++) { const a = k * 0.24 + hair, e = go(head, a, 0.19 - Math.abs(k) * 0.008), m = go(head, a * 1.5, 0.09); limb(g, '#2a1a12', up * 0.02, [head[0] + k * 0.008 * up, head[1] - 0.01 * up], m, [e[0] + hair * 0.05 * up, e[1]]); }
  const s = [-1, 1].map((e) => [neck[0] + e * 0.062 * up, neck[1] + 0.03 * up]);
  arms.forEach(([a, b], k) => { const e = go(s[k], a, 0.155), f = go(e, b, 0.15); limb(g, skin, up * 0.036, e, f), limb(g, shirt, up * 0.05, s[k], e), disc(g, f[0], f[1], up * 0.024, up * 0.024, skin); });
  (g.fillStyle = shirt), g.beginPath(), g.moveTo(s[0][0] - 0.02 * up, s[0][1]), g.lineTo(s[1][0] + 0.02 * up, s[1][1]), g.lineTo(hip[0] + 0.062 * up, hip[1] + 0.02 * up), g.lineTo(hip[0] - 0.062 * up, hip[1] + 0.02 * up), g.closePath(), g.fill();
  limb(g, skin, up * 0.034, neck, head), disc(g, head[0], head[1], up * 0.042, up * 0.053, skin);
  if (hat) [RED, GOLD, GREEN].forEach((col, k) => disc(g, head[0] - hair * 0.02 * up, head[1] - (0.034 + k * 0.014) * up, up * (0.056 - k * 0.008), up * (0.026 - k * 0.003), col));
}
function dance(g, w, h) {
  plaster(g, w, h);
  // a sun behind them
  g.save(), g.beginPath(), g.rect(0, 0, w, h - 40), g.clip();
  for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832; (g.fillStyle = k % 2 ? 'rgba(214,120,24,.30)' : 'rgba(255,226,120,.28)'), g.beginPath(), g.moveTo(w / 2, h * 0.62), g.lineTo(w / 2 + Math.cos(a) * w, h * 0.62 + Math.sin(a) * w), g.lineTo(w / 2 + Math.cos(a + 0.2618) * w, h * 0.62 + Math.sin(a + 0.2618) * w), g.fill(); }
  disc(g, w / 2, h * 0.62, 78, 78, 'rgba(236,140,30,.55)'), g.restore();
  const foot = h - 48, up = 205;
  rect(g, 0, h - 40, w, 40, '#8a5a20'), stripes(g, w, h - 44, 6);
  dancer(g, 74, foot, up * 0.97, { lean: -0.12, arms: [[-2.3, -2.7], [1.0, 2.5]], legs: [[-0.35, -0.1], [0.55, -0.35]], hair: 0.35, shirt: '#b3261e', trousers: '#2c3b52', skin: '#6a3f27', hat: false });
  dancer(g, 178, foot, up, { lean: 0.14, arms: [[-1.2, -2.6], [2.5, 2.9]], legs: [[-0.6, 0.2], [0.25, 0.05]], hair: -0.4, shirt: '#f4ecd6', trousers: '#5c4326', skin: '#55311e', hat: true });
  dancer(g, 284, foot, up * 1.06, { lean: 0.02, arms: [[-2.6, -2.2], [2.6, 2.2]], legs: [[-0.4, 0.15], [0.4, -0.15]], hair: 0.1, shirt: '#1f7a3c', trousers: '#23262b', skin: '#6a3f27', hat: false });
  dancer(g, 388, foot, up * 0.95, { lean: -0.16, arms: [[-2.8, -2.4], [1.3, 0.4]], legs: [[-0.2, -0.05], [0.75, -0.2]], hair: 0.45, shirt: '#d8702a', trousers: '#33506b', skin: '#7b4b2e', hat: true });
  dancer(g, 490, foot, up, { lean: 0.1, arms: [[-1.0, -2.4], [2.2, 2.8]], legs: [[-0.55, 0.3], [0.3, 0]], hair: -0.3, shirt: '#2b4f8a', trousers: '#7a2f28', skin: '#55311e', hat: false });
}
/** The wall behind the counter: the singer, the photograph, the prices, and the way to the kitchen. */
function back(g, w, h) {
  plaster(g, w, h), stripes(g, w, 0, 6);
  // the fridge and the oven stand before the two ends
  const x = 214, y = 112;
  [[92, GREEN], [80, GOLD], [68, RED], [56, '#f6d56a']].forEach(([a, col]) => disc(g, x, y, a, a, col));
  g.save(), g.beginPath(), g.rect(100, 6, 240, 196), g.clip();
  for (let k = -7; k <= 7; k++) limb(g, '#22150f', 9, [x + k * 4, y - 26], [x + k * 9, y + 14 - Math.abs(k)], [x + k * 9.5 + (k % 2) * 5, y + 74 - Math.abs(k) * 4]);
  limb(g, '#6d4a2a', 20, [x - 44, y + 96], [x - 26, y + 66], [x + 26, y + 66], [x + 44, y + 96]), disc(g, x, y + 2, 25, 33, '#7a4a2d'), disc(g, x, y + 24, 14, 11, '#2b1b14'), disc(g, x, y + 19, 7, 3.4, '#8d3b30');
  disc(g, x, y - 27, 28, 13, '#22150f'), limb(g, '#22150f', 2.4, [x - 14, y - 5], [x - 6, y - 5]), limb(g, '#22150f', 2.4, [x + 6, y - 5], [x + 14, y - 5]), limb(g, '#5a3521', 3, [x, y - 2], [x - 2, y + 9], [x + 3, y + 10]);
  limb(g, '#8d9294', 5, [x + 46, y + 84], [x + 17, y + 31]), disc(g, x + 15, y + 27, 8, 9, '#33373a'), g.restore();
  // the photograph, black and white in its frame
  rect(g, 326, 44, 74, 94, '#1b1a19'), rect(g, 331, 49, 64, 84, '#e9e6de'), rect(g, 337, 55, 52, 72, '#8e8c88'), disc(g, 363, 82, 12, 15, '#3a3937');
  for (let k = -3; k <= 3; k++) limb(g, '#1f1e1d', 4, [363 + k * 3, 70], [363 + k * 6, 112]);
  rect(g, 343, 104, 40, 23, '#57544f'), disc(g, 363, 82, 9, 12, '#5a5753');
  // what there is, in chalk
  rect(g, 418, 26, 128, 128, '#5d3b20'), rect(g, 423, 31, 118, 118, '#1e2422');
  words(g, 'ΜΠΟΥΓΑΤΣΑ', 'tight', 17, GOLD, 482, 50, 108);
  ['κρέμα', 'τυρί', 'κιμάς', 'σπανάκι', 'κιμάς με γιαούρτι', 'κρέμα με σοκολάτα'].forEach((t, k) => words(g, t, 'plain', 12.5, '#f1efe6', 431, 68 + k * 15, 104, 'left', 500));
}
/** The wall to the right, over the bench: tiles, and what has been hung up in thirty years. */
function side(g, w, h) {
  plaster(g, w, h), stripes(g, w, 0, 6);
  const y = 124;
  rect(g, 0, y, w, h - y, '#eeece5'), (g.fillStyle = 'rgba(90,84,70,.30)');
  for (let k = 0; k * 14 < h - y; k++) g.fillRect(0, y + k * 14, w, 1);
  for (let k = 0; k * 14 < w; k++) g.fillRect(k * 14, y, 1, h - y);
  rect(g, 0, y - 4, w, 4, '#5d3b20');
  const frame = (x, up, a, b, col) => (rect(g, x - 4, up - 4, a + 8, b + 8, '#1b1a19'), rect(g, x, up, a, b, col));
  frame(236, 38, 104, 66, GREEN), rect(g, 236, 60, 104, 22, GOLD), rect(g, 236, 82, 104, 22, RED); // a flag behind glass
  for (let k = 0; k < 12; k++) limb(g, INK, 3, [288, 71], [288 + Math.cos(k * 0.5236) * 17, 71 + Math.sin(k * 0.5236) * 17]);
  disc(g, 288, 71, 10, 10, GOLD), disc(g, 288, 71, 7, 7, INK);
  frame(150, 34, 58, 76, '#f1ead8'), words(g, 'REGGAE', 'fat', 14, RED, 179, 52, 52), words(g, 'όλη νύχτα', 'plain', 11, INK, 179, 102, 52), disc(g, 179, 74, 15, 15, INK), disc(g, 179, 74, 5, 5, GOLD), disc(g, 179, 74, 1.5, 1.5, INK); // a record
  frame(74, 42, 50, 60, '#dcd7c8'); // out of a newspaper
  rect(g, 79, 47, 40, 6, '#3a3834'), rect(g, 79, 57, 19, 18, '#8c8980');
  for (let k = 0; k < 9; k++) rect(g, k < 4 ? 102 : 79, k < 4 ? 58 + k * 4.5 : 79 + (k - 4) * 4.5, k < 4 ? 17 : 40, 1.6, '#8b877c');
}
function counter(g, w, h) {
  rect(g, 0, 0, w, h, '#6b4326');
  for (let x = 0; x < w; x += 16) rect(g, x, 0, 1.5, h, 'rgba(0,0,0,.35)'), rect(g, x + 1.5, 0, 1, h, 'rgba(255,255,255,.09)');
  stripes(g, w, 6, 4);
}
function list(g, w, h) {
  const all = ['ΚΡΕΜΑ', 'ΤΥΡΙ', 'ΚΙΜΑΣ', 'ΣΠΑΝΑΚΙ', 'ΓΑΛΑ', 'ΚΑΦΕΣ'];
  rect(g, 0, 0, w, h, '#fbf3dc'), rect(g, 0, h - 6, w, 6, RED);
  all.forEach((t, k) => { words(g, t, 'tight', 29, INK, ((k + 0.5) * w) / all.length, 38, w / all.length - 18); if (k) disc(g, (k * w) / all.length, 28, 3.4, 3.4, RED); });
}
function hours(g) {
  rect(g, 0, 0, 100, 100, '#fbf7ea'), rect(g, 0, 0, 100, 26, GREEN), words(g, 'ΑΝΟΙΧΤΑ', 'tight', 19, '#fff', 50, 19, 90);
  words(g, '8 το βράδυ', 'plain', 17, INK, 50, 50, 92), words(g, 'ως', 'plain', 12, '#6b6860', 50, 66, 92, 'center', 500), words(g, '3 το μεσημέρι', 'plain', 15, INK, 50, 85, 92);
}
function board(g, w, h) {
  rect(g, 0, 0, w, h, BOARD.back), stripes(g, w, h - 12, 4);
  words(g, 'ΜΠΟΥΓΑΤΣΑ', 'fat', 56, BOARD.ink, 26, 62, 390, 'left'), words(g, 'ΓΙΑΝΝΗΣ', 'fat', 56, RED, w - 26, 62, 262, 'right');
}
function blade(g) {
  rect(g, 0, 0, 96, 116, BOARD.back), (g.strokeStyle = BOARD.ink), (g.lineWidth = 4), g.strokeRect(4, 4, 88, 108);
  words(g, 'ΓΙΑΝΝΗΣ', 'fat', 22, RED, 48, 32, 80), words(g, 'ΜΠΟΥΓΑΤΣΑ', 'tight', 19, BOARD.ink, 48, 104, 80);
  // a piece of it, steaming
  (g.fillStyle = '#c97f2c'), g.beginPath(), g.moveTo(22, 76), g.lineTo(62, 62), g.lineTo(78, 72), g.lineTo(38, 88), g.fill(), (g.fillStyle = '#f2cf8a'), g.beginPath(), g.moveTo(22, 72), g.lineTo(62, 58), g.lineTo(78, 68), g.lineTo(38, 84), g.fill();
  for (const x of [38, 50, 62]) limb(g, 'rgba(60,45,30,.55)', 2.4, [x, 56], [x + 3, 50], [x - 1, 45], [x + 2, 40]);
}

// ---------------------------------------------------------------- who is there
const facing = Math.atan2(OUT[1], OUT[0]), up = Math.atan2(ALONG[1], ALONG[0]); // looking out of the shop, and up the street towards its left end
const person = (u, o, h, ...more) => ['guest', ...at(u, o), h, ...more];
/** The queue, from the door down the pavement; who has got a table; who eats standing up. The first ones are always there, the others when there are machines for so many. */
export const crowd = {
  list: [
    ['baker', ...at(4.6, -1.35), facing], ['baker', ...at(3.6, -4.2), facing],
    person(1.5, -0.6, facing + Math.PI), person(0.75, 0.35, up + 0.5, 'phone', 'hold'), person(-0.15, 0.55, up), person(WIDE + TABLES[0] + 0.5, 0.5, up + Math.PI, null, 'sit'), person(WIDE + TABLES[0] - 0.5, 0.5, up, null, 'sit'),
    person(-0.95, 0.4, up - 0.2), person(-1.35, 0.85, up + 2.2), person(-2.2, 0.5, up, 'phone', 'hold'), person(2.3, -2.4, facing + Math.PI), person(WIDE + TABLES[1] + 0.5, 0.5, up + Math.PI, null, 'sit'), person(-3.1, 0.6, up + 0.3), person(WIDE + TABLES[1] - 0.5, 0.5, up, null, 'sit'), person(-3.6, 0.35, up),
  ],
  x: at(0, 0)[0], from: [at(0, 0)[1], at(0, 0)[1]], hours: [20, 15], many: [13, 6], steps: [],
};

export default { tend, rooms: [{ ...ROOM, furnish, glows, spots }] };
