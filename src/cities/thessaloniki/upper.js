// The houses of the Άνω Πόλη as they were built up there until 1920: a low ground floor of stone, and over it one or two floors of timber and plaster that lean out over the street in a
// σαχνισί, under wide eaves and a roof of tiles. No map says which house has one, so its own number does. Called by chunk.worker.js as GROUND.folk; the windows are in upper-look.js.
import { rnd } from '../../../tools/grid.mjs';

const UP = 7; // the number of its look in src/world/quarters.js
/** Lime and ochre more than anything, then the blue of the washing, rose, and the red of the big houses. */
const PAINT = [0xf4efe3, 0xefe4cb, 0xf6f2ea, 0xe8c98c, 0xe3b56c, 0xf1e6d2, 0xd9a06a, 0xe6cfa6, 0xb9ccd6, 0x8fb0c4, 0xe2b3a0, 0xd8927a, 0xc4715a, 0xc9d2bb, 0xf4efe3, 0xeadbb8];
const WOOD = [0x4a3222, 0x5b3d27, 0x3b2a1f, 0x6e6458, 0x4a3222], TRIM = [0x4a3222, 0x5b3d27, 0x2f4a3a, 0xe9e2d2, 0x3e5a70, 0x6e6458];
const PLAIN = 0, CAP = 0xb4623f;
/** Houses that people know, by their number on the map: how large, what stands out, which paint. Κρίσπου 7 with its two, the library in the house of Χιφζί Μπέη, the map collection in Δημητρίου Πολιορκητού, Επιμενίδου 19, the café Τσινάρι. */
const KNOWN = { 30126: [96, 'two', 0xe3b56c], 666: [343, 'middle', 0xf1e6d2], 936: [224, 'middle', 0xe8c98c], 30774: [171, 'whole', 0xc4715a], 7481: [55, '', 0xead9b4] };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

/** Makes an old house of the quarter one of them, or leaves it one of the straight-faced ones that the merchants had; the tiles are on all. works: it stands behind scaffolding. */
export function mark(b, works) {
  if (b.q !== UP || b.style !== 1 || b.levels > 4) return;
  b.tiled = {};
  const known = KNOWN[b.seed]?.[0] === b.area && KNOWN[b.seed];
  if (b.levels > 3 || works || (!known && rnd(b.seed, 801) > 0.8)) return;
  const r = rnd(b.seed, 802);
  b.folk = { kind: known ? known[1] : b.levels < 2 ? '' : r < 0.3 ? 'middle' : r < 0.5 ? 'side' : r < 0.74 ? 'whole' : r < 0.85 ? 'two' : r < 0.93 ? 'skew' : '', boards: rnd(b.seed, 804) < 0.13, wood: pick(WOOD, rnd(b.seed, 805)), trim: pick(TRIM, rnd(b.seed, 806)) };
  (b.height = 3.3 + 3.05 * (b.levels - 1)), (b.paint = known ? known[2] : pick(PAINT, rnd(b.seed, 803)));
}
export const LOW = 3.3, BAY = 2.3; // metres: the ground floor, and from window to window
/** The windows of a wall, as wallPlan in chunk.worker.js has them for other houses: the door in the middle, and a small balcony over it where nothing stands out. */
export function wall(b, flag, n) {
  const mid = n >> 1, iron = flag === 1 && b.levels > 1 && !b.folk.kind && n > 2 && rnd(b.seed, 811) < 0.6;
  return { flag, n, b0: iron ? mid : 0, b1: iron ? mid + 1 : 0, door: flag === 1 ? mid + 1 : 0 };
}

/** A wall as the others here see it: u along it from its right end, o out of it. */
function side(R, i) {
  const A = R[i], B = R[(i + 1) % R.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1e-6, r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]];
  return { i, A, B, len, r, n, sort: A[2], at: (u, o) => [B[0] + r[0] * u + n[0] * o, B[1] + r[1] * u + n[1] * o], of: (x, z) => [(x - B[0]) * r[0] + (z - B[1]) * r[1], (x - B[0]) * n[0] + (z - B[1]) * n[1]] };
}
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
const inside = (x, z, R) => { let odd = false; for (let i = 0, k = R.length - 1; i < R.length; k = i++) if (R[i][1] > z !== R[k][1] > z && x < ((R[k][0] - R[i][0]) * (z - R[i][1])) / (R[k][1] - R[i][1]) + R[i][0]) odd = !odd; return odd; };

/** Where its upper floors stand out: for each such stretch the wall, its first and last window, from u0 to u1, and how far out at either end. Q: metres to a unit of the map.
    Nothing may be in the way, neither a lamp on the wall nor a tree nor the house across the lane. */
export function bays(b, c, toKerb, Q) {
  const F = b.folk;
  if (F.bays) return F.bays;
  F.bays = [];
  if (!F.kind) return F.bays;
  const R = b.rings[0], n = R.length, street = R.map((_, i) => side(R, i)).filter((s) => s.sort === 1 && s.len > 2.9).sort((p, q) => q.len - p.len);
  const things = [[c.s.lamps, 0.5], [c.s.trees, 0.9]].flatMap(([s, more]) => Array.from({ length: (s?.length || 0) / 4 }, (_, k) => [s[k * 4] * Q, s[k * 4 + 1] * Q, more]));
  const fits = (S, k0, k1, o0, o1) => {
    const bay = S.len / Math.max(1, Math.round(S.len / BAY)), u0 = k0 * bay, u1 = k1 * bay, most = Math.max(o0, o1), mid = S.at((u0 + u1) / 2, 0), room = toKerb([mid[0], 0, mid[1]]);
    if (room < most + 0.15) return null;
    for (const [x, z, more] of things) { const [u, o] = S.of(x, z); if (u > u0 - more && u < u1 + more && o > -0.8 && o < most + more) return null; }
    for (const q of [0.02, 0.5, 0.98]) { const [x, z] = S.at(u0 + (u1 - u0) * q, most + 0.7); for (const o of c.list) if (o !== b && Math.abs(o.rings[0][0][0] - x) < 60 && inside(x, z, o.rings[0])) return null; }
    return { i: S.i, S, k0, k1, u0, u1, o0, o1 };
  };
  street.slice(0, 3).forEach((S, q) => {
    const m = Math.max(1, Math.round(S.len / BAY)), r = (k) => rnd(b.seed, S.i, 810 + k), D = 0.55 + 0.4 * rnd(b.seed, 807);
    const right = turn(R[S.i], R[(S.i + 1) % n], R[(S.i + 2) % n]) > 0.05, left = turn(R[(S.i + n - 1) % n], R[S.i], R[(S.i + 1) % n]) > 0.05; // whether the house ends there, and not at a wall of its own
    const lone = q === 0 ? F.kind : S.len > 5.2 && r(1) < 0.6 ? 'middle' : '', tries = [];
    const middle = () => { const w = m < 3 ? 1 : m % 2 ? (m > 4 && r(2) < 0.45 ? 3 : 1) : 2, k = Math.floor((m - w) / 2); return [[k, k + w, D, D]]; };
    if (!lone) return;
    if (lone === 'whole' && right && left && m < 7) tries.push([[0, m, D, D]]);
    if (lone === 'skew' && right && left && m < 6) tries.push(r(3) < 0.5 ? [[0, m, 0.2, D + 0.15]] : [[0, m, D + 0.15, 0.2]]);
    if (lone === 'two' && m > 3) { const w = m > 5 ? 2 : 1; tries.push([[right ? 0 : 1, (right ? 0 : 1) + w, D, D], [m - w - (left ? 0 : 1), m - (left ? 0 : 1), D, D]]); }
    if (lone === 'side' && m > 1) { const w = Math.max(1, Math.round(m * 0.45)), a = [[right ? 0 : 1, (right ? 0 : 1) + w, D, D]], z = [[m - w - (left ? 0 : 1), m - (left ? 0 : 1), D, D]]; r(4) < 0.5 ? tries.push(a, z) : tries.push(z, a); }
    if (m > 1 || (right && left)) tries.push(middle());
    if (m > 2 && !q) tries.push([[1, 2, D, D]], [[m - 2, m - 1, D, D]]);
    for (const way of tries) for (const less of [0, 0.3]) {
      const got = way.map(([k0, k1, o0, o1]) => (k0 < 0 || k1 > m ? null : fits(S, k0, k1, Math.max(0.2, o0 - less), Math.max(0.2, o1 - less))));
      if (!got.every(Boolean)) continue;
      const whole = got.length === 1 && got[0].k0 === 0 && got[0].k1 === m;
      for (const g of got) (g.whole = whole), F.bays.push(g);
      return;
    }
  });
  // the roof over it: the eaves of the house reach that far, or it has a small one of its own
  const depth = b.area / Math.max(3, ...street.map((s) => s.len));
  for (const v of F.bays) (v.s = Math.min(0.55, (0.72 * pitch(b) * depth) / (v.u1 - v.u0))), (v.gable = !v.whole && v.s > 0.26 && (v.o0 > 0.6 || rnd(b.seed, 809) < 0.5)), (v.deep = !v.whole && !v.gable);
  return F.bays;
}
const pitch = (b) => (b.area > 220 ? 0.3 : b.area > 120 ? 0.35 : 0.4);

// ------------------------------------------------------------------ roofs
/** The convex parts of an outline, each with the walls it has. Where it turns inwards it is cut twice, along the one wall and along the other, and the parts overlap: two roofs that run into each other, as they do. */
function parts(ring, deep = 0) {
  const n = ring.length;
  let at = -1;
  for (let i = 0; i < n && at < 0; i++) if (turn(ring[(i + n - 1) % n], ring[i], ring[(i + 1) % n]) < -0.03) at = i;
  if (at < 0) return [ring];
  if (deep > 5) return null;
  const P = ring[at], cut = (dx, dz, from) => {
    // from the corner straight on until the outline is met again
    let best = 1e9, hit = -1;
    for (let k = 0; k < n; k++) {
      if (k === at || (k + 1) % n === at) continue;
      const a = ring[k], b = ring[(k + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - P[0]) * ez - (a[1] - P[1]) * ex) / den, s = ((a[0] - P[0]) * dz - (a[1] - P[1]) * dx) / den;
      if (t > 1e-4 && s > -1e-6 && s < 1 + 1e-6 && t < best) (best = t), (hit = k);
    }
    if (hit < 0) return null;
    const X = [P[0] + dx * best, P[1] + dz * best, ring[hit][2]], one = [], two = [];
    for (let k = at; k !== (hit + 1) % n; k = (k + 1) % n) one.push(ring[k]);
    one.push([X[0], X[1], -1]); // P … hit, X, and back
    for (let k = (hit + 1) % n; k !== at; k = (k + 1) % n) two.push(ring[k]);
    two.push([P[0], P[1], -1]), two.unshift(X);
    return from ? one : two;
  };
  const a = ring[(at + n - 1) % n], b = ring[(at + 1) % n], la = Math.hypot(P[0] - a[0], P[1] - a[1]), lb = Math.hypot(b[0] - P[0], b[1] - P[1]);
  const one = cut((P[0] - a[0]) / la, (P[1] - a[1]) / la, false), two = cut((P[0] - b[0]) / lb, (P[1] - b[1]) / lb, true);
  if (!one || !two) return null;
  // the wall that was cut along goes on: its piece and the cut are one line now
  const whole = [];
  for (const part of [one, two]) {
    const clean = part.filter((q, i) => { const o = part[(i + 1) % part.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.02; });
    if (clean.length < 3) continue;
    const more = parts(clean, deep + 1);
    if (!more) return null;
    whole.push(...more);
  }
  return whole.length && whole.length < 13 ? whole : null;
}
const clip = (poly, f) => {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], p = f(a), q = f(b);
    if (p >= -1e-6) out.push(a);
    if (p >= -1e-6 !== q >= -1e-6) { const t = p / (p - q); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
};

/** The roof of a house: its faces, [corners, the wall it rises from], and how high it is anywhere. */
function shape(b) {
  const R = b.rings[0], F = b.folk, T = b.tiled;
  if (T.faces) return T;
  const s = (T.slope = pitch(b)), wide = F ? 0.5 + 0.25 * rnd(b.seed, 808) : 0.36;
  T.top = b.top + (F ? 0.02 : b.parapet + 0.13), (T.faces = []), (T.parts = []);
  const walls = R.map((_, i) => side(R, i)), lines = walls.map((S) => {
    const full = F?.bays?.find((v) => v.i === S.i && v.whole), deep = F?.bays?.filter((v) => v.i === S.i && v.deep).reduce((m, v) => Math.max(m, v.o0, v.o1), 0), over = S.sort === 0 ? 0.07 : S.sort === 1 ? wide : wide * 0.7;
    let n = S.n, c = S.B[0] * n[0] + S.B[1] * n[1];
    if (full) { const p = S.at(full.u0, full.o0), q = S.at(full.u1, full.o1), l = Math.hypot(q[0] - p[0], q[1] - p[1]); (n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]), (c = p[0] * n[0] + p[1] * n[1]); }
    return { n, c, e: over + (deep ? deep - 0.15 : 0), S, party: S.sort === 0 && S.len > 3 };
  });
  const list = b.rings.length > 1 ? null : parts(R.map((q, i) => [q[0], q[1], i]));
  if (!list) return (T.flat = true), T;
  const D = (l, p) => l.c - (p[0] * l.n[0] + p[1] * l.n[1]);
  for (const part of list) {
    const own = part.map((q, i) => {
      if (q[2] >= 0) return lines[q[2]];
      const o = part[(i + 1) % part.length], l = Math.hypot(o[0] - q[0], o[1] - q[1]), n = [(o[1] - q[1]) / l, -(o[0] - q[0]) / l];
      return { n, c: q[0] * n[0] + q[1] * n[1], e: 0, inner: true };
    }).sort((p, q) => !!p.inner - !!q.inner).filter((l, i, a) => a.findIndex((o) => o.n[0] * l.n[0] + o.n[1] * l.n[1] > 0.9995 && Math.abs(o.c - l.c) < 0.05) === i);
    const box = part.reduce((m, q) => [Math.min(m[0], q[0]), Math.min(m[1], q[1]), Math.max(m[2], q[0]), Math.max(m[3], q[1])], [1e9, 1e9, -1e9, -1e9]), all = [[box[0] - 3, box[1] - 3], [box[2] + 3, box[1] - 3], [box[2] + 3, box[3] + 3], [box[0] - 3, box[3] + 3]];
    const make = (slopes) => {
      let base = all;
      for (const l of own) base = clip(base, (p) => D(l, p) + l.e);
      let high = 0;
      const faces = slopes.map((l) => {
        let f = base;
        for (const o of slopes) if (o !== l) f = clip(f, (p) => D(o, p) - D(l, p));
        for (const p of f) high = Math.max(high, s * D(l, p));
        return [f, l];
      }).filter(([f]) => f.length > 2);
      return { faces, high };
    };
    // a row of houses has one ridge, with a gable where one is higher than the next
    const open = own.filter((l) => !l.party);
    let got = open.length > 1 && open.length < own.length ? make(open) : null;
    if (!got || got.high > 3.1) got = make(own), (got.all = true);
    T.parts.push({ lines: got.all ? own : open, limits: own });
    for (const [f, l] of got.faces) T.faces.push([f, l, got.all ? [] : own.filter((o) => o.party)]);
  }
  return T;
}
/** How high the tiles are over a place. */
export function roofAt(b, x, z) {
  const T = b.tiled;
  let y = -1e9;
  for (const { lines, limits } of T.parts || []) {
    if (limits.some((l) => l.c - (x * l.n[0] + z * l.n[1]) < -l.e)) continue;
    y = Math.max(y, T.top + T.slope * Math.min(...lines.map((l) => l.c - (x * l.n[0] + z * l.n[1]))));
  }
  return y;
}

/** What has to be known before anything of it is drawn. */
export const ready = (b, c, toKerb, Q) => (b.folk && bays(b, c, toKerb, Q), b.tiled && shape(b));
/** Everything of such a house that is seen from afar as well: what stands out, and the roof. G.poly(corners, normal, uv or nothing, tint): tiles where it has uv. G.wall: a wall with windows.
    True if there is a roof now. */
export function build(b, G) {
  const F = b.folk, y0 = b.y + b.gf - 0.02;
  for (const v of F?.bays || []) {
    const { S, u0, u1, o0, o1, k0, k1 } = v, kind = F.boards ? 6 : 5;
    const [a, p, q, z] = [S.at(u1, 0), S.at(u1, o1), S.at(u0, o0), S.at(u0, 0)], plan = (n) => ({ flag: 1, n, b0: 0, b1: 0, door: kind }), blank = { flag: 0, n: 1, b0: 0, b1: 0, door: 0 };
    G.wall(p, q, plan(k1 - k0), y0, b.top + 0.04, 1, b.levels);
    G.wall(a, p, o1 > 0.5 ? plan(0.5) : blank, y0, b.top + 0.04, 1, b.levels), G.wall(q, z, o0 > 0.5 ? plan(0.5) : blank, y0, b.top + 0.04, 1, b.levels);
    if (!v.gable) continue;
    G.poly([up3(S.at(u0, o0), b.top), up3(S.at(u1, o0), b.top), up3(S.at((u0 + u1) / 2, o0), ridge(b, v) - 0.02)], [S.n[0], 0, S.n[1]], null, F.boards ? F.wood : b.tint);
    for (const { four, N, uv } of halves(b, v)) G.poly(four, N, uv, 0xffffff);
  }
  const T = shape(b), s = T.slope, l = Math.hypot(1, s);
  if (T.flat) return false;
  for (const [f, w, gables] of T.faces) {
    const n = w.n, D = (p) => w.c - (p[0] * n[0] + p[1] * n[1]), along = (p) => -p[0] * n[1] + p[1] * n[0], y = (p) => T.top + s * D(p);
    G.poly(f.map((p) => up3(p, y(p))), [(n[0] * s) / l, 1 / l, (n[1] * s) / l], f.map((p) => [along(p), (D(p) + w.e) * l]), 0xffffff);
    if (!w.inner) for (let i = 0; i < f.length; i++) {
      const p = f[i], q = f[(i + 1) % f.length];
      for (const g of gables) if (on(g, p) && on(g, q)) G.poly([up3(p, b.top - 0.3), up3(q, b.top - 0.3), up3(q, y(q)), up3(p, y(p))], [g.n[0], 0, g.n[1]], null, b.tint);
    }
  }
  return true;
}
const up3 = (p, y) => [p[0], y, p[1]], on = (v, a) => Math.abs(v.c - (a[0] * v.n[0] + a[1] * v.n[1]) + v.e) < 0.004, SIDE = 0.32; // SIDE: how far the small roof of a gable reaches past its walls
const ridge = (b, v) => b.top + 0.04 + ((v.u1 - v.u0) / 2) * v.s;
/** The two halves of the small roof over a gable: d, on which side; e, where along the wall it ends; four corners from the ridge in front, round. */
function halves(b, v) {
  const { S, u0, u1, o0, s: s2 } = v, s = pitch(b), mid = (u0 + u1) / 2, W = u1 - u0, front = o0 + 0.36, yr = ridge(b, v), ye = yr - (W / 2 + SIDE) * s2, back = (-(W / 2) * s2) / s - 0.05, foot = (SIDE * s2) / s, l = Math.hypot(s2, 1), run = (W / 2 + SIDE) * l;
  return [[u0 - SIDE, -1], [u1 + SIDE, 1]].map(([e, d]) => ({
    e, mid, front, yr, ye, N: [(S.r[0] * d * s2) / l, 1 / l, (S.r[1] * d * s2) / l], uv: [[0, run], [0, 0], [front - foot, 0], [front - back, run]],
    four: [up3(S.at(mid, front), yr), up3(S.at(e, front), ye), up3(S.at(e, foot), ye), up3(S.at(mid, back), yr)],
  }));
}

/** P.quad for corners in either order: they are turned so that the front is where n points. */
export const facing = (P) => (a, b, c, d, n, ...more) => {
  const [px, py, pz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], [qx, qy, qz] = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], front = (py * qz - pz * qy) * n[0] + (pz * qx - px * qz) * n[1] + (px * qy - py * qx) * n[2];
  return front < 0 ? P.quad(b, a, d, c, n, ...more) : P.quad(a, b, c, d, n, ...more);
};
/** The boards along the edges of its roofs and under them, and under what stands out. From afar nobody misses them. */
function eaves(P, b, fine) {
  const F = b.folk, T = b.tiled, quad = facing(P), wood = F ? F.wood : 0xe4dccb, trim = F ? F.trim : 0xf1eadb, y0 = b.y + b.gf - 0.02;
  for (const v of F?.bays || []) {
    const { S, u0, u1, o0, o1 } = v;
    quad(...[S.at(u1, 0), S.at(u1, o1), S.at(u0, o0), S.at(u0, 0)].map((t) => up3(t, y0)), [0, -1, 0], PLAIN, wood);
    if (v.gable) for (const { four, N, e, mid, front, yr, ye } of halves(b, v)) {
      quad(...[four[0], four[1], up3(S.at(e, 0), ye), up3(S.at(mid, 0), yr)].map(([x, y, w]) => [x, y - 0.05, w]), [-N[0], -N[1], -N[2]], PLAIN, wood);
      quad(up3(S.at(mid, front), yr - 0.16), up3(S.at(e, front), ye - 0.14), up3(S.at(e, front), ye + 0.02), up3(S.at(mid, front), yr + 0.02), [S.n[0], 0, S.n[1]], PLAIN, trim);
    }
  }
  for (const [f, w] of T.faces) {
    if (w.inner || w.e < 0.1 || (!fine && w.S?.sort !== 1)) continue; // on a phone only over a street
    const n = w.n, y = T.top - T.slope * w.e, back = (p) => up3([p[0] - n[0] * w.e, p[1] - n[1] * w.e], y - 0.1);
    for (let i = 0; i < f.length; i++) {
      const p = f[i], q = f[(i + 1) % f.length];
      if (!on(w, p) || !on(w, q)) continue;
      quad(up3(p, y - 0.1), up3(q, y - 0.1), up3(q, y + 0.03), up3(p, y + 0.03), [n[0], 0, n[1]], PLAIN, trim);
      quad(up3(p, y - 0.1), up3(q, y - 0.1), back(q), back(p), [0, -1, 0], PLAIN, wood);
    }
  }
}

// ------------------------------------------------------------------ near by
/** The timber of one wall on the street. S: the wall, as facadeProps in chunk.worker.js knows it. */
export function timber(P, b, S) {
  const F = b.folk, { i, len, at, N3, R3, LL, UP: TOP, DN, fine, ground } = S, y0 = b.y + b.gf, mine = F.bays?.filter((v) => v.i === i) || [], wood = F.wood, trim = F.trim;
  const belt = (u0, u1, o0, o1, y, h, out, col) => {
    const a = (u, o, v) => at(u, o + out, v);
    P.quad(a(u0, o0, y), a(u1, o1, y), a(u1, o1, y + h), a(u0, o0, y + h), N3, PLAIN, col);
    if (!fine) return; // the front is all of it that a small screen shows
    P.quad(a(u0, o0, y + h), a(u1, o1, y + h), at(u1, o1, y + h), at(u0, o0, y + h), TOP, PLAIN, col);
    P.quad(at(u0, o0, y), at(u1, o1, y), a(u1, o1, y), a(u0, o0, y), DN, PLAIN, col);
  };
  for (const v of mine) {
    const { u0, u1, o0, o1 } = v, soft = rnd(b.seed, i, 821) < 0.36 && !v.whole, y = y0 - 0.02;
    for (let f = 1; f < b.levels; f++) belt(u0 - 0.03, u1 + 0.03, o0, o1, y0 + (f - 1) * b.fh - (f > 1 ? 0.1 : 0.04), f > 1 ? 0.16 : 0.2, 0.045, trim);
    for (const [u, o, s] of [[u0, o0, -1], [u1, o1, 1]]) {
      if (o < 0.25) continue;
      const side = s < 0 ? LL : R3;
      // the beam goes round the corner, and there is a post on it
      P.quad(at(u + s * 0.045, s < 0 ? 0 : o, y0 - 0.04), at(u + s * 0.045, s < 0 ? o : 0, y0 - 0.04), at(u + s * 0.045, s < 0 ? o : 0, y0 + 0.16), at(u + s * 0.045, s < 0 ? 0 : o, y0 + 0.16), side, PLAIN, trim);
      fine ? P.box(at(u - s * 0.045, o - 0.04, y0 + 0.16), S.R, S.F, 0.075, 0.075, b.top - y0 - 0.16, PLAIN, trim, PLAIN, trim, false) : P.quad(at(u - s * 0.045 - 0.075, o + 0.035, y0 + 0.16), at(u - s * 0.045 + 0.075, o + 0.035, y0 + 0.16), at(u - s * 0.045 + 0.075, o + 0.035, b.top), at(u - s * 0.045 - 0.075, o + 0.035, b.top), N3, PLAIN, trim);
    }
    if (soft) {
      // plaster on laths, curved from the wall to the edge
      const steps = fine ? 4 : 2, on = (t) => [Math.sin(t * 1.5708), 1 - Math.cos(t * 1.5708)];
      for (let k = 0; k < steps; k++) {
        const [p, h] = on(k / steps), [q, g] = on((k + 1) / steps), a = 1 - h, z = 1 - g; // out by p, and 0.62 below the edge at the wall
        const n = Math.atan2(q - p, (a - z) * 0.62 || 1e-3);
        P.quad(at(u0 + 0.02, o0 * p, y - 0.62 * a), at(u1 - 0.02, o1 * p, y - 0.62 * a), at(u1 - 0.02, o1 * q, y - 0.62 * z), at(u0 + 0.02, o0 * q, y - 0.62 * z), [N3[0] * Math.cos(n), -Math.sin(n), N3[2] * Math.cos(n)], PLAIN, 0xf1ebde);
      }
      for (const [u, o, s] of [[u0 + 0.02, o0, -1], [u1 - 0.02, o1, 1]]) P.quad(at(u, 0, y - 0.62), at(u, o * 0.72, y - 0.18), at(u, o, y), at(u, 0, y), s < 0 ? LL : R3, PLAIN, 0xf1ebde);
    } else {
      // struts from the wall, one under every post
      const many = Math.max(2, Math.round((u1 - u0) / (fine ? 1.25 : 2.3)) + 1);
      for (let k = 0; k < many; k++) {
        const t = k / (many - 1), u = u0 + 0.1 + (u1 - u0 - 0.2) * t, o = o0 + (o1 - o0) * t;
        if (o < 0.3) continue;
        P.thin(at(u, 0.02, y - 0.3 - o * 0.75), at(u, o - 0.09, y - 0.05), 0.05, N3, R3, wood);
        if (fine) P.quad(at(u - 0.05, 0, y - 0.09), at(u + 0.05, 0, y - 0.09), at(u + 0.05, o, y - 0.09), at(u - 0.05, o, y - 0.09), DN, PLAIN, wood), P.thin(at(u, 0.05, y - 0.45 - o * 0.75), at(u, 0.05, y - 0.09), 0.05, N3, R3, wood);
      }
    }
  }
  if (S.flag !== 1 || len < 2.4) return;
  // where nothing stands out the beam between the floors shows, on the poorer ones only as a line in the plaster
  const free = [];
  let from = 0;
  for (const v of mine.slice().sort((p, q) => p.u0 - q.u0)) free.push([from, v.u0]), (from = v.u1);
  free.push([from, len]);
  if (b.levels > 1 && rnd(b.seed, 822) < 0.7) for (const [a, z] of free) if (z - a > 0.5) belt(a, z, 0, 0, y0 - 0.06, 0.14, 0.035, trim);
  // boards on the corners of the upper floors
  if (b.levels > 1 && rnd(b.seed, 823) < 0.55) for (const u of [0.07, len - 0.07]) if (!mine.some((v) => u > v.u0 - 0.1 && u < v.u1 + 0.1)) P.quad(at(u - 0.07, 0.025, y0 + 0.08), at(u + 0.07, 0.025, y0 + 0.08), at(u + 0.07, 0.025, b.top - 0.1), at(u - 0.07, 0.025, b.top - 0.1), N3, PLAIN, trim);
  // a pipe for the rain
  const pipe = rnd(b.seed, i, 824) < 0.5 ? 0.16 : len - 0.16;
  if (rnd(b.seed, i, 825) < 0.6 && !mine.some((v) => pipe > v.u0 - 0.2 && pipe < v.u1 + 0.2)) P.thin(at(pipe, 0.08, ground(pipe, 0.1) + 0.1), at(pipe, 0.08, b.top - 0.32), 0.045, N3, R3, pick([0x8a5a3c, 0x9aa09c, 0x6e4c36, 0xb9b3a6], rnd(b.seed, 826)));
  // the ends of the rafters
  const T = b.tiled;
  if (fine && T.faces) {
    const l = T.faces.find(([, v]) => v.S?.i === i)?.[1];
    if (l && !mine.some((v) => v.whole && v.o0 !== v.o1)) {
      const o = mine.find((v) => v.whole)?.o0 || 0, y = T.top - T.slope * l.e - 0.1, z = o + l.e - 0.05, step = 0.62;
      for (let u = 0.25; u < len - 0.1; u += step) {
        if (mine.some((v) => v.gable && u > v.u0 - 0.1 && u < v.u1 + 0.1)) continue;
        const a = mine.some((v) => v.deep && u > v.u0 && u < v.u1) ? mine.find((v) => v.deep && u > v.u0 && u < v.u1).o0 : o;
        P.quad(at(u - 0.045, a, y - 0.09), at(u + 0.045, a, y - 0.09), at(u + 0.045, z, y - 0.07), at(u - 0.045, z, y - 0.07), DN, PLAIN, wood);
        for (const s of [-1, 1]) P.quad(at(u + 0.045 * s, s < 0 ? a : z, y - 0.08), at(u + 0.045 * s, s < 0 ? z : a, y - 0.08), at(u + 0.045 * s, s < 0 ? z : a, y), at(u + 0.045 * s, s < 0 ? a : z, y), s < 0 ? LL : R3, PLAIN, wood);
      }
    }
  }
}

/** What there is of the roof near by: the boards of its eaves, and a chimney or two. */
export function above(P, b, fine) {
  const T = b.tiled, R = b.rings[0];
  if (!T?.parts?.length) return;
  eaves(P, b, fine);
  const box = R.reduce((m, q) => [m[0] + q[0] / R.length, m[1] + q[1] / R.length], [0, 0]), S = R.map((_, i) => side(R, i)).sort((p, q) => q.len - p.len)[0], many = fine && b.area > 90 && rnd(b.seed, 831) < 0.55 ? 2 : 1;
  for (let k = 0; k < many; k++) {
    const u = (k ? -1 : 1) * S.len * (0.16 + 0.12 * rnd(b.seed, k, 832)), o = (rnd(b.seed, k, 833) - 0.5) * 2, x = box[0] + S.r[0] * u + S.n[0] * o, z = box[1] + S.r[1] * u + S.n[1] * o, y = roofAt(b, x, z);
    if (y < -1e8) continue;
    const h = 1 + 0.5 * rnd(b.seed, k, 834), col = rnd(b.seed, 835) < 0.6 ? 0xeee7d8 : 0xa4553a, r = [S.r[0], S.r[1]], n = [S.n[0], S.n[1]];
    P.box([x, y - 0.35, z], r, n, 0.3, 0.22, h + 0.35, PLAIN, col);
    if (fine) P.box([x, y + h, z], r, n, 0.36, 0.28, 0.07, PLAIN, 0xd8cfbd);
    if (fine) for (const s of [-1, 1]) P.quad([x + r[0] * 0.3 + n[0] * 0.24 * s, y + h + 0.07, z + r[1] * 0.3 + n[1] * 0.24 * s], [x - r[0] * 0.3 + n[0] * 0.24 * s, y + h + 0.07, z - r[1] * 0.3 + n[1] * 0.24 * s], [x - r[0] * 0.3, y + h + 0.33, z - r[1] * 0.3], [x + r[0] * 0.3, y + h + 0.33, z + r[1] * 0.3], [n[0] * s * 0.7, 0.7, n[1] * s * 0.7], PLAIN, CAP);
  }
}
