// Bridges of fast roads without a bump. bridges.mjs lifts a road over each street that it crosses and lets it down again at once, also where the next bridge is 60 m further on, so that at 90 km/h the ring roads threw the cab up and let it fall
// (a player, 31 Dec 2026). This makes their ramps longer and round, and fills the dip between two bridges, in the map as it is. Bridges only get higher by it and cuttings only deeper, so there is still room for whoever passes under them:
//   CITY_ID=thessaloniki node tools/rounds.mjs [--dry]     after build-map.mjs, or whatever else changes how high streets are; then dividers, avenues, rehang and pieces. Once only: a second time it would go on from what it has made
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { CLEAR, STEP } from './bridges.mjs';
import { readHeights } from './gentle.mjs';
import { CENTRE, makeHeight } from './geo.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { bores } from './tunnels.mjs';
import { inPublic, whole } from './whole.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

/** The roads that this is for. */
export const FAST = { thessaloniki: /^(Εσωτερική )?Περιφερειακή Οδός Θεσσαλονίκης$/, patra: /^(Περιμετρική Οδός Πατρών|Σήραγγα .*|Γέφυρα (Χαράδρου|Μειλίχου|Γ5))$/ }[CITY.id];
const G = 9.81, V = 25; // m/s²; metres a second: 90 km/h
const NEAR = 110; // metres from a bridge or a cutting that this is for: elsewhere the road lies on the ground, as it is
const LEFT = 0.3; // metres up or down: from there on a road has left the ground
const HIGH = 3; // metres: a road that is so far up or down is so for a reason, and never comes nearer to the ground
const LEVEL = 1; // metres: two roads that are no further apart than that are on the same level
const ACROSS = 1.6; // metres: and from there on one passes over the other
const LEAVES = 90; // metres of a slip road that go along
const STIFF = 3000, SLIP = 300; // how much more it counts that a road bends than that it is not where it was: the fast ones, and what leaves them
const TIE = 30; // and that two whose asphalt overlaps are as high as each other
const ON = Math.cos(0.7); // of the angle at which a road still goes on, and does not turn off
const SWEEPS = 6000, STILL = 1e-5;
const NOTHING = 0.03; // metres

/** Every street as points about STEP metres apart: those that `up` in graph.json has. The ends belong to all that meet there. */
function network(nav, H) {
  const pts = [], next = [], of = new Map(), at = new Map(), cells = new Map(), edges = nav.edges.filter((e) => !e.none && e.cls < 6 || e.up);
  const point = (e, s) => { const [x, z] = nav.at(e, s), p = { i: pts.length, x, z, up: liftAt(e, s), H: H(x, z), on: [] }; next.push([]); pts.push(p); return p.i; };
  for (const e of edges) {
    const n = Math.max(1, e.up ? e.up.length - 1 : Math.round(e.len / STEP)), ids = [];
    for (let k = 0; k <= n; k++) {
      const node = k === 0 ? e.a : k === n ? e.b : null, s = (k / n) * e.len;
      let id = node !== null && at.get(node);
      if (id === false || id === undefined || id === null) (id = point(e, s)), node !== null && at.set(node, id);
      pts[id].on.push([e, s]);
      if (k) next[ids[k - 1]].push([id, e.len / n, e]), next[id].push([ids[k - 1], e.len / n, e]);
      ids.push(id);
    }
    of.set(e, ids);
  }
  const key = (x, z) => Math.floor(x / 30) * 100003 + Math.floor(z / 30);
  for (const p of pts) { const k = key(p.x, p.z); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); }
  const around = (p) => [-30, 0, 30].flatMap((a) => [-30, 0, 30].flatMap((b) => cells.get(key(p.x + a, p.z + b)) || []));
  return { pts, next, of, around };
}
/** Metres along the streets to every point within `far` of these. goes(street): which ones count. */
function reach(net, from, far, goes = () => true) {
  const d = new Map(from.map((i) => [i, 0])), buckets = [from.slice()];
  for (let b = 0; b < buckets.length; b++) for (const i of buckets[b] || []) {
    if (Math.floor(d.get(i)) !== b) continue;
    for (const [j, l, e] of net.next[i]) { const c = d.get(i) + l; if (goes(e) && c < far && c < (d.get(j) ?? Infinity)) d.set(j, c), (buckets[Math.floor(c)] ??= []).push(j); }
  }
  return d;
}
/** The points of other streets whose asphalt lies over that of this one, on the same level. */
function alongside(net, i, was) {
  const p = net.pts[i], found = new Map();
  for (const o of net.around(p)) {
    if (o.i === i || Math.abs(was[o.i] - was[i]) > LEVEL || o.on.some(([e]) => p.on.some(([f]) => f === e))) continue;
    for (const [e] of o.on) for (const [f] of p.on) { const d = Math.hypot(o.x - p.x, o.z - p.z), room = e.hw + f.hw - 0.3; if (d < room + STEP && onStreet(e, p.x, p.z)[0] < room && !(found.get(e)?.[0] <= d)) found.set(e, [d, o.i]); }
  }
  return [...found.values()].map(([, j]) => j);
}
/** How high the streets are after this: street -> metres above the ground, as `up` has it. The road becomes like a thin strip of steel: it lies as near to where it was as it can without a sharp bend. */
export function round(nav, H, fast = FAST) {
  const ours = (e) => e.cls === 0 && fast.test(nav.names[e.name]?.[0] || ''), slips = (e) => e.cls <= 1 || !!e.up, net = network(nav, H), { pts } = net, was = pts.map((p) => p.up);
  const mine = new Set([...net.of].filter(([e]) => ours(e)).flatMap(([, ids]) => ids)), core = reach(net, [...mine].filter((i) => Math.abs(was[i]) > LEFT), NEAR, ours);
  const ends = (i) => net.next[i].length === 1, still = (i) => pts[i].on.some(([e]) => !ours(e) && !slips(e)); // where a street of the quarter meets it everything stays
  const free = new Set([...core.keys(), ...reach(net, [...core.keys()], LEAVES, (e) => !ours(e) && slips(e)).keys()].filter((i) => !still(i) && !ends(i)));
  const least = was.map((v) => (v >= HIGH ? v : v < -0.02 ? -Infinity : 0)), most = was.map((v) => (v <= -HIGH ? v : v > 0.02 ? Infinity : v < -0.02 ? 0 : Infinity));
  for (const i of free) for (const o of net.around(pts[i])) {
    if (Math.hypot(o.x - pts[i].x, o.z - pts[i].z) > 9 || Math.abs(was[i] - was[o.i]) < ACROSS) continue;
    if (was[i] > was[o.i]) least[i] = Math.max(least[i], was[i]); else most[i] = Math.min(most[i], was[i]);
  }
  // every place where a road goes on: three points, and how much it matters that they are in a line. a, b: metres before and behind
  const of = new Map([...free].map((i) => [i, []]));
  for (const j of new Set([...free].flatMap((i) => [i, ...net.next[i].map(([k]) => k)]))) for (const [i, a, e] of net.next[j]) for (const [k, b, f] of net.next[j]) {
    if (i >= k || !a || !b) continue;
    const [p, q, r] = [i, j, k].map((n) => pts[n]), on = ((q.x - p.x) * (r.x - q.x) + (q.z - p.z) * (r.z - q.z)) / (Math.hypot(q.x - p.x, q.z - p.z) * Math.hypot(r.x - q.x, r.z - q.z) || 1);
    if (on < ON || ![i, j, k].some((n) => free.has(n))) continue;
    const c = [(2 * STEP) / (a + b) * (STEP / a), 0, (2 * STEP) / (a + b) * (STEP / b)]; // the second derivative, times STEP twice
    c[1] = -c[0] - c[2];
    const bend = { at: [i, j, k], c, w: ours(e) && ours(f) ? STIFF : SLIP };
    for (const n of bend.at) of.get(n)?.push(bend);
  }
  const ties = new Map([...free].map((i) => [i, new Set()]));
  for (const i of free) for (const j of alongside(net, i, was)) ties.get(i).add(j), ties.get(j)?.add(i);
  const h = pts.map((p) => p.H + p.up), list = [...free];
  for (let n = 0; n < SWEEPS; n++) {
    let moved = 0;
    for (const i of n % 2 ? list : list.toReversed()) {
      let pull = pts[i].H + was[i], weight = 1;
      for (const { at, c, w } of of.get(i)) { const m = at.indexOf(i); let rest = 0; for (let q = 0; q < 3; q++) if (q !== m) rest += c[q] * h[at[q]]; (pull -= w * c[m] * rest), (weight += w * c[m] * c[m]); }
      for (const j of ties.get(i)) (pull += TIE * (h[j] - pts[j].H - was[j] + was[i] + pts[i].H)), (weight += TIE);
      const goal = pull / weight, to = Math.min(Math.max(h[i] + 1.6 * (goal - h[i]), pts[i].H + least[i]), pts[i].H + most[i]);
      (moved = Math.max(moved, Math.abs(to - h[i]))), (h[i] = to);
    }
    if (moved < STILL) break;
  }
  const more = pts.map((p, i) => h[i] - p.H - was[i]), now = new Map();
  for (const [e, ids] of net.of) if (ids.some((i) => Math.abs(more[i]) > NOTHING)) now.set(e, ids.map((i) => Math.round((was[i] + more[i]) * 100) / 100));
  const bad = tight(net, was, more);
  if (bad.length) console.log('closer than before:', bad.slice(0, 9).map((i) => `${Math.round(pts[i].x)},${Math.round(pts[i].z)} ${was[i].toFixed(1)}>${(was[i] + more[i]).toFixed(1)}`).join('; '), bad.length);
  return now;
}
/** Where two that cross on different levels would come closer than they were, and than a lorry needs. */
function tight(net, was, more) {
  const bad = new Set();
  for (const i of more.keys()) if (Math.abs(more[i]) > 0.02) for (const p of net.around(net.pts[i])) {
    const gap = Math.abs(was[i] - was[p.i]);
    if (gap <= ACROSS || Math.hypot(p.x - net.pts[i].x, p.z - net.pts[i].z) > 5) continue;
    if (Math.abs(was[i] + more[i] - was[p.i] - more[p.i]) < Math.min(gap, CLEAR - 0.2) - 0.1) bad.add(i);
  }
  return [...bad];
}
/** How hard the road pushes from below, or falls away, at 90 km/h: [share of one's weight, x, z], the worst first. */
export function bumps(nav, H, fast = FAST, D = 6) {
  const out = [];
  for (const e of nav.edges) {
    if (e.cls !== 0 || !fast.test(nav.names[e.name]?.[0] || '')) continue;
    const y = (s) => { const [x, z] = nav.at(e, s); return H(x, z) + liftAt(e, s); };
    for (let s = D; s < e.len - D; s += 3) { const [x, z] = nav.at(e, s); out.push([(Math.abs(y(s - D) + y(s + D) - 2 * y(s)) / D / D) * V * V / G, Math.round(x), Math.round(z), e.i]); }
  }
  return out.sort((a, b) => b[0] - a[0]);
}

/** The streets of this city and its ground, as they are. */
export function rests() {
  const { graph, places } = whole();
  return { nav: new Nav().read(graph, places), H: makeHeight(readHeights(inPublic('map/height.bin')), CENTRE) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { nav, H } = rests(), file = inPublic('map/graph.json'), said = JSON.parse(fs.readFileSync(file, 'utf8'));
  const tell = (what) => { const all = bumps(nav, H), share = (g) => ((100 * all.filter(([v]) => v > g).length) / all.length).toFixed(2) + ' %'; console.log(what, 'over 0.3 g:', share(0.3), ' over 0.5 g:', share(0.5), ' worst:', all.filter((b, k) => !all.slice(0, k).some((a) => Math.hypot(a[1] - b[1], a[2] - b[2]) < 150)).slice(0, 8).map(([v, x, z]) => `${v.toFixed(2)} at ${x},${z}`).join('; ')); };
  tell('before:');
  const now = round(nav, H), fresh = [...now.keys()].filter((e) => !e.up), before = piecesOf(nav, [...now.keys()].filter((e) => e.up)), lifts = new Map(said.lifts);
  console.log(now.size, 'streets,', fresh.length, 'of them were on the ground; at most', Math.max(...[...now].map(([e, up]) => Math.max(...up.map((v, k) => Math.abs(v - liftAt(e, (k / (up.length - 1)) * e.len)))))).toFixed(1), 'm more');
  for (const [e, up] of now) (e.up = up), lifts.set(e.i, up.map((v) => Math.round(v * 100)));
  tell('after: ');
  if (!process.argv.includes('--dry') && now.size) {
    fs.writeFileSync(file, JSON.stringify({ ...said, lifts: [...lifts].sort((a, b) => a[0] - b[0]) }));
    for (const { all } of bores(nav)) for (const { e } of all) e.roof = e.bore = true;
    const ids = new Set([...now.keys()].map((e) => e.i)), patch = patcher(nav, H, (e) => ids.has(e.i));
    let pieces = 0;
    for (const name of new Set([...before, ...piecesOf(nav, [...now.keys()])])) { const f = inPublic(`map/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f); if (r) write(f, r.c), pieces++; }
    console.log('built again in', pieces, 'pieces');
  }
}
