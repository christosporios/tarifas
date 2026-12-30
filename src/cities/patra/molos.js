// The Μόλος, the pier at the foot of Αγίου Νικολάου, after an aerial photograph that somebody sent us: cars to the left and to the right, a broad promenade between two rows of trees down the middle, and at
// the round end the café under its canopies. The map paves all of it from side to side, and took the café for flats of five storeys.
// One of the `sites` (ground.js). Outlines of the café and of the beds: © OpenStreetMap contributors, ODbL.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { carparks } from '../../world/carparks.js';
import { here, HEDGE, lay, layer, PIC } from '../../world/grounds.js';

const Q = 1 / 50, KERB = 0.14, PLAIN = 0, CANVAS = 4, GLASS = 8, GRASS = 3, PAVED = [1, 2, 8], PLANE = 5, MULBERRY = 1, BUSH = 6, hyp = Math.hypot;
const O = [-90, -373], U = [-0.7051, -0.7091], V = [-0.7091, 0.7051];
/** A place on the pier: metres from the shore towards the sea, and metres from the middle, the side of the harbour's old quay (south-west) counted up. */
export const on = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
/** The other way round. */
export const of = (x, z) => [(x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * V[0] + (z - O[1]) * V[1]];
const ring = (l) => l.flatMap(([u, v]) => on(u, v)), way = ([a, b]) => Math.atan2(b, a), upTo = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, k) => a + k * step);

/** The beds with the trees in them, u from and to, v from and to; the asphalt goes round them. */
export const BEDS = [[24, 45, -13, -9.8], [89, 111, -13, -9.8], [30, 60, 11.6, 15.6], [134, 154, 11.6, 15.6]];
const ROUND = [128, 13.6, 3.6]; // a round bed with a rim to sit on: u, v, radius
export const LOTS = [
  [[-9, -32.5], [162, -32.5], [162, -9.6], [112, -9.6], [112, -13.4], [88, -13.4], [88, -9.6], [46, -9.6], [46, -13.4], [23, -13.4], [23, -9.6], [-7, -9.6]],
  [[-7, 9.6], [29, 9.6], [29, 16], [61, 16], [61, 9.6], [122, 9.6], [122, 17.6], [158, 17.6], [158, 31], [15, 31], [15, 28], [-7, 28]],
].map(ring);
const WIDE = 2.55, row = (from, to, v, s) => upTo(from, to, WIDE).flatMap((u) => [...on(u, v), way([V[0] * s, V[1] * s])]);
export const BAYS = [
  ...row(0, 160, -30, -1), ...row(2, 21, -12.1, 1), ...row(48, 86, -12.1, 1), ...row(125, 160, -12.1, 1), // on the side of the marina
  ...row(18, 103, 28.5, 1), ...row(121, 156, 28.5, 1), ...row(0, 27, 12.1, -1), ...row(63, 103, 12.1, -1), ...row(140, 156, 20.2, -1),
]; // none beside the shed, or nobody would come past it
const lots = carparks({ LOTS, BAYS });

export const CAFE = [166, 183, 13.5, 29.3], ROOF = [183, 196.8, 5.6, 31.6], TERRACE = [197.4, 206.5, 6.5, 28]; // the house, the canopies before it, the tables before those
const PAINT = [180, -20, 7.5, 6.5]; // the blue place near the end: u, v and half of its two sides
const ARC = upTo(-2.6, 0.5, 0.31).map((a) => [PAINT[0] - 8.6 * Math.cos(a + 1.05), PAINT[1] + 8.2 * Math.sin(a + 1.05)]);
const TREES = [
  ...[27, 31.5, 34.5, 38, 42.5, 92, 96, 100.5, 104, 108].map((u, k) => [u, -11.3, k % 3 ? PLANE : MULBERRY, 88 + ((k * 7) % 5) * 7]),
  ...[33, 36.7, 40.5, 45, 49.5, 54, 57.5, 136, 139.5, 143, 146.5, 150, 152.5].map((u, k) => [u, 13.6, k % 3 ? PLANE : MULBERRY, 84 + ((k * 7) % 5) * 7]),
];

const lines = (l, closed) => l.flatMap((p, k) => { const q = l[k + 1] || (closed && l[0]); return q ? [[...on(...p), ...on(...q)]] : []; });
const SOLID = [
  ...lines([[TERRACE[0], TERRACE[2]], [TERRACE[1], TERRACE[2]], [TERRACE[1], TERRACE[3]], [TERRACE[0], TERRACE[3]]]), ...lines(ARC),
  ...lines(Array.from({ length: 8 }, (_, k) => [ROUND[0] + ROUND[2] * Math.cos((k * Math.PI) / 4), ROUND[1] + ROUND[2] * Math.sin((k * Math.PI) / 4)]), true),
];
const at = (i, j, x, z) => Math.floor((x - X0) / CHUNK) === i && Math.floor((z - Z0) / CHUNK) === j;
/** What stops a cab besides the outline of the café, which the map has. */
export const walls = (i, j) => SOLID.filter(([ax, az, bx, bz]) => at(i, j, (ax + bx) / 2, (az + bz) / 2));

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const { ox, oz, s } = c, [w, n] = on(110, 0);
  if (hyp(Math.max(ox - w, w - ox - CHUNK, 0), Math.max(oz - n, n - oz - CHUNK, 0)) > 140) return;
  const mine = (x, z) => { const [u, v] = of(x, z); return u > 8 && u < 222 && Math.abs(v) < 40; };
  if (s.trees) s.trees = s.trees.filter((_, k, T) => !mine(ox + T[k - (k % 4)] * Q, oz + T[k - (k % 4) + 1] * Q));
  lots.tend(c, i, j, fine);
  for (const [a, b, p, q] of BEDS) lay(c, ox, oz, GRASS, PAVED, ring([[a, p], [b, p], [b, q], [a, q]]));
  const more = TREES.map(([u, v, ...t]) => [...on(u, v), ...t]).filter(([x, z]) => here(x, z, ox, oz));
  for (const [a, b, p, q] of BEDS) for (let u = a + 1.2; u < b - 0.6; u += fine ? 1.3 : 2.6) for (const v of [p + 0.6, q - 0.6]) { const [x, z] = on(u, v); if (here(x, z, ox, oz)) more.push([x, z, BUSH, 50 + Math.round(12 * rnd(u * 10, v * 10, 3))]); }
  if (more.length) s.trees = Int16Array.from([...(s.trees || []), ...more.flatMap(([x, z, kind, size]) => [Math.round((x - ox) / Q), Math.round((z - oz) / Q), kind, size])]);
}

const PINK = 0xb8a69b, STONE = 0xe4dfd2, WHITE = 0xf0eee8, PALE = 0xe9e4d6, ORANGE = 0xe0924f, FRAME = 0x4a4641, WOOD = 0x9a7650, BLUE = 0x3f9fc0, DEEP = 0x2a6f9c, IRON = 0x2f3335;
const HIGH = 3.3, SAIL = [(ROOF[1] - ROOF[0]) / 3, (ROOF[3] - ROOF[2]) / 6]; // metres: the ceiling of the café, and each of its canopies
/** What one sees of it from the shore already, with the houses: the promenade, the café and its canopies. quad: corners in world metres, which way it looks and its colour. */
export function draw(i, j, H, fine, quad) {
  const p = (u, v, up) => { const [x, z] = on(u, v); return [x, H(x, z) + KERB + up, z]; }, is = (u, v) => at(i, j, ...on(u, v)), UP = [0, 1, 0];
  const flat = (a, b, c, d, up, col) => quad(p(a, c, up), p(b, c, up), p(b, d, up), p(a, d, up), UP, col);
  for (const u of upTo(-4, 146, 30)) if (is(u + 15, 0)) flat(u, Math.min(u + 30, 164), -9.2, 9.2, 0.035, PINK);
  if (!is((CAFE[0] + CAFE[1]) / 2, (CAFE[2] + CAFE[3]) / 2)) return;
  const block = (a, b, c, d, y0, y1, col) => {
    const edge = [[a, c], [b, c], [b, d], [a, d]];
    edge.forEach((s, k) => { const t = edge[(k + 1) % 4], n = [[-V[0], -V[1]], U, V, [-U[0], -U[1]]][k]; quad(p(...s, y0), p(...t, y0), p(...t, y1), p(...s, y1), [n[0], 0, n[1]], col); });
    flat(a, b, c, d, y1, col);
  };
  const [a, b, c, d] = CAFE;
  block(a + 0.1, b - 0.1, c + 0.1, d - 0.1, 0, HIGH, 0x59666a), block(a - 0.9, b + 0.9, c - 0.9, d + 0.9, HIGH, HIGH + 0.42, WHITE), block(a + 7, b - 5, c + 6, d - 6, HIGH + 0.42, HIGH + 1.2, 0xb9bcbb);
  tents((A, B, C, N, col) => quad(A, B, C, C, N, col), p);
}
/** The canopies, each a shallow tent of four sides: orange towards the promenade, pale towards the water. */
function tents(side, p) {
  for (let k = 0; k < 3; k++) for (let m = 0; m < 6; m++) {
    const q = (s, t, up) => p(ROOF[0] + SAIL[0] * (k + s), ROOF[2] + SAIL[1] * (m + t), 2.9 + up);
    for (const [s, t, S, T, n] of [[0.02, 0.02, 0.98, 0.02, [0, -1]], [0.98, 0.02, 0.98, 0.98, [1, 0]], [0.98, 0.98, 0.02, 0.98, [0, 1]], [0.02, 0.98, 0.02, 0.02, [-1, 0]]])
      side(q(s, t, 0), q(S, T, 0), q(0.5, 0.5, 0.45), [(U[0] * n[0] + V[0] * n[1]) * 0.25, 0.97, (U[1] * n[0] + V[1] * n[1]) * 0.25], m < 2 ? ORANGE : PALE);
  }
}
/** As `build` in ../athens/garden.js: what is there once a cab is near. */
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [], UP = [0, 1, 0], COURSES = layer(PIC.ashlar, fine), GREEN = layer(HEDGE, fine);
  const is = (u, v) => at(i, j, ...on(u, v)), p = (u, v, up) => { const [x, z] = on(u, v); return [x - ox, H(x, z) + KERB + up, z - oz]; };
  /** Something flat, seen from above. */
  const flat = (a, b, c, d, up, col, pic = PLAIN, m = 1, n = 1) => P.quad(p(a, c, up), p(b, c, up), p(b, d, up), p(a, d, up), UP, pic, col, m, n);
  const box = (u, v, up, hu, hv, h, col, pic = PLAIN) => P.box(p(u, v, up), V, U, hv, hu, h, pic, col);
  // the promenade
  for (const u of upTo(-4, 158, 6)) for (const v of [-9.2, -3.07, 3.06]) if (is(u + 3, v + 3)) flat(u, u + 6, v, v + 6.13, 0.05, PINK, COURSES, 2, 2);
  // the edge of the water: stone, and iron bollards for the ships
  for (const s of [-1, 1]) for (const u of upTo(s < 0 ? 0 : 18, 188, 5)) {
    const v = s < 0 ? -36.6 + u * 0.009 : 35.1 - u * 0.0157;
    if (!is(u, v)) continue;
    flat(u, u + 5, v - 0.5, v + 0.5, 0.02, STONE, COURSES, 1.7, 0.25);
    if (u % 15 < 5) for (const [half, from, h] of [[0.17, 0, 0.05], [0.1, 0.05, 0.26], [0.16, 0.31, 0.1]]) box(u + 2, v, 0.02 + from, half, half, h, IRON);
  }
  if (is(ROUND[0], ROUND[1])) for (let k = 0; k < 12; k++) {
    const [a, b] = [k, k + 1].map((q) => (q * Math.PI) / 6), r = (t, f, up) => p(ROUND[0] + ROUND[2] * f * Math.cos(t), ROUND[1] + ROUND[2] * f * Math.sin(t), up), m = (a + b) / 2, n = [U[0] * Math.cos(m) + V[0] * Math.sin(m), 0, U[1] * Math.cos(m) + V[1] * Math.sin(m)];
    P.quad(r(a, 1, -0.1), r(b, 1, -0.1), r(b, 1, 0.45), r(a, 1, 0.45), n, PLAIN, STONE), P.quad(r(a, 1, 0.45), r(b, 1, 0.45), r(b, 0.86, 0.45), r(a, 0.86, 0.45), UP, PLAIN, STONE);
    P.quad(r(a, 0.86, 0.4), r(b, 0.86, 0.4), r(b, 0, 0.6), r(a, 0, 0.6), UP, GREEN, 0xd6e0a8, 2, 2);
  }
  if (!is((CAFE[0] + CAFE[1]) / 2, (CAFE[2] + CAFE[3]) / 2)) return { glows, spots };
  // the blue place; with the café, for the piece of the map that it lies in has nothing else and is not built from near by
  {
    const [u, v, hu, hv] = PAINT;
    flat(u - hu, u + hu, v - hv, v + hv, 0.03, BLUE), flat(u - hu + 1.5, u - 1, v - hv + 1.2, v + 1, 0.045, DEEP), flat(u + 1, u + hu - 1.4, v - 2, v + hv - 1.2, 0.045, 0x8fd0dc);
    ARC.slice(1).forEach((b, k) => { const a = ARC[k], l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], w = ([s, t]) => [U[0] * s + V[0] * t, U[1] * s + V[1] * t]; P.box(p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.05), w(d), w([d[1], -d[0]]), l / 2 + 0.05, 0.18, 0.5, PLAIN, WHITE); });
  }
  // the café: glass all round between thin posts, under a flat white roof (draw) that reaches beyond it
  const [a, b, c, d] = CAFE, mu = (a + b) / 2, mv = (c + d) / 2, [e, f, g, h] = ROOF;
  box(mu, mv, -0.1, (b - a) / 2 + 0.06, (d - c) / 2 + 0.06, 0.5, STONE), box(mu, mv, 0.4, (b - a) / 2, (d - c) / 2, HIGH - 0.42, 0x8fa0a4, GLASS);
  for (const u of upTo(a, b, (b - a) / 6)) for (const v of [c, d]) box(u, v, 0.4, 0.06, 0.06, HIGH - 0.4, FRAME);
  for (const v of upTo(c, d, (d - c) / 5)) for (const u of [a, b]) box(u, v, 0.4, 0.06, 0.06, HIGH - 0.4, FRAME);
  tents((A, B, C, N, col) => P.quad(B, A, C, C, [0, -1, 0], CANVAS, col), (u, v, up) => p(u, v, up - 0.02)); // from below
  for (let k = 0; k < 4; k++) for (let m = 0; m < 7; m++) if (k || g + m * SAIL[1] < c) box(e + k * SAIL[0], g + m * SAIL[1], 0, 0.05, 0.05, 2.9, FRAME);
  // glass against the wind round the tables outside
  const [r, s, t, w] = TERRACE;
  for (const [u, v, hu, hv] of [[(r + s) / 2, t, (s - r) / 2, 0.03], [(r + s) / 2, w, (s - r) / 2, 0.03], [s, (t + w) / 2, 0.03, (w - t) / 2]]) box(u, v, 0.02, hu + 0.03, hv + 0.03, 0.34, WHITE), box(u, v, 0.36, hu, hv, 0.62, 0xa9bfc4, GLASS), box(u, v, 0.98, hu + 0.03, hv + 0.03, 0.05, FRAME);
  const table = (u, v) => {
    const a = rnd(Math.round(u * 9), Math.round(v * 9), 5) * 0.8;
    box(u, v, 0.7, 0.36, 0.36, 0.04, WHITE), box(u, v, 0, 0.04, 0.04, 0.7, IRON);
    for (const q of fine ? [0, 1, 2] : [0]) { const m = a + q * 2.09, x = u + 0.75 * Math.cos(m), z = v + 0.75 * Math.sin(m); box(x, z, 0, 0.2, 0.2, 0.45, WOOD), box(x + 0.2 * Math.cos(m), z + 0.2 * Math.sin(m), 0.45, 0.2, 0.2, 0.42, WOOD); }
  };
  for (const u of upTo(r + 1.4, s - 1, 2.6)) for (const v of upTo(t + 1.6, w - 1, 2.6)) table(u, v);
  for (const u of upTo(e + 1.8, f - 1, 3.4)) for (const v of upTo(g + 1.8, h - 1, 3)) table(u, v);
  for (const v of [9, 17, 26]) { const [x, y, z] = p((e + f) / 2, v, 1.6); glows.push(x, y, z, 4.4, 2.1, 1.55, 0.95); }
  return { glows, spots };
}
