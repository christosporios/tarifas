// Acceleration and deceleration lanes. OpenStreetMap has them on the fast roads, as one more lane from where a slip road comes in and up to where one leaves. But the middles of all the streets run into one
// point there, so the lanes of the two lay over each other before it: everybody let everybody go first, and at the way out of the airport both roads stood still (docs/airport.md). Here the last metres of a
// street that joins, and the first of one that leaves, are bent to where its own lanes go on, and the lines are painted again: between the two a nose with stripes, and wide short lines beside the extra lane.
//   node tools/merges.mjs        first of all, before motorway.mjs, which lays the asphalt under them (`bends`); may run again, and does nothing then
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { far, whole } from './halfup.mjs';
import { late } from './motorway.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';

const Q = 50, TAPER = 70, LEAST = 0.4, LEVEL = 0.25; // stored units per metre; metres: over how many they move over, what is not worth it, and how high a street is that has a bridge of its own
const LINE = 12, WIDE = 30, STRIPE = 40, HALF = 1.45; // cm: how wide lines are. metres: from the middle of an outer lane to the line at the edge
const NOSE = 220, CHEVRON = 3; // metres from where two roads part up to where their lines are looked at, and from one chevron to the next
const LONG = 700; // metres of an extra lane that get wide lines
/** The way out of the airport. Two slip roads of two lanes run into one of two: of each only one lane goes on, and it is the same one all the way. And a service road leaves the motorway and comes back 50 m further on: who drives by themselves does not take it. */
const ONE = [[18743, 3884]], SERVICE = [[18772, 3887], [18804, 3844]];
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, smooth = (t) => t * t * (3 - 2 * t);
const level = (e, s) => Math.abs(liftAt(e, Math.min(Math.max(s, 0), e.len))) <= LEVEL;

/** Where as many lanes come in as go on: [{ node, one: the street with all lanes, two: [left, right], joins, by: metres further to the right that the two have to be there }]. from: the first street of Attica. */
export function places(nav, from = 0) {
  const out = [];
  nav.nodes.forEach((N, node) => {
    if (!N || N.all.length !== 3 || !(N.all.some((e) => e.cls === 0) || ONE.some(([x, z]) => Math.hypot(N.x - x, N.z - z) < 3)) || N.all.some((e) => !e.one || e.i < from || e.cls > 4)) return;
    const come = N.all.filter((e) => e.b === node), go = N.all.filter((e) => e.a === node), joins = come.length === 2;
    if (!joins && go.length !== 2) return;
    const [one] = joins ? go : come, pair = joins ? come : go, [, , dx, dz] = nav.at(one, joins ? 0 : one.len);
    const off = (e, d) => nav.at(e, joins ? Math.max(0, e.len - d) : Math.min(e.len, d)), right = (e) => { const [x, z] = off(e, 40); return (z - N.z) * dx - (x - N.x) * dz; };
    const more = pair.reduce((n, e) => n + e.fwd.length, 0) - one.fwd.length; // one: the two share a lane
    if (more < 0 || more > 1 || pair.some((e) => e.fwd.length > one.fwd.length) || pair.some((e) => { const [, , u, v] = off(e, 30); return u * dx + v * dz < 0.7; })) return;
    const two = pair.sort((a, b) => right(a) - right(b));
    const by = two.map((e, r) => mean(e.fwd.map((o, q) => one.fwd[q + (r ? one.fwd.length - e.fwd.length : 0)] - o)));
    const high = two.some((e) => [0, 35, 70].some((d) => !level(e, joins ? e.len - d : d))) || !level(one, joins ? 0 : one.len);
    if (high && two.some((e, r) => e.fwd.some((o) => Math.abs(o + by[r]) > e.hw - 1))) return; // on a bridge there is no more room than it has
    out.push({ node, one, two, joins, by, high, own: !more });
  });
  return out;
}
/** The line of a street that begins and ends so many metres further to the right. */
export function bent(nav, e, start, end) {
  const room = start && end ? 0.48 : 0.92, long = Math.min(TAPER, e.len * room), at = new Set(e.cum.map((s) => +s.toFixed(2)));
  for (let d = 0; d < long; d += 6) start && at.add(+d.toFixed(2)), end && at.add(+(e.len - d).toFixed(2));
  return [...at].sort((a, b) => a - b).filter((s, k, l) => !k || s === l.at(-1) || s - l[k - 1] > 0.4).map((s) => {
    const [x, z, dx, dz] = nav.at(e, Math.min(s, e.len)), o = start * smooth(Math.max(0, 1 - s / long)) + end * smooth(Math.max(0, 1 - (e.len - s) / long));
    return [x - dz * o, z + dx * o];
  });
}
/** The way of whoever goes on from a street, or back from it: a place every metre, [x, z, dx, dz, half as wide as the street, how high, street]. */
export function onward(nav, e, far, back = false) {
  const out = [];
  for (let s = 0; out.length < far; s++) {
    if (s > e.len) {
      const [, , dx, dz] = nav.at(e, back ? 0 : e.len), next = nav.nodes[back ? e.a : e.b].all.filter((q) => q.one && q.cls < 5 && (back ? q.b === e.a : q.a === e.b)).map((q) => { const [, , u, v] = nav.at(q, back ? q.len : 0); return [u * dx + v * dz, q]; }).sort((a, b) => b[0] - a[0])[0];
      if (!next || next[0] < 0.7) break;
      (s -= e.len), (e = next[1]);
    }
    const at = back ? Math.max(0, e.len - s) : Math.min(s, e.len);
    out.push([...nav.at(e, at).slice(0, 4), e.hw, liftAt(e, at), e]);
  }
  return out;
}
/** The place of the other road just beside one. */
export const across = ([x, z, dx, dz], other) => other.map((r) => [r, Math.abs((r[0] - x) * dx + (r[1] - z) * dz)]).filter((r) => r[1] < 1.2).sort((a, b) => a[1] - b[1])[0]?.[0];
/** Metres between the asphalt of the two: of the left one and of the right one. */
export const edgeGap = ([x, z, dx, dz, hw], r) => (r[1] - z) * dx - (r[0] - x) * dz - hw - r[4];
export const GAP = 2.4; // from this on there is room for a drum between them
/** What has been bent already: [{ e, from, to }] in metres along it. graph: of Attica. */
export const bends = (nav, graph) => (graph.merged || []).map(([i, end]) => { const e = nav.edges[i + nav.edges.length - graph.edges.length]; return end ? { e, from: Math.max(0, e.len - TAPER - 5), to: e.len } : { e, from: 0, to: Math.min(e.len, TAPER + 5) }; });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), file = inPublic('attica/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), from = nav.edges.length - graph.edges.length;
  if (graph.merged) console.log('done before'), process.exit();
  for (const e of late(nav, from)) e.cls = 0; // motorway.mjs says so in the map
  const by2 = (l, N) => l.some(([x, z]) => Math.hypot(N.x - x, N.z - z) < 3), tamed = [];
  nav.nodes.forEach((N, n) => {
    if (!N) return;
    if (by2(ONE, N)) for (const e of N.all) if (e.b === n && e.fwd.length === 2) (graph.edges[e.i - from][8] = e.lanes = 1), (e.fwd = [mean(e.fwd)]), tamed.push(e.i);
    if (by2(SERVICE, N)) for (const e of N.all) if (e.cls === 4) (graph.edges[e.i - from][7] = 0), tamed.push(e.i);
  });
  const all = places(nav, from), move = new Map(), was = [], ink = [], sum = { joins: 0, leaves: 0, gone: 0, painted: 0, pieces: 0 };
  for (const { one, two, joins, by } of all) {
    sum[joins ? 'joins' : 'leaves']++;
    two.forEach((e, k) => { const m = move.get(e) || [0, 0]; (m[joins ? 1 : 0] = by[k]), move.set(e, m); });
  }
  for (const [e, [a, b]] of move) { // the lines as they were go, and the street gets its new one
    const old = { ...e, pts: e.pts, cum: e.cum };
    if (!all.some((p) => p.high && p.two.includes(e))) was.push(...(a ? [{ e: old, from: 0, to: TAPER }] : []), ...(b ? [{ e: old, from: e.len - TAPER, to: e.len }] : []));
    const pts = bent(nav, e, a, b);
    graph.edges[e.i - from][9] = pts.flatMap((p) => p.map((v) => Math.round(v * 10)));
    (e.pts = pts), (e.cum = [0]);
    for (let k = 1; k < pts.length; k++) e.cum.push(e.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    e.len = e.cum.at(-1);
  }
  const spot = (e, s, o) => { const [x, z, dx, dz] = nav.at(e, Math.min(Math.max(s, 0), e.len)); return [x - dz * o, z + dx * o]; };
  const put = (a, b, wide) => ink.push([a, b, wide]), edge = (e, side) => (side > 0 ? e.fwd.at(-1) + HALF : e.fwd[0] - HALF);
  const clears = []; // [a, b, metres beside it]: no old line stays there
  for (const { e, from: f, to } of was) for (let k = 1; k < e.pts.length; k++) if (e.cum[k] > f && e.cum[k - 1] < to) clears.push([...[Math.max(f, e.cum[k - 1]), Math.min(to, e.cum[k])].map((d) => { const t = (d - e.cum[k - 1]) / (e.cum[k] - e.cum[k - 1] || 1); return [0, 1].map((a) => e.pts[k - 1][a] + (e.pts[k][a] - e.pts[k - 1][a]) * t); }), e.hw + 0.4]); // no more of a long straight piece than what is bent
  const painted = new Set();
  for (const { one, two, joins, own } of all.filter((p) => !p.high)) {
    const [L, R] = two, along = (e, d) => (joins ? e.len - d : d), long = (e) => Math.min(TAPER, e.len * (move.get(e).every(Boolean) ? 0.48 : 0.92));
    for (const e of two) {
      const n = long(e);
      // the outer edge, the lanes, and the inner edge: of the right one only where it is a street by itself
      for (let d = 0; d < n; d += 4) {
        const u = along(e, d), v = along(e, Math.min(n, d + 4)), outer = e === L ? -1 : 1;
        put(spot(e, u, edge(e, outer)), spot(e, v, edge(e, outer)), LINE);
        const p = spot(e, u, edge(e, -outer)), o = e === L ? R : L, q = nav.nearest(...p, 30, (x) => x === o);
        const apart = q ? (() => { const [x, z, dx, dz] = nav.at(o, q.s), w = (p[1] - z) * dx - (p[0] - x) * dz; return e === L ? edge(o, -1) - w : w - edge(o, 1); })() : 9;
        if (apart > 0.25 || (e === L && d < 8)) put(p, spot(e, v, edge(e, -outer)), LINE);
      }
      for (let d = 1; d + 3 < n; d += 7.5) for (let k = 1; k < e.fwd.length; k++) { const o = (e.fwd[k - 1] + e.fwd[k]) / 2; put(spot(e, along(e, d), o), spot(e, along(e, d + 3), o), LINE); }
    }
    // the nose: chevrons that point at whoever comes, from where the two lines part to where the drum stands (motorway-signs.mjs)
    const left = onward(nav, L, NOSE, joins), right = onward(nav, R, NOSE, joins), off = ([x, z, dx, dz], o) => [x - dz * o, z + dx * o];
    for (let d = 2, beside = null; d < left.length; d += CHEVRON) {
      const p = left[d], q = across(p, right);
      if (!q || Math.abs(p[5]) > LEVEL || Math.abs(q[5]) > LEVEL) { beside = null; continue; }
      const a = off(p, edge(p[6], 1)), b = off(q, edge(q[6], -1)), gap = (b[1] - a[1]) * p[2] - (b[0] - a[0]) * p[3];
      if (gap > 0.9 && beside) { const mid = [(beside[0][0] + beside[1][0]) / 2, (beside[0][1] + beside[1][1]) / 2]; put(mid, a, STRIPE), put(mid, b, STRIPE); }
      if (edgeGap(p, q) > GAP) break;
      beside = [a, b];
    }
    // beside the extra lane
    const o = edge(L, 1) - L.fwd.at(-1) + one.fwd[L.fwd.length - 1], n = Math.min(one.len, LONG), key = `${one.i} ${o.toFixed(1)}`;
    if (!own || painted.has(key)) continue;
    painted.add(key);
    for (let d = 2; d + 2 < n; d += 4) { const s = joins ? d : one.len - d, t = joins ? d + 2 : one.len - d - 2; if (level(one, s)) put(spot(one, s, o), spot(one, t, o), WIDE); }
    for (let d = 0; d < n; d += 6) clears.push([spot(one, joins ? d : one.len - d, o), spot(one, joins ? Math.min(n, d + 6) : one.len - Math.min(n, d + 6), o), 0.5]);
  }
  // ---- the pieces
  const at = ([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, mine = Map.groupBy(ink, ([a, b]) => at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])), names = new Set(mine.keys());
  for (const [a, b] of clears) names.add(at(a)), names.add(at(b));
  for (const name of names) {
    const f = inPublic(`attica/c/${name}.bin`);
    if (!fs.existsSync(f)) continue;
    const c = open(f), [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, M = c.s.mark || [], out = [];
    const here = clears.filter(([a, b]) => Math.max(a[0], b[0]) > ox - 12 && Math.min(a[0], b[0]) < ox + CHUNK + 12 && Math.max(a[1], b[1]) > oz - 12 && Math.min(a[1], b[1]) < oz + CHUNK + 12);
    for (let k = 0; k < M.length; k += 6) {
      const x = ox + (M[k] + M[k + 2]) / 2 / Q, z = oz + (M[k + 1] + M[k + 3]) / 2 / Q;
      if (here.some(([a, b, m]) => far(x, z, a, b) < m)) sum.gone++; else out.push(...M.slice(k, k + 6));
    }
    for (const [a, b, wide] of mine.get(name) || []) out.push(...[a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((v) => Math.round(v * Q)), wide, 0), sum.painted++;
    (c.s.mark = Int16Array.from(out)), write(f, c), sum.pieces++;
  }
  console.log('tamed', tamed.join());
  (graph.merged = [...move].flatMap(([e, by]) => by.flatMap((v, end) => (v ? [[e.i - from, end]] : [])))), fs.writeFileSync(file, JSON.stringify(graph));
  console.log(JSON.stringify(sum));
}
