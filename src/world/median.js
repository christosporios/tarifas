// What stands between the two directions of the wide avenues: a guard rail on a low kerb, from one junction to the next (tools/dividers.mjs says where). On Συγγρού it is red and white,
// with young palms in a row from Πάντειο down to the sea. On Αμφιθέας, Ελευθερίας, Αλίμου and Αλεξάνδρας a clipped hedge grows there instead, as OpenStreetMap or photographs have it, and on the bridge above the port of Piraeus
// it is a wall of concrete with yellow paint, on the one to Αντίρριο without. A cab cannot get through any of them.
import { CHUNK, X0, Z0, rnd } from '../../tools/geo.mjs';
import { GROUND } from '#ground';
import { HEDGE, layer } from './grounds.js';

const RED = 0xb3382c, WHITE = 0xe8e6df, STEEL = 0xa3a8aa, POST = 0x7d8284, STONE = 0xbab5a9;
const PANEL = 4; // metres: from one post to the next, and as long as a piece of rail is
const TOP = 0.98, DIP = 0.55, STEELS = 0.22; // metres: how high the hand-rail is, how much lower where the rail begins or ends, and how far the steel is from the middle
const LEAF = 0x3a4a26, SPRIG = 3, TALL = [0.86, 0.24], BODY = 0.27, CROWN = 0.17; // the hedge: its colour from afar, metres between two places where its height changes, how high it is, and half its width below and on top
const YELLOW = 0xb98d2c, PLAIN = 0xb9b6ad, PROFILE = [[0.3, -0.3], [0.3, 0.08], [0.16, 0.34], [0.1, 0.86]]; // the wall: how far its face is from the middle, and how high, from the foot to the top
const PALM = 4, PALMS = [2280, 3860], APART = 9, YOUNG = [0.64, 0.14]; // the kind of tree, from where to where (z), metres between two, and their size

/** The rails of one piece of the map: { red, green: a hedge, wall: of concrete, its colour, foot: the colour of its kerb, pts: [x, z, metres above the ground], first, last: does it begin or end here }. */
export const rails = (i, j) => (GROUND.rails[i + '_' + j] || []).map(([kind, ...v]) => {
  const n = kind & 2 ? 3 : 2, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return { red: !!(kind & 1), green: !!(kind & 16), wall: kind & 32 ? (kind & 128 ? PLAIN : YELLOW) : 0, foot: kind & 64 ? YELLOW : STONE, first: !!(kind & 4), last: !!(kind & 8), pts: Array.from({ length: v.length / n }, (_, k) => [ox + v[k * n] / 100, oz + v[k * n + 1] / 100, n > 2 ? v[k * n + 2] / 100 : 0]) };
});

/** What a car runs into: [ax, az, bx, bz, from which height, to which], as in spans.js. The steel or the leaves on either side, so that a cab slides along it and not from one palm to the next. */
export function bars(i, j, H) {
  const out = [];
  for (const { green, wall, pts } of rails(i, j)) for (let k = 1; k < pts.length; k++) {
    const HALF = green ? BODY : wall ? PROFILE[0][0] : STEELS, [a, b] = [pts[k - 1], pts[k]], y = [a, b].map(([x, z, up]) => H(x, z) + up);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = ((a[1] - b[1]) / l) * HALF, oz = ((b[0] - a[0]) / l) * HALF;
    for (const s of [1, -1]) out.push(a[0] + ox * s, a[1] + oz * s, b[0] + ox * s, b[1] + oz * s, Math.min(...y) - 0.5, Math.max(...y) + TOP);
  }
  return Float32Array.from(out);
}

/** The map knows an island between two directions as pavement, and so it has parked scooters on them, with litter bins and the like. Nobody leaves a scooter in the middle of Ποσειδώνος: off they go, and
    whatever else a rail or a hedge would run through. By the numbers of `stuff` in tools/chunk-worker.mjs, how many metres from the rail: no avenue is so narrow that this reaches the pavement across it. */
const OFF = { 0: 5, 7: 5, 2: 1.2, 3: 1.2 };
export function clear(c, i, j) {
  const S = c.s.stuff, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, lines = [];
  if (!S?.length) return;
  for (let p = i - 1; p <= i + 1; p++) for (let q = j - 1; q <= j + 1; q++) for (const { pts } of rails(p, q)) for (let k = 1; k < pts.length; k++) {
    const [[ax, az], [bx, bz]] = [pts[k - 1], pts[k]];
    if (Math.max(ax, bx) > ox - 5 && Math.min(ax, bx) < ox + CHUNK + 5 && Math.max(az, bz) > oz - 5 && Math.min(az, bz) < oz + CHUNK + 5) lines.push([ax - ox, az - oz, bx - ax, bz - az]);
  }
  if (!lines.length) return;
  const near = (x, z, r) => lines.some(([ax, az, dx, dz]) => { const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1); return Math.hypot(ax + dx * t - x, az + dz * t - z) < r; });
  const stay = [];
  for (let k = 0; k < S.length; k += 4) if (!(S[k + 3] in OFF) || !near(S[k] / 50, S[k + 1] / 50, OFF[S[k + 3]])) stay.push(...S.subarray(k, k + 4));
  if (stay.length < S.length) c.s.stuff = Int16Array.from(stay);
}

/** The palms on Συγγρού and what stands in the hedges of this city (`planted` in src/cities/<id>/ground.js), among the trees of its piece of the map. */
export function palms(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, T = c.s.trees || [], more = [];
  const row = (pts, kind, apart, [least, spread], grows) => walk(pts, apart, ([x, z, up]) => {
    if (!grows(x, z) || up || x < ox || z < oz || x >= ox + CHUNK || z >= oz + CHUNK) return;
    const at = [Math.round((x - ox) * 50), Math.round((z - oz) * 50)];
    for (let k = 0; k < T.length; k += 4) if (T[k + 2] < 6 && Math.hypot(T[k] - at[0], T[k + 1] - at[1]) < 3.5 * 50) return; // one is there already
    more.push(...at, kind, Math.round((least + spread * rnd(at[0], at[1], 3)) * 100));
  });
  const beds = (GROUND.planted || []).filter(([[west, north, east, south]]) => ox < east && ox + CHUNK > west && oz < south && oz + CHUNK > north), sea = oz <= PALMS[1] && oz + CHUNK >= PALMS[0];
  if (!sea && !beds.length) return;
  for (const { red, green, pts } of rails(i, j)) {
    if (red && sea) row(pts, PALM, APART, YOUNG, (x, z) => z >= PALMS[0] && z <= PALMS[1]);
    if (green) for (const [[west, north, east, south], kind, apart, size] of beds) row(pts, kind, apart, size, (x, z) => x >= west && x < east && z >= north && z < south);
  }
  if (more.length) c.s.trees = Int16Array.from([...T, ...more]);
}
/** Goes along a line and stops every `step` metres, at its beginning and at its end: more or less, so that it comes out even. */
function walk(pts, step, stop) {
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const n = Math.max(1, Math.round(cum.at(-1) / step));
  for (let q = 0, k = 1; q <= n; q++) {
    const d = (cum.at(-1) * q) / n;
    while (k < cum.length - 1 && cum[k] < d) k++;
    const t = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
    stop(pts[k].map((v, m) => pts[k - 1][m] + (v - pts[k - 1][m]) * t), q);
  }
}

/** The same line as places to build on, `step` metres apart. p(which place, metres to the right, metres up, metres on). */
function course(pts, step, H) {
  const at = [];
  walk(pts, step, ([x, z, up]) => at.push([x, H(x, z) + up, z]));
  const dir = at.map((_, k) => { const a = at[Math.max(0, k - 1)], b = at[Math.min(at.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; });
  return { n: at.length, dir, at, p: (q, o, y, d = 0) => [at[q][0] - dir[q][1] * o + dir[q][0] * d, at[q][1] + y, at[q][2] + dir[q][0] * o + dir[q][1] * d] };
}
/** How high the hedge is at each of its places: the same from afar as from near, and where two pieces of the map meet. */
const heights = ({ at }) => at.map(([x, , z]) => TALL[0] + TALL[1] * rnd(Math.round(x * 2), Math.round(z * 2), 5));

/** Draws them. quad(four corners, counter-clockwise from the front, its normal, its colour). fine: with the fold of the steel, its back and all sides of the posts. */
export function draw(i, j, H, fine, quad) {
  for (const { red, green, wall, foot, pts, first, last } of rails(i, j)) {
    const way = course(pts, green ? SPRIG : PANEL, H), { n: N, dir, p } = way, tall = green && heights(way);
    const low = dir.map((_, k) => (!green && !wall && ((first && !k) || (last && k === N - 1)) ? DIP : 0));
    for (let k = 0; k < N; k++) {
      const [ux, uz] = dir[k];
      /** Along this piece, from one edge to another: each so far out to the right and so high. n: which way it looks, to the right and up. */
      const strip = (o0, y0, o1, y1, n, tint, dip = 1) => quad(p(k - 1, o0, y0 - low[k - 1] * dip), p(k, o0, y0 - low[k] * dip), p(k, o1, y1 - low[k] * dip), p(k - 1, o1, y1 - low[k - 1] * dip), [-uz * n[0], n[1], ux * n[0]], tint);
      if (wall) {
        const face = fine ? PROFILE : [PROFILE[0], PROFILE[2], PROFILE.at(-1)], [t, top] = PROFILE.at(-1);
        if (k) for (let q = 1; q < face.length; q++) {
          const [[a, y], [b, z]] = [face[q - 1], face[q]], l = Math.hypot(b - a, z - y);
          strip(a, y, b, z, [(z - y) / l, (a - b) / l], wall), strip(-b, z, -a, y, [(y - z) / l, (a - b) / l], wall);
        }
        if (k) strip(t, top, -t, top, [0, 1], wall);
        for (const s of [!k && first && -1, k === N - 1 && last && 1]) if (s) for (let q = 1; q < face.length; q++) quad(p(k, face[q - 1][0] * s, face[q - 1][1]), p(k, -face[q - 1][0] * s, face[q - 1][1]), p(k, -face[q][0] * s, face[q][1]), p(k, face[q][0] * s, face[q][1]), [ux * s, 0, uz * s], wall);
        continue;
      }
      if (k) strip(0.3, -0.3, 0.27, 0.2, [1, 0], foot, 0), strip(-0.27, 0.2, -0.3, -0.3, [-1, 0], foot, 0), strip(0.27, 0.2, -0.27, 0.2, [0, 1], foot, 0);
      if (green) {
        // only what is seen before its leaves are there (hedges), a little smaller than those
        const [a, b] = [tall[k - 1] - 0.08, tall[k] - 0.08], o = BODY - 0.05, t = CROWN - 0.03, side = (s) => [-uz * s * 0.95, 0.3, ux * s * 0.95];
        if (k) quad(p(k - 1, o, 0.15), p(k, o, 0.15), p(k, t, b), p(k - 1, t, a), side(1), LEAF), quad(p(k, -o, 0.15), p(k - 1, -o, 0.15), p(k - 1, -t, a), p(k, -t, b), side(-1), LEAF), quad(p(k - 1, t, a), p(k, t, b), p(k, -t, b), p(k - 1, -t, a), [0, 1, 0], LEAF);
        continue;
      }
      const post = TOP - low[k] - 0.04;
      for (const s of [1, -1]) quad(p(k, 0.035 * s, 0, -0.05 * s), p(k, 0.035 * s, 0, 0.05 * s), p(k, 0.035 * s, post, 0.05 * s), p(k, 0.035 * s, post, -0.05 * s), [-uz * s, 0, ux * s], POST);
      if (fine) for (const s of [1, -1]) quad(p(k, 0.035 * s, 0, 0.05 * s), p(k, -0.035 * s, 0, 0.05 * s), p(k, -0.035 * s, post, 0.05 * s), p(k, 0.035 * s, post, 0.05 * s), [ux * s, 0, uz * s], POST);
      if (!k) continue;
      const col = red ? (k & 1 ? RED : WHITE) : STEEL;
      for (const s of [1, -1]) {
        const face = (o0, y0, o1, y1, n, tint) => (s > 0 ? strip(o0, y0, o1, y1, n, tint) : strip(-o1, y1, -o0, y0, [-n[0], n[1]], tint));
        if (fine) face(0.14, 0.42, 0.22, 0.57, [0.88, -0.47], col), face(0.22, 0.57, 0.14, 0.72, [0.88, 0.47], col), face(0.13, 0.72, 0.13, 0.42, [-1, 0], POST);
        else face(0.17, 0.42, 0.17, 0.72, [1, 0.2], col);
        face(0.035, TOP - 0.07, 0.035, TOP, [1, 0.3], red ? WHITE : STEEL);
      }
      if (fine) strip(0.035, TOP, -0.035, TOP, [0, 1], red ? WHITE : STEEL);
    }
  }
}

/** The leaves of the hedges, among the props of a piece, as `build` in grounds.js: up close they have the picture of a clipped hedge, ragged along the top. */
export function hedges(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, GREEN = layer(HEDGE, fine);
  for (const { green, pts, first, last } of rails(i, j)) {
    if (!green) continue;
    const c = course(pts, SPRIG, H), tall = heights(c), p = (...q) => { const [x, y, z] = c.p(...q); return [x - ox, y, z - oz]; };
    for (let k = 0; k < c.n; k++) {
      const [ux, uz] = c.dir[k], b = tall[k], end = (!k && first && -1) || (k === c.n - 1 && last && 1);
      if (end) P.quad(p(k, BODY * end, 0.12, 0.05 * end), p(k, -BODY * end, 0.12, 0.05 * end), p(k, -CROWN * end, b + 0.05, 0.05 * end), p(k, CROWN * end, b + 0.05, 0.05 * end), [ux * end, 0, uz * end], GREEN, 0xd4d2b8, 0.6, 1);
      if (!k) continue;
      const a = tall[k - 1], tint = [0xe2dcc6, 0xd4d2b8, 0xc8c8ac][Math.floor(rnd(k, i * 40 + j, 6) * 3)];
      for (const s of [1, -1]) {
        const [q, r, hq, hr] = s > 0 ? [k - 1, k, a, b] : [k, k - 1, b, a];
        P.quad(p(q, BODY * s, 0.12), p(r, BODY * s, 0.12), p(r, (CROWN + 0.03) * s, hr + 0.07), p(q, (CROWN + 0.03) * s, hq + 0.07), [-uz * s * 0.95, 0.3, ux * s * 0.95], GREEN, tint, SPRIG, 1);
      }
      P.quad(p(k - 1, CROWN + 0.02, a - 0.02), p(k, CROWN + 0.02, b - 0.02), p(k, -CROWN - 0.02, b - 0.02), p(k - 1, -CROWN - 0.02, a - 0.02), [0, 1, 0], GREEN, 0x9c9e82, SPRIG, 1);
    }
  }
  return { glows: [], spots: [] };
}
