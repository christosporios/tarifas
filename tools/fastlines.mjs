// What is painted on the fast roads round Athens, and their lamps, all of it new: the map had two roads that simply crossed each other's lines where they meet, no stripes on bridges, and lamps on the lanes beside an exit.
//   node tools/fastlines.mjs        after motorway.mjs and whatever else puts lamps or lines there; may run again
//   public/attica/c/*.bin           the lines, on bridges and in tunnels too, and the lamps
import fs from 'node:fs';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { beyond, FIRST, gores, IN, right, turned } from './gores.mjs';
import { far, Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { onward } from './merges.mjs';
import { fast, ROOM } from './motorway.mjs';
import { open, write } from './patch.mjs';
import { plazas } from './plazas.mjs';
import { inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';
import { KINDS } from '../src/world/motorway.js';

const Q = 50, NONE = 0.02; // stored units per metre, and metres up or down that nobody sees
const EVERY = 2.6, BAR = 90, THIN = 45; // metres from one chevron to the next; cm: how wide a bar is
const LINE = 15, WIDE = 30, DASH = [3, 9], SHORT = [3, 6]; // cm; metres: a line between two lanes and how often, and the same beside a lane that only leads on or off
const AUX = 700, AFTER = 54, SLANT = 5; // metres: as long an extra lane has those, of slanted bars behind a field, and from one to the next
const STANDS = new Set([KINDS.GUARD, KINDS.NOISE, KINDS.WALL, KINDS.JERSEY, KINDS.TRACK, KINDS.BANK]);
const WORN = 12; // the sort of most lines that the map came with
const LAMP = [40, 30]; // metres from lamp to lamp, on the road and on its ramps

const nav = whole(), { all, main, from } = fast(nav), list = gores(nav, all), more = beyond(nav, all), tolled = new Set(plazas(nav).flatMap((p) => p.edges.map(({ e }) => e))), set = new Set(all), D = (e, s) => e.hw + more(e, s) + (main.has(e) ? ROOM : 0);
const ink = [], put = (a, b, wide, u = 0, v = u) => ink.push([a, b, wide, u, v]), sum = { fields: list.length, gone: 0, painted: 0, 'lamps gone': 0, lamps: 0, 'signs moved': 0, 'signs gone': 0, 'trees gone': 0, 'rails gone': 0, pieces: 0 };
/** How far its asphalt reaches on the side where that place is: the emergency lane is on the right. */
const reach = (e, s, x, z) => { const p = nav.at(e, s); return (z - p[1]) * p[2] - (x - p[0]) * p[3] > 0 ? D(e, s) : e.hw; };
/** The roads at a place that are as high: [street, metres from its middle, metres along it]. */
const roads = (x, z, up, r = 16) => {
  const best = new Map();
  for (const { e, k } of nav.hash.query(x - r, z - r, x + r, z + r)) {
    if (e.cls > 5) continue;
    const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), s = e.cum[k - 1] + (e.cum[k] - e.cum[k - 1]) * t;
    if (!best.has(e) || d < best.get(e)[1]) best.set(e, [e, d, s]);
  }
  return [...best.values()].filter(([e, , s]) => Math.abs(liftAt(e, s) - up) < 1.3);
};
/** Is that beside the road, and not past its end, where the next one begins? */
const within = ([e, , s]) => s > 0.01 && s < e.len - 0.01;
const senior = (e, o) => o.fwd.length > e.fwd.length || (o.fwd.length === e.fwd.length && o.i < e.i);
// ---- between an extra lane and the others: on the one road before two part, or behind where two meet
const aux = new Map();
for (const { node, joins, two } of list) {
  const one = nav.nodes[node].all.filter((e) => set.has(e) && (joins ? e.a : e.b) === node);
  if (one.length !== 1 || one[0].fwd.length !== two[0].fwd.length + two[1].fwd.length) continue;
  const e = one[0], k = main.has(two[0]) || !main.has(two[1]) ? two[0].fwd.length : two[0].fwd.length;
  aux.has(e) || aux.set(e, []), aux.get(e).push([k, joins ? 0 : e.len - AUX, joins ? AUX : e.len]);
}
// ---- the lines
for (const e of all) {
  if (tolled.has(e)) continue;
  const at = (s, o) => right(nav.at(e, Math.min(Math.max(s, 0), e.len)), o), n = Math.max(1, Math.round(e.len / 3));
  for (let k = 0; k < n; k++) {
    const s = (k / n) * e.len, t = ((k + 1) / n) * e.len, m = (s + t) / 2, up = liftAt(e, m);
    for (const side of [-1, 1]) {
      const o = (v) => side * (e.hw - IN + (side > 0 ? more(e, v) : 0)), [x, z] = at(m, o(m));
      if (roads(x, z, up).filter(within).some(([q, d, v]) => q !== e && d < q.hw + more(q, v) - IN - 0.12)) continue;
      put(at(s, o(s)), at(t, o(t)), LINE, liftAt(e, s), liftAt(e, t));
    }
  }
  for (let k = 1; k < e.fwd.length; k++) {
    const o = (e.fwd[k - 1] + e.fwd[k]) / 2;
    for (let s = 1.5; s + 2 < e.len; ) {
      const wide = aux.get(e)?.some(([q, a, b]) => q === k && s >= a && s <= b), [long, every] = wide ? SHORT : DASH, t = Math.min(e.len, s + long), [x, z] = at((s + t) / 2, o), up = liftAt(e, (s + t) / 2);
      if (!roads(x, z, up).filter(within).some(([q, d]) => q !== e && d < q.hw - 0.5 && senior(e, q))) put(at(s, o), at(t, o), wide ? WIDE : LINE, liftAt(e, s), liftAt(e, t));
      s += every;
    }
  }
}
// ---- the fields: chevrons whose tip is where the two roads are closest
for (const { joins, two: [L], rows, nose } of list) {
  let last = -9;
  for (const [a, b, gap, w, up, d] of rows) {
    if (gap < FIRST || d - last < EVERY) continue;
    last = d;
    const back = Math.min(gap / 2, 2.2) * (joins ? 1 : -1), mid = [(a[0] + b[0]) / 2 + w[0] * back, (a[1] + b[1]) / 2 + w[1] * back], wide = gap < 1.4 ? THIN : BAR;
    if (gap < 1) put(mid, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], THIN, up); else put(mid, a, wide, up), put(mid, b, wide, up);
  }
  // and behind it, on the emergency lane of the road that goes on
  if (!nose || !main.has(L)) continue;
  const way = onward(nav, L, nose + AFTER + 4, joins);
  for (let d = nose + 1; d < nose + AFTER && way[d]; d += SLANT) {
    const p = way[d], q = way[Math.min(way.length - 1, d + 3)], [x, z] = right(p, p[4] + 1);
    if (p[6] !== q[6] || !main.has(p[6]) || Math.abs(p[5]) > NONE || roads(x, z, 0).some(([o, r]) => o !== p[6] && r < o.hw + 0.5)) break;
    put(right(p, p[4] - IN), right(q, p[4] + (ROOM - 0.5) * Math.min(1, 1.3 - (d - nose) / AFTER)), 60);
  }
}
// ---- the lamps: on the wall beside the railway or between the two directions, as on the real one, otherwise behind the rail on the right
const walls = houses(new Town()), dist = (x, z, r) => { let d = r; for (const [a, b] of walls.query(x - r, z - r, x + r, z + r)) d = Math.min(d, far(x, z, a, b)); return d; }, lamps = [], near = new Hash(40);
const field = new Hash(25);
for (const { rows } of list) for (const [a, b] of rows) field.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]);
const free = (x, z, up) => roads(x, z, up, 20).every(([q, d, s]) => d > (set.has(q) ? reach(q, s, x, z) : q.hw) + 0.3) && [...field.query(x - 2, z - 2, x + 2, z + 2)].every(([a, b]) => far(x, z, a, b) > 0.8) && dist(x, z, 1.5) >= 1.5;
for (const e of all) if (!tolled.has(e)) {
  const step = LAMP[main.has(e) ? 0 : 1], n = Math.max(1, Math.round(e.len / step));
  for (let k = 0; k < n; k++) for (const by of [0, 4, -4, 8, -8, 12, -12]) {
    const s = ((k + 0.5) / n) * e.len + by;
    if (s < 1 || s > e.len - 1 || Math.abs(liftAt(e, s)) > 0.15) continue;
    const p = nav.at(e, s), other = main.has(e) && [...roads(...right(p, -e.hw - 9), 0, 30)].some(([q, d, v]) => q !== e && main.has(q) && d < q.hw + 9 && turned(p, nav.at(q, v)) < -0.8);
    const spots = other ? [[-1, e.hw + 0.4], [-1, e.hw + 0.9], [1, D(e, s) + 0.95]] : [[1, D(e, s) + 0.95]], good = spots.map(([side, o]) => [side, right(p, side * o)]).find(([, [x, z]]) => free(x, z, 0));
    if (!good) continue;
    const [side, [x, z]] = good;
    if ([...near.query(x - 20, z - 20, x + 20, z + 20)].some((l) => Math.hypot(l[0] - x, l[1] - z) < 18 && l[2] === side * (p[2] > 0 || -1))) break;
    const l = [x, z, side * (p[2] > 0 || -1)];
    near.insert(x, z, x, z, l), lamps.push([x, z, Math.atan2(-p[2] * side, p[3] * side)]);
    break;
  }
}
/** Nothing but a lamp of ours stands on a fast road: [] if it does not, where there is room for it beside the road, or null. */
function beside(x, z) {
  const on = roads(x, z, 0).filter(([e, d, s]) => set.has(e) && !tolled.has(e) && d < reach(e, s, x, z) + 0.2).sort((a, b) => a[1] - a[0].hw - b[1] + b[0].hw)[0], amid = [...field.query(x - 1, z - 1, x + 1, z + 1)].some(([a, b]) => far(x, z, a, b) < 0.5);
  if (!on) return amid ? null : [];
  const [e, , s] = on, p = nav.at(e, s), side = (x - p[0]) * -p[3] + (z - p[1]) * p[2] < 0 ? -1 : 1;
  for (const q of [side, -side]) for (const o of [0.9, 1.6, 2.4]) { const to = right(p, q * ((q > 0 ? D(e, s) : e.hw) + o)); if (free(...to, 0) && key(...to) === key(x, z)) return to; }
  return null;
}
// ---- the pieces
const key = (x, z) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, mine = Map.groupBy(ink, ([a, b]) => key((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)), stand = Map.groupBy(lamps, ([x, z]) => key(x, z)), names = new Set([...mine.keys(), ...stand.keys()]);
for (const name of names) {
  const f = inPublic(`attica/c/${name}.bin`);
  if (!fs.existsSync(f)) continue;
  const c = open(f), [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [[], []];
  for (const [k, w] of [['mark', 6], ['markHigh', 8]]) {
    const M = c.s[k] || [];
    for (let m = 0; m < M.length; m += w) {
      const row = M.slice(m, m + w), x = ox + (M[m] + M[m + 2]) / 2 / Q, z = oz + (M[m + 1] + M[m + 3]) / 2 / Q, up = w > 6 ? (M[m + 6] + M[m + 7]) / 200 : 0, l = Math.hypot(M[m + 2] - M[m], M[m + 3] - M[m + 1]) || 1, u = [0, 0, (M[m + 2] - M[m]) / l, (M[m + 3] - M[m + 1]) / l];
      const on = (M[m + 5] && M[m + 5] !== WORN) || [50].includes(M[m + 4]) ? [] : roads(x, z, up).filter(([e, d]) => d < e.hw + (set.has(e) ? 0.6 : 0));
      const ours = on.filter(([e, , s]) => set.has(e) && !tolled.has(e) && Math.abs(turned(u, nav.at(e, s))) > (M[m + 4] === 40 ? 0.3 : 0.9));
      const old = [...field.query(x - 3, z - 3, x + 3, z + 3)].some(([a, b]) => far(x, z, a, b) < 1) && M[m + 4] !== 40 && M[m + 4] !== 50 && (!M[m + 5] || M[m + 5] === WORN);
      if ((ours.length && !on.some(([e]) => !set.has(e) || tolled.has(e))) || (old && !on.some(([e]) => !set.has(e)))) sum.gone++; else out[w > 6 ? 1 : 0].push(...row);
    }
  }
  for (const [a, b, wide, u, v] of mine.get(name) || []) {
    const row = [...[a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((q) => Math.round(q * Q)), wide, 0];
    if (Math.abs(u) <= NONE && Math.abs(v) <= NONE) out[0].push(...row); else out[1].push(...row, Math.round(u * 100), Math.round(v * 100));
    sum.painted++;
  }
  out.forEach((l, k) => { const n = k ? 'markHigh' : 'mark'; if (l.length) c.s[n] = Int16Array.from(l); else delete c.s[n]; });
  const L = c.s.lamps || [], left = [];
  for (let k = 0; k < L.length; k += 4) {
    const x = ox + L[k] / Q, z = oz + L[k + 1] / Q, high = L[k + 3] > 9, up = high ? (L[k + 3] - 10) / Q - 0.85 : 0, close = roads(x, z, up, 24).map(([e, d, s]) => [e, d - (set.has(e) && !high ? D(e, s) : e.hw)]).sort((a, b) => a[1] - b[1])[0];
    const gone = L[k + 3] !== 2 && close && (high ? close[1] < 0.2 : set.has(close[0]) && !tolled.has(close[0]) ? close[1] < 5 : close[1] < 0);
    if (gone) sum['lamps gone']++; else left.push(L[k], L[k + 1], L[k + 2], L[k + 3]);
  }
  // a traffic sign or a street's name that the map left on a lane moves to where a lamp could stand, and a tree there goes
  for (const k of ['traffic', 'signs']) if (c[k]) c[k] = c[k].flatMap((q) => { const to = beside(ox + q[0] / Q, oz + q[1] / Q); if (!to) return sum['signs gone']++, []; if (to.length) return sum['signs moved']++, [[Math.round((to[0] - ox) * Q), Math.round((to[1] - oz) * Q), ...q.slice(2)]]; return [q]; });
  for (const [k, w] of [['trees', 4], ['stuff', 4]]) if (c.s[k]) { const kept = []; for (let q = 0; q < c.s[k].length; q += w) { const on = beside(ox + c.s[k][q] / Q, oz + c.s[k][q + 1] / Q); if (on && !on.length) kept.push(...c.s[k].slice(q, q + w)); else sum['trees gone']++; } c.s[k] = Int16Array.from(kept); }
  // and no rail
  if (c.s.way) { const kept = []; for (let q = 0, W = c.s.way; q < W.length; q += 8) { const x = ox + (W[q] + W[q + 2]) / 2 / Q, z = oz + (W[q + 1] + W[q + 3]) / 2 / Q; if (STANDS.has(W[q + 4]) && roads(x, z, W[q + 5] / 100).some(([e, d]) => set.has(e) && !tolled.has(e) && d < e.hw - 0.25)) sum['rails gone']++; else kept.push(...W.slice(q, q + 8)); } c.s.way = Int16Array.from(kept); }
  for (const [x, z, a] of stand.get(name) || []) left.push(Math.round((x - ox) * Q), Math.round((z - oz) * Q), Math.round(a * 1000), 1), sum.lamps++;
  if (left.length) c.s.lamps = Int16Array.from(left); else delete c.s.lamps;
  write(f, c), sum.pieces++;
}
console.log(JSON.stringify(sum), 'without a nose', list.filter((g) => g.nose === null).length);
