// What stands between the two directions of the wide avenues: a guard rail on a low kerb, from one junction to the next (tools/dividers.mjs says where). On Συγγρού it is red and white,
// with young palms in a row from Πάντειο down to the sea. A cab cannot get through.
import { CHUNK, X0, Z0, rnd } from '../../tools/geo.mjs';
import { GROUND } from '#ground';

const RED = 0xb3382c, WHITE = 0xe8e6df, STEEL = 0xa3a8aa, POST = 0x7d8284, STONE = 0xbab5a9;
const PANEL = 4; // metres: from one post to the next, and as long as a piece of rail is
const TOP = 0.98, DIP = 0.55, HALF = 0.22; // metres: how high the hand-rail is, how much lower where the rail begins or ends, and how far the steel is from the middle
const PALM = 4, PALMS = [2280, 3860], APART = 9, YOUNG = [0.64, 0.14]; // the kind of tree, from where to where (z), metres between two, and their size

/** The rails of one piece of the map: { red, pts: [x, z, metres above the ground], first, last: does it begin or end here }. */
export const rails = (i, j) => (GROUND.rails[i + '_' + j] || []).map(([kind, ...v]) => {
  const n = kind & 2 ? 3 : 2, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return { red: !!(kind & 1), first: !!(kind & 4), last: !!(kind & 8), pts: Array.from({ length: v.length / n }, (_, k) => [ox + v[k * n] / 100, oz + v[k * n + 1] / 100, n > 2 ? v[k * n + 2] / 100 : 0]) };
});

/** What a car runs into: [ax, az, bx, bz, from which height, to which], as in spans.js. The steel on either side, so that a cab slides along it and not from one palm to the next. */
export function bars(i, j, H) {
  const out = [];
  for (const { pts } of rails(i, j)) for (let k = 1; k < pts.length; k++) {
    const [a, b] = [pts[k - 1], pts[k]], y = [a, b].map(([x, z, up]) => H(x, z) + up);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = ((a[1] - b[1]) / l) * HALF, oz = ((b[0] - a[0]) / l) * HALF;
    for (const s of [1, -1]) out.push(a[0] + ox * s, a[1] + oz * s, b[0] + ox * s, b[1] + oz * s, Math.min(...y) - 0.5, Math.max(...y) + TOP);
  }
  return Float32Array.from(out);
}

/** The palms on Συγγρού, among the trees of its piece of the map. */
export function palms(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, T = c.s.trees || [], more = [];
  if (oz > PALMS[1] || oz + CHUNK < PALMS[0]) return;
  for (const { red, pts } of rails(i, j)) if (red) walk(pts, APART, ([x, z, up]) => {
    if (z < PALMS[0] || z > PALMS[1] || up || x < ox || z < oz || x >= ox + CHUNK || z >= oz + CHUNK) return;
    const at = [Math.round((x - ox) * 50), Math.round((z - oz) * 50)];
    for (let k = 0; k < T.length; k += 4) if (T[k + 2] < 6 && Math.hypot(T[k] - at[0], T[k + 1] - at[1]) < 3.5 * 50) return; // one is there already
    more.push(...at, PALM, Math.round((YOUNG[0] + YOUNG[1] * rnd(at[0], at[1], 3)) * 100));
  });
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

/** Draws them. quad(four corners, counter-clockwise from the front, its normal, its colour). fine: with the fold of the steel, its back and all sides of the posts. */
export function draw(i, j, H, fine, quad) {
  for (const { red, pts, first, last } of rails(i, j)) {
    const at = [];
    walk(pts, PANEL, ([x, z, up]) => at.push([x, H(x, z) + up, z]));
    const dir = at.map((_, k) => { const a = at[Math.max(0, k - 1)], b = at[Math.min(at.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; });
    const low = at.map((_, k) => ((first && !k) || (last && k === at.length - 1) ? DIP : 0));
    for (let k = 0; k < at.length; k++) {
      const [ux, uz] = dir[k], p = (q, o, y, d = 0) => [at[q][0] - dir[q][1] * o + dir[q][0] * d, at[q][1] + y, at[q][2] + dir[q][0] * o + dir[q][1] * d]; // o: to the right
      const post = TOP - low[k] - 0.04;
      for (const s of [1, -1]) quad(p(k, 0.035 * s, 0, -0.05 * s), p(k, 0.035 * s, 0, 0.05 * s), p(k, 0.035 * s, post, 0.05 * s), p(k, 0.035 * s, post, -0.05 * s), [-uz * s, 0, ux * s], POST);
      if (fine) for (const s of [1, -1]) quad(p(k, 0.035 * s, 0, 0.05 * s), p(k, -0.035 * s, 0, 0.05 * s), p(k, -0.035 * s, post, 0.05 * s), p(k, 0.035 * s, post, 0.05 * s), [ux * s, 0, uz * s], POST);
      if (!k) continue;
      const col = red ? (k & 1 ? RED : WHITE) : STEEL;
      /** Along this piece, from one edge to another: each so far out to the right and so high. n: which way it looks, to the right and up. */
      const strip = (o0, y0, o1, y1, n, tint, dip = 1) => quad(p(k - 1, o0, y0 - low[k - 1] * dip), p(k, o0, y0 - low[k] * dip), p(k, o1, y1 - low[k] * dip), p(k - 1, o1, y1 - low[k - 1] * dip), [-uz * n[0], n[1], ux * n[0]], tint);
      strip(0.3, -0.3, 0.27, 0.2, [1, 0], STONE, 0), strip(-0.27, 0.2, -0.3, -0.3, [-1, 0], STONE, 0), strip(0.27, 0.2, -0.27, 0.2, [0, 1], STONE, 0);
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
