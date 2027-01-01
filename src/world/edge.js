// The streets between the end of the map and the end of its ground, where the houses at the rim (tools/rim.mjs) stood among bare slabs: asphalt between two kerbs, for the eye only. And the grounds that lie out
// there: dry grass, car parks, rows of cypresses. Laid over the pieces of the map as they come in, like grounds.js: no material, no draw call, no picture. What is where: tools/edge.mjs.
import { CELL, CHUNK, pointInRing, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { bound, here, lay, meets, put, split } from './grounds.js';

const Q = 1 / 50, hyp = Math.hypot, CYPRESS = 3, WHITE = 0;
const OVER = ['ground', 'grass', 'forest', 'site', 'lot', 'walk', 'ped'], OTHER = ['water', 'pitch', 'rock', 'sand'], STEP = 1.5, LONG = 16, APART = 3.6; // what a street is laid over, and what it is not; metres between two looks at a kerb, how many such steps a kerb is long at most, and metres between two trees of a row
const points = (s, from = 0) => { const out = []; let x = 0, z = 0; for (let k = from; k + 1 < s.length; k += 2) out.push([(x += s[k]) / 10, (z += s[k + 1]) / 10]); return out; };
/** The edges of a street: its line moved to one side, with corners that meet. */
function side(line, w) {
  return line.map((p, k) => {
    const [a, b] = [line[Math.max(0, k - 1)], line[Math.min(line.length - 1, k + 1)]], way = (p, q) => { const l = hyp(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const u = k ? way(a, p) : way(p, b), v = k < line.length - 1 ? way(p, b) : u, m = [-u[1] - v[1], u[0] + v[0]], f = 2 / Math.max(0.6, m[0] * m[0] + m[1] * m[1]);
    return [p[0] + m[0] * f * w, p[1] + m[1] * f * w];
  });
}
const off = (line, x, z) => { let d = 1e9; for (let k = 1; k < line.length; k++) { const [a, b] = [line[k - 1], line[k]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); d = Math.min(d, hyp(x - a[0] - u * t, z - a[1] - v * t)); } return d; };

const turned = (p) => p.reduce((a, [x, z], k) => { const [u, v] = p[(k + 1) % p.length]; return a + x * v - u * z; }, 0) / 2; // how large a shape is, less than nothing the other way round
/** As `lay`, but in few triangles: the ground of the map is in splinters, and what is laid there would be as well. If it is all there, or the share `least` of it, the shape itself is laid, cut only where the
    height of the ground has its creases. least below 1 is for asphalt on asphalt: twice the same at the same height is not seen. */
function spread(c, ox, oz, to, from, poly, least = 0.985) {
  const P = c.s[to + 'P'], I = c.s[to + 'I'], had = I?.length || 0;
  lay(c, ox, oz, to, from, poly);
  const p = c.s[to + 'P'], i = c.s[to + 'I'];
  if (!i || i.length < had + 9) return;
  const ring = [], corner = (k) => [p[i[k] * 2], p[i[k] * 2 + 1]], was = [];
  for (let k = 0; k < poly.length; k += 2) ring.push([(poly[k] - ox) / Q, (poly[k + 1] - oz) / Q]);
  const S = CHUNK / Q, W = CELL / Q, whole = split(ring, [[0, 0], [S, 0], [S, S], [0, S]])[0];
  for (let k = had; k < i.length; k += 3) was.push(turned([corner(k), corner(k + 1), corner(k + 2)]));
  if (!whole || was.reduce((a, v) => a + Math.abs(v), 0) < Math.abs(turned(whole)) * least) return;
  if (turned(whole) * was.reduce((a, v) => a + v, 0) < 0) whole.reverse(); // to be seen from above, as the splinters were
  const b = bound(whole.flat()), tris = [];
  if (least < 0.9 && OTHER.some((l) => { const A = c.s[l + 'P'], N = c.s[l + 'I'] || []; for (let k = 0; k < N.length; k += 3) { const t = [0, 1, 2].map((e) => [A[N[k + e] * 2], A[N[k + e] * 2 + 1]]), m = bound(t.flat()); if (m[0] < b[2] && m[2] > b[0] && m[1] < b[3] && m[3] > b[1]) return true; } return false; })) return;
  for (let x = Math.floor(b[0] / W) * W; x < b[2]; x += W) for (let z = Math.floor(b[1] / W) * W; z < b[3]; z += W) for (const t of [[[x, z], [x + W, z], [x, z + W]], [[x + W, z + W], [x, z + W], [x + W, z]]]) {
    const [inn] = split(whole, t);
    if (inn) for (let e = 2; e < inn.length; e++) tris.push([inn[0], inn[e - 1], inn[e]]);
  }
  if (tris.length * 3 >= i.length - had) return;
  if (P) (c.s[to + 'P'] = P), (c.s[to + 'I'] = I);
  else delete c.s[to + 'P'], delete c.s[to + 'I'];
  put(c, to, tris);
}

/** One of the `sites` of a city, see src/cities/<id>/ground.js. gone: houses that nobody has built, as in gone.js. */
export function edge({ ROADS, GRASS, LOTS, ROWS, GONE = {} }) {
  let all = null;
  const ready = () => (all ??= {
    roads: ROADS.map((r) => { const line = points(r, 2), w = r[1] / 10; return { sort: r[0], w, line, b: bound(line.flat()) }; }),
    grass: GRASS.map((t) => points(t).flat()).map((p) => ({ p, b: bound(p) })), lots: LOTS.map((t) => points(t).flat()).map((p) => ({ p, b: bound(p) })), rows: ROWS.map((r) => points(r)),
  });
  /** Changes a piece of the map as it comes in. */
  function tend(c, i, j, fine) {
    if (c.from === 'attica') return; // the map has all of that itself since it goes on there
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, { roads, grass, lots, rows } = ready(), near = roads.filter(({ b, w }) => meets(b, ox, oz, w)), { s } = c, own = GONE[`${i}_${j}`];
    if (own) c.gone = [...own, ...(c.gone || [])];
    for (const { p, b } of grass) if (meets(b, ox, oz)) spread(c, ox, oz, 'site', ['ground'], p);
    for (const { p, b } of lots) if (meets(b, ox, oz)) spread(c, ox, oz, 'lot', ['ground', 'site'], p);
    const T = [];
    for (const row of rows) for (let k = 1; k < row.length; k++) {
      const [a, b] = [row[k - 1], row[k]], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / APART));
      for (let q = 0; q < n; q++) {
        const r = (e) => rnd(a[0] + q, a[1], e), x = a[0] + ((b[0] - a[0]) * (q + 0.5 * r(1))) / n, z = a[1] + ((b[1] - a[1]) * (q + 0.5 * r(1))) / n;
        if (here(x, z, ox, oz) && r(2) > (fine ? 0.08 : 0.5)) T.push(Math.floor((x - ox) / Q), Math.floor((z - oz) / Q), CYPRESS, Math.round(80 + 55 * r(3)));
      }
    }
    if (near.length) {
      const P = s.asphaltP, I = s.asphaltI, old = [];
      if (P) for (const { line, w } of near) for (const [x, z] of [line[0], line.at(-1)]) if (here(x, z, ox, oz)) for (let k = 0; k < I.length; k += 3) { // the end of the street that it goes on from
        const t = [0, 1, 2].map((e) => [ox + P[I[k + e] * 2] * Q, oz + P[I[k + e] * 2 + 1] * Q]);
        if (Math.min(...t.map((p) => p[0])) < x + w + 9 && Math.max(...t.map((p) => p[0])) > x - w - 9 && Math.min(...t.map((p) => p[1])) < z + w + 9 && Math.max(...t.map((p) => p[1])) > z - w - 9) old.push(t);
      }
      const on = (x, z, m, not) => near.some((r) => r !== not && x > r.b[0] - r.w && x < r.b[2] + r.w && z > r.b[1] - r.w && z < r.b[3] + r.w && off(r.line, x, z) < r.w - m), kerbs = [], mark = [];
      for (const r of near) {
        const L = side(r.line, -r.w), R = side(r.line, r.w);
        for (let k = 1; k < L.length; k++) spread(c, ox, oz, 'asphalt', OVER, [...L[k - 1], ...L[k], ...R[k], ...R[k - 1]], 0.4);
        // a kerb where it does not meet another street, with the road on the right of who walks along it
        for (const [l, back] of [[L, false], [R, true]]) for (let k = 1; k < l.length; k++) {
          const [a, b] = [l[k - 1], l[k]], n = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / STEP)), at = (q) => [a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n];
          let from = -1;
          for (let q = 0; q <= n; q++) {
            const [x, z] = at(q + 0.5), free = q < n && here(x, z, ox, oz) && !on(x, z, 0.15, r) && !old.some((t) => pointInRing(x, z, t));
            if (free && from < 0) from = q;
            if (from < 0 || (free && q - from < LONG)) continue;
            const [e, f] = [at(from), at(q)];
            kerbs.push(...(back ? [...f, ...e] : [...e, ...f]).map((v, k) => Math.max(0, Math.min(CHUNK / Q, Math.round((v - (k % 2 ? oz : ox)) / Q))))), (from = free ? q : -1);
          }
        }
        // a broken line along the middle of the large ones
        if (fine && r.sort <= 3 && r.w > 3.9) for (let k = 1; k < r.line.length; k++) {
          const [a, b] = [r.line[k - 1], r.line[k]], l = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
          for (let q = 2; q + 3 < l; q += 9) { const x = a[0] + u[0] * (q + 1.5), z = a[1] + u[1] * (q + 1.5); if (here(x, z, ox, oz)) mark.push(...[x - u[0] * 1.5 - ox, z - u[1] * 1.5 - oz, x + u[0] * 1.5 - ox, z + u[1] * 1.5 - oz].map((v) => Math.round(v / Q)), 12, WHITE); }
        }
      }
      // what stood across the end of the old street, or where the new one is
      const K = s.kerb || [], keep = [];
      let soft = 0;
      for (let k = 0; k < K.length; k += 4) if (!on(ox + ((K[k] + K[k + 2]) / 2) * Q, oz + ((K[k + 1] + K[k + 3]) / 2) * Q, 0.4)) keep.push(K[k], K[k + 1], K[k + 2], K[k + 3]), k >= K.length - (c.soft || 0) * 4 && soft++;
      s.kerb = Int16Array.from([...keep.slice(0, keep.length - soft * 4), ...kerbs, ...keep.slice(keep.length - soft * 4)]);
      if (c.soft) c.soft = soft;
      if (mark.length) s.mark = Int16Array.from([...(s.mark || []), ...mark]);
      for (const name of ['stuff', 'trees', 'lamps']) if (s[name]) s[name] = s[name].filter((_, k, S) => !on(ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q, -0.4));
    }
    if (T.length) s.trees = Int16Array.from([...(s.trees || []), ...T]);
  }
  return { tend };
}
