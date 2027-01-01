// How the streets really look underfoot: which lines are painted on them and how worn, which slabs lie beside them, and what stands along the kerb. Not in the map, so that nobody has to download it again:  node tools/lines.mjs
// From what photographs show at the arms of measured corners (PLACE.ground), and for a whole avenue where one has looked along all of it (PLACE.avenues). Per street the majority of the notes near by counts; where they do not agree nothing is said.
// Writes src/cities/<id>/lines-map.js; src/world/streets.js puts it into the pieces of the map as they come in. Where the lanes run is the map's word alone: a line only ever goes between two of them.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BIT, EDGES, MIDDLES, PAVINGS } from '../src/world/streets.js';
import { PLACE } from './cities/index.mjs';
import { everything } from './dividers.mjs';
import { inCity } from './whole.mjs';

const { abs, hypot, round } = Math;
const NEAR = [110, 300]; // metres round a corner in which its notes count: on a small street, and on a wide one
const MOST = 0.6; // so large a part of the notes has to agree
const SLACK = 0.25; // metres that a point of a street may be off the straight line and be left out

/** What most of them say, if it is most by far. votes: [what, how much it counts]. */
function most(votes) {
  const sum = new Map();
  let all = 0;
  for (const [v, w] of votes) (all += w), sum.set(v, (sum.get(v) || 0) + w);
  const [best] = [...sum].sort((a, b) => b[1] - a[1]);
  return best && best[1] >= all * MOST ? best[0] : undefined;
}
const COMPASS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

/** Everything known of one street between two crossings. */
export function look(nav, e, notes) {
  const name = nav.names[e.name]?.[0], [x, z, dx, dz] = nav.at(e, e.len / 2, 1), wide = e.cls <= 3, reach = NEAR[+wide];
  const near = (notes.get(name) || []).map((n) => ({ ...n[3], d: hypot(n[1] - x, n[2] - z) - e.len / 2 })).filter((n) => n.d < reach), votes = (key) => near.filter((n) => n[key] !== undefined).map((n) => [n[key], 1 / (1 + Math.max(0, n.d) / 60)]);
  const all = Object.assign({}, ...(PLACE.avenues || []).filter((a) => a.names.includes(name) && a.box.every((v, k) => (k < 2 ? [x, z][k] >= v : [x, z][k - 2] <= v)) && (!a.way || COMPASS[a.way][0] * dx + COMPASS[a.way][1] * dz > 0.5)));
  const wears = votes('wear'), weight = wears.reduce((s, v) => s + v[1], 0), worn = wears.reduce((s, [v, w]) => s + v * w, 0) / weight;
  const kerb = near.find((n) => n.kerb && n.d < NEAR[0])?.kerb, right = kerb && COMPASS[kerb][0] * -dz + COMPASS[kerb][1] * dx;
  /** What was seen along all of an avenue counts like half a note at the spot: so one corner does not speak for the next. */
  const says = (key) => most([...votes(key), ...(all[key] === undefined ? [] : [[all[key], 0.5]])]) ?? all[key];
  return {
    ...all, paving: says('paving'), guide: says('guide'), middle: says('middle'), edge: says('edge'), island: all.island || near.some((n) => n.island),
    wear: weight && (worn < 0.5 ? 1 : worn > 1.5 ? 2 : 0), kerb: right ? (right > 0.5 ? 1 : right < -0.5 ? -1 : 0) : 0,
  };
}
/** The same as one number, for src/world/streets.js. */
export function flags(e, l) {
  let f = Math.max(0, PAVINGS.indexOf(l.paving)) | (l.guide === undefined ? 0 : l.guide ? BIT.guide : BIT.noGuide) | ((l.wear || 0) * BIT.wear) | (Math.max(0, EDGES.indexOf(l.edge)) * BIT.edge);
  if (e.cls > 3) return f;
  // the middle line of an avenue is a double one already, and one-way streets have none
  if (!e.one && e.cls > 1 && l.middle === 'double') f |= MIDDLES.indexOf('double') * BIT.middle;
  if (e.cls > 1 && l.middle === 'none') f |= MIDDLES.indexOf('none') * BIT.middle;
  if (l.island) f |= BIT.island;
  if (l.kerb) f |= l.kerb > 0 ? BIT.right : BIT.left;
  if (e.bus) f |= (l.solid ? BIT.solid : 0) | (l.green ? BIT.green : 0);
  if (l.blue) f |= BIT.blue;
  if (between(e)) f |= BIT.lanes;
  return f;
}
/** Does a bridge or an underpass run under or over its kerbs, or is it one? A railing there would also stop whoever drives above or below it. */
function sunken(nav, e) {
  if (e.up) return true;
  for (let s = 0; s <= e.len; s += 2) for (const side of [-1, 1]) {
    const [x, z, u, v] = nav.at(e, s, 1), o = (e.hw + 0.3) * side, hit = nav.nearest(x - v * o, z + u * o, 12, (q) => q.up);
    if (hit && hit.d < hit.e.hw + 0.8) return true;
  }
  return false;
}
/** Decimetres from the middle of an avenue with two directions to the line between the two lanes of each, for the map has none there. 0: there are no two, or the second is a bus lane, with a line of its own. */
export const between = (e) => (!e.one && e.cls <= 1 && e.fwd.length === (e.bus ? 3 : 2) ? round((e.fwd[0] + e.fwd[1]) * 5) : 0);

/** Points that a straight line does as well as. */
function plain(pts) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let far = 0, at = 0;
  pts.forEach((p, k) => { const d = k && k < pts.length - 1 ? abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l : 0; if (d > far) (far = d), (at = k); });
  return far > SLACK ? [...plain(pts.slice(0, at + 1)), ...plain(pts.slice(at)).slice(1)] : [a, b];
}
/** All streets that anything is known of: [what (`flags`), half their width in dm, the line between two lanes (`between`), x, z in dm, and from there on how much further each point is]. Those that go on alike are one. */
export function streets(nav) {
  const notes = new Map(), ends = new Map(), runs = [];
  for (const n of PLACE.ground || []) notes.has(n[0]) ? notes.get(n[0]).push(n) : notes.set(n[0], [n]);
  const known = new Set([...notes.keys(), ...(PLACE.avenues || []).flatMap((a) => a.names)]);
  for (const e of nav.edges) {
    if (!e || e.cls > 5 || !known.has(nav.names[e.name]?.[0])) continue;
    const l = look(nav, e, notes), f = flags(e, sunken(nav, e) ? { ...l, edge: undefined } : l), what = [f, round(e.hw * 10), between(e)];
    if (!(f & ~(BIT.lanes | BIT.wear | (BIT.wear * 2))) && !(e.cls <= 3 && f)) continue;
    const key = (n) => `${n} ${e.name} ${what}`, before = ends.get(key(e.a));
    if (before) before.pts.push(...e.pts.slice(1)), ends.delete(key(e.a)), ends.set(key(e.b), before);
    else { const run = { what, pts: [...e.pts] }; runs.push(run), ends.set(key(e.b), run); }
  }
  return runs.map(({ what, pts }) => { let [x, z] = [0, 0]; return [...what, ...plain(pts).flatMap(([a, b]) => { const [u, v] = [round(a * 10), round(b * 10)], step = [u - x, v - z]; (x = u), (z = v); return step; })]; });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = streets(everything());
  fs.writeFileSync(inCity('lines-map.js'), `// Written by tools/lines.mjs, which says what the numbers mean.\nexport const STREETS = ${JSON.stringify(all).replaceAll('],[', '],\n[')};\n`);
  const long = (f) => round(all.reduce((s, r) => s + (f(r[0]) ? r.slice(5).reduce((n, v, k, a) => (k % 2 ? n + hypot(a[k - 1], v) / 10 : n), 0) : 0), 0) / 100) / 10;
  console.log(all.length, 'streets; km:', Object.entries({ all: () => 1, red: (f) => (f & 3) === 1, pale: (f) => (f & 3) === 2, banded: (f) => (f & 3) === 3, double: (f) => (f / BIT.middle & 3) === 1, bare: (f) => (f / BIT.middle & 3) === 2, crisp: (f) => (f / BIT.wear & 3) === 1, faint: (f) => (f / BIT.wear & 3) === 2, lanes: (f) => f & BIT.lanes, solid: (f) => f & BIT.solid, green: (f) => f & BIT.green, blue: (f) => f & BIT.blue, island: (f) => f & BIT.island, kerb: (f) => f & (BIT.right | BIT.left), rails: (f) => (f / BIT.edge & 3) === 1, hoops: (f) => (f / BIT.edge & 3) === 2, posts: (f) => (f / BIT.edge & 3) === 3 }).map(([k, f]) => `${k} ${long(f)}`).join(', '));
}
