// What stands on a building site, whichever it is: heaps, huts, diggers, lorries, pipes. Drawn into the mesh of the houses, so that they are seen from as far.
import { rnd } from '../../tools/grid.mjs';

const hyp = Math.hypot;
const DARK = 0x2a2e31, EARTH = 0x9c8059, GRAVEL = 0xb3ab9b, YELLOW_ = 0xd9a11f;
export const frame = (x, z, h) => (u, v) => [x + u * Math.cos(h) - v * Math.sin(h), z + u * Math.sin(h) + v * Math.cos(h)]; // u: ahead, v: to the right
/** Along a line, stretch by stretch: from where to where, and which way that is. */
export function along(line, f) {
  for (let k = 2; k < line.length; k += 2) { const [ax, az, bx, bz] = [line[k - 2], line[k - 1], line[k], line[k + 1]], l = hyp(bx - ax, bz - az); if (l > 0.05) f(ax, az, bx, bz, (bx - ax) / l, (bz - az) / l, l); }
}
/** Along a line in stretches of up to fourteen metres. */
export const split = (line, f) => along(line, (ax, az, bx, bz, ux, uz, l) => { const n = Math.ceil(l / 14); for (let k = 0; k < n; k++) f([ax + (ux * l * k) / n, az + (uz * l * k) / n], [ax + (ux * l * (k + 1)) / n, az + (uz * l * (k + 1)) / n], ux, uz); });

/** Half as long and half as wide as each of the things is, by their numbers in airfield-map.js. */
export const SIZE = [[4.2, 3.4], [2.6, 2.2], [3.1, 1.3], [3.1, 1.3], [3.6, 1.5], [4.1, 1.35], [3, 1], [2.4, 0.5], [1.8, 1.2], [6.2, 5]];
export const [HEAP, SMALL_HEAP, HUT, HUTS, DIGGER, TIPPER, PIPES, BLOCKS, PALLETS, BIG_HEAP] = SIZE.keys();
/** To draw something at a place, turned by h, with u ahead, v to the right and y as its ground: where a point is, which way a side looks, and a box, whose top may be another colour.
    lean: how much further up its far end is than a level box would have it. */
export function shapes(x, y, z, h, quad) {
  const P = frame(x, z, h), at = (u, v, up) => { const [a, b] = P(u, v); return [a, y + up, b]; }, turn = (u, v) => [u * Math.cos(h) - v * Math.sin(h), 0, u * Math.sin(h) + v * Math.cos(h)];
  const box = (u0, u1, v0, v1, y0, y1, col, top = col, lean = 0) => {
    const c = (u, v, up) => at(u, v, up + (u === u1 ? lean : 0));
    quad(c(u0, v1, y0), c(u1, v1, y0), c(u1, v1, y1), c(u0, v1, y1), turn(0, 1), col), quad(c(u1, v0, y0), c(u0, v0, y0), c(u0, v0, y1), c(u1, v0, y1), turn(0, -1), col);
    quad(c(u1, v1, y0), c(u1, v0, y0), c(u1, v0, y1), c(u1, v1, y1), turn(1, 0), col), quad(c(u0, v0, y0), c(u0, v1, y0), c(u0, v1, y1), c(u0, v0, y1), turn(-1, 0), col);
    quad(c(u0, v1, y1), c(u1, v1, y1), c(u1, v0, y1), c(u0, v0, y1), [0, 1, 0], top);
  };
  return { at, turn, box };
}
export function thing(sort, x, y, z, h, q, fine, quad) {
  const { at, turn, box } = shapes(x, y, z, h, quad);
  /** A wheel in eight corners, its outside at v; e: on which side of the axle. */
  const wheel = (u, v, r, wide, e) => {
    const p = Array.from({ length: 8 }, (_, k) => { const w = ((k + 0.5) / 8) * 6.2832; return [u + e * r * Math.cos(w), r + r * Math.sin(w), w]; }), out = turn(0, e);
    for (const [a, b, c, d] of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) quad(...[a, b, c, d].map((k) => at(p[k][0], v, p[k][1])), out, 0x1d1e1f);
    if (!fine) return;
    quad(at(u - e * 0.22, v + e * 0.02, r - 0.22), at(u + e * 0.22, v + e * 0.02, r - 0.22), at(u + e * 0.22, v + e * 0.02, r + 0.22), at(u - e * 0.22, v + e * 0.02, r + 0.22), out, 0x9a9da0);
    for (let k = 0; k < 8; k++) { const a = p[k], b = p[(k + 1) % 8], w = a[2] + 0.3927, n = turn(e * Math.cos(w), 0); n[1] = Math.sin(w); quad(at(a[0], v, a[1]), at(a[0], v - e * wide, a[1]), at(b[0], v - e * wide, b[1]), at(b[0], v, b[1]), n, 0x1d1e1f); }
  };
  const heap = (L, W, high, col, du = 0, dv = 0) => {
    const n = fine ? 10 : 6, ring = (r, up, m) => Array.from({ length: n }, (_, k) => { const w = (k / n) * 6.2832, b = r * (0.76 + 0.48 * rnd(x + k + du, z, m)); return at(du + (m === 3 ? 0.12 * L : 0) + Math.cos(w) * L * b, dv + Math.sin(w) * W * b, up * (m === 2 ? 0.8 + 0.4 * rnd(x, z + k, 5) : 1)); }), R = [ring(1.05, -0.3, 1), ring(0.6, high * 0.66, 2), ring(0.2, high, 3)];
    for (const [k, r] of R.slice(1).entries()) for (let e = 0; e < n; e++) { const w = ((e + 0.5) / n) * 6.2832, d = turn(Math.cos(w) * W, Math.sin(w) * L), l = hyp(d[0], d[2]) || 1, s = k ? 0.62 : 0.76, f = (e + 1) % n; quad(R[k][f], R[k][e], r[e], r[f], [(d[0] / l) * s, Math.sqrt(1 - s * s), (d[2] / l) * s], col); }
  };
  if (sort === HEAP || sort === SMALL_HEAP || sort === BIG_HEAP) {
    const col = q < 0.3 ? GRAVEL : q < 0.7 ? EARTH : 0x8a6f4d, up = 0.8 + 0.4 * q;
    if (sort === BIG_HEAP) heap(3.6, 3.4, 3.1 * up, col, -2.2, -1.2), heap(3.4, 3.2, 2.5 * up, col, 2.3, 1.1), heap(2.6, 2.2, 1.6 * up, col, -1, 2.6);
    else heap(...SIZE[sort], (sort === HEAP ? 2.2 : 1.3) * up, col);
  }
  else if (sort === HUT || sort === HUTS) for (let k = 0; k <= (sort === HUTS ? 1 : 0); k++) {
    const col = [0xe9e7df, 0xdfe3e4, 0x4d7ea8, 0xe9e7df][Math.floor(((q * 7) % 1) * 4)], b = k * 2.62;
    box(-3.03, 3.03, -1.22, 1.22, b, b + 2.55, col, 0xd2d0c8);
    for (const u of [-1.7, 1.1]) quad(at(u - 0.55, 1.24, b + 1), at(u + 0.55, 1.24, b + 1), at(u + 0.55, 1.24, b + 1.95), at(u - 0.55, 1.24, b + 1.95), turn(0, 1), DARK);
    if (fine) quad(at(-0.55, 1.24, b + 0.08), at(0.3, 1.24, b + 0.08), at(0.3, 1.24, b + 2.1), at(-0.55, 1.24, b + 2.1), turn(0, 1), 0x5f6c74), box(-3.06, 3.06, 1.2, 1.26, b + 2.4, b + 2.58, 0x9aa3a8);
  } else if (sort === DIGGER) {
    for (const v of [-1.25, 0.65]) box(-1.9, 1.9, v, v + 0.6, 0, 0.85, DARK, 0x3a3f42);
    box(-2, 1.1, -1.2, 1.2, 1, 2, YELLOW_), box(-0.5, 1.1, -1.2, -0.1, 2, 3.05, DARK, YELLOW_), box(0.9, 3.4, 0.1, 0.55, 1.6, 2.1, YELLOW_, YELLOW_, 2.1), box(3.3, 5.3, 0.15, 0.5, 3.6, 4.1, YELLOW_, YELLOW_, -2.4), box(4.8, 5.7, -0.25, 0.9, 0.5, 1.4, 0x55524c);
  } else if (sort === TIPPER) {
    const paint = [0xb4402e, 0xe8e6df, 0x2f5c86][Math.floor(q * 3)], bed = q * 5 % 1 < 0.5 ? 0x8f9496 : 0xb98234, slope = (e) => quad(...[[-3.7, 1.1, 2.16], [1.7, 1.1, 2.16], [1.1, 0, 2.7], [-3, 0, 2.7]].map(([u, v, up]) => at(e * (u + 1) - 1, e * v, up)), turn(0, e * 0.4).map((n, k) => (k === 1 ? 0.9 : n)), EARTH);
    box(-3.9, 3.9, -0.45, 0.45, 0.7, 1.1, DARK), box(3.9, 4.06, -1.2, 1.2, 0.5, 0.82, 0xcfcdc5), box(2.2, 3.9, -1.2, 1.2, 0.72, 1.72, paint), box(2.2, 2.5, -1.18, 1.18, 1.72, 2.9, paint), box(2.5, 3.75, -1.14, 1.14, 1.72, 2.74, DARK), box(2.45, 3.85, -1.2, 1.2, 2.74, 2.9, paint);
    box(-3.95, 1.95, -1.22, 1.22, 1.12, 2.16, bed), slope(1), slope(-1);
    if (fine) for (let u = -3.6; u < 1.9; u += 1.05) for (const v of [-1.3, 1.22]) box(u, u + 0.12, v, v + 0.08, 1.12, 2.2, bed);
    for (const u of [-3, -1.75, 2.95]) for (const e of [1, -1]) wheel(u, e * 1.24, 0.52, 0.3, e);
  } else if (sort === PIPES) {
    const col = q < 0.5 ? 0xb9b3a7 : 0xb5642f;
    for (const [v, up] of [[-0.66, 0], [0, 0], [0.66, 0], [-0.33, 0.56], [0.33, 0.56]]) box(-2.9, 2.9, v - 0.29, v + 0.29, up, up + 0.55, col, col);
  } else if (sort === BLOCKS) for (let k = 0; k < 3; k++) box(-2.3 + k * 1.55, -0.85 + k * 1.55, -0.28, 0.28, 0, 0.95, k % 2 ? 0xc6502e : 0xe6e3da);
  else for (const [u, v, up] of [[-0.95, 0, 0], [0.45, 0.1, 0], [-0.9, 0, 1.02]]) box(u - 0.6, u + 0.6, v - 0.5, v + 0.5, up + 0.12, up + 1, q < 0.5 ? 0xb9b3a7 : 0xb0654a, 0xd9d6cc);
}
