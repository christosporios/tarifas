// Μπουγάτσα Γιάννης, Μητροπόλεως 106, near the Λευκός Πύργος. Open from eight in the evening until three in the afternoon, and at four in the morning there is a queue.
// The front is as in two photographs that the owner of the game sent (26 Dec 2026), one by day and one at night. To the left one is served: a white box of light with the name in red and
// blue, under it a glass case on a white counter with the shop's stripes and badges. To the right, behind a red porch and a glass door, one sits. Between them a post in green, yellow and
// red that says what coffee there is. Inside only the dancers are from hearsay (dnews.gr, 11 May 2026: five dancing Rastafarians on a yellow wall).
import { type } from '../../world/letters.js';

const YELLOW = 0xeeb62c, RED = '#c9222b', GOLD = '#ecca22', GREEN = '#12793b', INK = '#17181b', BLUE = '#1c25c8';
const PORCH = 0xc2131b, PIER = 0x7d1522, STEEL = 0xb4b9bb, WHITE = 0xdfe2e1, CREAM = 0xd9ccb0, MARBLE = 0xece9e2, WOOD = 0xb5682e, BLACK = 0x1d1e20, PIE = 0xd99a45, CRUST = 0xb97428;
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const WIDE = 6.3, DEEP = 5, HIGH = 3.15; // metres; the last: up to here the front is open
/** Along the front, from the left: a post, where one is served, a pier, the post with the coffees, the porch, and a pier again. In metres, the last from the right end. */
const POST = 0.3, SERVED = 2.85, MIDDLE = 3.2, PORCHED = 3.5, LAST = 0.3;
const BACK = 0.95, LOW = 2.72; // how deep the porch is, and how high

/** Its place on the map, and what the wall is opened for: src/world/inside.js. */
const ROOM = { name: 'Yannis', x: 724.6, z: 506, wide: WIDE, deep: DEEP, high: HIGH, wall: YELLOW, floor: 0xb1aca2 };
/** The outline of what is round. */
const ROUND = Array.from({ length: 16 }, (_, k) => [Math.cos(k * 0.3927), Math.sin(k * 0.3927)]);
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
  const { r, n } = s, m = s.u1 - s.u0, N = [n[0], 0, n[1]], R = [r[0], 0, r[1]], IN = [-n[0], -n[1]];
  /** u from the left end of the shop, d into it, v up from its floor. */
  const p = (u, d, v) => { const [x, z] = s.at(s.u0 + u, -d); return [x, s.y + 0.02 + v, z]; };
  const box = (u, d, v, hu, hd, h, col, layer = L.plain, front, fc) => P.box(p(u, d, v), r, n, hu, hd, h, layer, col, front, fc);
  const face = (u0, u1, d, v0, v1, layer, col) => P.quad(p(u0, d, v0), p(u1, d, v0), p(u1, d, v1), p(u0, d, v1), N, layer, col);
  /** A ceiling, seen from below. */
  const over = (u0, u1, d0, d1, v, col) => P.quad(p(u0, d1, v), p(u1, d1, v), p(u1, d0, v), p(u0, d0, v), DOWN, L.plain, col);
  /** A picture to be hung up; coarser where memory is short. */
  const f = fine ? 1 : 0.6, art = (key, w, h, draw) => want('yannis-' + key, Math.round(w * f), Math.round(h * f), (g) => (g.scale(f, f), draw(g, w, h)));
  const picture = (key, w, h, draw, u, d, v, hw, hh, lit) => flat(art(key, w, h, draw), ...p(u, d, v), r, hw, hh, lit);

  /** A piece of a wall that runs into the shop, seen from the right. */
  const wall = (u, d0, d1, v0, v1, col) => P.quad(p(u, d0, v0), p(u, d1, v0), p(u, d1, v1), p(u, d0, v1), R, L.plain, col);
  const badge = (u, d, v, size, to = r) => flat(art('badge', 128, 128, (g) => seal(g, 64, 64, 63)), ...p(u, d, v), to, size, size, 0.25, ROUND);
  const right = m - LAST, porch = (PORCHED + right) / 2;

  // ---- where one is served
  wall(0.03, 0, DEEP, 0, HIGH, CREAM), face(0, PORCHED, DEEP - 0.03, 0, HIGH, L.plain, CREAM);
  picture('behind', 320, 150, behind, 1.62, DEEP - 0.05, 2.25, 1.5, 0.7, 0.3);
  if (fine) for (let u = 0; u < 7; u++) for (let d = 0; d < 5; d++) if ((u + d) % 2) { // the floor: light and dark tiles
    const w = m / 7, e = DEEP / 5;
    P.quad(p(u * w, d * e + e, 0.006), p(u * w, d * e, 0.006), p(u * w + w, d * e, 0.006), p(u * w + w, d * e + e, 0.006), UP, L.plain, 0x8d867b);
  }
  // the red step, and on it the counter: white, with stripes, badges and the year
  box((POST + SERVED) / 2, 0.08, 0, (SERVED - POST) / 2, 0.24, 0.13, PORCH);
  const c0 = 0.36, c1 = 2.02, mid = (c0 + c1) / 2, half = (c1 - c0) / 2, C = 0.13, F = 0.1; // F: its front
  box(mid, F + 0.36, C, half, 0.36, 0.74, WHITE), box(mid, F + 0.36, C + 0.74, half + 0.03, 0.4, 0.07, STEEL);
  picture('counter', 332, 148, counter, mid, F - 0.012, C + 0.37, half, 0.37, 0.12);
  flat(art('end', 144, 148, end), ...p(c1 + 0.012, F + 0.36, C + 0.37), IN, 0.36, 0.37, 0.12);
  // the glass case: its edges, a shelf, a tube of light, and what there is to eat
  const g0 = C + 0.81, g1 = g0 + 0.62, lean = 0.2;
  for (const u of [c0 + 0.02, mid + 0.28, c1 - 0.02]) P.thin(p(u, F + 0.02, g0), p(u, F + lean, g1), 0.009, N, R, STEEL), P.thin(p(u, F + 0.68, g0), p(u, F + 0.68, g1), 0.009, N, R, STEEL);
  box(mid, F + 0.44, g1, half, 0.25, 0.022, 0xdfeaec), box(mid, F + 0.46, g0 + 0.33, half - 0.03, 0.22, 0.012, 0xcfdcde);
  box(mid, F + lean + 0.03, g1 - 0.035, half - 0.05, 0.018, 0.03, 0xfff6e2, L.globe);
  for (let k = 0; k < 3; k++) tray(c0 + 0.3 + k * 0.53, F + 0.37, g0, 0.24, 0.25, k), tray(c0 + 0.3 + k * 0.53, F + 0.47, g0 + 0.345, 0.23, 0.19, (k + 3) % 5);
  // over it a pane in its frame, with what gets stuck to such panes
  for (const v of [g1 + 0.1, 2.34]) box(1.2, F + 0.3, v, 0.72, 0.015, 0.025, STEEL);
  for (const u of [0.49, 1.91]) box(u, F + 0.3, g1 + 0.1, 0.012, 0.015, 2.34 - g1 - 0.1, STEEL);
  box(1.8, F + 0.28, 2.06, 0.075, 0.004, 0.17, 0x2f8fc4), box(1.8, F + 0.28, 1.84, 0.075, 0.004, 0.2, 0xa9242c);
  // further in: the bench on the right, the oven, the drinks
  box(2.62, 2.1, 0, 0.3, 1.15, 0.86, 0xa8472f), box(2.62, 2.1, 0.86, 0.33, 1.18, 0.05, MARBLE);
  for (const d of [1.5, 2.3]) tray(2.62, d, 0.91, 0.26, 0.33, d > 2 ? 3 : 0);
  if (fine) for (let k = 0; k < 4; k++) box(2.45 + (k % 2) * 0.09, 1.02 + (k >> 1) * 0.1, 0.91, 0.036, 0.036, 0.13, 0xf7f7f4);
  box(0.75, DEEP - 0.5, 0, 0.6, 0.42, 1.5, 0x8d9294);
  for (let k = 0; k < 3; k++) { const v = 0.42 + k * 0.34; face(0.24, 1.26, DEEP - 0.93, v, v + 0.27, L.globe, 0xe0852c), face(0.3, 1.2, DEEP - 0.94, v + 0.05, v + 0.12, L.plain, CRUST); }
  box(2.35, DEEP - 0.45, 0, 0.42, 0.36, 1.85, 0xe9ecec, L.plain, L.fridge, 0xffffff), box(2.35, DEEP - 0.45, 1.85, 0.42, 0.37, 0.24, 0x2aa193);
  box(1.5, 1.7, HIGH - 0.06, 0.9, 0.09, 0.05, 0xfff3dc, L.globe), box(1.5, 3.3, HIGH - 0.06, 0.9, 0.09, 0.05, 0xfff3dc, L.globe);

  // ---- the posts, the pier between them, and all that hangs there
  box(POST / 2, 0.14, 0, POST / 2, 0.14, HIGH, 0x1c5b3c), picture('name', 48, 384, (g, w, h) => post(g, w, h, [['ΓΙΑΝΝΗΣ', 0.3]], [0.13, 0.62]), POST / 2 + 0.03, -0.012, 1.24, 0.115, 1.12, 0.12);
  box((SERVED + MIDDLE) / 2, 0.16, 0, (MIDDLE - SERVED) / 2, 0.17, HIGH, PIER);
  picture('self', 96, 60, self, (SERVED + MIDDLE) / 2 + 0.01, -0.02, 1.86, 0.135, 0.085, 0.1), picture('plate', 60, 60, plate, (SERVED + MIDDLE) / 2 + 0.02, -0.02, 1.6, 0.085, 0.085, 0.05);
  flat(art('bell', 32, 32, bell), ...p((SERVED + MIDDLE) / 2 + 0.03, -0.06, 2.2), r, 0.1, 0.1, 0.05, ROUND);
  box((MIDDLE + PORCHED) / 2, 1.3, 0, (PORCHED - MIDDLE) / 2, 1.3, HIGH, CREAM), box((MIDDLE + PORCHED) / 2, 0.02, 0, (PORCHED - MIDDLE) / 2 + 0.01, 0.05, HIGH, PIER);
  picture('post', 48, 436, (g, w, h) => post(g, w, h, [['ΦΡΑΠΕ', 0.232], ['FREDDO', 0.398], ['ΝΕΣ-ΚΑΦΕ', 0.664]], [0.18, 0.61, 0.935]), (MIDDLE + PORCHED) / 2, -0.042, LOW / 2, 0.15, LOW / 2, 0.14);

  // ---- where one sits: the porch, all red, with a band of stripes over it
  box(right + LAST / 2, BACK / 2, 0, LAST / 2, BACK / 2, HIGH, PORCH), wall(PORCHED + 0.006, 0.07, BACK, 0, LOW, PORCH);
  box((MIDDLE + m) / 2, 0.03, LOW, (m - MIDDLE) / 2, 0.06, HIGH - LOW, PIER);
  picture('band', 460, 64, band, (MIDDLE + m) / 2, -0.042, (LOW + HIGH) / 2, (m - MIDDLE) / 2, (HIGH - LOW) / 2, 0.14);
  over(PORCHED, right, 0.09, BACK, LOW, PORCH);
  box(porch, BACK / 2, LOW - 0.03, 0.09, 0.05, 0.028, 0xffffff, L.globe);
  // its glass: a red beam over it, a sill, and doors of nothing but glass
  box(porch, BACK + 0.03, 2.38, (right - PORCHED) / 2, 0.04, LOW - 2.38, PORCH), box(porch, BACK + 0.03, 0, (right - PORCHED) / 2, 0.05, 0.1, PORCH);
  for (const u of [PORCHED + 0.03, porch - 0.32, porch + 0.5, right - 0.03]) box(u, BACK + 0.03, 0.1, 0.012, 0.014, 2.28, 0xc4d0d2);
  box(porch + 0.42, BACK - 0.02, 0.85, 0.013, 0.02, 0.5, STEEL);
  // behind it: yellow up to the ceiling, two rows of bulbs, the cold drinks, tables, and the dancers
  wall(PORCHED + 0.006, BACK + 0.08, 2.6, 2.0, 2.5, PIER), badge(PORCHED + 0.02, 1.75, 2.25, 0.2, IN);
  over(PORCHED, m, BACK + 0.08, DEEP, HIGH - 0.02, 0xf0c02e);
  for (const u of [porch - 0.55, porch + 0.45]) { box(u, 2.7, HIGH - 0.1, 0.05, 1.5, 0.08, 0xd89a1e); for (let k = 0, all = fine ? 6 : 3; k < all; k++) box(u, 1.4 + (k * 2.6) / (all - 1), HIGH - 0.19, 0.05, 0.05, 0.09, 0xfff0c4, L.globe); }
  for (const u of [porch - 0.62, porch + 0.2]) box(u, 3.75, 0, 0.38, 0.34, 1.85, 0x20242b, L.plain, L.fridge, 0xffffff), box(u, 3.75, 1.85, 0.38, 0.35, 0.22, 0x1d3f9c);
  flat(art('dance', 420, 261, (g, w, h) => (g.scale(w / 560, h / 348), dance(g, 560, 348))), ...p(m - 0.03, (BACK + DEEP) / 2, HIGH / 2), n, (DEEP - BACK) / 2, HIGH / 2, 0.34);
  for (const u of [porch - 0.45, porch + 0.6]) table(u, 2.1, 0, 0xb9b5aa, 0xb3202a, 0xb3202a);

  // ---- outside: the box of light with the name, a dark red roller over it, and the white awning that comes out of it
  const y = 2.4, h = 0.66, deep = 0.26, far = MIDDLE - 0.02;
  box(far / 2, -deep / 2, y, far / 2, deep / 2, h, 0xe8eced);
  picture('board', 660, 136, board, far / 2, -deep - 0.012, y + h / 2, far / 2 - 0.015, h / 2 - 0.015, 0.82);
  box(far / 2, -0.08, y + h, far / 2, 0.1, 0.19, 0x5e1420);
  const a0 = -0.3, a1 = far + 0.12, A = [0.05, 3.52], Z = [1.75, 3.16], t = Math.hypot(Z[0] - A[0], A[1] - Z[1]), cloth = 0xe3e2dc;
  P.quad(p(a0, -Z[0], Z[1]), p(a1, -Z[0], Z[1]), p(a1, -A[0], A[1]), p(a0, -A[0], A[1]), [(n[0] * (A[1] - Z[1])) / t, (Z[0] - A[0]) / t, (n[1] * (A[1] - Z[1])) / t], L.canvas, cloth, 1.4, 1);
  P.quad(p(a0, -Z[0], Z[1] - 0.14), p(a1, -Z[0], Z[1] - 0.14), p(a1, -Z[0], Z[1]), p(a0, -Z[0], Z[1]), N, L.canvas, cloth, 1.4, 0.2);
  box((a0 + a1) / 2, -Z[0] + 0.02, Z[1] - 0.03, (a1 - a0) / 2, 0.03, 0.06, 0xf0f0ec);
  for (const u of [a0 + 0.25, a1 - 0.25]) P.thin(p(u, -A[0], y + h + 0.1), p(u, -Z[0] + 0.05, Z[1] - 0.03), 0.026, N, R, 0xd9dbda);

  // tables: one in the porch, the others on the pavement, against the wall
  table(porch, 0.42, 0, 0x3b4043, BLACK, WOOD);
  for (const q of TABLES) table(m + q, -0.5, s.rise(s.u0 + m + q, 0.5) - 0.02, 0x3b4043, BLACK, WOOD, true);

  /** A small square table on a foot of bent wire, and a chair at either side. laid: somebody eats there. */
  function table(u, d, g, top, metal, seat, laid = false) {
    box(u, d, g + 0.71, 0.29, 0.29, 0.025, top);
    if (fine) for (let k = 0; k < 6; k++) { const a = k * 1.0472, q = (w, v) => p(u + Math.cos(a) * w, d + Math.sin(a) * w, g + v); P.thin(q(0.045, 0.36), q(0.17, 0.71), 0.008, N, R, metal), P.thin(q(0.24, 0), q(0.045, 0.36), 0.008, N, R, metal); }
    else box(u, d, g, 0.05, 0.05, 0.71, metal);
    if (fine && laid) box(u - 0.08, d + 0.05, g + 0.735, 0.1, 0.07, 0.02, 0xf4f1e8), box(u - 0.08, d + 0.05, g + 0.755, 0.07, 0.045, 0.03, PIE), box(u + 0.14, d - 0.1, g + 0.735, 0.03, 0.03, 0.12, 0xf7f5ee);
    for (const e of [-1, 1]) {
      const x = u + e * 0.52, o = u + e * 0.7;
      box(x, d, g + 0.44, 0.18, 0.18, 0.03, seat);
      for (const a of [-0.16, 0.16]) box(o, d + a, g, 0.012, 0.012, 0.88, metal), box(x - e * 0.16, d + a, g, 0.012, 0.012, 0.44, metal);
      for (const v of fine ? [0.6, 0.7, 0.8] : [0.72]) box(o, d, g + v, 0.01, 0.16, fine ? 0.02 : 0.1, metal);
    }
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
/** Lamps inside, the one in the porch, and what the sign throws on the pavement. */
const glows = () => [[1.6, -1.8, 2.3, 4.4, 2.7, 2.4, 1.8], [4.8, -2.4, 2.3, 4.2, 3.6, 2.7, 1.3], [4.8, -0.35, 2.2, 2.6, 1.7, 1.5, 1.3], [1.6, 1.0, 1.7, 3.8, 1.4, 1.5, 1.6]].map(([u, ...more]) => [u + FROM, ...more]);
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
/** The round badge: the name in green and red round two crossed slices. */
function seal(g, x, y, a) {
  disc(g, x, y, a, a, '#101214');
  for (const e of [-1, 1]) { g.save(), g.translate(x + e * a * 0.2, y + a * 0.04), g.rotate(e * 0.42), disc(g, 0, 0, a * 0.15, a * 0.42, '#d3d8da'), g.restore(); }
  disc(g, x, y - a * 0.3, a * 0.11, a * 0.2, '#101214');
  const round = (text, from, to, col, flip) => [...text].forEach((c, k, all) => {
    const t = from + ((to - from) * k) / (all.length - 1);
    g.save(), g.translate(x + Math.sin(t) * a * 0.76, y - Math.cos(t) * a * 0.76), g.rotate(flip ? t + Math.PI : t), words(g, c, 'fat', a * 0.29, col, 0, a * 0.1, a * 0.3), g.restore();
  });
  if (a > 14) round('ΜΠΟΥΓΑΤΣΑ', -1.3, 1.3, '#2aa455', false), round('ΓΙΑΝΝΗΣ', 4.2, 2.08, '#e0333c', true);
}
const colours = (g, x, y, w, h) => [GREEN, GOLD, RED].forEach((col, k) => rect(g, x + (k * w) / 3, y, w / 3 + 0.5, h, col));
/** The front of the counter. */
function counter(g, w, h) {
  rect(g, 0, 0, w, h, '#e4e7e6'), words(g, 'est. 1996', 'slab', 13, INK, w * 0.42, 17, 90);
  colours(g, 14, 26, 86, h - 38), seal(g, 57, 84, 41), colours(g, w - 116, 26, 100, h - 38), seal(g, w - 66, 86, 46);
  // the blue one between them
  disc(g, 154, 80, 27, 27, '#1f5f9e'), disc(g, 154, 80, 20, 20, '#e4e7e6'), disc(g, 154, 84, 15, 15, '#2b76b5'), rect(g, 128, 100, 52, 11, '#c9a24a'), rect(g, 134, 103, 40, 4, '#f3ead0');
}
/** Its end, that one sees from up the street. */
function end(g, w, h) { rect(g, 0, 0, w, h, '#e4e7e6'), colours(g, 4, 14, w - 8, h - 26), seal(g, w / 2, h / 2, 50); }
/** A post: three stripes, badges, and words from top to bottom, letter under letter. at: where each starts, as a share of the height. */
function post(g, w, h, texts, seals) {
  colours(g, 0, 0, w, h);
  for (const [text, at] of texts) [...text].forEach((c, k) => words(g, c, 'fat', 12.5, INK, w / 2, at * h + 11 + k * 11.8, 14));
  for (const q of seals) seal(g, w / 2, q * h, 20);
}
/** The band over the porch. */
function band(g, w, h) {
  const one = 26;
  for (let k = 0; k * one < w; k++) rect(g, k * one, 0, one + 0.5, h, [GREEN, GOLD, RED][k % 3]);
  seal(g, 24, h / 2, 29), seal(g, w * 0.62, h / 2, 29);
}
function board(g, w, h) {
  rect(g, 0, 0, w, h, '#e9f1f4'), rect(g, w * 0.487, 0, 1.6, h, '#b9c4c9');
  words(g, 'ΜΠΟΥΓΑΤΣΑ', 'tight', 88, '#d21f33', w * 0.245, 100, w * 0.44), words(g, 'ΓΙΑΝΝΗΣ', 'fat', 96, BLUE, w * 0.742, 102, w * 0.46);
}
function self(g, w, h) { rect(g, 0, 0, w, h, '#121314'), words(g, 'SELF', 'tight', 22, '#e8e8e4', w / 2, 27, 84), words(g, 'SERVICE', 'tight', 22, '#e8e8e4', w / 2, 50, 84); }
function plate(g, w, h) { rect(g, 0, 0, w, h, '#aeb4b6'), rect(g, 5, 13, 50, 33, '#e9ebea'), disc(g, 30, 30, 15, 9, INK), rect(g, 14, 31, 32, 12, '#e9ebea'), rect(g, 42, 32, 13, 14, RED), rect(g, 9, 5, 42, 4, INK), rect(g, 9, 51, 42, 4, INK); }
function bell(g) { disc(g, 16, 16, 16, 16, '#c4141f'), disc(g, 17, 17, 6, 6, '#ddd6d2'); }
/** The wall over the oven: a shelf with boxes, two photographs, the papers that a shop has to hang up. */
function behind(g, w, h) {
  rect(g, 0, 0, w, h, '#e3d7bb'), rect(g, 8, 66, 118, 4, '#8b6b45');
  for (let k = 0; k < 9; k++) rect(g, 12 + k * 12.6, 40 - (k % 3) * 5, 11, 26 + (k % 3) * 5, ['#c9b48a', '#a9743c', '#efe9d9', '#8e2f2b'][k % 4]);
  rect(g, 146, 34, 38, 52, '#efeadd'), rect(g, 149, 37, 32, 46, '#c7b79c'), disc(g, 165, 52, 7, 9, '#b98a68'), rect(g, 154, 62, 22, 21, '#22252b'), rect(g, 163, 62, 4, 13, '#efeadd');
  rect(g, 192, 46, 32, 42, '#efeadd'), rect(g, 195, 49, 26, 36, '#9fae9c'), disc(g, 208, 64, 8, 10, '#b98a68'), disc(g, 208, 71, 7, 5, '#3a2c22'), rect(g, 201, 61, 14, 2.4, INK);
  for (const [x, y] of [[236, 40], [262, 48], [240, 84]]) { rect(g, x, y, 21, 29, '#fbfaf5'); for (let k = 0; k < 5; k++) rect(g, x + 3, y + 5 + k * 4.4, 15 - (k % 2) * 4, 1.4, '#9a968c'); }
}

// ---------------------------------------------------------------- who is there
const facing = Math.atan2(OUT[1], OUT[0]), up = Math.atan2(ALONG[1], ALONG[0]); // looking out of the shop, and up the street towards its left end
const person = (u, o, h, ...more) => ['guest', ...at(u, o), h, ...more];
/** The queue, from the glass case down the pavement; who has got a table; who eats standing up. The first ones are always there, the others when there are machines for so many. */
export const crowd = {
  list: [
    ['baker', ...at(1.25, -1.15), facing], ['baker', ...at(2.0, -2.3), facing],
    person(2.45, 0.45, facing + Math.PI), person(0.5, 0.7, facing + Math.PI + 0.5, 'phone', 'hold'), person(-0.2, 0.6, up + 0.3), person(WIDE + TABLES[0] + 0.52, 0.5, up + Math.PI, null, 'sit'), person(WIDE + TABLES[0] - 0.52, 0.5, up, null, 'sit'),
    person(-0.95, 0.45, up - 0.2), person(-1.4, 0.95, up + 2.2), person(-2.1, 0.5, up, 'phone', 'hold'), person(2.35, -0.95, facing + Math.PI), person(WIDE + TABLES[1] + 0.52, 0.5, up + Math.PI, null, 'sit'), person(-3.0, 0.6, up + 0.3), person(WIDE + TABLES[1] - 0.52, 0.5, up, null, 'sit'), person(-3.6, 0.35, up),
  ],
  x: at(0, 0)[0], from: [at(0, 0)[1], at(0, 0)[1]], hours: [20, 15], many: [13, 6], steps: [],
};

export default { tend, rooms: [{ ...ROOM, furnish, glows, spots }] };
