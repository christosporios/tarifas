// The suburban railway runs in the middle of Αττική Οδός on grey stones from wall to wall, and nothing grows there (photographs from the air). The map had grass beside the rails, with bushes and trees on it.
//   node tools/ballast.mjs        after motorway.mjs, whose walls stand beside it; works on public/attica as it is, and may run as often as one likes
import fs from 'node:fs';
import { CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, toC } from './clip.mjs';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { far, whole } from './halfup.mjs';
import { fast, tracks, TRACKS } from './motorway.mjs';
import { lay, LAYERS, open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, TO = SC / Q, WIDE = TRACKS - 0.15, ROADSIDE = 12, GREEN = ['grass', 'forest', 'ground', 'sand', 'pitch'], dir = inPublic('attica/c');
const nav = whole(), { main } = fast(nav), sum = { pieces: 0, trees: 0 }, by = new Map();
/** Does a motorway run beside it? */
const along = (x, z) => [...nav.hash.query(x - 30, z - 30, x + 30, z + 30)].some(({ e, k }) => main.has(e) && far(x, z, e.pts[k - 1], e.pts[k]) < e.hw + ROADSIDE);
for (const pts of tracks().lines) for (let k = 1; k < pts.length; k++) {
  const [a, b] = [pts[k - 1], pts[k]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)), at = (t) => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n];
  for (let q = 0; q < n; q++) if (along(...at(q + 0.5))) { const [u, v] = at(q + 0.5), names = new Set([-5, 5].flatMap((x) => [-5, 5].map((z) => `${Math.floor((u + x * 1.6 - X0) / CHUNK)}_${Math.floor((v + z * 1.6 - Z0) / CHUNK)}`))); for (const m of names) by.has(m) || by.set(m, []), by.get(m).push([at(q), at(q + 1)]); }
}
for (const [name, list] of by) {
  const f = `${dir}/${name}.bin`;
  if (!fs.existsSync(f)) continue;
  const [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, c = open(f), E = CHUNK * SC, rect = [[{ X: 0, Y: 0 }, { X: E, Y: 0 }, { X: E, Y: E }, { X: 0, Y: E }]];
  const bed = op(ctIntersection, offset(op(ctUnion, ribbons(list.map((l) => [toC(l, ox, oz), WIDE]))), 0.02, CLOSED), rect), fresh = [];
  if (!bed.length) continue;
  const box = bed.flat().reduce(([a, b, u, v], p) => [Math.min(a, p.X), Math.min(b, p.Y), Math.max(u, p.X), Math.max(v, p.Y)], [1e9, 1e9, -1e9, -1e9]);
  for (const l of GREEN) {
    const P = c.s[l + 'P'] || [], I = c.s[l + 'I'] || [], stay = { P: [], I: [] }, touch = [], to = new Map(), keep = (v) => { if (!to.has(v)) to.set(v, stay.P.push(P[v * 2], P[v * 2 + 1]) / 2 - 1); return to.get(v); };
    for (let k = 0; k < I.length; k += 3) {
      const t = [I[k], I[k + 1], I[k + 2]], T = orient(t.map((v) => ({ X: P[v * 2] * TO, Y: P[v * 2 + 1] * TO }))), xs = T.map((p) => p.X), zs = T.map((p) => p.Y);
      if (Math.max(...xs) < box[0] || Math.min(...xs) > box[2] || Math.max(...zs) < box[1] || Math.min(...zs) > box[3] || !op(ctIntersection, [T], bed).length) stay.I.push(...t.map(keep)); else touch.push(T);
    }
    if (!touch.length) continue;
    const all = op(ctUnion, touch);
    lay(c, LAYERS.indexOf(l), op(ctDifference, all, bed), stay), fresh.push(...op(ctIntersection, all, bed));
  }
  if (fresh.length) lay(c, LAYERS.indexOf('rock'), offset(op(ctUnion, fresh), 0.01, CLOSED), { P: [...(c.s.rockP || [])], I: [...(c.s.rockI || [])] });
  const near = (x, z) => list.some(([a, b]) => far(ox + x / Q, oz + z / Q, a, b) < WIDE + 0.3), rows = (a, what) => { if (!a) return a; const out = []; for (let k = 0; k < a.length; k += 4) near(a[k], a[k + 1]) ? sum[what]++ : out.push(...a.slice(k, k + 4)); return Int16Array.from(out); };
  (c.s.trees = rows(c.s.trees, 'trees')), write(f, c), sum.pieces++;
}
console.log(JSON.stringify(sum));
