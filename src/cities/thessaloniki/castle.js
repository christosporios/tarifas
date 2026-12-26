// What stands in the Άνω Πόλη and no map can say how it looks: the fountains where people still fill a bottle, the tomb of Μουσά Μπαμπά on Τερψιθέα, the plane tree of the Τσινάρι, the terrace of
// the Τρίγωνο with its view, busts, benches, brown signs, and what grows out of the walls. One of the `sites` in ground.js: it goes into the props of the piece it stands in, nothing here is a
// draw call of its own. Places in world metres, from OpenStreetMap; how the things look from what is written about them (thessaloniki.gr, the fifth walk).
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { along, here, layer, PIC as GROUNDS } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { PIC } from '../../world/quarters.js';
import { WALLS } from './castle-map.js';

const KERB = 0.14, Q = 1 / 50, PLAIN = 0, BARS = 1, PLANT = 7;
const MARBLE = 0xe6e0d2, STONE = 0xcdbf9f, BRICK = 0xa8583c, IRON = 0x25282a, BRONZE = 0x5d4a32, WOOD = 0x7a5232, WATER = 0x5f7f86;
const PLANE = 5, CYPRESS = 0;

/** x, z, which way it looks, kind: 0 of dressed stone with a pointed arch, 1 plastered red, 2 a small one of marble; its name for the sign beside it. */
export const FOUNTAINS = [
  [602.4, -1171.4, 0.46, 0, 'ΚΡΗΝΗ ΜΟΥΡΑΤ Β΄', 'FOUNTAIN OF MURAD II'], [726.9, -1171.6, 2.52, 2], [829.0, -1257.2, -2.71, 0], [988.9, -1050.4, 0.53, 0, 'ΚΡΗΝΗ ΧΑΤΖΗ ΜΕΧΜΕΤ', 'FOUNTAIN OF HADJI MEHMET'],
  [1375.6, -873.4, -1.05, 1, 'ΚΟΚΚΙΝΗ ΒΡΥΣΗ', 'RED FOUNTAIN'], [803.6, -902.6, 0.83, 2],
];
/** x, z, which way whoever sits there looks. */
export const BENCHES = [
  // Τερψιθέα
  [798, -1082, 0.5], [800, -1078, 0.5], [807.4, -1062.4, 0.9], [808.6, -1055.6, 0.2], [809.8, -1050.4, 0.2], [812.4, -1061.6, 1.2], [814, -1045, -1.1], [817, -1059.6, 1.5], [822, -1040, -1.2], [824, -1062, 2.2], [829, -1042, -2.4],
  // the terrace of the Τρίγωνο
  [1611.6, -927.4, 2.36], [1614.2, -923.8, 2.36], [1618.6, -917.4, 2.36], [1621.4, -913.2, 2.36], [1599, -950, 0.7], [1595.4, -968, 2.4],
  // under the walls, Βλατάδων and the squares
  [1301, -1094, 1.4], [1312, -1093, 1.4], [1330, -1090, 1.4], [1346, -1087, 1.4], [1200, -1034, 1.6], [1206, -1035, 1.6], [1379.4, -880.6, 2.2], [1382, -877.4, 2.2], [1057.2, -1078.4, 0.5], [989.4, -823.6, 2.2], [996.6, -816.6, 2.2], [1008, -825, 2.6],
];
/** x, z, which way he looks, his name, whether he holds a bouzouki. */
export const BUSTS = [[992.4, -826.2, 2.2, 'ΓΚΟΝΑΣ ΙΩΤΑΣ'], [1060.6, -1077.4, 0.5, 'ΒΑΣΙΛΗΣ ΤΣΙΤΣΑΝΗΣ']];
/** Trees that the map has no name for, or not at all: x, z, kind, tenths of a metre. */
const TREES = [[602.6, -1153.5, PLANE, 142], [1000.6, -832.4, PLANE, 135], [1583, -962, CYPRESS, 95], [1586.4, -958.6, CYPRESS, 80], [1604.6, -935.8, PLANE, 105]];
/** Brown signs: x, z, which way they are read from, what is written, the same for visitors, 1 where the way goes on to the right and -1 to the left. */
const SIGNS = [
  [562.6, -1144.6, 2.9, 'ΤΣΙΝΑΡΙ', 'TSINARI', 0], [813, -1077.6, 2.5, 'ΤΟΥΡΜΠΕΣ ΜΟΥΣΑ ΜΠΑΜΠΑ', 'TURBE OF MUSA BABA', 0], [1247.6, -1063.6, 0.1, 'ΜΟΝΗ ΒΛΑΤΑΔΩΝ', 'VLATADON MONASTERY', -1], [1569, -973.6, 2.4, 'ΠΥΡΓΟΣ ΤΡΙΓΩΝΙΟΥ', 'TRIGONIO TOWER', 1],
  [1597, -1000.6, 1.7, 'ΕΠΤΑΠΥΡΓΙΟ · ΓΕΝΤΙ ΚΟΥΛΕ', 'HEPTAPYRGION FORTRESS', -1], [1590.6, -926.6, 0.9, 'ΚΑΣΤΡΑ', 'CITY WALLS', 0],
];
/** The tomb: its eight corners. */
const TOMB = [[818.2, -1072.1], [815, -1071], [813.6, -1068.2], [814.7, -1065], [817.3, -1063.6], [820.6, -1064.4], [822.1, -1067.5], [821.3, -1070.3]], HEART = [818, -1067.8];
/** Old houses that the map took for kiosks of concrete: the café Τσινάρι and the one behind it. */
const OLD = [[590.5, -1163.6], [588.4, -1183.7]];
const VIEW = [1622.6, -907.6, 2.36], SWING = [833.4, -1044.6, 0.5], SLIDE = [829.6, -1048.4, 0.5];

const at0 = (i, j) => [X0 + i * CHUNK, Z0 + j * CHUNK];
const apart = (ox, oz) => ox > 1960 || ox + CHUNK < 300 || oz > -480 || oz + CHUNK < -1460;

/** Before a piece is drawn: the trees that are missing, room before the fountains, and the house that the map has for the tomb goes (its walls stay, to stop a car). */
export function tend(c, i, j) {
  const [ox, oz] = at0(i, j);
  if (apart(ox, oz)) return;
  const T = c.s.trees || new Int16Array(0), more = [];
  for (const [x, z, kind, size] of TREES) {
    if (!here(x, z, ox, oz)) continue;
    let near = -1;
    for (let k = 0; k < T.length; k += 4) if (Math.hypot(ox + T[k] * Q - x, oz + T[k + 1] * Q - z) < 2.5) near = k;
    near < 0 ? more.push(Math.round((x - ox) / Q), Math.round((z - oz) / Q), kind, size) : ((T[near + 2] = kind), (T[near + 3] = size));
  }
  if (more.length) c.s.trees = Int16Array.from([...T, ...more]);
  const S = c.s.stuff || [], stay = []; // nobody leaves a scooter before a fountain
  for (let k = 0; k < S.length; k += 4) if (S[k + 3] > 1 || !FOUNTAINS.some(([x, z, h]) => Math.hypot(ox + S[k] * Q - x - 1.6 * Math.cos(h), oz + S[k + 1] * Q - z - 1.6 * Math.sin(h)) < 4)) stay.push(...S.subarray(k, k + 4));
  if (stay.length < S.length) c.s.stuff = Int16Array.from(stay);
  if (![HEART, ...OLD].some(([x, z]) => here(x, z, ox, oz))) return;
  const B = c.s.bld;
  for (let p = 0; p < B.length; ) {
    const head = p, seed = B[p + 3], rings = B[p + 5];
    p += 6;
    for (let r = 0; r < rings; r++) {
      const n = B[p++];
      let x = ox, z = oz;
      for (let k = 0; k < n; k++, p += 3) (x += (B[p] * Q) / n), (z += (B[p + 1] * Q) / n);
      const is = ([u, v]) => !r && Math.hypot(x - u, z - v) < 1.5;
      if (is(HEART)) c.gone = [...(c.gone || []), [seed, 5]];
      if (OLD.some(is)) B[head] = 1;
    }
  }
}

/** What stops a car: the fountains, the busts, the telescope. */
export function walls(i, j) {
  const [ox, oz] = at0(i, j), out = [];
  if (apart(ox, oz)) return out;
  const box = (x, z, h, long, deep) => {
    if (!here(x, z, ox, oz)) return;
    const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], p = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [x + f[0] * u * deep + r[0] * v * long, z + f[1] * u * deep + r[1] * v * long]);
    p.forEach((a, k) => out.push([...a, ...p[(k + 1) % 4]]));
  };
  for (const [x, z, h, kind] of FOUNTAINS) box(x, z, h, kind === 2 ? 0.6 : 1.1, 0.4);
  for (const [x, z, h] of BUSTS) box(x, z, h, 0.35, 0.35);
  box(...VIEW, 0.2, 0.2);
  return out;
}

export function build(P, i, j, H, fine) {
  const [ox, oz] = at0(i, j), glows = [], spots = [];
  if (apart(ox, oz)) return { glows, spots };
  const ground = (x, z) => H(x, z) + KERB;
  /** Four corners in either order, turned so that the front is where n points. */
  const quad = (a, b, c, d, n, ...more) => {
    const [px, py, pz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], [qx, qy, qz] = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], front = (py * qz - pz * qy) * n[0] + (pz * qx - px * qz) * n[1] + (px * qy - py * qx) * n[2];
    return front < 0 ? P.quad(b, a, d, c, n, ...more) : P.quad(a, b, c, d, n, ...more);
  };
  /** Where something is that stands at x, z and looks along h: u to its front, v to its right, w up. */
  const frame = (x, z, h) => {
    const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = ground(x, z);
    return { f, r: [f[1], -f[0]] /* as P.box wants it */, y, N: [f[0], 0, f[1]], B: [-f[0], 0, -f[1]], R: [r[0], 0, r[1]], L: [-r[0], 0, -r[1]], at: (u, v, w) => [x - ox + f[0] * u + r[0] * v, y + w, z - oz + f[1] * u + r[1] * v] };
  };
  const inHere = (list) => list.filter(([x, z]) => here(x, z, ox, oz));
  /** Something round: rings of a ball from h0 to h1 (minus to plus a quarter turn), n sides. col may change from side to side. */
  const ball = (x, y, z, rx, ry, h0, h1, n, m, col) => {
    const p = (a, h) => [x + Math.cos(a) * Math.cos(h) * rx, y + Math.sin(h) * ry, z + Math.sin(a) * Math.cos(h) * rx];
    for (let k = 0; k < n; k++) for (let q = 0; q < m; q++) {
      const a0 = (k / n) * 6.2832, a1 = ((k + 1) / n) * 6.2832, b0 = h0 + ((h1 - h0) * q) / m, b1 = h0 + ((h1 - h0) * (q + 1)) / m, a = (a0 + a1) / 2, b = (b0 + b1) / 2;
      quad(p(a1, b0), p(a0, b0), p(a0, b1), p(a1, b1), [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], PLAIN, typeof col === 'function' ? col(k, q) : col);
    }
  };

  for (const [x, z, h, kind] of inHere(FOUNTAINS)) {
    const F = frame(x, z, h), { at, r, f, N, L, R } = F, W = kind === 2 ? 0.6 : 1.1, D = 0.36, top = kind === 2 ? 1.9 : 2.75, col = kind === 1 ? 0xa8402f : kind ? MARBLE : 0xe2d3b0, pic = kind === 0 ? layer(GROUNDS.ashlar, fine) : PLAIN, a = kind === 2 ? 0.3 : 0.56, foot = kind === 2 ? 0.9 : 1.35;
    // the front, with a niche under a pointed arch cut out of it
    P.box(at(-0.1, 0, -0.3), r, f, W, D - 0.1, top + 0.3, pic, col);
    const face = (v0, v1, w0, w1) => quad(at(D, v1, w0), at(D, v0, w0), at(D, v0, w1), at(D, v1, w1), N, pic, col, (v1 - v0) * 0.8, (w1 - w0) * 0.8);
    face(-W, -a, -0.3, top), face(a, W, -0.3, top);
    const n = fine ? 5 : 3, arch = (t) => foot + a * 0.82 * Math.sqrt(2.56 - (t + 0.6) ** 2);
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, y0 = arch(t0), y1 = arch(t1), p = [at(D, s * a * t0, y0), at(D, s * a * t1, y1), at(D, s * a * t1, top), at(D, s * a * t0, top)];
      quad(...p, N, pic, col, 0.2, 1);
      quad(at(D, s * a * t0, y0), at(0.16, s * a * t0, y0), at(0.16, s * a * t1, y1), at(D, s * a * t1, y1), [0, -1, 0], PLAIN, kind === 1 ? 0x8d3526 : 0xbdb196);
    }
    for (const s of [-1, 1]) quad(at(0.16, s * a, 0), at(D, s * a, 0), at(D, s * a, foot), at(0.16, s * a, foot), s > 0 ? L : R, PLAIN, kind === 1 ? 0x8d3526 : 0xbdb196);
    quad(at(0.165, a, 0), at(0.165, -a, 0), at(0.165, -a, foot + a * 1.5), at(0.165, a, foot + a * 1.5), N, PLAIN, kind === 1 ? 0x9a3b2c : 0xbfb296);
    // a slab with writing nobody can read any more, the pipe, and the trough
    if (kind < 2) quad(at(D + 0.02, 0.36, top - 0.62), at(D + 0.02, -0.36, top - 0.62), at(D + 0.02, -0.36, top - 0.26), at(D + 0.02, 0.36, top - 0.26), N, PLAIN, 0xf0ebde);
    if (kind < 2 && fine) for (let k = 0; k < 3; k++) quad(at(D + 0.025, 0.3, top - 0.56 + k * 0.1), at(D + 0.025, -0.3, top - 0.56 + k * 0.1), at(D + 0.025, -0.3, top - 0.52 + k * 0.1), at(D + 0.025, 0.3, top - 0.52 + k * 0.1), N, PLAIN, 0x9a917f);
    quad(at(0.17, 0.2, 0.62), at(0.17, -0.2, 0.62), at(0.17, -0.2, 1.12), at(0.17, 0.2, 1.12), N, PLAIN, 0xf0ebde), P.box(at(0.24, 0, 0.84), r, f, 0.025, 0.09, 0.04, PLAIN, 0xb08a3c), quad(at(0.33, 0.012, 0.42), at(0.33, -0.012, 0.42), at(0.33, -0.012, 0.85), at(0.33, 0.012, 0.85), N, PLAIN, 0xd9e8ea);
    P.box(at(D + 0.18, 0, -0.1), r, f, Math.min(W * 0.8, 0.62), 0.32, 0.54, PLAIN, MARBLE), quad(at(D + 0.44, -0.5, 0.445), at(D + 0.44, 0.5, 0.445), at(D - 0.08, 0.5, 0.445), at(D - 0.08, -0.5, 0.445), [0, 1, 0], PLAIN, WATER);
    P.box(at(0.02, 0, top), r, f, W + 0.12, D + 0.1, 0.12, PLAIN, kind === 1 ? 0xe9dfca : MARBLE), P.box(at(0, 0, top + 0.12), r, f, W * 0.94, D * 0.8, 0.12, PLAIN, kind === 1 ? 0xa8402f : 0xd8ccb0);
    P.box(at(D + 0.75, 0, -0.28), r, f, W, 0.5, 0.3, PLAIN, 0xb9b0a0);
    spots.push(x + f[0] * 0.3, z + f[1] * 0.3, 1);
  }

  for (const [x, z, h] of inHere(BENCHES)) {
    const { at, r, f } = frame(x, z, h);
    for (const u of fine ? [-0.16, 0, 0.16] : [0]) P.box(at(u, 0, 0.42), r, f, 0.85, fine ? 0.065 : 0.22, 0.05, PLAIN, WOOD);
    for (const w of fine ? [0.6, 0.76] : [0.62]) P.box(at(-0.26 - (w - 0.6) * 0.2, 0, w), r, f, 0.85, 0.025, fine ? 0.11 : 0.24, PLAIN, WOOD);
    for (const v of [-0.66, 0.66]) P.box(at(-0.02, v, 0), r, f, 0.03, 0.22, 0.42, PLAIN, IRON), P.box(at(-0.27, v, 0), r, f, 0.03, 0.03, 0.86, PLAIN, IRON);
    spots.push(x, z, 0.8);
  }

  for (const [x, z, h, , player] of inHere(BUSTS)) {
    const { at, r, f, y } = frame(x, z, h), [cx, , cz] = at(0, 0, 0), up = (k) => ball(cx + f[0] * k[0], y + k[1], cz + f[1] * k[0], k[2], k[3], -1.57, 1.57, fine ? 8 : 6, fine ? 5 : 3, BRONZE);
    P.box(at(0, 0, -0.1), r, f, 0.5, 0.5, 0.26, PLAIN, MARBLE), P.box(at(0, 0, 0.16), r, f, 0.3, 0.3, 1.3, PLAIN, MARBLE), P.box(at(0, 0, 1.46), r, f, 0.36, 0.36, 0.08, PLAIN, 0xf2ede1);
    P.box(at(0, 0, 1.54), r, f, 0.17, 0.12, 0.06, PLAIN, BRONZE), P.box(at(0, 0, 1.78), r, f, 0.06, 0.06, 0.14, PLAIN, BRONZE);
    ball(cx, y + 1.6, cz, 0.18, 0.25, -0.5, 1.57, fine ? 10 : 6, fine ? 4 : 2, BRONZE);
    for (const v of [-0.17, 0.17]) { const [sx, , sz] = at(0, v, 0); ball(sx, y + 1.62, sz, 0.1, 0.14, -0.9, 1.57, fine ? 8 : 5, fine ? 4 : 2, BRONZE); }
    up([0.01, 2.03, 0.115, 0.165]), up([0.1, 2.0, 0.03, 0.04]);
    if (player) quad(at(0.31, 0.17, 0.5), at(0.31, 0.02, 0.44), at(0.31, -0.16, 1.24), at(0.31, -0.1, 1.27), [f[0], 0, f[1]], PLAIN, BRONZE), ball(...at(0.3, 0.12, 0.52), 0.1, 0.13, -1.57, 1.57, 8, 3, BRONZE);
    spots.push(x, z, 0.7);
  }

  if (here(...HEART, ox, oz)) {
    // the tomb of a dervish, about 1527: eight walls of stone and brick under a low dome
    const y = Math.max(...TOMB.map((p) => ground(...p))), yl = Math.min(...TOMB.map((p) => ground(...p))) - 0.4, high = 4.7, out = (p, k) => [HEART[0] + (p[0] - HEART[0]) * k - ox, HEART[1] + (p[1] - HEART[1]) * k - oz], pic = layer(GROUNDS.ashlar, fine);
    TOMB.forEach((a, k) => {
      const b = TOMB[(k + 7) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], away = n[0] * (a[0] - HEART[0]) + n[1] * (a[1] - HEART[1]) > 0 ? 1 : -1, N = [n[0] * away, 0, n[1] * away];
      const on = (u, w, o = 0) => [a[0] - ox + d[0] * u + N[0] * o, w, a[1] - oz + d[1] * u + N[2] * o], wall = (u0, u1, w0, w1, o, p, col, s = 1, t = 1) => quad(on(u0, w0, o), on(u1, w0, o), on(u1, w1, o), on(u0, w1, o), N, p, col, s, t);
      wall(0, l, yl, y + high, 0, pic, STONE, l / 2, 3.2);
      for (let w = 0.7; w < high; w += 0.78) wall(0, l, y + w, y + w + 0.12, 0.012, PLAIN, BRICK);
      const m = l / 2, door = k === 5;
      wall(m - 0.62, m + 0.62, door ? y : y + 0.95, y + 2.9, 0.03, PLAIN, MARBLE), wall(m - 0.46, m + 0.46, door ? y + 0.02 : y + 1.1, y + 2.55, 0.04, PLAIN, door ? 0x4a3222 : 0x23201c);
      if (!door) wall(m - 0.46, m + 0.46, y + 1.1, y + 2.55, 0.05, BARS, IRON, 0.6, 1);
      // the arch over it, in brick
      for (let q = 0; q < 6; q++) { const t = (v) => Math.PI * (v / 6), p = (v, R) => [m - Math.cos(t(v)) * R, y + 2.9 + Math.sin(t(v)) * R * 1.1], [u0, w0] = p(q, 0.62), [u1, w1] = p(q + 1, 0.62), [u2, w2] = p(q + 1, 0.8), [u3, w3] = p(q, 0.8), c = [on(u0, w0, 0.02), on(u1, w1, 0.02), on(u2, w2, 0.02), on(u3, w3, 0.02)]; quad(...c, N, PLAIN, BRICK); }
      // cornice in two steps
      for (const [o, w, t, col] of [[0.1, 0, 0.14, BRICK], [0.22, 0.14, 0.16, MARBLE]]) {
        const s = 1 + o / 4, A = out(a, s), B2 = out(b, s), C = out(a, 1), D2 = out(b, 1), q0 = y + high + w - 0.1, [p, q] = away > 0 ? [B2, A] : [A, B2], [pp, qq] = away > 0 ? [D2, C] : [C, D2];
        quad([p[0], q0, p[1]], [q[0], q0, q[1]], [q[0], q0 + t, q[1]], [p[0], q0 + t, p[1]], N, PLAIN, col), quad([qq[0], q0, qq[1]], [q[0], q0, q[1]], [p[0], q0, p[1]], [pp[0], q0, pp[1]], [0, -1, 0], PLAIN, col), quad([p[0], q0 + t, p[1]], [q[0], q0 + t, q[1]], [HEART[0] - ox, q0 + t, HEART[1] - oz], [HEART[0] - ox, q0 + t, HEART[1] - oz], [0, 1, 0], PLAIN, col);
      }
    });
    const x = HEART[0] - ox, z = HEART[1] - oz, t = y + high + 0.2, n = fine ? 24 : 12;
    ball(x, t, z, 4.05, 2.6, 0, 1.57, n, fine ? 7 : 4, (k, q) => [0xa85c3e, 0xad6040, 0xa2583a, 0xaa6244][(k * 7 + q * 5) % 4]);
    P.box([x, t + 2.55, z], [1, 0], [0, 1], 0.05, 0.05, 0.5, PLAIN, 0xb08a3c), ball(x, t + 2.85, z, 0.13, 0.13, -1.57, 1.57, 8, 4, 0xb08a3c);
    for (let k = 0; k < 14; k++) {
      // roses round it, cut back for the winter
      const a = 0.35 + k * 0.42, d = 5.6 + 0.8 * rnd(k, 61), px = HEART[0] + Math.cos(a) * d, pz = HEART[1] + Math.sin(a) * d, s = 0.3 + 0.16 * rnd(k, 62), g = ground(px, pz) - 0.06;
      if (pz < -1068) continue; // the pavement is there
      for (const w of [0, 1.57]) quad([px - ox - Math.cos(w) * s, g, pz - oz - Math.sin(w) * s], [px - ox + Math.cos(w) * s, g, pz - oz + Math.sin(w) * s], [px - ox + Math.cos(w) * s, g + 2.2 * s, pz - oz + Math.sin(w) * s], [px - ox - Math.cos(w) * s, g + 2.2 * s, pz - oz - Math.sin(w) * s], [0, 1, 0], PLANT, 0xb3a58c);
    }
  }
  if (here(SWING[0], SWING[1], ox, oz)) {
    const { at, r, f, N } = frame(...SWING), red = 0xb8322a, blue = 0x2b5f9b;
    for (const v of [-1.7, 1.7]) for (const u of [-0.8, 0.8]) P.thin(at(u, v, -0.1), at(0, v, 2.3), 0.05, [r[0], 0, r[1]], N, blue);
    P.box(at(0, 0, 2.26), r, f, 1.8, 0.05, 0.1, PLAIN, blue);
    for (const v of [-0.8, 0.8]) { P.box(at(0.1 * v, v, 0.48), r, f, 0.24, 0.1, 0.04, PLAIN, 0x23262b); for (const s of [-0.22, 0.22]) P.thin(at(0.1 * v, v + s, 0.5), at(0, v + s, 2.28), 0.01, N, [r[0], 0, r[1]], 0x8b8f92); }
    const S = frame(...SLIDE);
    quad(S.at(2.3, -0.26, 0.25), S.at(2.3, 0.26, 0.25), S.at(0, 0.26, 1.65), S.at(0, -0.26, 1.65), [S.f[0] * 0.5, 0.85, S.f[1] * 0.5], PLAIN, 0xe0b32a);
    for (const s of [-1, 1]) quad(S.at(2.3, 0.28 * s, 0.2), S.at(0, 0.28 * s, 1.6), S.at(0, 0.28 * s, 1.82), S.at(2.3, 0.28 * s, 0.42), s > 0 ? S.R : S.L, PLAIN, red), quad(S.at(0, 0.28 * s, 1.6), S.at(2.3, 0.28 * s, 0.2), S.at(2.3, 0.28 * s, 0.42), S.at(0, 0.28 * s, 1.82), s > 0 ? S.R : S.L, PLAIN, red);
    P.box(S.at(-0.3, 0, 1.6), S.r, S.f, 0.3, 0.32, 0.06, PLAIN, blue);
    for (const v of [-0.28, 0.28]) for (const u of [-0.58, -0.04]) P.box(S.at(u, v, -0.1), S.r, S.f, 0.03, 0.03, 2.5, PLAIN, blue);
    for (let k = 1; k < 6; k++) P.box(S.at(-0.6, 0, k * 0.27), S.r, S.f, 0.28, 0.025, 0.035, PLAIN, red);
    spots.push(SWING[0], SWING[1], 1.9, SLIDE[0], SLIDE[1], 1.3);
  }

  if (here(VIEW[0], VIEW[1], ox, oz)) {
    // the telescope that takes coins
    const { at, r, f, N } = frame(...VIEW), blue = 0x2d5c7c;
    P.box(at(0, 0, -0.05), r, f, 0.24, 0.24, 0.13, PLAIN, 0xb9b3a4), P.box(at(0, 0, 0.08), r, f, 0.045, 0.045, 1.06, PLAIN, blue), P.box(at(0, 0, 0.7), r, f, 0.09, 0.075, 0.24, PLAIN, blue), P.box(at(0, 0, 1.14), r, f, 0.1, 0.06, 0.05, PLAIN, IRON);
    for (const v of [-0.115, 0.115]) P.box(at(0, v, 1.16), r, f, 0.018, 0.05, 0.24, PLAIN, IRON); // the fork it turns in
    P.box(at(0.03, 0, 1.24), r, f, 0.095, 0.2, 0.15, PLAIN, 0xc9ccca), P.box(at(0.03, 0, 1.39), r, f, 0.07, 0.18, 0.03, PLAIN, 0xb4b8b6);
    for (const v of [-0.047, 0.047]) {
      P.box(at(0.26, v, 1.27), r, f, 0.04, 0.05, 0.09, PLAIN, IRON), P.box(at(-0.19, v, 1.28), r, f, 0.025, 0.04, 0.06, PLAIN, IRON);
      quad(at(0.315, v + 0.03, 1.285), at(0.315, v - 0.03, 1.285), at(0.315, v - 0.03, 1.345), at(0.315, v + 0.03, 1.345), N, PLAIN, 0x6f8fa3);
    }
    spots.push(VIEW[0], VIEW[1], 0.6);
  }
  for (const [x, z, h] of inHere(SIGNS)) {
    const { at, r, f } = frame(x, z, h);
    for (const v of [-0.55, 0.55]) P.box(at(0, v, 0), r, f, 0.03, 0.03, 2.75, PLAIN, 0x8b8f90);
    P.box(at(0, 0, 2.05), r, f, 0.82, 0.02, 0.66, PLAIN, 0x6b4a2c), spots.push(x, z, 0.5);
  }

  // the walls: the holes that the scaffolds of 390 left, capers and ivy in the joints, and weeds and fallen stones at their foot
  const vine = (a, b, c, d, n, k) => quad(a, b, c, d, n, layer(PIC.bits, fine), k % 3 ? 0xffffff : 0xdfe6c8).part((k % 2) / 2, 0, 0.5, 0.5), step = fine ? 2.6 : 5.2;
  WALLS.forEach(([ruin, ...line], w) => {
    let n = 0;
    along(line, step, (x, z, dx, dz) => {
      n++;
      if (!here(x, z, ox, oz)) return;
      const g = H(x, z);
      for (const s of [-1, 1]) {
        const N = [-dz * s, 0, dx * s], q = (k) => rnd(w * 131 + n, s + 3, k), on = (u, o, y) => [x - ox + dx * u * s + N[0] * o, y, z - oz + dz * u * s + N[2] * o], flat = (u, hw, y, hh, o, o1 = o) => [on(u - hw, o, y), on(u + hw, o, y), on(u + hw, o1, y + hh), on(u - hw, o1, y + hh)], foot = Math.max(g, H(x + N[0] * 1.6, z + N[2] * 1.6));
        for (const [k, y] of (ruin ? [1.0] : [1.3, 3.3, 5.4]).entries()) if (q(k) < 0.6) quad(...flat((q(k + 4) - 0.5) * 0.5, 0.085, g + y + (q(k + 8) - 0.5) * 0.18, 0.17, 1.045), N, PLAIN, 0x2e261d);
        if (q(20) < 0.32) { const y = g + 0.8 + (ruin ? 1 : 5) * q(21), m = 0.35 + 0.5 * q(22), u = q(23) - 0.5; quad(...flat(u, m, y, m * 1.7, 1.42, 1.04), [N[0] * 0.8, 0.6, N[2] * 0.8], PLANT, [0xc3c79a, 0xa9b088, 0xd2c9a0][n % 3]); }
        if (rnd(Math.floor(n / 3), w, s + 40) < 0.09) for (let k = 0; k < (fine ? 4 : 2); k++) { const m = 0.9 + 0.8 * q(30 + k), y = foot - 0.1 + k * 1.15 * (0.7 + 0.5 * q(50)); if (!ruin || k < 2) vine(...flat((q(34 + k) - 0.5) * 1.6, m, y, m * 1.9, 1.3, 1.08), N, n + k); }
        if (q(24) < 0.6) { const m = 0.18 + 0.26 * q(25), o = 1.25 + 0.3 * q(26); quad(...flat(q(27) - 0.5, m, H(x + N[0] * o, z + N[2] * o) + 0.02, m * 1.8, o), [N[0] * 0.4, 0.9, N[2] * 0.4], PLANT, [0xb9bd8c, 0xcfc79c, 0x9da87c][(n + 1) % 3]); }
        if (q(28) < 0.09) { const [a, , c] = on(q(29), 1.5 + 0.4 * q(36), 0), t = q(37) * 3; P.box([a, H(a + ox, c + oz) + 0.02, c], [Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)], 0.2 + 0.2 * q(38), 0.16 + 0.1 * q(39), 0.16 + 0.2 * q(41), PLAIN, 0xb8a581); }
      }
    });
  });
  return { glows, spots };
}

/** What is written: the brown signs, and a name under each bust. */
export function boards(i, j, H) {
  const [ox, oz] = at0(i, j), out = [];
  if (apart(ox, oz)) return out;
  for (const [x, z, h, text, latin, way] of SIGNS) if (here(x, z, ox, oz)) out.push({ key: `brown${text}`, w: 320, h: 128, draw: (g) => paintBrown(g, 320, 128, text, latin, way), x: x - ox, y: H(x, z) + KERB + 2.38, z: z - oz, r: [Math.sin(h), -Math.cos(h)], hw: 0.8, hh: 0.32, lit: 0, gap: 0.05 });
  for (const [x, z, h, text, latin] of FOUNTAINS) if (text && here(x, z, ox, oz)) {
    const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = H(x, z) + KERB + 1.55, u = 0.83;
    out.push({ key: `tap${text}`, w: 192, h: 128, draw: (g) => paintBrown(g, 192, 128, text, latin, 0), x: x - ox + r[0] * u + f[0] * 0.375, y, z: z - oz + r[1] * u + f[1] * 0.375, r: [f[1], -f[0]], hw: 0.2, hh: 0.135, lit: 0, gap: 0 });
  }
  for (const [x, z, h, text] of BUSTS) if (here(x, z, ox, oz)) {
    const f = [Math.cos(h), Math.sin(h)];
    out.push({ key: `bust${text}`, w: 192, h: 64, draw: (g) => paintName(g, 192, 64, text), x: x - ox + f[0] * 0.31, y: H(x, z) + KERB + 1.26, z: z - oz + f[1] * 0.31, r: [f[1], -f[0]], hw: 0.26, hh: 0.087, lit: 0, gap: 0 });
  }
  return out;
}
function paintBrown(g, W, H, text, latin, way) {
  (g.fillStyle = '#6b4a2c'), g.fillRect(0, 0, W, H), (g.strokeStyle = g.fillStyle = '#f4efe4'), (g.lineWidth = 4), g.strokeRect(6, 6, W - 12, H - 12);
  const x0 = way < 0 ? 66 : 16, x1 = way > 0 ? W - 66 : W - 16, m = (x0 + x1) / 2;
  (g.textAlign = 'center'), (g.font = type('plain', H * 0.3)), g.fillText(text, m, H * 0.47, x1 - x0), (g.font = type('plain', H * 0.2, 500)), g.fillText(latin, m, H * 0.78, x1 - x0);
  if (!way) return;
  const a = way > 0 ? W - 40 : 40;
  g.beginPath();
  for (const [u, v] of [[22, 0], [0, -22], [0, -8], [-20, -8], [-20, 8], [0, 8], [0, 22]]) g.lineTo(a + u * way, H / 2 + v);
  g.fill();
}
function paintName(g, W, H, text) {
  (g.fillStyle = '#e6e0d2'), g.fillRect(0, 0, W, H), (g.fillStyle = '#4a3a24'), (g.textAlign = 'center'), (g.font = type('didot', 26)), g.fillText(text, W / 2, 41, W - 16);
}
