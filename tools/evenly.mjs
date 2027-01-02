// How steep the big roads round Athens are. bridges.mjs lifts a street only where it crosses another one and lets it down as fast as in the middle of the city: on Αττική Οδός at 90 km/h that was a jump, 15 to 20 % up and down again, and the
// roundabout at Κηφισίας came down to the ground and went up again in its own round. Here the same crossings stay, but what leads up to them is as long as it has to be: a motorway climbs 5.5 in a hundred at most and its slip roads 8, without a kink.
//   node tools/evenly.mjs [--look]        on the map of the part as build-map.mjs leaves it (public/attica), before merges.mjs. --look: says what it would do
//   graph.json   how high the streets are (`lifts`)
//   c/*.bin      the pieces they run through
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLEAR, STEP } from './bridges.mjs';
import { Hash } from './geo.mjs';
import { places as junctions } from './merges.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { ground, inPublic, RAILS, whole } from './whole.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const MAIN = 0.055, SLIP = 0.08, OTHER = 0.095; // how steep: a motorway, what leads on and off it, and the streets that cross it
const ROUND = { main: 1500, slip: 500, other: 260 }; // metres: of the circle that a crest or a dip follows
const APART = 2.5, SAME = 0.5, LAP = 0.5, SEEN = 0.1; // metres: from this on one road is over the other; two that lie side by side are as high as each other; how far they have to overlap for that; and what nobody sees
const BOOTH = 70; // metres round a booth that stay as they are
const JOIN = +(process.env.JOIN || 75); // and round a place where lanes join or part
const BUMP = 0.5, BESIDE = 30; // metres up or down that are none yet
const ROUNDS = +(process.env.ROUNDS || 2000);

/** { e -> heights above the ground } of the streets that change. */
export function evenly(nav, H, from, tracks = [], booths = [], parts = []) {
  const mine = new Set(nav.edges.filter((e) => e.i >= from && (e.up || e.cls === 0)));
  for (const e of [...mine]) for (const n of [e.a, e.b]) for (const o of nav.nodes[n].all) if (o.i >= from && o.cls < 4 && o.len > 15) mine.add(o);
  const Y = [], G = [], free = [], at = new Map(), of = new Map(), pos = [], add = (x, z, y) => { Y.push(y), G.push(H(x, z)), free.push(1), pos.push([x, z]); return Y.length - 1; };
  const node = (n, e, s) => { if (!at.has(n)) { const [x, z] = nav.at(e, s); at.set(n, add(x, z, H(x, z) + liftAt(e, s))); } return at.get(n); };
  for (const e of mine) {
    const n = Math.max(1, Math.round(e.len / STEP)), ids = [node(e.a, e, 0)];
    for (let k = 1; k < n; k++) { const s = (k / n) * e.len, [x, z] = nav.at(e, s); ids.push(add(x, z, H(x, z) + liftAt(e, s))); }
    ids.push(node(e.b, e, e.len)), of.set(e, { ids, step: e.len / n });
  }
  for (const [n, i] of at) if (nav.nodes[n].all.some((e) => !mine.has(e))) free[i] = 0;
  // a toll station opens up on the ground (plazas.mjs)
  for (const [x, z] of booths) for (const [i, p] of pos.entries()) if (Math.abs(Y[i] - G[i]) < 0.02 && Math.hypot(p[0] - x, p[1] - z) < BOOTH) free[i] = 0;
  // and where lanes join or part the two roads lie side by side on the ground (merges.mjs)
  for (const [x, z] of parts) for (const [i, p] of pos.entries()) if (Math.abs(Y[i] - G[i]) < 0.02 && Math.hypot(p[0] - x, p[1] - z) < JOIN) free[i] = 0;
  const was = Y.slice(), sort = (e) => (e.cls > 0 ? 'other' : e.hw > 3.5 && nav.names[e.name]?.[0] ? 'main' : 'slip'), most = { main: MAIN, slip: SLIP, other: OTHER };
  // ---- what has to hold
  const slopes = [], bends = [], over = [], same = [];
  for (const [e, { ids, step }] of of) for (let k = 1; k < ids.length; k++) {
    const g = most[sort(e)];
    slopes.push([ids[k - 1], ids[k], step * (e.cls ? Math.max(g, Math.abs(G[ids[k]] - G[ids[k - 1]]) / step) : g)]);
    if (k > 1) bends.push([ids[k - 2], ids[k - 1], ids[k], step, step, step / ROUND[sort(e)]]);
  }
  for (const [n, i] of at) { // and over the junctions, where a road goes straight on
    const all = nav.nodes[n].all.filter((e) => of.has(e));
    for (const e of all) for (const o of all) {
      if (e === o || e.b !== n || (o.a !== n && !(o.b === n && !o.one && e.i < o.i))) continue;
      const a = nav.at(e, e.len), b = nav.at(o, o.a === n ? 0 : o.len), way = o.a === n ? 1 : -1;
      if ((a[2] * b[2] + a[3] * b[3]) * way < 0.8) continue;
      const p = of.get(e), q = of.get(o), u = p.step, v = q.step, r = Math.min(ROUND[sort(e)], ROUND[sort(o)]);
      bends.push([p.ids.at(-2), i, way > 0 ? q.ids[1] : q.ids.at(-2), u, v, Math.max(STEP, (u + v) / 2) / r]);
    }
  }
  const hash = new Hash(50);
  for (const e of nav.edges) if (e.cls < 6 || e.up) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [e, k]); }
  /** A place on a street as a mix of two points, or as a height that stays. */
  const spot = (e, s) => { const o = of.get(e); if (!o) { const [x, z] = nav.at(e, s); return { y: H(x, z) + liftAt(e, s) }; } const t = Math.min(s / o.step, o.ids.length - 1 - 1e-6), k = Math.floor(t); return t - k < 0.1 ? { i: o.ids[k], j: o.ids[k], t: 0 } : t - k > 0.9 ? { i: o.ids[k + 1], j: o.ids[k + 1], t: 0 } : { i: o.ids[k], j: o.ids[k + 1], t: t - k }; };
  const high = (p, L = Y) => (p.i === undefined ? p.y : L[p.i] * (1 - p.t) + L[p.j] * p.t);
  const seen = new Set();
  for (const e of mine) for (let k = 1; k < e.pts.length; k++) {
    const [a, b] = [e.pts[k - 1], e.pts[k]];
    for (const [f, m] of hash.query(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]))) {
      if (f === e || (mine.has(f) && f.i < e.i)) continue;
      const [c, d] = [f.pts[m - 1], f.pts[m]], rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], X = rx * sz - rz * sx, t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / X, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / X;
      if (!(t >= 0 && t < 1 && u >= 0 && u < 1)) continue;
      const s = e.cum[k - 1] + t * (e.cum[k] - e.cum[k - 1]), q = f.cum[m - 1] + u * (f.cum[m] - f.cum[m - 1]), by = liftAt(e, s) - liftAt(f, q);
      if (Math.abs(by) < APART) continue;
      // all across the width of the other one
      const sin = Math.max(0.35, Math.abs(X) / (Math.hypot(rx, rz) * Math.hypot(sx, sz)));
      for (const way of [-1, 0, 1]) { const S = s + (way * f.hw) / sin; if (S < 0 || S > e.len) continue; const [x, z] = nav.at(e, S), [far, Q] = onStreet(f, x, z); if (far > f.hw + 1) continue; over.push(by > 0 ? [spot(e, S), spot(f, Q), Math.min(CLEAR, by)] : [spot(f, Q), spot(e, S), Math.min(CLEAR, -by)]); }
    }
  }
  for (const line of tracks) for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]];
    for (const [f, m] of hash.query(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]))) {
      if (!mine.has(f)) continue;
      const [c, d] = [f.pts[m - 1], f.pts[m]], rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], X = rx * sz - rz * sx, t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / X, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / X;
      if (!(t >= 0 && t < 1 && u >= 0 && u < 1)) continue;
      const q = f.cum[m - 1] + u * (f.cum[m] - f.cum[m - 1]), by = liftAt(f, q);
      if (Math.abs(by) < APART) continue;
      for (const way of [-3, 0, 3]) { const Q = Math.min(Math.max(q + way, 0), f.len), [x, z] = nav.at(f, Q), rail = { y: H(x, z) }; over.push(by > 0 ? [spot(f, Q), rail, Math.min(CLEAR, by)] : [rail, spot(f, Q), Math.min(CLEAR, -by)]); }
    }
  }
  // two that lie on top of each other at the edge: a slip road and what it leaves
  for (const [e, { ids, step }] of of) ids.forEach((id, k) => {
    const s = k * step, [x, z] = nav.at(e, s), R = e.hw + 9, best = new Set();
    for (const [f] of hash.query(x - R, z - R, x + R, z + R)) {
      if (f === e || best.has(f)) continue;
      best.add(f);
      const [far, q] = onStreet(f, x, z);
      if (far > e.hw + f.hw - LAP) continue;
      const me = { i: id, j: id, t: 0 }, other = spot(f, q), by = high(me) - high(other), key = [id, other.i ?? `${f.i} ${Math.round(q)}`].sort().join(' ');
      if (seen.has(key)) continue;
      seen.add(key);
      if (Math.abs(by) < SAME) same.push([me, other]);
      else if (Math.abs(by) > APART) over.push(by > 0 ? [me, other, Math.min(CLEAR, by)] : [other, me, Math.min(CLEAR, -by)]);
    }
  });
  // ---- round after round, each of them as far as it has to be and no further
  const push = (p, v) => { if (p.i === undefined) return; p.i === p.j ? (Y[p.i] += v * free[p.i]) : ((Y[p.i] += v * free[p.i] * (1 - p.t)), (Y[p.j] += v * free[p.j] * p.t)); }, heavy = (p) => (p.i === undefined ? 0 : p.i === p.j ? free[p.i] : free[p.i] * (1 - p.t) ** 2 + free[p.j] * p.t ** 2);
  for (let n = 0; n < ROUNDS; n++) {
    // the ground has small bumps, and over each of them the road would be a low dam with walls: what is so little stays on the ground from now on, and the rest fits itself to that
    // Not right beside a ramp, which needs the room to come down
    if (n === ROUNDS * 0.5 || n === ROUNDS * 0.7 || n === ROUNDS * 0.85) {
      const small = Y.map((y, i) => Math.abs(y - G[i]) < BUMP), down = [];
      for (const { ids, step } of of.values()) { const m = Math.ceil(BESIDE / step); ids.forEach((i, k) => { if (free[i] && ids.slice(Math.max(0, k - m), k + m + 1).every((o) => small[o])) down.push(i); }); }
      for (const i of down) (Y[i] = G[i]), (free[i] = 0);
    }
    const back = n % 2;
    for (let q = 0; q < slopes.length; q++) {
      const [a, b, by] = slopes[back ? slopes.length - 1 - q : q], d = Y[b] - Y[a], w = free[a] + free[b];
      if (Math.abs(d) <= by || !w) continue;
      const v = ((Math.abs(d) - by) * Math.sign(d)) / w;
      (Y[a] += v * free[a]), (Y[b] -= v * free[b]);
    }
    for (let q = 0; q < bends.length; q++) {
      const [a, b, c, u, v, by] = bends[back ? bends.length - 1 - q : q], f = 1 / u, g = 1 / v, h = f + g, d = (Y[a] - Y[b]) * f + (Y[c] - Y[b]) * g, w = free[a] * f * f + free[b] * h * h + free[c] * g * g;
      if (Math.abs(d) <= by || !w) continue;
      const t = ((Math.abs(d) - by) * Math.sign(d)) / w;
      (Y[a] -= t * f * free[a]), (Y[b] += t * h * free[b]), (Y[c] -= t * g * free[c]);
    }
    for (const [p, q] of same) { const d = high(p) - high(q), w = heavy(p) + heavy(q); if (w > 0.1 && Math.abs(d) > 0.05) { const v = d / w; push(p, -v), push(q, v); } }
    for (const [p, q, by] of over) { const d = by - (high(p) - high(q)), w = heavy(p) + heavy(q); if (w > 0.1 && d > 0) { const v = d / w; push(p, v), push(q, -v); } }
  }
  const out = new Map();
  for (const [e, { ids }] of of) {
    if (!ids.some((i) => Math.abs(Y[i] - was[i]) > SEEN)) continue;
    const up = ids.map((i) => { const v = Math.round((Y[i] - G[i]) * 100) / 100; return Math.abs(v) < 0.12 ? 0 : v; });
    out.set(e, up);
  }
  const worst = (L) => { const all = { main: [], slip: [], other: [] }; for (const [e, { ids, step }] of of) for (let k = 2; k < ids.length; k++) all[sort(e)].push(Math.abs(L[ids[k]] - L[ids[k - 2]]) / (2 * step)); return Object.fromEntries(Object.entries(all).map(([k, l]) => [k, [0.1, 0.12, 0.15].map((v) => l.filter((x) => x > v).length * STEP).concat(+Math.max(0, ...l.sort((a, b) => b - a).slice(0, 1)).toFixed(3))])); };
  return { out, sum: { streets: out.size, points: Y.length, slopes: slopes.length, over: over.length, same: same.length, 'metres over 10, 12 and 15 %, and the worst, before': worst(was), after: worst(Y), 'too low': over.filter(([p, q, by]) => high(p) - high(q) < by - 0.25).map(([p, q, by]) => [+(high(p) - high(q) - by).toFixed(1), ...(pos[p.i ?? q.i] || []).map(Math.round)]).sort((a, b) => a[0] - b[0]).slice(0, 12), 'not level': same.filter(([p, q]) => Math.abs(high(p) - high(q)) > 0.3).length } };
}

/** One of several that work on the pieces at the same time. */
async function pieces(nav, H, now, [k, n]) {
  for (const [i, had] of now) if (had) nav.edges[i].had = had;
  const changed = nav.edges.filter((e) => now.has(e.i)), patch = patcher(nav, H, (e) => now.has(e.i)), gone = {};
  let count = 0;
  for (const name of [...piecesOf(nav, changed)].filter((_, q) => q % n === k)) {
    const f = inPublic(`attica/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f);
    if (!r) continue;
    write(f, r.c), count++;
    for (const [what, m] of Object.entries(r.gone)) gone[what] = (gone[what] || 0) + m;
  }
  console.log(count, 'pieces', JSON.stringify(gone));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), H = ground(), file = inPublic('attica/graph.json'), said = JSON.parse(fs.readFileSync(file, 'utf8')), from = nav.edges.length - said.edges.length;
  const part = process.argv[2] === '--part' && process.argv[3].split('/').map(Number);
  if (part) await pieces(nav, H, new Map(JSON.parse(fs.readFileSync(process.argv[4], 'utf8'))), part), process.exit();
  if (said.even) console.log('done before'), process.exit();
  const tracks = RAILS.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')).tracks || []).map((t) => { const out = []; let x = 0, z = 0; for (let k = 0; k < t.length; k += 2) (x += t[k]), (z += t[k + 1]), out.push([x / 10, z / 10]); return out; });
  const { out, sum } = evenly(nav, H, from, tracks, JSON.parse(fs.readFileSync(new URL('./attica-ways.json', import.meta.url), 'utf8')).booths, junctions(nav, from).filter((p) => !p.high).map(({ node }) => [nav.nodes[node].x, nav.nodes[node].z]));
  console.log(JSON.stringify(sum));
  if (process.argv.includes('--look')) process.exit();
  const now = new Map();
  for (const [e, up] of out) {
    const flat = up.every((v) => !v);
    if (flat && !e.up) continue;
    now.set(e.i, e.up || 0), (e.up = up);
    said.lifts = said.lifts.filter(([i]) => i !== e.i);
    said.lifts.push([e.i, up.map((v) => Math.round(v * 100))]);
  }
  said.lifts.sort((a, b) => a[0] - b[0]), (said.even = 1);
  fs.writeFileSync(file, JSON.stringify(said));
  const list = `${file}.changed`, TOGETHER = 3;
  fs.writeFileSync(list, JSON.stringify([...now]));
  await Promise.all(Array.from({ length: TOGETHER }, (_, k) => new Promise((done, failed) => fork(fileURLToPath(import.meta.url), ['--part', `${k}/${TOGETHER}`, list]).on('exit', (code) => (code ? failed(new Error(`part ${k}`)) : done())))));
  fs.rmSync(list);
  console.log(now.size, 'streets');
}
