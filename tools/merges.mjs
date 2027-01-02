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
const FAR = 220, RATE = 0.065; // metres along which two roads that part are looked at, and how much further from each other they are after each metre, as on the photographs from the air
const MOST = 9, STEER = 0.13; // metres: how far a slip road is moved over at most, and how much of it in each metre. Without this 47 of them ran in loops of up to 110 m, where the other road turns away or passes beneath (2 Jan 2027)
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
  // the lanes lie in the middle of each of them: the map had moved them over within the asphalt, by up to 1.7 m, so that they went on from one street into the next. Here the street itself does that
  for (const e of nav.edges) if (e?.i >= from && e.one && e.cls === 0 && e.main) {
    const row = graph.edges[e.i - from];
    row.length = Math.min(row.length, 14), (row[11] = 0), (e.laid = undefined), (e.kerbside = e.kerbleft = 0), nav.lanesOf(e);
  }
  const all = places(nav, from), move = new Map(), was = [], sum = { joins: 0, leaves: 0, gone: 0, pieces: 0 }, lifted = [];
  for (const { one, two, joins, by } of all) {
    sum[joins ? 'joins' : 'leaves']++;
    two.forEach((e, k) => { const m = move.get(e) || [0, 0]; (m[joins ? 1 : 0] = by[k]), move.set(e, m); });
  }
  // where a lane on the right begins or ends with no slip road there, the others go straight on
  nav.nodes.forEach((N, n) => {
    const arms = (N?.all || []).filter((e) => e.cls < 6);
    if (arms.length !== 2 || arms.some((e) => !e.one || e.i < from || e.cls > 0)) return;
    const a = arms.find((e) => e.b === n), b = arms.find((e) => e.a === n), more = a && b ? b.fwd.length - a.fwd.length : 0;
    if (!more || Math.abs(more) > 2) return;
    const e = more > 0 ? a : b, o = more > 0 ? b : a, m = move.get(e) || [0, 0];
    (m[more > 0 ? 1 : 0] = o.fwd[0] - e.fwd[0]), move.set(e, m), sum.aligned = (sum.aligned || 0) + 1;
  });
  const relay = (e, pts) => {
    graph.edges[e.i - from][9] = pts.flatMap((p) => p.map((v) => Math.round(v * 10)));
    (e.pts = pts), (e.cum = [0]);
    for (let k = 1; k < pts.length; k++) e.cum.push(e.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    e.len = e.cum.at(-1);
  };
  for (const [e, [a, b]] of move) { // the lines as they were go, and the street gets its new one
    const old = { ...e, pts: e.pts, cum: e.cum };
    if (e.up) lifted.push([e.i - from, { pts: e.pts.map((p) => [...p]), cum: [...e.cum], len: e.len, up: e.up }]);
    was.push(...(a ? [{ e: old, from: 0, to: TAPER }] : []), ...(b ? [{ e: old, from: e.len - TAPER, to: e.len }] : []));
    relay(e, bent(nav, e, a, b));
  }
  // and then the smaller of two leaves the other one as slowly as a real slip road does, and never comes back to it: a field of chevrons lies between them as long as that takes
  for (const { one, two, joins, own } of all) {
    const [S, J] = two[1].fwd.length > two[0].fwd.length ? [two[1], two[0]] : two, side = J === two[1] ? 1 : -1, main = onward(nav, S, FAR, joins), whole = S.hw + J.hw - 0.6, [quick, rest] = own ? [22, 12] : [70, 60], n = Math.min(J.len, FAR);
    if (J.len < 30 || nav.nodes[joins ? J.a : J.b].all.filter((o) => o.cls < 6).length > 3) continue;
    const at = (d) => nav.at(J, joins ? J.len - d : d), sep = (d) => { const p = at(d), q = across(p, main); return q ? ((p[1] - q[1]) * q[2] - (p[0] - q[0]) * q[3]) * side : null; }, first = sep(0) ?? 0, by = [];
    for (let d = 0; d <= n; d += 4) {
      const v = sep(d), fade = Math.min(1, (J.len - d) / 45);
      if (v === null || v < Math.min(0, first) - 1) break; // it ends, or they cross
      const want = first + (whole - first) * smooth(Math.min(1, d / quick)) + RATE * Math.max(0, d - rest);
      if (v > whole + 4.6 && d > quick) break;
      by.push(Math.min(MOST, Math.max(0, want - v)) * smooth(Math.max(0, fade)) * Math.min(1, d / 6));
    }
    by.push(0);
    for (let k = 1; k < by.length; k++) by[k] = Math.min(by[k], by[k - 1] + STEER * 4);
    for (let k = by.length - 2; k >= 0; k--) by[k] = Math.min(by[k], by[k + 1] + STEER * 4);
    if (by.length < 4 || Math.max(...by) < 0.15) continue;
    const even = by.map((_, k) => { let sum = 0, all = 0; for (let q = -4; q <= 4; q++) { const w = 5 - Math.abs(q); if (k + q >= 0) (sum += (by[k + q] || 0) * w), (all += w); } return k ? sum / all : 0; }), off = (d) => { const t = d / 4, k = Math.floor(t); return (even[k] || 0) + ((even[k + 1] || 0) - (even[k] || 0)) * (t - k); };
    const marks = new Set(J.cum.map((v) => +(joins ? J.len - v : v).toFixed(2)));
    for (let d = 0; d < Math.min(J.len - 1, even.length * 4 + 16); d += 6) marks.add(d);
    const list = [...marks].sort((a, b) => a - b).filter((d, k, l) => !k || d >= J.len - 0.02 || d - l[k - 1] > 0.4).map((d) => { const [x, z, dx, dz] = at(Math.min(d, J.len)), o = off(d) * side; return [x - dz * o, z + dx * o]; });
    if (J.up && !lifted.some(([i]) => i === J.i - from)) lifted.push([J.i - from, { pts: J.pts.map((p) => [...p]), cum: [...J.cum], len: J.len, up: J.up }]);
    const before = J.len;
    relay(J, joins ? list.reverse() : list), sum.apart = (sum.apart || 0) + 1;
    if (J.len > before * 1.1 + 2) throw new Error(`slip road ${J.i} became ${J.len.toFixed()} m instead of ${before.toFixed()}`);
  }
  const clears = []; // [a, b, metres beside it]: no old line stays there
  for (const { e, from: f, to } of was) for (let k = 1; k < e.pts.length; k++) if (e.cum[k] > f && e.cum[k - 1] < to) clears.push([...[Math.max(f, e.cum[k - 1]), Math.min(to, e.cum[k])].map((d) => { const t = (d - e.cum[k - 1]) / (e.cum[k] - e.cum[k - 1] || 1); return [0, 1].map((a) => e.pts[k - 1][a] + (e.pts[k][a] - e.pts[k - 1][a]) * t); }), e.hw + 0.4]); // no more of a long straight piece than what is bent
  // ---- the pieces
  const at = ([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, names = new Set();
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
    (c.s.mark = Int16Array.from(out)), write(f, c), sum.pieces++;
  }
  console.log('tamed', tamed.join());
  fs.writeFileSync(`${file}.bent`, JSON.stringify(lifted)), (graph.merged = [...move].flatMap(([e, by]) => by.flatMap((v, end) => (v ? [[e.i - from, end]] : [])))), fs.writeFileSync(file, JSON.stringify(graph));
  console.log(JSON.stringify(sum));
}
