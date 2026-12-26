// What the map does not know about Καλαμαριά: the wall above the marina with its benches, boats ashore for the winter, the pontoon gates, the beach of Αρετσού and the funfair that has shut,
// the nets and crates of the fishing harbour of Νέα Κρήνη, and in the middle of the town Κομνηνών, the cycle track, the square of the town hall and Πλατεία Σκρα.
// One of the `sites` of Thessaloniki (ground.js): how it gets into the pieces of the map says src/world/grounds.js. The places are in kalamaria-plan.js.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { along, bound, here, meets } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import * as K from './kalamaria-plan.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, BARS = 1, STRIPES = 3, CANVAS = 4, GLASS = 8, GLOBE = 14, PAINT = CANVAS; // what is painted smooth has the cloth without its folds: concrete is PLAIN
const BIN = 1, PLANTER = 2, BENCH = 5, LAMP = 8; // street furniture that the map has as well: furniture() in chunk.worker.js
const LINDEN = 1;
const STONE = 0xcdc6b6, IRON = 0x2f4552, STEEL = 0x9aa0a3, RUST = 0x8a5a3c, WOOD = 0x8d6b48, WHITE = 0xf1efe8;
const pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];

// ---------------------------------------------------------------- lines
/** A line moved to its right by d metres, as pieces [ax, az, bx, bz, metres from its beginning]. */
function beside(line, d) {
  const p = [];
  for (let k = 0; k < line.length; k += 2) p.push([line[k], line[k + 1]]);
  const dirs = p.slice(1).map((b, k) => { const l = hyp(b[0] - p[k][0], b[1] - p[k][1]); return [(b[0] - p[k][0]) / l, (b[1] - p[k][1]) / l, l]; });
  const moved = p.map((a, k) => { const [u, v] = [dirs[Math.max(0, k - 1)], dirs[Math.min(k, dirs.length - 1)]], n = [-(u[1] + v[1]), u[0] + v[0]], s = d / (hyp(...n) * (hyp(...n) / 2) || 1); return [a[0] + n[0] * s, a[1] + n[1] * s]; });
  let from = 0;
  return dirs.map(([, , l], k) => { const out = [...moved[k], ...moved[k + 1], from]; from += l; return out; });
}
/** The same in lengths of at most `most` metres. */
const cut = (pieces, most) => pieces.flatMap(([ax, az, bx, bz, from]) => { const l = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / most)), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]; return Array.from({ length: n }, (_, k) => [...at(k), ...at(k + 1), from + (l * k) / n]); });
const open = (x) => !K.PARAPET.some(([a, b]) => x >= a && x <= b);
const WALL = cut(beside(K.PLASTIRA, 7.3), 9).filter(([ax, , bx]) => !open(ax) && !open(bx));
const TRACK = K.TRACKS.flatMap((t) => cut(beside(t, 0), 8));
/** Places along a line, `step` apart: x, z, heading, metres from its beginning. */
function places(line, d, step, first = step / 2) {
  const out = [];
  let next = first;
  for (const [ax, az, bx, bz, from] of beside(line, d)) { const l = hyp(bx - ax, bz - az); for (; next < from + l; next += step) { const t = (next - from) / l; if (t >= 0) out.push([ax + (bx - ax) * t, az + (bz - az) * t, Math.atan2(bz - az, bx - ax), next]); } }
  return out;
}
const free = (s) => !K.OPEN.some(([a, b]) => s > a && s < b);

// ---------------------------------------------------------------- what the map gets on top: benches, bins, lamps, planters, trees
/** x, z, which way it is turned, what it is. */
export const FURNITURE = (() => {
  const s = [], seaward = (h) => h + Math.PI; // the back of a bench is to the right of its heading
  for (const [x, z, h, t] of places(K.PLASTIRA, 6.7, 12)) if (!open(x)) s.push([x, z, ...[[seaward(h), BENCH], [h, LAMP], [seaward(h), BENCH], [h, BIN]][Math.round(t / 12 - 0.5) % 4]]);
  for (const [from, to, d] of K.ROW) for (const [x, z, h, t] of places(K.KOMNINON, d, 9)) if (free(t) && t >= from && t < to) s.push([x, z, ...[[h, PLANTER], [h, BENCH], [h, LAMP], [h, BENCH]][Math.round(t / 9 - 0.5) % 4]]);
  for (const row of K.ROWS) along(row, 6.2, (x, z, dx, dz) => s.push([x, z, Math.atan2(dz, dx) + (row === K.ROWS[0] ? Math.PI : 0), [BENCH, PLANTER, BENCH, LAMP][s.length % 4]]));
  for (const [x, z, h] of K.PLAY.seats) s.push([x, z, h, BENCH]);
  return s;
})();
/** x, z, kind, how large in tenths of what is usual. */
export const TREES = [...places(K.KOMNINON, -3.3, 13.5).filter((p) => free(p[3])), ...K.SHADE].map(([x, z], n) => [x, z, LINDEN, 62 + Math.round(22 * rnd(n, 3, 5))]);

/** Changes a piece of the map as it comes in. */
export function tend(c) {
  const { ox, oz, s } = c, add = (name, list) => {
    const mine = list.filter(([x, z]) => here(x, z, ox, oz));
    if (mine.length) s[name] = Int16Array.of(...(s[name] || []), ...mine.flatMap(([x, z, a, b]) => [Math.round((x - ox) / Q), Math.round((z - oz) / Q), a, b]));
  };
  const T = s.trees || [], bare = (x, z) => { for (let k = 0; k < T.length; k += 4) if (hyp(ox + T[k] * Q - x, oz + T[k + 1] * Q - z) < 0.9) return false; return true; }; // the map has its own trees
  add('stuff', FURNITURE.filter(([x, z]) => bare(x, z)).map(([x, z, h, kind]) => [x, z, Math.round((((h + Math.PI) % (2 * Math.PI)) - Math.PI) * 1000), kind]));
  add('trees', TREES);
}

// ---------------------------------------------------------------- walls
const corners = (x, z, h, long, wide) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [x + Math.cos(h) * u * long - Math.sin(h) * v * wide, z + Math.sin(h) * u * long + Math.cos(h) * v * wide]);
const SOLID = [
  ...[...K.ASHORE, ...K.HAULED].map(([x, z, h, , long]) => corners(x, z, h, long / 2, 1.5)), ...K.SHEDS.map(([x, z, h]) => corners(x, z, h, 1.5, 1.6)), corners(...K.FUNFAIR.wheel.slice(0, 3), 2.6, 1.5), corners(...K.FUNFAIR.booth, 1, 1.2),
  corners(K.MEMORIAL[0] - 0.6 * Math.cos(K.MEMORIAL[2]), K.MEMORIAL[1] - 0.6 * Math.sin(K.MEMORIAL[2]), K.MEMORIAL[2], 1.9, 3.7), corners(...K.FALLEN, 0.6, 1.4), ...[-1, 1].map((v) => corners(K.LIFT[0] - Math.sin(K.LIFT[2]) * 3.4 * v, K.LIFT[1] + Math.cos(K.LIFT[2]) * 3.4 * v, K.LIFT[2], 3.6, 0.5)),
];
const LINES = [...WALL.map((w) => w.slice(0, 4)), ...cut(beside(K.FUNFAIR.fence, 0), 20).map((w) => w.slice(0, 4)), ...SOLID.flatMap((r) => r.map((a, k) => [...a, ...r[(k + 1) % 4]]))];
/** The corners of all that stands on the ground and that a cab can hit, but for the wall and the fence. */
export const footprints = () => SOLID;
/** What stops a cab: [ax, az, bx, bz] of all that stands in this piece. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return LINES.filter(([ax, az, bx, bz]) => here((ax + bx) / 2, (az + bz) / 2, ox, oz));
}

// ---------------------------------------------------------------- shapes
/** A piece of a cone from p to q, a and b thick, with n flat sides. */
function limb(P, p, q, a, b, n, col, layer = PLAIN) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, [x, y, z] = d.map((v) => v / l), r = hyp(x, z) > 0.02 ? [-z, 0, x] : [1, 0, 0], m = 1 / Math.hypot(...r), u = r.map((v) => v * m), v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const at = (c, w, t) => [0, 1, 2].map((k) => c[k] + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * w);
  for (let k = 0; k < n; k++) { const t = (k / n) * 6.2832, e = ((k + 1) / n) * 6.2832, h = (t + e) / 2; P.quad(at(p, a, t), at(p, a, e), at(q, b, e), at(q, b, t), [0, 1, 2].map((c) => u[c] * Math.cos(h) + v[c] * Math.sin(h)), layer, col); }
}
/** P.box, whichever of its two sides r points to: turned the wrong way round it would be light where it is dark. */
const right = (r, n) => (r[1] * n[0] > r[0] * n[1] ? [-r[0], -r[1]] : r), box = (P, o, r, n, ...more) => P.box(o, right(r, n), n, ...more);
/** The same, painted smooth. */
function tin(P, o, side, n, hr, hn, h, col) {
  const r = right(side, n);
  const q = (u, v, w) => [o[0] + r[0] * hr * u + n[0] * hn * v, o[1] + w * h, o[2] + r[1] * hr * u + n[1] * hn * v];
  for (const [a, b, N] of [[[-1, 1], [1, 1], [n[0], 0, n[1]]], [[1, -1], [-1, -1], [-n[0], 0, -n[1]]], [[1, 1], [1, -1], [r[0], 0, r[1]]], [[-1, -1], [-1, 1], [-r[0], 0, -r[1]]]]) P.quad(q(...a, 0), q(...b, 0), q(...b, 1), q(...a, 1), N, PAINT, col, 0.03, 0.03);
  P.quad(q(-1, 1, 1), q(1, 1, 1), q(1, -1, 1), q(-1, -1, 1), [0, 1, 0], PAINT, col, 0.03, 0.03);
}
/** Something soft in a heap: rings that no two points share the width of. */
function mound(P, at, wide, high, n, seed, col) {
  const rings = [[1.05, -0.06], [0.93, 0.34], [0.6, 0.78], [0.2, 1]], p = rings.map(([w, h], q) => Array.from({ length: n }, (_, k) => { const a = ((k + 0.4 * rnd(seed, k)) / n) * 6.2832, o = wide * w * (0.78 + 0.44 * rnd(seed, k, q)); return at(Math.cos(a) * o, Math.sin(a) * o * 0.8, high * h * (q ? 0.8 + 0.4 * rnd(seed, q, k) : 1)); }));
  for (let q = 0; q < 3; q++) for (let k = 0; k < n; k++) { const e = (k + 1) % n, h = ((k + 0.7) / n) * 6.2832, up = 0.4 + q * 0.35; P.quad(p[q][e], p[q][k], p[q + 1][k], p[q + 1][e], [Math.cos(h) * (1 - q * 0.3), up, Math.sin(h) * (1 - q * 0.3)], CANVAS, col); }
  P.quad(p[3][0], p[3][Math.floor(n * 0.75)], p[3][Math.floor(n / 2)], p[3][Math.floor(n / 4)], [0, 1, 0], CANVAS, col);
}
/** The hull of a boat that stands on props: [along, half its width, the rim, the water line, the keel] from stern to bow, for one that is ten metres long. */
const HULLS = {
  sail: [[-5, 1.15, 2.75, 1.9, 1.75], [-2, 1.6, 2.65, 1.75, 1.2], [1, 1.6, 2.7, 1.75, 1.15], [3.6, 0.85, 2.85, 1.85, 1.45], [5, 0.04, 3.05, 2.2, 2.05]],
  motor: [[-5, 1.5, 2.2, 1.3, 0.75], [-1, 1.65, 2.35, 1.3, 0.7], [2.4, 1.4, 2.65, 1.4, 0.75], [4, 0.75, 2.9, 1.6, 1], [5, 0.04, 3.1, 1.95, 1.5]],
  caique: [[-5, 0.3, 2.75, 1.7, 0.7], [-3.4, 1.35, 2.2, 1.45, 0.6], [0, 1.75, 1.95, 1.35, 0.55], [3.2, 1.35, 2.3, 1.45, 0.6], [5, 0.12, 3.2, 1.7, 0.75]],
};
function ashore(P, F, kind, long, col, under, fine, hangs = false) {
  const { at, f, r, N, R } = F, k = long / 10, S = HULLS[kind].map(([u, ...v]) => [u * k, ...v.map((x, n) => (n ? 0.35 + (x - 0.35) * (0.4 + 0.6 * k) : x * (0.3 + 0.7 * k)))]);
  for (let n = 1; n < S.length; n++) {
    const a = S[n - 1], b = S[n];
    for (const s of [1, -1]) {
      const [p, q] = s > 0 ? [a, b] : [b, a], lean = (o) => [R[0] * s * 0.9 + N[0] * o, -0.25, R[2] * s * 0.9 + N[2] * o], o = n === S.length - 1 ? 0.35 : 0;
      P.quad(at(p[0], s * p[1] * 0.92, p[3]), at(q[0], s * q[1] * 0.92, q[3]), at(q[0], s * q[1], q[2]), at(p[0], s * p[1], p[2]), lean(o), PAINT, col, 0.03, 0.03);
      P.quad(at(p[0], s * 0.06, p[4]), at(q[0], s * 0.06, q[4]), at(q[0], s * q[1] * 0.92, q[3]), at(p[0], s * p[1] * 0.92, p[3]), [lean(o)[0], -0.6, lean(o)[2]], PAINT, under, 0.03, 0.03);
      if (fine) P.quad(at(p[0], s * (p[1] * 0.93 + 0.012), p[3] + 0.05), at(q[0], s * (q[1] * 0.93 + 0.012), q[3] + 0.05), at(q[0], s * (q[1] * 0.94 + 0.012), q[3] + 0.17), at(p[0], s * (p[1] * 0.94 + 0.012), p[3] + 0.17), lean(o), PAINT, kind === 'caique' ? 0xd8a13a : under, 0.03, 0.03); // the stripe over the water line
    }
    P.quad(at(a[0], a[1], a[2] - 0.05), at(b[0], b[1], b[2] - 0.05), at(b[0], -b[1], b[2] - 0.05), at(a[0], -a[1], a[2] - 0.05), [0, 1, 0], PAINT, kind === 'caique' ? WOOD : 0xdedcd4, 0.03, 0.03);
  }
  const s = S[0];
  P.quad(at(s[0], -s[1] * 0.92, s[4]), at(s[0], s[1] * 0.92, s[4]), at(s[0], s[1], s[2]), at(s[0], -s[1], s[2]), [-N[0], 0, -N[2]], PAINT, col, 0.03, 0.03);
  const deck = S[2][2] - 0.05;
  if (kind === 'sail') {
    tin(P, at(0, 0, 0.3), r, f, 0.1, 0.8 * k, S[2][4] - 0.25, under), tin(P, at(0.3 * k, 0, deck), r, f, 0.72, 1.9 * k, 0.42, WHITE), box(P, at(0.3 * k, 0, deck + 0.12), r, f, 0.735, 1.6 * k, 0.16, GLASS, 0x2a343c);
    const top = deck + 11.5 * k; // the mast, the boom with its sail folded under a blue cover, and what holds the mast
    limb(P, at(0.6 * k, 0, deck), at(0.6 * k, 0, top), 0.08, 0.06, 4, 0xc9ccce), limb(P, at(0.5 * k, 0, deck + 1.15), at(-3.6 * k, 0, deck + 1.1), 0.15, 0.11, 5, 0x1f3a63);
    if (fine) for (const [u, v] of [[4.8 * k, 0], [-4.8 * k, 0], [0.5 * k, 1.4], [0.5 * k, -1.4]]) limb(P, at(u, v, deck + (u > 3 ? 0.3 : 0)), at(0.6 * k, 0, top - 0.3), 0.012, 0.012, 3, STEEL);
  } else if (kind === 'motor') {
    tin(P, at(-0.3 * k, 0, deck), r, f, 1.05 * (0.3 + 0.7 * k), 1.8 * k, 1.1, WHITE), box(P, at(-0.2 * k, 0, deck + 0.5), r, f, 1.07 * (0.3 + 0.7 * k), 1.72 * k, 0.42, GLASS, 0x2a343c), tin(P, at(-0.9 * k, 0, deck + 1.1), r, f, 1.1 * (0.3 + 0.7 * k), 1.5 * k, 0.07, WHITE);
    box(P, at(-5.15 * k, 0, 0.75), r, f, 0.22, 0.2, 1.35, PLAIN, 0x1b1d1f);
  } else box(P, at(-2.4 * k, 0, deck), r, f, 0.62, 0.8 * k, 1.35, PAINT, WHITE, GLASS, 0x3b4a52), tin(P, at(-2.4 * k, 0, deck + 1.35), r, f, 0.72, 0.95 * k, 0.07, under), limb(P, at(2 * k, 0, deck), at(2 * k, 0, deck + 2.6), 0.06, 0.04, 4, WOOD);
  if (hangs) return;
  // blocks under the keel and props on both sides
  for (const u of [-2.4 * k, 1.7 * k]) {
    const n = Math.max(1, S.findIndex((a) => a[0] > u)), [a, b] = [S[n - 1], S[n]], keel = a[4] + ((b[4] - a[4]) * (u - a[0])) / (b[0] - a[0]);
    if (kind === 'sail') box(P, at(u * 0.28, 0, 0), r, f, 0.6, 0.12, 0.3, PLAIN, WOOD);
    else for (let y = 0; y < keel; y += 0.26) box(P, at(u, 0, y), y % 0.52 < 0.1 ? r : f, y % 0.52 < 0.1 ? f : [-r[0], -r[1]], 0.62, 0.13, Math.min(0.25, keel + 0.03 - y), PLAIN, y % 0.52 < 0.1 ? WOOD : 0x7b5c3d);
    for (const v of [-1, 1]) limb(P, at(u, v * 1.65, 0), at(u, v * 1.12, 1.35), 0.05, 0.05, 3, kind === 'caique' ? WOOD : 0x35618c);
  }
}
/** A flat strip on the ground from a to b. */
const laid = (P, at, a, b, half, up, col) => { const l = hyp(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * half, ((b[0] - a[0]) / l) * half]; P.quad(at(a[0] + n[0], a[1] + n[1], up), at(b[0] + n[0], b[1] + n[1], up), at(b[0] - n[0], b[1] - n[1], up), at(a[0] - n[0], a[1] - n[1], up), [0, 1, 0], PLAIN, col); };

const ALL = [...LINES.flat(), ...TRACK.flatMap((t) => t.slice(0, 4)), ...K.STRAW.flat(), ...[K.NETS, K.LAMPS, K.RODS, K.PONTOONS, K.BOARDS, [K.LIGHT], K.FLAGS].flat().flatMap((p) => p.slice(0, 2)), 345, 6236, 760, 6735];
const BOX = bound(ALL);

/** Everything that is built, as `build` in ../athens/garden.js. edge: where the land ends in this piece, as the map has it. */
export function build(P, i, j, H, fine, edge = []) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  if (!meets(BOX, ox, oz, 12)) return { glows, spots };
  const on = (list, f) => list.forEach((p, n) => here(p[0], p[1], ox, oz) && f(p, n)), g = (x, z) => H(x, z) + KERB, at0 = (x, z, up) => [x - ox, g(x, z) + up, z - oz];
  /** Where something is that stands at x, z and looks along h: u to its front, v to its right, w up. */
  const frame = (x, z, h) => { const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = g(x, z); return { f, r, y, N: [f[0], 0, f[1]], R: [r[0], 0, r[1]], at: (u, v, w) => [x - ox + f[0] * u + r[0] * v, y + w, z - oz + f[1] * u + r[1] * v] }; };
  const shine = (x, z, reach, r, gr, b) => glows.push(x - ox, g(x, z), z - oz, reach, r, gr, b);

  // the wall above the marina: stone to sit on, two rails and their posts
  on(WALL, ([ax, az, bx, bz]) => {
    const l = hyp(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], n = [d[1], -d[0]], A = (o, h) => at0(ax + n[0] * o, az + n[1] * o, h), B = (o, h) => at0(bx + n[0] * o, bz + n[1] * o, h), side = [n[0], 0, n[1]];
    P.quad(B(0.2, -0.25), A(0.2, -0.25), A(0.2, 0.44), B(0.2, 0.44), side, PLAIN, STONE), P.quad(A(-0.2, -0.8), B(-0.2, -0.8), B(-0.2, 0.44), A(-0.2, 0.44), [-n[0], 0, -n[1]], PLAIN, STONE);
    P.quad(B(0.26, 0.44), A(0.26, 0.44), A(0.26, 0.52), B(0.26, 0.52), side, PLAIN, 0xe2dccd), P.quad(B(0.26, 0.52), A(0.26, 0.52), A(-0.26, 0.52), B(-0.26, 0.52), [0, 1, 0], PLAIN, 0xe2dccd);
    for (const h of fine ? [0.74, 0.98] : [0.96]) P.quad(B(0.03, h), A(0.03, h), A(0.03, h + 0.055), B(0.03, h + 0.055), side, PLAIN, IRON), P.quad(B(0.03, h + 0.055), A(0.03, h + 0.055), A(-0.03, h + 0.055), B(-0.03, h + 0.055), [0, 1, 0], PLAIN, IRON);
    const many = Math.max(1, Math.round(l / (fine ? 2.2 : 4.5)));
    for (let k = 0; k < many; k++) { const t = k / many, x = ax + (bx - ax) * t, z = az + (bz - az) * t; box(P, at0(x, z, 0.5), d, n, 0.03, 0.03, 0.53, PLAIN, IRON); }
  });

  // ---- the marina
  on(K.ASHORE, ([x, z, h, kind, long, col, under]) => (ashore(P, frame(x, z, h), kind, long, col, under, fine), spots.push(x, z, 1.8)));
  on([K.LIFT], ([x, z, h]) => {
    const F = frame(x, z, h), { at, f, r } = F, blue = 0x2458a0;
    ashore(P, { ...F, at: (u, v, w) => at(u, v, w + 1.1) }, 'motor', 9, 0xf4f3f0, 0x8c2f2a, fine, true);
    for (const v of [-3.4, 3.4]) {
      for (const u of [-3, 3]) tin(P, at(u, v, 0.9), r, f, 0.22, 0.22, 5.9, blue), box(P, at(u, v, 0), r, f, 0.26, 0.55, 1.1, PLAIN, 0x17181a), box(P, at(u, v, 0.35), r, f, 0.28, 0.2, 0.4, PLAIN, 0xd8a13a);
      tin(P, at(0, v, 6.6), r, f, 0.26, 3.4, 0.5, blue), tin(P, at(0, v, 1), r, f, 0.14, 3, 0.26, blue);
    }
    tin(P, at(-3, 0, 6.75), r, f, 3.4, 0.24, 0.5, blue); // open to the front, for the masts
    for (const u of [-1.9, 1.9]) for (const v of [-1, 1]) P.quad(at(u + 0.14 * v, v * 3.3, 6.6), at(u - 0.14 * v, v * 3.3, 6.6), at(u - 0.14 * v, v * 1.5, 2.6), at(u + 0.14 * v, v * 1.5, 2.6), [r[0] * v, 0.4, r[1] * v], PLAIN, 0xe0b32a);
    spots.push(x, z, 3.4);
  });
  // along the water: bollards, posts with water and power, life belts
  let run = 0;
  for (let k = 0; k < edge.length; k += 4) {
    const [ax, az, bx, bz] = [edge[k] * Q, edge[k + 1] * Q, edge[k + 2] * Q, edge[k + 3] * Q], l = hyp(bx - ax, bz - az), mx = ox + (ax + bx) / 2, mz = oz + (az + bz) / 2;
    const marina = mx > 345 && mx < 760 && mz > 6236 && mz < 6735 && mz - 6592 < 0.8 * (mx - 380) - 14, fishing = mx > 1000 && mx < 1262 && mz > 7040 && mz < 7236;
    if (l < 0.3 || !(marina || fishing)) continue;
    const d = [(bx - ax) / l, (bz - az) / l], n = [d[1], -d[0]], A = (o, h) => at0(ox + ax + n[0] * o, oz + az + n[1] * o, h), B = (o, h) => at0(ox + bx + n[0] * o, oz + bz + n[1] * o, h);
    P.quad(A(-0.05, 0.05), B(-0.05, 0.05), B(0.5, 0.05), A(0.5, 0.05), [0, 1, 0], PLAIN, 0xb4afa3), P.quad(B(0.5, -0.05), A(0.5, -0.05), A(0.5, 0.05), B(0.5, 0.05), [n[0], 0, n[1]], PLAIN, 0x9a968c); // a lip of concrete
    const every = fine ? 6 : 12;
    for (let t = (every - (run % every)) % every; t < l; t += every) {
      const no = Math.round((run + t) / every) % 4, x = ax + d[0] * t + ox, z = az + d[1] * t + oz, p = (o, h) => at0(x + n[0] * o, z + n[1] * o, h);
      if (no === 1 && marina) tin(P, p(0.8, 0), d, n, 0.13, 0.1, 1, WHITE), box(P, p(0.8, 1), d, n, 0.14, 0.11, 0.1, GLOBE, 0x7fb4e8);
      else if (no === 3 && Math.round((run + t) / every) % 8 === 3) {
        box(P, p(0.8, 0), d, n, 0.04, 0.04, 1.5, PLAIN, STEEL);
        for (let e = 0; e < 8; e++) { const a = e * 0.7854, b = a + 0.7854, o = (q, w) => { const c = p(0.86, 1.2 + Math.sin(q) * w); return [c[0] + d[0] * Math.cos(q) * w, c[1], c[2] + d[1] * Math.cos(q) * w]; }; P.quad(o(a, 0.34), o(a, 0.2), o(b, 0.2), o(b, 0.34), [n[0], 0, n[1]], PLAIN, e % 2 ? 0xf4f1ea : 0xd2452c); }
      } else for (const [half, up, high] of [[0.13, 0.05, 0.32], [0.2, 0.37, 0.1]]) box(P, p(0.34, up), d, n, half, half, high, PLAIN, 0x23272a);
      if (fishing && no % 2 === 0) box(P, p(-0.16, -0.75), d, n, 0.34, 0.12, 0.66, PLAIN, 0x17181a); // an old tyre against the quay
    }
    run += l;
  }
  on(K.PONTOONS, ([x, z, h]) => {
    const { at, f, r, N } = frame(x, z, h);
    for (const v of [-1.5, 1.5]) box(P, at(0, v, 0), r, f, 0.07, 0.07, 2.75, PLAIN, IRON);
    box(P, at(0, 0, 2.1), r, f, 1.5, 0.05, 0.06, PLAIN, IRON), P.quad(at(0, -0.05, 0.1), at(0, -1.45, 0.1), at(0, -1.45, 2.05), at(0, -0.05, 2.05), N, BARS, IRON, 0.9), P.quad(at(1.2, 0.75, 0.1), at(0.02, 0.05, 0.1), at(0.02, 0.05, 2.05), at(1.2, 0.75, 2.05), N, BARS, IRON, 0.9); // one leaf stands open
    shine(x, z, 3, 1.8, 2, 2.3);
  });
  on(K.BOARDS, ([x, z, h, what]) => {
    const { at, f, r } = frame(x, z, h), wide = what === 'plaz' ? 1.9 : 1.6;
    for (const v of [-wide + 0.15, wide - 0.15]) box(P, at(0, v, 0), r, f, 0.05, 0.05, 2.75, PLAIN, what === 'plaz' ? WHITE : STEEL);
    box(P, at(0, 0, 1.55), r, f, wide, 0.04, 1.2, PLAIN, what === 'plaz' ? 0x2a7f96 : 0x17406e), spots.push(x, z, 0.5);
  });

  // ---- the beach and the funfair that has shut
  on(K.STRAW, ([x, z], n) => {
    const y = (h) => at0(x, z, h - 0.1), bare = rnd(n, 4, 9) < 0.18; // the winter has taken the straw off some of them
    limb(P, y(0), y(2.35), 0.05, 0.04, 4, WOOD);
    if (bare) for (let k = 0; k < 5; k++) limb(P, y(2.35), at0(x + Math.cos(k * 1.257) * 1.2, z + Math.sin(k * 1.257) * 1.2, 1.85), 0.02, 0.015, 3, WOOD);
    else limb(P, y(1.82), y(2.5), 1.35, 0.06, fine ? 9 : 6, pick([0xb79a62, 0xa98c57, 0xc2a66e], rnd(n, 1)), CANVAS), fine && limb(P, y(1.66), y(1.83), 1.32, 1.36, 9, 0x957a49, BARS);
  });
  on([K.FUNFAIR.wheel], ([x, z, h, R]) => {
    const { at } = frame(x, z, h), hub = R + 1.7, seats = [0xb9604e, 0x6f93a8, 0xc7a85a, 0x7f9a78], N = fine ? 16 : 10, p = (a, w, v) => at(Math.cos(a) * w, v, hub + Math.sin(a) * w);
    for (const v of [-0.75, 0.75]) {
      for (let k = 0; k < N; k++) limb(P, p((k / N) * 6.2832, R, v), p(((k + 1) / N) * 6.2832, R, v), 0.07, 0.07, 3, k % 5 === 2 ? RUST : 0xcfcabd);
      for (let k = 0; k < 8; k++) limb(P, p(k * 0.7854 + 0.2, 0.3, v), p(k * 0.7854 + 0.2, R, v), 0.05, 0.045, 3, k % 3 ? 0xcfcabd : RUST);
      for (const u of [-2.4, 2.4]) limb(P, at(u, v * 1.75, 0), at(0, v * 1.3, hub), 0.13, 0.1, 4, 0x7a4d38);
    }
    limb(P, at(0, -1, hub), at(0, 1, hub), 0.28, 0.28, 6, RUST);
    for (let k = 0; k < 8; k++) {
      if (k === 5) continue; // one has fallen off
      const [u, w] = [Math.cos(k * 0.7854 + 0.2) * R, hub + Math.sin(k * 0.7854 + 0.2) * R], f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], col = seats[k % 4];
      box(P, at(u, 0, w - 1.15), r, f, 0.55, 0.5, 0.5, PLAIN, col), box(P, at(u, 0, w - 0.1), r, f, 0.68, 0.62, 0.08, PLAIN, col);
      for (const v of [-0.5, 0.5]) box(P, at(u, v, w - 0.65), r, f, 0.025, 0.025, 0.6, PLAIN, 0xcfcabd);
    }
    spots.push(x, z, 3);
  });
  on(cut(beside(K.FUNFAIR.fence, 0), 4), ([ax, az, bx, bz], n) => {
    const l = hyp(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], N = [d[1], 0, -d[0]];
    P.quad(at0(bx, bz, 0.05), at0(ax, az, 0.05), at0(ax, az, 1.9), at0(bx, bz, 1.9), N, BARS, n % 2 ? 0x6f7f86 : 0x7d6653, l / 1.2), box(P, at0(ax, az, 0), d, [N[0], N[2]], 0.045, 0.045, 2, PLAIN, 0x6f7f86);
  });
  on([K.FUNFAIR.sign], ([x, z, h]) => { const { at, f, r } = frame(x, z, h); for (const u of [-2.5, 2.5]) box(P, at(u, 0, 0), r, f, 0.09, 0.09, 4.4, PLAIN, 0xb65a48); });
  on([K.FUNFAIR.booth], ([x, z, h]) => { const { at, f, r } = frame(x, z, h); box(P, at(0, 0, 0), r, f, 1.2, 1, 2.3, STRIPES, 0xc77a68), box(P, at(0, 0, 2.3), r, f, 1.45, 1.25, 0.14, PLAIN, 0xd9d2c2); P.quad(at(0.7, -1.22, 1), at(-0.7, -1.22, 1), at(-0.7, -1.22, 1.9), at(0.7, -1.22, 1.9), [-r[0], 0, -r[1]], PAINT, 0x8d8a82, 0.03, 0.03); spots.push(x, z, 1.4); });

  // ---- the fishing harbour
  on(K.NETS, ([x, z], n) => {
    const col = pick([0xc9a02c, 0xb9622f, 0x2f6a8e, 0xc9a02c, 0x2f7457], rnd(n, 2, 3)), w = 1 + 0.5 * rnd(n, 5), n0 = fine ? 8 : 5;
    const heap = (dx, dz, wide, high, c) => mound(P, (u, v, h) => at0(x + dx + u, z + dz + v, h), wide, high, n0, n + dx, c);
    heap(0, 0, w, 0.62, col), heap(0.95 * w, 0.8 * w, w * 0.75, 0.4, rnd(n, 6) < 0.5 ? col : 0x5f7f6a);
    if (fine) for (let k = 0; k < 9; k++) { const a = k * 0.7 + n, o = w * (0.55 + 0.4 * rnd(n, k)); box(P, at0(x + Math.cos(a) * o, z + Math.sin(a) * o, 0.38 * (1.45 - o / w)), [Math.cos(a), Math.sin(a)], [Math.sin(a), -Math.cos(a)], 0.09, 0.055, 0.1, PLAIN, k % 3 ? 0xe8b23a : 0xf1ede2); } // the floats
    spots.push(x, z, w + 0.3);
  });
  on(K.CRATES, ([x, z], n) => {
    const F = frame(x, z, 0.95 + 0.4 * (rnd(n, 8) - 0.5)), cols = [0x2f6fa8, 0xf1efe8, 0xf1efe8, 0xd8a13a, 0x2f7f8c];
    for (let q = 0; q < 3; q++) for (let k = 0, high = 2 + Math.floor(5 * rnd(n, q, 2)); k < high; k++) tin(P, F.at(q * 0.7 - 0.7, 0.04 * (rnd(n, q, k) - 0.5), k * 0.2), F.r, F.f, 0.2, 0.31, 0.185, cols[Math.floor(cols.length * rnd(n, q))]);
    spots.push(x, z, 1.1);
  });
  on(K.SHEDS, ([x, z, h, n]) => {
    const { at, f, r, N } = frame(x, z, h), door = pick([0x2f6fa8, 0x2f7457, 0x8f3b34, 0x3f7f8c], rnd(n, 3));
    box(P, at(0, 0, -0.3), r, f, 1.6, 1.5, 2.6, PLAIN, pick([0xefeae0, 0xe6e0d2, 0xdfe4e2], rnd(n, 1))), box(P, at(0.1, 0, 2.3), r, f, 1.72, 1.75, 0.09, PLAIN, 0xb3aea2);
    P.quad(at(1.53, 0.35, 0.02), at(1.53, -0.95, 0.02), at(1.53, -0.95, 1.95), at(1.53, 0.35, 1.95), N, PAINT, door, 0.03, 0.03), P.quad(at(1.54, -0.28, 0.02), at(1.54, -0.32, 0.02), at(1.54, -0.32, 1.95), at(1.54, -0.28, 1.95), N, PLAIN, 0x20262a), tin(P, at(1.56, -0.2, 0.95), r, f, 0.02, 0.03, 0.14, 0xb9bcbd), P.quad(at(1.53, 1.3, 1.05), at(1.53, 0.65, 1.05), at(1.53, 0.65, 1.65), at(1.53, 1.3, 1.65), N, GLASS, 0x55656c);
    // the side that the street sees: painted as high as an arm reaches, a hole for air
    const back = [-N[0], 0, -N[2]];
    P.quad(at(-1.52, -1.6, -0.1), at(-1.52, 1.6, -0.1), at(-1.52, 1.6, 0.95), at(-1.52, -1.6, 0.95), back, PAINT, 0x2f6fa8, 0.03, 0.03), P.quad(at(-1.52, 0.5, 1.75), at(-1.52, 1, 1.75), at(-1.52, 1, 2), at(-1.52, 0.5, 2), back, PLAIN, 0x2a3034);
    if (n % 3 === 0) shine(x + f[0] * 2.4, z + f[1] * 2.4, 2.8, 2.6, 1.9, 1.1);
  });
  on(K.HAULED, ([x, z, h, kind, long, col, under]) => (ashore(P, frame(x, z, h), kind, long, col, under, fine), spots.push(x, z, 1.8)));
  on(K.LAMPS, ([x, z]) => { limb(P, at0(x, z, 0), at0(x, z, 6.4), 0.1, 0.06, fine ? 6 : 4, STEEL), box(P, at0(x, z, 6.35), [0.8, 0.6], [0.6, -0.8], 0.75, 0.14, 0.1, PLAIN, 0x6a7074), P.quad(at0(x - 0.55, z - 0.4, 6.34), at0(x - 0.45, z - 0.55, 6.34), at0(x + 0.55, z + 0.4, 6.34), at0(x + 0.45, z + 0.55, 6.34), [0, -1, 0], GLOBE, 0xffe9c4), shine(x, z, 7.5, 4.8, 3.7, 2.3), spots.push(x, z, 0.3); });
  on(K.RODS, ([x, z, h, n]) => {
    const { at, f, r } = frame(x, z, h); // two rods against a trestle, a bucket and a folding stool
    for (const v of [-0.45, 0.45]) limb(P, at(-0.7, v, 0.15), at(1.9, v * 1.5, 2.7 + 0.3 * rnd(n, v)), 0.018, 0.006, 3, 0x22262a);
    box(P, at(0, 0, 0.72), r, f, 0.6, 0.02, 0.04, PLAIN, STEEL), box(P, at(0, 0.55, 0), r, f, 0.02, 0.02, 0.74, PLAIN, STEEL), box(P, at(0, -0.55, 0), r, f, 0.02, 0.02, 0.74, PLAIN, STEEL);
    limb(P, at(-0.5, 1, 0), at(-0.5, 1, 0.32), 0.14, 0.17, 6, n % 2 ? 0xe9e6de : 0x2f6fa8), box(P, at(-1, 0.2, 0.36), r, f, 0.2, 0.18, 0.04, CANVAS, 0x3f5a4c), box(P, at(-1, 0.2, 0), r, f, 0.17, 0.02, 0.36, PLAIN, STEEL);
  });
  on([K.LIGHT], ([x, z]) => { limb(P, at0(x, z, 0), at0(x, z, 0.8), 0.7, 0.62, 8, 0xe6e1d4), limb(P, at0(x, z, 0.8), at0(x, z, 4.4), 0.36, 0.28, 8, 0x2b7a4b), limb(P, at0(x, z, 4.4), at0(x, z, 4.95), 0.2, 0.17, 6, 0x7dffb0, GLOBE), limb(P, at0(x, z, 4.95), at0(x, z, 5.2), 0.3, 0.02, 6, 0x2b7a4b), shine(x, z, 5, 0.5, 3.4, 1.4), spots.push(x, z, 0.8); });

  // ---- the middle of the town
  on(TRACK, ([ax, az, bx, bz, from]) => {
    laid(P, at0, [ax, az], [bx, bz], 1, 0.022, 0x8f4a3f);
    if (fine) { const l = hyp(bx - ax, bz - az), u = [(bx - ax) / l, (bz - az) / l]; for (let t = (4 - (from % 4)) % 4; t + 1.6 < l; t += 4) laid(P, at0, [ax + u[0] * t, az + u[1] * t], [ax + u[0] * (t + 1.6), az + u[1] * (t + 1.6)], 0.05, 0.034, 0xe9e5da); }
  });
  on([K.MEMORIAL], ([x, z, h]) => {
    const { at: low, f, r } = frame(x, z, h), at = (u, v, w) => low(u, v, w + 0.62), bronze = 0x46483b, grey = 0xb3ab9b;
    [[3.7, 1.9], [3.4, 1.6], [3.1, 1.3]].forEach(([w, d], k) => box(P, low(-0.6, 0, k ? 0.27 * k - 0.03 : -0.2), r, f, w, d, k ? 0.27 : 0.44, PLAIN, 0xd2cbbb)), box(P, at(-1.3, 0, 0.18), r, f, 2.5, 0.22, 2.1, PLAIN, grey), box(P, at(-1.25, 0, 0.18), r, f, 0.85, 0.32, 3.5, PLAIN, 0xc6bfae); // a wall, and out of it a slab
    /** Somebody in a long coat with a scarf round the head, or a bust when it stops at the chest: size 1 is a grown person. */
    const n = fine ? 9 : 5, turned = (u, v, y, rings) => rings.slice(1).forEach(([h, w], k) => limb(P, at(u, v, y + rings[k][0]), at(u, v, y + h), rings[k][1], w, n, bronze)), head = (h, w) => [[h, w * 0.5], [h + w * 0.5, w * 0.95], [h + w * 1.5, w], [h + w * 2.2, w * 0.62], [h + w * 2.45, w * 0.1]];
    for (const [v, k] of [[-0.32, 1.12], [0.34, 1.06], [0.02, 0.66]]) turned(-0.7 + (k < 1 ? 0.3 : 0), v, 0.18, [[0, 0.34 * k], [0.75 * k, 0.24 * k], [1.2 * k, 0.21 * k], [1.4 * k, 0.24 * k], [1.5 * k, 0.1 * k], ...head(1.5 * k, 0.115 * (0.4 + 0.6 * k))]); // two who left and their child
    limb(P, at(-0.35, -0.75, 0.18), at(-0.35, -0.75, 0.62), 0.24, 0.17, 6, bronze); // and all that they took with them
    for (const v of [-2.1, -1.35, 1.6]) box(P, at(0.1, v, 0.18), r, f, 0.24, 0.22, 1.35, PLAIN, 0xe6e1d5), turned(0.1, v, 1.53, [[0, 0.17], [0.12, 0.25], [0.24, 0.21], [0.29, 0.085], ...head(0.3, 0.115)]);
    spots.push(x, z, 2.4), shine(x + f[0] * 1.5, z + f[1] * 1.5, 3.2, 2.2, 1.8, 1.2);
  });
  on(K.FLAGS, ([x, z]) => (box(P, at0(x, z, -0.1), [0.77, -0.64], [-0.64, -0.77], 0.3, 0.3, 0.35, PLAIN, 0xd2cbbb), limb(P, at0(x, z, 0.2), at0(x, z, 8), 0.06, 0.04, 5, 0xd9d9d4), spots.push(x, z, 0.4)));
  const now = new Date(), xmas = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() < 7);
  if (xmas) on([K.POST], ([x, z, h]) => { const { at, f, r } = frame(x, z, h); box(P, at(0, 0, 0), r, f, 0.32, 0.26, 0.12, PLAIN, 0x3a1512), tin(P, at(0, 0, 0.12), r, f, 0.28, 0.22, 1.25, 0xc0241c), box(P, at(0, 0, 1.37), r, f, 0.33, 0.27, 0.1, PLAIN, 0xf4f1ea), box(P, at(0.225, 0, 1.1), r, f, 0.17, 0.01, 0.04, PLAIN, 0x1a0c0b), spots.push(x, z, 0.5); });
  // Πλατεία Σκρα: coloured rubber, swings, a tower with a slide, ducks on springs; and further down the stone for the fallen
  on(K.PLAY.pads, ([x, z, h, long, wide, col]) => { const { at } = frame(x, z, h); P.quad(at(-long, wide, 0.03), at(long, wide, 0.03), at(long, -wide, 0.03), at(-long, -wide, 0.03), [0, 1, 0], PLAIN, col); });
  on([K.PLAY.swing], ([x, z, h]) => {
    const { at, f, r } = frame(x, z, h);
    for (const u of [-2.4, 2.4]) for (const v of [-0.9, 0.9]) limb(P, at(u, v, 0), at(u, 0, 2.35), 0.05, 0.05, 4, 0xc0392b);
    limb(P, at(-2.5, 0, 2.35), at(2.5, 0, 2.35), 0.055, 0.055, 4, 0xe0b32a);
    for (const u of [-1.15, 1.15]) { box(P, at(u, 0, 0.45), r, f, 0.1, 0.24, 0.04, PLAIN, 0x1d2226); for (const e of [-0.22, 0.22]) limb(P, at(u + e, 0, 0.48), at(u + e, 0, 2.33), 0.012, 0.012, 3, STEEL); }
    spots.push(x, z, 2.3);
  });
  on([K.PLAY.slide], ([x, z, h]) => {
    const { at, f, r, R } = frame(x, z, h);
    for (const u of [-0.7, 0.7]) for (const v of [-0.7, 0.7]) box(P, at(u - 1.6, v, 0), r, f, 0.06, 0.06, 2.6, PLAIN, 0x2f6fa8);
    box(P, at(-1.6, 0, 1.3), r, f, 0.75, 0.75, 0.08, PLAIN, 0xb98d57), limb(P, at(-1.6, 0, 2.55), at(-1.6, 0, 3.5), 1.15, 0.05, 4, 0xc0392b);
    P.quad(at(-0.85, -0.3, 1.36), at(-0.85, 0.3, 1.36), at(1.7, 0.3, 0.3), at(1.7, -0.3, 0.3), [f[0] * 0.38, 0.92, f[1] * 0.38], PLAIN, 0xe0b32a);
    for (const v of [-1, 1]) { const top = [-0.85, 1.3, 1.62], end = [1.7, 0.24, 0.5], [p, q] = v > 0 ? [top, end] : [end, top]; P.quad(at(p[0], v * 0.31, p[1]), at(q[0], v * 0.31, q[1]), at(q[0], v * 0.31, q[2]), at(p[0], v * 0.31, p[2]), [R[0] * v, 0, R[2] * v], PLAIN, 0xd8932a); }
    P.quad(at(-2.4, -0.4, 0.05), at(-2.4, 0.4, 0.05), at(-2.3, 0.4, 1.35), at(-2.3, -0.4, 1.35), [-f[0], 0, -f[1]], BARS, 0x2f6fa8, 0.4), spots.push(x, z, 2);
  });
  on(K.PLAY.springs, ([x, z], n) => { const col = [0xe0b32a, 0x3f8f5f, 0xc0392b][n], F = frame(x, z, 0.7 + n); limb(P, F.at(0, 0, 0), F.at(0, 0, 0.42), 0.09, 0.09, 6, 0x22262a), box(P, F.at(0, 0, 0.42), F.r, F.f, 0.08, 0.34, 0.24, PLAIN, col), box(P, F.at(0.3, 0, 0.6), F.r, F.f, 0.07, 0.1, 0.3, PLAIN, col), spots.push(x, z, 0.5); });
  on([K.FALLEN], ([x, z, h]) => { const { at, f, r } = frame(x, z, h); box(P, at(0, 0, -0.2), r, f, 1.7, 1.2, 0.38, PLAIN, 0xd8d2c4), box(P, at(0, 0, 0.18), r, f, 1.2, 0.7, 0.3, PLAIN, 0xe6e1d5), box(P, at(-0.1, 0, 0.48), r, f, 0.62, 0.22, 2.7, PLAIN, 0xf0ece2), limb(P, at(0.75, 1.35, 0.1), at(0.75, 1.35, 6.4), 0.05, 0.03, 4, 0xd9d9d4), spots.push(x, z, 1.7); });
  return { glows, spots };
}

// ---------------------------------------------------------------- what is written
/** As `boards` in ../athens/seafront.js. h: the way somebody looks who reads it; one without a gap is seen from that side alone. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (!meets(BOX, ox, oz)) return out;
  const put = (x, z, h, up, o) => here(x, z, ox, oz) && out.push({ x: x - ox, y: H(x, z) + KERB + up, z: z - oz, r: [-Math.sin(h), Math.cos(h)], lit: 0, gap: 0, ...o });
  for (const [x, z, h, what] of K.BOARDS) put(x, z, h, 2.15, { key: `kal-${what}`, w: 320, h: what === 'plaz' ? 96 : 120, draw: SAID[what], hw: what === 'plaz' ? 1.84 : 1.54, hh: 0.56, lit: -0.4, gap: 0.1 });
  for (const [x, z, h, no] of K.PONTOONS) put(x, z, h, 2.45, { key: `kal-pier${no}`, w: 160, h: 40, draw: (g) => paint(g, 160, 40, '#17406e', [['ΠΡΟΒΛΗΤΑ ' + no, 26, 29]]), hw: 1.3, hh: 0.3, lit: 0.25, gap: 0.14 });
  const [wx, wz, wh] = K.SHEDS[4];
  put(wx - 1.56 * Math.cos(wh), wz - 1.56 * Math.sin(wh), wh, 1.35, { key: 'kal-fishers', w: 512, h: 64, draw: (g) => ((g.fillStyle = '#ece7da'), g.fillRect(0, 0, 512, 64), (g.fillStyle = '#2a5f92'), (g.textAlign = 'center'), (g.font = type('plain', 44)), g.fillText('ΨΑΡΑΔΕΣ ΝΕΑΣ ΚΡΗΝΗΣ', 256, 48, 496)), hw: 2.6, hh: 0.32 });
  const [sx, sz, sh] = K.FUNFAIR.sign; // it reads along the fence
  put(sx, sz, sh - Math.PI / 2, 3.95, { key: 'kal-luna', w: 512, h: 104, draw: funfair, hw: 2.55, hh: 0.52, gap: 0.14 });
  K.FLAGS.forEach(([x, z], n) => put(x - 0.77 * 0.86, z + 0.64 * 0.86, 0.692, 7.4, { key: `kal-flag${n}`, w: 96, h: 64, draw: FLAG[n], hw: 0.8, hh: 0.53, gap: 0.02 }));
  const [fx, fz, fh] = K.FALLEN, f = [Math.cos(fh), Math.sin(fh)];
  put(fx + f[0] * 0.13, fz + f[1] * 0.13, fh + Math.PI, 2.3, { key: 'kal-fallen', w: 128, h: 160, draw: (g) => ((g.clearRect?.(0, 0, 128, 160), (g.fillStyle = '#f0ece2')), g.fillRect(0, 0, 128, 160), (g.fillStyle = '#6b5a34'), (g.textAlign = 'center'), (g.font = type('plain', 20)), ['ΣΤΟΥΣ', 'ΠΕΣΟΝΤΕΣ', 'ΤΗΣ', 'ΚΑΛΑΜΑΡΙΑΣ'].forEach((t, k) => g.fillText(t, 64, 40 + k * 30, 116))), hw: 0.56, hh: 0.7 });
  return out;
}
function paint(g, W, H, ground, lines, ink = '#ffffff') {
  (g.fillStyle = ground), g.fillRect(0, 0, W, H), (g.strokeStyle = ink), (g.lineWidth = 2.5), g.strokeRect(4, 4, W - 8, H - 8), (g.fillStyle = ink), (g.textAlign = 'center');
  for (const [t, size, y, weight] of lines) (g.font = type('plain', size, weight)), g.fillText(t, W / 2, y, W - 22);
}
const SAID = {
  marina: (g) => paint(g, 320, 120, '#17406e', [['ΜΑΡΙΝΑ ΚΑΛΑΜΑΡΙΑΣ', 34, 56], ['Kalamaria Marina', 24, 92, 500]]),
  krini: (g) => paint(g, 320, 120, '#17406e', [['ΑΛΙΕΥΤΙΚΟ ΚΑΤΑΦΥΓΙΟ', 29, 54], ['ΝΕΑΣ ΚΡΗΝΗΣ', 29, 90]]),
  plaz: (g) => paint(g, 320, 96, '#2a7f96', [['ΠΛΑΖ ΑΡΕΤΣΟΥΣ', 40, 62]]),
};
/** Letters that were once red and yellow, every other bulb gone. */
function funfair(g) {
  (g.fillStyle = '#cfc3a8'), g.fillRect(0, 0, 512, 104), (g.fillStyle = '#a8543f'), g.fillRect(8, 8, 496, 88), (g.textAlign = 'center'), (g.fillStyle = '#d9b96a'), (g.font = type('plain', 66)), g.fillText('LUNA PARK', 256, 76, 440);
  for (let k = 0; k < 34; k++) (g.fillStyle = rnd(k, 3) < 0.55 ? '#efe3bd' : '#5b3a30'), g.fillRect(14 + k * 14.5, 12, 6, 6), g.fillRect(14 + k * 14.5, 86, 6, 6);
  g.fillStyle = 'rgba(92,58,40,.35)';
  for (let k = 0; k < 26; k++) g.fillRect(512 * rnd(k, 1), 104 * rnd(k, 2), 3 + 5 * rnd(k, 4), 10 + 34 * rnd(k, 5)); // rust runs down
}
const FLAG = [
  (g) => { (g.fillStyle = '#ffffff'), g.fillRect(0, 0, 96, 64), (g.fillStyle = '#12407c'); for (let k = 0; k < 9; k += 2) g.fillRect(0, (k * 64) / 9, 96, 64 / 9); g.fillRect(0, 0, 36, 35.6), (g.fillStyle = '#ffffff'), g.fillRect(14.2, 0, 7.2, 35.6), g.fillRect(0, 14.2, 36, 7.2); },
  (g) => { (g.fillStyle = '#173e8c'), g.fillRect(0, 0, 96, 64), (g.fillStyle = '#f2c81e'); for (let k = 0; k < 12; k++) g.fillRect(48 + Math.cos(k * 0.5236) * 20 - 2.5, 32 + Math.sin(k * 0.5236) * 20 - 2.5, 5, 5); },
  (g) => { (g.fillStyle = '#f4f2ea'), g.fillRect(0, 0, 96, 64), (g.strokeStyle = '#1f5f8c'), (g.lineWidth = 4), g.beginPath(), g.arc(48, 32, 19, 0, 7), g.stroke(), (g.fillStyle = '#1f5f8c'), g.fillRect(35, 36, 26, 4), g.fillRect(46, 20, 4, 16); },
];
