// The nail salons: a small room at the foot of a house, open to the street, with two tables, a wall of bottles and a name over it. One drives there and has one's nails painted (game/salons.js).
// All of them are made up (tools/salons.mjs). The sign, the place at the kerb and the rest of what they share with the garages is `frontage` in mechanic.js.
import { NAMES } from '../game/salons.js';
import { SALON } from '../game/stations.js';
import { NAMES as SIGNS } from './written.js';
import { type } from './letters.js';
import { frontage, halt, tall } from './mechanic.js';
import { CITY } from '#here';

const WIDE = 4.6, DEEP = 5, HIGH = 2.95, BAND = 0.74, OUT = 0.3; // metres, as in mechanic.js
const { pink: PINK, plum: PLUM } = SALON, hex = (c) => `#${c.toString(16)}`, ROSE = hex(PINK), INK = hex(PLUM), BOTTLE = SALON.bottle.match(/[\d.]+/g).map(Number);
const MINT = 0xa9dccb, CREAM = 0xf6ece2, TILE = 0xd9cfc6, WHITE = 0xf7f5f0, WOOD = 0xc99a6a, GOLD = 0xd0a548, UP = [0, 1, 0];
const POLISH = [0xb40d2a, 0xf06ba8, 0xf3b010, 0x17181b, 0x2b6fc2, 0x1f8a6b, 0xf4f1ea, 0x7a3fa0, 0xe8602c, 0x8e2230, 0x9fd3e8, 0xc9b6e4];

/** One of the `sites` of a city, see src/cities/<id>/ground.js. */
export const salons = (list) => frontage(list, {
  key: 'salon', main: PINK, dark: PLUM, wide: WIDE, deep: DEEP, high: HIGH, wall: CREAM, floor: TILE, gate: 2, name: (k) => NAMES[CITY.id][k], furnish: (k) => (...all) => furnish(NAMES[CITY.id][k], ...all), glows,
  column: (g, w, h) => tall(g, w, h, ROSE, INK, SIGNS.salon, BOTTLE), stop: (g, w, h) => halt(g, w, h, ROSE, INK), spots: (s) => [...s.at(1.9, s.back - 0.4), 0.45],
});
/** Its lamps: two in the room, and what falls out onto the pavement. */
const glows = (s) => { const m = s.u1 - s.u0; return [[m * 0.3, -2.2, 2.5, 4.6, 5, 4, 4.3], [m * 0.72, -3.2, 2.5, 4.4, 5, 4, 4.3], [m / 2, 1.2, 0.4, 4.2, 4.3, 3, 3.5]].map(([u, ...more]) => [s.u0 + u, ...more]); };

function furnish(name, P, L, s, want, flat, fine) {
  const { r, n } = s, m = s.u1 - s.u0, N = [n[0], 0, n[1]], R = [r[0], 0, r[1]], left = [-r[0], 0, -r[1]];
  /** u from the left end of the opening, d into it, v up from its floor. */
  const p = (u, d, v) => { const [x, z] = s.at(s.u0 + u, -d); return [x, s.y + 0.02 + v, z]; };
  const box = (u, d, v, hu, hd, h, col, layer = L.plain) => P.box(p(u, d, v), r, n, hu, hd, h, layer, col);
  const face = (u0, u1, d, v0, v1, col, layer = L.plain) => P.quad(p(u0, d, v0), p(u1, d, v0), p(u1, d, v1), p(u0, d, v1), N, layer, col);
  const side = (u, e, d0, d1, v0, v1, col) => { const [a, b] = e > 0 ? [d1, d0] : [d0, d1]; P.quad(p(u, b, v0), p(u, a, v0), p(u, a, v1), p(u, b, v1), e > 0 ? R : left, L.plain, col); };
  const picture = (key, w, h, draw, u, d, v, hw, hh, lit) => flat(want(`salon ${key}`, w, h, (g) => draw(g, w, h)), ...p(u, d, v), r, hw, hh, lit);

  // pink up to the shoulder, a thin line of gold, and cream above it
  const TOP = 1.2, D = DEEP - 0.03, ends = (v0, v1, col, o = 0) => (side(0.03 + o, 1, 0.1, D, v0, v1, col), side(m - 0.03 - o, -1, 0.1, D, v0, v1, col));
  face(0, m, D, 0, TOP, PINK), face(0, m, D - 0.005, TOP, TOP + 0.04, GOLD), face(0, m, D, TOP, HIGH - 0.03, CREAM);
  ends(0, TOP, PINK), ends(TOP, TOP + 0.04, GOLD, 0.005), ends(TOP, HIGH - 0.03, CREAM);
  for (const d of [1.4, 3.4]) box(m / 2, d, HIGH - 0.1, m * 0.36, 0.05, 0.05, 0xfff4f8, L.globe);

  // the wall of bottles at the back, and a hand with painted nails beside it
  for (let k = 0; k < 4; k++) {
    const v = 1.42 + k * 0.33, many = fine ? 15 : 8;
    box(m * 0.36, D - 0.09, v - 0.03, m * 0.3, 0.08, 0.025, WHITE);
    for (let q = 0; q < many; q++) { const u = m * 0.08 + ((q + 0.5) * m * 0.56) / many, col = POLISH[(q * 5 + k * 7) % POLISH.length]; box(u, D - 0.09, v, 0.036, 0.03, 0.085, col), fine && box(u, D - 0.09, v + 0.085, 0.015, 0.015, 0.075, PLUM); }
  }
  picture('hand', 160, 200, hand, m * 0.83, D - 0.03, 1.98, 0.42, 0.52, 0.85);

  // a table on each side, across the room: a towel, a lamp on an arm, the small oven for the polish, and a chair at both ends of it
  for (const [u, d] of [[0.95, 1.9], [m - 0.95, 3.1]]) {
    box(u, d, 0.7, 0.3, 0.52, 0.05, WHITE), box(u, d + 0.4, 0, 0.27, 0.06, 0.7, MINT), box(u, d - 0.4, 0, 0.27, 0.06, 0.7, MINT);
    box(u, d, 0.75, 0.17, 0.22, 0.02, PINK), box(u - 0.16, d + 0.33, 0.75, 0.09, 0.1, 0.12, WHITE), box(u + 0.2, d + 0.38, 0.75, 0.05, 0.05, 0.02, GOLD);
    P.thin(p(u + 0.2, d + 0.38, 0.77), p(u + 0.2, d + 0.3, 1.16), 0.014, N, R, GOLD), P.thin(p(u + 0.2, d + 0.3, 1.16), p(u, d + 0.05, 1.22), 0.014, N, R, GOLD), box(u, d, 1.2, 0.07, 0.14, 0.03, 0xfff4f8, L.globe);
    if (fine) for (let k = 0; k < 4; k++) box(u + 0.21, d - 0.05 - k * 0.1, 0.75, 0.018, 0.018, 0.08, POLISH[k * 2]);
    for (const e of [-1, 1]) { const at = d + e * 0.92; box(u, at, 0, 0.05, 0.05, 0.42, GOLD), box(u, at, 0, 0.2, 0.2, 0.025, GOLD), box(u, at, 0.42, 0.23, 0.22, 0.1, MINT), box(u, at + e * 0.22, 0.5, 0.22, 0.045, 0.42, MINT); }
  }
  // the till by the door, and a plant on the pavement
  box(m - 0.42, 0.95, 0, 0.3, 0.42, 1.02, PLUM), box(m - 0.42, 0.95, 1.02, 0.34, 0.46, 0.04, WOOD), box(m - 0.42, 0.8, 1.06, 0.13, 0.1, 0.11, WHITE);
  const g = s.rise(s.u0 + m - 0.4, 0.4) - 0.02;
  box(m - 0.4, -0.4, g, 0.17, 0.17, 0.4, WHITE);
  for (let k = 0; k < (fine ? 9 : 5); k++) { const a = k * 2.4; P.thin(p(m - 0.4, -0.4, g + 0.38), p(m - 0.4 + Math.cos(a) * 0.26, -0.4 + Math.sin(a) * 0.26, g + 0.95 + (k % 3) * 0.16), 0.035, N, R, k % 2 ? 0x3f7a4a : 0x2f6238); }

  // the frame of the opening, a step where the pavement lies lower or higher, and the band with the name
  for (const e of [0.05, m - 0.05]) box(e, 0.02, 0, 0.06, 0.09, HIGH, PLUM);
  box(m / 2, 0.05, HIGH - 0.1, m / 2, 0.08, 0.1, PLUM);
  const ramp = (a, b) => { const h = (x, o) => s.rise(s.u0 + x, o) + 0.005; P.quad(p(a, -0.5, h(a, 0.5)), p(b, -0.5, h(b, 0.5)), p(b, 0.05, 0.012), p(a, 0.05, 0.012), UP, L.plain, 0xb9b2aa); };
  for (let k = 0; k < 4; k++) ramp((k * m) / 4, ((k + 1) * m) / 4);
  box(m / 2, -OUT / 2, HIGH, m / 2 + 0.06, OUT / 2, BAND, PINK);
  const W = 640, T = Math.round((W * BAND) / (m + 0.12));
  picture(`band ${name} ${T}`, W, T, (g, w, h) => band(g, w, h, name), m / 2, -OUT - 0.012, HIGH + BAND / 2, m / 2 + 0.06, BAND / 2, 0.8);
  // an awning in stripes under it
  const many = fine ? 12 : 6;
  for (let k = 0; k < many; k++) { const a = (k * (m + 0.12)) / many - 0.06, b = a + (m + 0.12) / many, col = k % 2 ? WHITE : PINK; P.quad(p(a, -0.95, HIGH - 0.34), p(b, -0.95, HIGH - 0.34), p(b, -OUT, HIGH + 0.02), p(a, -OUT, HIGH + 0.02), [n[0] * 0.5, 0.86, n[1] * 0.5], L.plain, col), P.quad(p(b, -0.95, HIGH - 0.345), p(a, -0.95, HIGH - 0.345), p(a, -OUT, HIGH + 0.015), p(b, -OUT, HIGH + 0.015), [0, -1, 0], L.plain, col), P.quad(p(a, -0.95, HIGH - 0.5), p(b, -0.95, HIGH - 0.5), p(b, -0.95, HIGH - 0.34), p(a, -0.95, HIGH - 0.34), N, L.plain, col); }
}

function band(g, w, h, name) {
  g.fillStyle = ROSE, g.fillRect(0, 0, w, h), g.fillStyle = INK, g.fillRect(0, h * 0.93, w, h * 0.07);
  g.textAlign = 'center', g.fillStyle = '#fff8fb', g.font = type('fat', h * 0.66), g.fillText(name, w / 2, h * 0.7, w * 0.92);
}
/** A hand of neon, and its five nails. */
function hand(g, w, h) {
  g.fillStyle = INK, g.fillRect(0, 0, w, h), g.fillStyle = '#ffd9e8', g.lineCap = 'round', g.strokeStyle = '#ffd9e8', g.lineWidth = w * 0.125;
  const tips = [[0.16, 0.5, 0.36, 0.74], [0.32, 0.22, 0.41, 0.6], [0.49, 0.14, 0.5, 0.6], [0.65, 0.2, 0.6, 0.6], [0.81, 0.34, 0.68, 0.64]];
  for (const [a, b, c, d] of tips) g.beginPath(), g.moveTo(a * w, b * h), g.lineTo(c * w, d * h), g.stroke();
  g.fillRect(w * 0.35, h * 0.56, w * 0.36, h * 0.4);
  tips.forEach(([a, b], k) => { g.fillStyle = ['#b40d2a', '#f3b010', '#2b6fc2', '#f06ba8', '#1f8a6b'][k], g.beginPath(), g.arc(a * w, b * h, w * 0.05, 0, 7), g.fill(); });
}
