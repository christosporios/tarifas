// The fast roads round Athens as they are: no pavement and nobody parked there, an emergency lane on the right, guard rails, noise barriers before houses, and where the suburban railway runs between the two
// directions of Αττική Οδός, walls, masts and wires on both sides of it.
//   node tools/motorway.mjs        works on the map as it is (public/attica), and may run as often as one likes. After straight and rehang; then poles
//   graph.json   that nobody walks there
//   c/*.bin      the pavement becomes ground, the emergency lane asphalt with a kerb round it, lamps and signs move over, and `way` is what stands along the road, for src/world/motorway.js:
//                [x, z, x, z in 1/50 m, kind, metres above the ground at either end in cm, which end is open]
// The walls and the toll booths are those of OpenStreetMap (tools/attica-ways.json, `node tools/fetch-ways.mjs`). It has next to none of the noise barriers, so they stand where houses are close to the road: that is a guess, after photographs of the road.
import fs from 'node:fs';
import { beyond, fields, gores } from './gores.mjs';
import { fileURLToPath } from 'node:url';
import { CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, toC, tree } from './clip.mjs';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { far, Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { bends } from './merges.mjs';
import { plazas } from './plazas.mjs';
import { spread } from '../src/game/tolls.js';
import { facets, firm, inTriangles, lay, LAYERS, open, within, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';
import { KINDS } from '../src/world/motorway.js';

const Q = 50, TO = SC / Q, one = () => 1;
/** The roads themselves, and what has no name there is one of their slip roads. */
export const NAMES = /^(Αττική Οδός|Αθήνα - Θεσσαλονίκη - Εύζωνοι|Περιφερειακή Υμηττού|Περιφερειακή Οδός Αιγάλεω|Κορωπί - Αεροδρόμιο|Αυτοκινητόδρομος Α621|Αθηνών - Κορίνθου)$/;
export const ROOM = 2.4; // metres: the emergency lane, beyond the line at hw - 0.3
const STEP = 8, LEFT = 0.6, REACH = 4.3, TAPER = 18; // metres from one place looked at to the next, of verge beside the kerb, and how wide the pavement of the map is at most, and over how many the emergency lane ends before a bridge
export const TRACKS = 3.2; // metres from the middle of the nearest track to the wall beside it
const RAIL = 0.5, NOISE = 1.1; // metres from the kerb to a guard rail and to a noise barrier
const TRENCH = [1500, 11300], RING = /^Περιφερειακή Υμηττού$/; // from where to where (x) Αττική Οδός has walls on both sides, seen from the air; and the road with concrete between its two directions
const HOMES = 42, LEVEL = 0.25, MAST = 48; // metres: as near are houses that have a barrier; off the ground there are walls already; from mast to mast of the railway
const [ASPHALT, WALK] = [0, 1], GROUND = LAYERS.length - 1;

export function fast(nav) {
  const from = nav.edges.length - JSON.parse(fs.readFileSync(inPublic('attica/graph.json'), 'utf8')).edges.length, name = (e) => nav.names[e.name]?.[0] || '';
  const toll = new Set(plazas(nav).flatMap((p) => p.edges.map(({ e }) => e))), all = nav.edges.filter((e) => e && e.i >= from && e.cls === 0 && e.one && (NAMES.test(name(e)) || !name(e)));
  return { from, all, main: new Set(all.filter((e) => name(e) && !toll.has(e))) }; // no emergency lane beside the booths
}
/** Before the station of the airport OpenStreetMap calls the same road a street of a town for 1.2 km. It has three lanes between a wall and a guard rail there as well (photograph «Athens airport control tower», docs/airport.md). */
export const AIRPORT = 'Κορωπί - Αεροδρόμιο';
export const late = (nav, from) => nav.edges.filter((e) => e && e.i >= from && e.cls > 0 && e.cls < 5 && e.one && (nav.names[e.name]?.[0] || '') === AIRPORT);
const spot = (nav, e, s, o) => { const [x, z, dx, dz] = nav.at(e, s); return [x - dz * o, z + dx * o]; };
const square = (v, o) => Math.floor((v - o) / CHUNK);
const dist = (h, x, z, r) => { let d = r; for (const [a, b] of h.query(x - r, z - r, x + r, z + r)) d = Math.min(d, far(x, z, a, b)); return d; };

export function tracks() {
  const h = new Hash(25), lines = [], seen = new Set();
  for (const d of fs.readdirSync(inPublic('attica'))) {
    const f = inPublic(`attica/${d}/rail.json`);
    if (!fs.existsSync(f)) continue;
    for (const t of JSON.parse(fs.readFileSync(f, 'utf8')).tracks) {
      if (seen.has(`${t}`)) continue;
      seen.add(`${t}`);
      let x = t[0] / 10, z = t[1] / 10;
      const pts = [[x, z]];
      for (let k = 2; k < t.length; k += 2) { const a = [x, z]; (x += t[k] / 10), (z += t[k + 1] / 10), pts.push([x, z]); h.insert(Math.min(a[0], x), Math.min(a[1], z), Math.max(a[0], x), Math.max(a[1], z), [a, [x, z]]); }
      lines.push(pts);
    }
  }
  return { h, lines };
}

/** What stands along the roads: [kind, ax, az, bx, bz, up, up, which ends are open]. */
export function furniture(nav, { all, main }, walls, rail) {
  const out = [], set = new Set(all), plaza = new Map(plazas(nav).flatMap((p) => p.edges.map(({ e, from }) => [e, { p, from }]))), D = (e) => e.hw + (main.has(e) ? ROOM : 0);
  /** How much of its width a street has there: at a toll station it opens up. */
  const part = (e, s) => { const t = plaza.get(e); return t ? spread(t.p, t.from + s) : 1; };
  /** Metres from a place to the asphalt of any street but this one: where roads part or meet there is no rail. */
  const field = new Hash(25), list = gores(nav, all), more = beyond(nav, all);
  for (const { rows } of list) for (const [a, b, gap] of rows) if (gap > -0.5) field.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]);
  /** Between Μεταμόρφωση and Γέρακας Αττική Οδός lies lower than the town, between concrete walls with glass on them. */
  const trench = (e, s) => { const [x] = nav.at(e, s); return x > TRENCH[0] && x < TRENCH[1] && nav.names[e.name]?.[0] === 'Αττική Οδός'; };
  const clear = (e, x, z) => { let d = 20; for (const [a, b] of field.query(x - 2, z - 2, x + 2, z + 2)) d = Math.min(d, far(x, z, a, b) - 0.6); for (const { e: o, k } of nav.hash.query(x - 12, z - 12, x + 12, z + 12)) if (o !== e && o.cls < 7) d = Math.min(d, far(x, z, o.pts[k - 1], o.pts[k]) - (set.has(o) ? D(o) : o.hw)); return d; };
  const known = new Hash(25);
  for (const [a, b] of ways().walls) known.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]);
  for (const e of all) for (const side of [1, -1]) {
    const n = Math.max(1, Math.round(e.len / STEP)), full = side > 0 ? D(e) : e.hw, kinds = [];
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * e.len, base = full * part(e, s) + (side > 0 ? more(e, s) : 0), near = (o) => spot(nav, e, s, side * o), ends = [k, k + 1].map((q) => (q / n) * e.len);
      const free = (o) => [0, 0.5, 1].every((t) => { const p = spot(nav, e, ends[0] + (ends[1] - ends[0]) * t, side * o); return clear(e, ...p) > 0.35 && dist(walls, ...p, 1) >= 1; });
      if (ends.some((d) => Math.abs(liftAt(e, d)) > LEVEL)) { kinds.push(0); continue; }
      const track = side < 0 && main.has(e) ? dist(rail.h, ...near(base), 14) : 14;
      if (track < 14 && track > TRACKS - 0.6) kinds.push(free(base + 0.35) ? KINDS.TRACK : 0);
      else if (side > 0 && main.has(e) && trench(e, s) && free(base + NOISE)) kinds.push(KINDS.BANK);
      else if (side > 0 && main.has(e) && [12, 24, 36].some((o) => dist(walls, ...near(base + o), 12) < 12) && dist(known, ...near(base + NOISE), 6) >= 6) kinds.push(free(base + NOISE) ? KINDS.NOISE : free(base + RAIL) ? KINDS.GUARD : 0);
      else kinds.push(dist(rail.h, ...near(base + RAIL), 2) >= 2 && free(base + RAIL) ? (side < 0 && main.has(e) && RING.test(nav.names[e.name]?.[0]) ? KINDS.JERSEY : KINDS.GUARD) : 0);
    }
    // a barrier is no shorter than 40 m, and a gap of one place in it is none
    for (let k = 1; k + 1 < n; k++) if (kinds[k - 1] === KINDS.NOISE && kinds[k + 1] === KINDS.NOISE && kinds[k] === KINDS.GUARD) kinds[k] = KINDS.NOISE;
    for (let k = 0; k < n; ) { let m = k; while (m < n && kinds[m] === kinds[k]) m++; if ((kinds[k] === KINDS.NOISE || kinds[k] === KINDS.BANK) && ((m - k) / n) * e.len < 40) kinds.fill(KINDS.GUARD, k, m); k = m; }
    for (let k = 0; k < n; k++) {
      const kind = kinds[k];
      if (!kind) continue;
      const o = (s) => side * (full * part(e, s) + (side > 0 ? more(e, s) : 0) + (kind === KINDS.NOISE || kind === KINDS.BANK ? NOISE : kind === KINDS.TRACK ? 0.35 : RAIL)), [u, v] = [k, k + 1].map((q) => (q / n) * e.len), a = spot(nav, e, u, o(u)), b = spot(nav, e, v, o(v));
      const open = (k && kinds[k - 1] !== kind ? 1 : 0) + (k < n - 1 && kinds[k + 1] !== kind ? 2 : 0) || 0;
      out.push(side > 0 ? [kind, ...b, ...a, 0, 0, ((open & 1) << 1) | (open >> 1)] : [kind, ...a, ...b, 0, 0, open]); // the road is on the same side of all of them
    }
  }
  // what OpenStreetMap knows of walls beside the roads
  const beside = new Hash(50);
  for (const e of all) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; beside.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, e }); }
  for (const [p, q, kind] of ways().walls) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / STEP)), at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let k = 0; k < n; k++) {
      const a = at(k / n), b = at((k + 1) / n), m = at((k + 0.5) / n);
      let d = 30;
      for (const { a: u, b: v, e } of beside.query(m[0] - 30, m[1] - 30, m[0] + 30, m[1] + 30)) d = Math.min(d, far(...m, u, v) - D(e));
      if (d < 30 && d > 0.2 && [a, m, b].every((c) => clear(null, ...c) > 0.35)) out.push([kind, ...a, ...b, 0, 0, 0]);
    }
  }
  // where one pays: a roof over all lanes, on the way that runs through the booth
  for (const p of plazas(nav)) {
    const { e, from } = p.edges.findLast(({ from }) => from <= p.booth), s = p.booth - from;
    out.push([KINDS.TOLL, ...spot(nav, e, s, 0), ...spot(nav, e, s, (p.n * p.apart) / 2), p.n / 100, p.apart, 0]);
  }
  // the masts of the railway between the walls, and its wire
  for (const pts of rail.lines) {
    let since = MAST, was = null;
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)];
      for (let s = MAST - since; s <= l; s += MAST) {
        const p = [a[0] + u[0] * s, a[1] + u[1] * s], road = [...beside.query(p[0] - 16, p[1] - 16, p[0] + 16, p[1] + 16)].some(({ a: c, b: d, e }) => main.has(e) && far(...p, c, d) < e.hw + 12);
        since = l - s;
        if (!road) { was = null; continue; }
        const right = dist(rail.h, p[0] - u[1] * 3.2, p[1] + u[0] * 3.2, 2.4) >= 2.4 ? 1 : -1, foot = [p[0] - u[1] * 2.7 * right, p[1] + u[0] * 2.7 * right]; // on the side without the other track
        if (clear(null, ...foot) > 0.5) out.push([KINDS.MAST, ...foot, ...p, 0, 0, 0]);
        if (was) out.push([KINDS.WIRE, ...was, ...p, 0, 0, 0]);
        was = p;
      }
      if (MAST - since > l) since += l;
    }
  }
  return out;
}
/** Oleanders and cypresses beside the road, in rows with gaps, where there is room: [x, z, kind, size in %]. */
export function shrubs(nav, { all, main }, walls, rail) {
  const out = [], set = new Set(all), D = (e) => e.hw + (main.has(e) ? ROOM : 0), BUSH = 6, CYPRESS = 3, PINE = 2;
  const clear = (x, z) => { let d = 9; for (const { e: o, k } of nav.hash.query(x - 14, z - 14, x + 14, z + 14)) if (o.cls < 7) d = Math.min(d, far(x, z, o.pts[k - 1], o.pts[k]) - (set.has(o) ? D(o) : o.hw + o.walk)); return d; };
  for (const e of main) if (nav.names[e.name]?.[0] !== AIRPORT) for (const side of [1, -1]) for (let s = 3; s < e.len - 3; s += 3.4) {
    const r = (k) => rnd(e.i, Math.round(s * 10), k + side), patch = rnd(e.i, Math.floor(s / 45), 7 + side); // some stretches are bare
    if (Math.abs(liftAt(e, s)) > 0.1 || patch < (side > 0 ? 0.45 : 0.2)) continue;
    const tall = side > 0 && patch > 0.8, o = (side > 0 ? D(e) : e.hw) + (tall ? 4.5 : 1.9) + r(1) * 0.8, [x, z] = spot(nav, e, s + r(2), side * o);
    if (tall && r(3) < 0.45) continue;
    if (clear(x, z) < (tall ? 2.5 : 1.5) || dist(walls, x, z, 3) < 3 || dist(rail.h, x, z, 4) < 4) continue;
    out.push([x, z, tall ? (patch > 0.9 ? CYPRESS : PINE) : BUSH, Math.round((tall ? 0.8 + 0.5 * r(4) : 0.75 + 0.6 * r(4)) * 100)]);
  }
  return out;
}
let had = null;
/** walls: [from, to, kind]; booths: where somebody takes the toll. */
export function ways() {
  return (had ??= JSON.parse(fs.readFileSync(new URL('./attica-ways.json', import.meta.url), 'utf8')));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), town = new Town(), walls = houses(town), file = inPublic('attica/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), rail = tracks(), now = late(nav, nav.edges.length - graph.edges.length);
  for (const e of now) (e.cls = 0), (graph.edges[e.i - (nav.edges.length - graph.edges.length)][2] = 0);
  const open2 = plazas(nav), tolled = new Map(open2.flatMap((p) => p.edges.map(({ e, from }) => [e, (s) => spread(p, from + s)]))), bow = [...bends(nav, graph).filter(({ e }) => !tolled.has(e)), ...[...tolled].map(([e, g]) => ({ e, from: 0, to: e.len, g }))], fresh2 = new Set(now), roads = fast(nav), { all, main, from } = roads, set = new Set(all), between = fields(gores(nav, all)), more = beyond(nav, all);
  const things = furniture(nav, roads, walls, rail), by = Map.groupBy(things, ([, ax, az, bx, bz]) => `${square((ax + bx) / 2, X0)}_${square((az + bz) / 2, Z0)}`), pieces = new Set(by.keys()), green = Map.groupBy(shrubs(nav, roads, walls, rail), ([x, z]) => `${square(x, X0)}_${square(z, Z0)}`);
  for (const e of all) {
    const row = graph.edges[e.i - from];
    (row[10] = LEFT * 10), (row[12] = 0);
    for (let s = 0; s <= e.len + 4; s += 4) { const [x, z] = nav.at(e, Math.min(s, e.len)); for (const u of [-14, 14]) for (const v of [-14, 14]) pieces.add(`${square(x + u, X0)}_${square(z + v, Z0)}`); }
  }
  for (const { e, from: a, to: b } of bow) for (let s = a; s <= b + 4; s += 4) { const [x, z] = nav.at(e, Math.min(s, e.len)), w = e.hw + 5; for (const u of [-w, 0, w]) for (const v of [-w, 0, w]) pieces.add(`${square(x + u, X0)}_${square(z + v, Z0)}`); }
  /** Whether another of the main roads goes straight on at one end of this one, with its own emergency lane. */
  const goesOn = (e, end) => { const [x, z, dx, dz] = nav.at(e, end * e.len); return [...nav.hash.query(x - 1, z - 1, x + 1, z + 1)].some(({ e: o }) => { if (o === e || !main.has(o)) return false; const [u, v, du, dv] = nav.at(o, end ? 0 : o.len); return Math.hypot(u - x, v - z) < 0.5 && dx * du + dz * dv > 0.9 && Math.abs(liftAt(o, end ? 0 : o.len)) <= LEVEL; }); };
  const sum = { pieces: 0, 'm² of pavement gone': 0, 'm² of emergency lane': 0, things: 0, trees: 0, lamps: 0, signs: 0, cars: 0 };
  for (const name of pieces) for (const f of (town.files.get(name) || []).filter((f) => f.includes('/attica/'))) {
    const [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, c = open(f), S = CHUNK;
    const near = (e, m = 20 + (tolled.has(e) ? e.hw : 0)) => e.pts.some(([x, z], k) => { const [a, b] = e.pts[Math.max(0, k - 1)]; return Math.max(x, a) > ox - m && Math.min(x, a) < ox + S + m && Math.max(z, b) > oz - m && Math.min(z, b) < oz + S + m; });
    const own = all.filter((e) => near(e)), others = nav.edges.filter((e) => e && e.cls < 6 && !set.has(e) && near(e)), rect = [[{ X: 0, Y: 0 }, { X: S * SC, Y: 0 }, { X: S * SC, Y: S * SC }, { X: 0, Y: S * SC }]];
    /** A street without what of it is off the ground. */
    const flat = (e) => { const out = []; let run = []; const n = Math.max(1, Math.ceil(e.len / 3)); for (let k = 0; k <= n; k++) { const s = (k / n) * e.len; if (Math.abs(liftAt(e, s)) <= LEVEL) run.push([s, ...nav.at(e, s)]); else if (run.length) out.push(run), (run = []); } if (run.length) out.push(run); return out.filter((r) => r.length > 1); };
    const bowed = !c.bowed && bow.some(({ e }) => near(e)), again = c.verged && (bowed || own.some((e) => fresh2.has(e))), part = again ? own.filter((e) => fresh2.has(e)) : own; // what was no fast road when this piece was worked on
    const lanes = part.filter((e) => main.has(e)).flatMap((e) => flat(e).map((r) => {
      const a = r[0][0], b = r.at(-1)[0], from = a > 0.1 || !goesOn(e, 0), to = b < e.len - 0.1 || !goesOn(e, 1), side = (o) => r.map(([s, x, z, dx, dz]) => { const w = o(s); return [x - dz * w, z + dx * w]; });
      return orient(toC([...side(() => e.hw - 1), ...side((s) => e.hw + more(e, s) + ROOM * Math.min(1, from ? (s - a) / TAPER : 1, to ? (b - s) / TAPER : 1)).reverse()], ox, oz));
    }));
    // and where a street has been bent to its own lanes, all of its width
    for (const { e, from: a, to: b, g = one } of c.verged && !again ? [] : bow) if (near(e, 40)) { const n = Math.ceil((b - a) / 3), side = (o) => Array.from({ length: n + 3 }, (_, q) => { const k = Math.min(Math.max(q - 1, 0), n), s = a + ((b - a) * k) / n, [x, z] = spot(nav, e, s, o * g(s)), [, , dx, dz] = nav.at(e, s), m = g === one ? 0 : (q - 1 - k) * 0.6; return [x + dx * m, z + dz * m]; }); // half a metre over the next one, or there are cracks between them
      lanes.push(orient(toC([...side(-e.hw - 0.1), ...side(e.hw + 0.1).reverse()], ox, oz))); }
    for (const r of c.verged && !again ? [] : between) if (r.some(([x, z]) => x > ox - 6 && x < ox + S + 6 && z > oz - 6 && z < oz + S + 6)) lanes.push(orient(toC(r, ox, oz)));
    const strip = (list, w) => (list.length ? ribbons(list.map((e) => [toC(e.pts, ox, oz), w(e)])) : []);
    const walked = strip(others, (e) => e.hw + e.walk), paved = strip(others, (e) => e.hw);
    const verge = op(ctDifference, strip(part.filter((e) => !tolled.has(e)), (e) => e.hw + REACH + (main.has(e) ? ROOM : 0)), walked), room = lanes.length ? op(ctUnion, lanes) : [];
    const R = op(ctIntersection, op(ctUnion, [...verge, ...room]), rect);
    if (R.length && (!c.verged || again)) {
      const box = R.flat().reduce(([a, b, u, v], p) => [Math.min(a, p.X), Math.min(b, p.Y), Math.max(u, p.X), Math.max(v, p.Y)], [1e9, 1e9, -1e9, -1e9]), and = (a, b) => (a.length && b.length ? op(ctIntersection, a, b) : []), minus = (a, b) => (a.length && b.length ? op(ctDifference, a, b) : a);
      const was = LAYERS.map((l) => {
        const P = c.s[l + 'P'] || [], I = c.s[l + 'I'] || [], stay = { P: [], I: [] }, touch = [], to = new Map(), keep = (v) => { if (!to.has(v)) to.set(v, stay.P.push(P[v * 2], P[v * 2 + 1]) / 2 - 1); return to.get(v); };
        for (let k = 0; k < I.length; k += 3) {
          const t = [I[k], I[k + 1], I[k + 2]], xs = t.map((v) => P[v * 2] * TO), zs = t.map((v) => P[v * 2 + 1] * TO), T = orient(t.map((_, q) => ({ X: xs[q], Y: zs[q] })));
          if (Math.max(...xs) < box[0] || Math.min(...xs) > box[2] || Math.max(...zs) < box[1] || Math.min(...zs) > box[3] || !op(ctIntersection, [T], R).length) stay.I.push(...t.map(keep));
          else touch.push(T);
        }
        const all = touch.length ? op(ctUnion, touch) : [];
        return { stay, all, out: minus(all, R), in: and(offset(offset(all, 0.02, CLOSED), -0.02, CLOSED), R) };
      });
      const land = op(ctUnion, was.flatMap((l) => l.in)), wide = firm(minus(and(room, land), was[ASPHALT].in), 0.12), road = op(ctUnion, [...was[ASPHALT].in, ...offset(wide, 0.03, CLOSED)].filter((r) => r.length > 2)), on = and(road, land), bare = minus(and(was[WALK].in, verge), on);
      const fresh = LAYERS.map((_, l) => (l === ASPHALT ? on : l === WALK ? minus(minus(was[l].in, verge), on) : l === GROUND ? op(ctUnion, [...minus(was[l].in, on), ...bare]) : minus(was[l].in, on))), m2 = (p) => p.reduce((s, r) => s + Math.abs(r.reduce((a, q, k) => a + q.X * r[(k + 1) % r.length].Y - q.Y * r[(k + 1) % r.length].X, 0)) / 2, 0) / SC / SC;
      (sum['m² of pavement gone'] += m2(bare)), (sum['m² of emergency lane'] += m2(wide));
      LAYERS.forEach((_, l) => lay(c, l, [...was[l].out, ...fresh[l]], was[l].stay));
      // the kerb goes round the emergency lane
      const K = c.s.kerb || [], kerb = [], put = (a, b) => kerb.push(...[...a, ...b].map((v) => Math.round((v / SC) * Q))), W = wide.length ? offset(wide, 0.12, CLOSED) : [], { P: SP, I: SI } = was[ASPHALT].stay;
      for (let k = 0; k < K.length; k += 4) {
        const a = [K[k] * TO, K[k + 1] * TO], b = [K[k + 2] * TO, K[k + 3] * TO], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 50)), p = (t) => a.map((v, q) => v + ((b[q] - v) * t) / n);
        let from = null;
        const gone = Array.from({ length: n }, (_, q) => W.length && within(W, ...p(q + 0.5)));
        if (!gone.some(Boolean)) { kerb.push(K[k], K[k + 1], K[k + 2], K[k + 3]); continue; }
        for (let q = 0; q <= n; q++) { const out = q < n && !gone[q]; if (out) from ??= q; else if (from !== null) put(p(from), p(q)), (from = null); }
      }
      const asphalt = (x, z) => within(on, x, z) || within(was[ASPHALT].out, x, z) || inTriangles(SP, SI, x / TO, z / TO);
      for (const { outer, holes } of wide.length ? tree(ctUnion, wide) : []) for (const r of [outer, ...holes]) r.forEach((p, k) => {
        const e = r[(k + 1) % r.length], l = Math.hypot(e.X - p.X, e.Y - p.Y), n = Math.max(1, Math.ceil(l / 100)), at = (t) => [p.X + ((e.X - p.X) * t) / n, p.Y + ((e.Y - p.Y) * t) / n], side = [(e.Y - p.Y) / l, -(e.X - p.X) / l];
        if (!l) return;
        let from = null;
        for (let q = 0; q <= n; q++) {
          const [x, z] = at(Math.min(q + 0.5, n)), u = x + side[0] * 14, v = z + side[1] * 14, step = q < n && u > 0 && v > 0 && u < S * SC && v < S * SC && !asphalt(u, v);
          if (step) from ??= q;
          else if (from !== null) facets(at(from), at(q)).forEach(([a, b]) => put(a, b)), (from = null);
        }
      });
      c.s.kerb = Int16Array.from(kerb);
      c.verged = c.bowed = 1;
      if (again) { // and its edge lines, of white as along every other motorway on the map
        const M = [...(c.s.mark || [])], crowd = [...own, ...others];
        for (const e of part) for (const o of [-1, 1]) for (let s = 0; s < e.len - 0.5; s += 6) {
          const a = spot(nav, e, s, o * (e.hw - 0.3)), b = spot(nav, e, Math.min(e.len, s + 6), o * (e.hw - 0.3)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          if (m[0] < ox || m[0] >= ox + S || m[1] < oz || m[1] >= oz + S || Math.abs(liftAt(e, s)) > LEVEL || crowd.some((q) => q !== e && q.pts.some((v, k) => k && far(...m, q.pts[k - 1], v) < q.hw - 0.6))) continue;
          M.push(...[a, b].flatMap(([x, z]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q)]), 12, 0);
        }
        c.s.mark = Int16Array.from(M);
      }
    }
    // what stood on the pavement
    const X = (v) => ox + v / Q, Z = (v) => oz + v / Q, hash = new Hash(25);
    for (const e of own) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, e }); }
    const other = new Hash(25);
    for (const e of others) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; other.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, e }); }
    /** The fast road that this is beside, if no other street is nearer: [street, metres from its kerb, on its right]. */
    const by2 = (x, z) => {
      let best = null, d = 9;
      for (const { a, b, e } of hash.query(x - 45, z - 45, x + 45, z + 45)) { const o = far(x, z, a, b) - e.hw; if (o < d) (d = o), (best = [e, o, (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0]); }
      if (best) for (const { a, b, e } of other.query(x - 12, z - 12, x + 12, z + 12)) if (far(x, z, a, b) - e.hw < Math.min(d, e.walk + 0.5)) return null;
      return best;
    };
    const room2 = (b) => (b[2] && main.has(b[0]) ? ROOM : 0), filter = (a, n, what, keep) => { if (!a) return a; const out = []; for (let k = 0; k < a.length; k += n) keep(a.subarray(k, k + n)) ? out.push(...a.subarray(k, k + n)) : sum[what]++; return a.constructor.from(out); };
    c.s.stuff = filter(c.s.stuff, 4, 'things', ([x, z]) => { const b = by2(X(x), Z(z)); return !b || b[1] > REACH + room2(b); });
    c.s.cars = filter(c.s.cars, 4, 'cars', ([x, z]) => { const b = by2(X(x), Z(z)); return !b || b[1] > 3 + room2(b); });
    if (!c.moved || again) c.s.trees = filter(c.s.trees, 4, 'trees', ([x, z]) => { const b = by2(X(x), Z(z)); return !b || b[1] > (c.moved && !own.some((e) => fresh2.has(e)) ? 0.8 : 2.2) + room2(b); });
    if (!c.moved) c.s.trees = Int16Array.from([...(c.s.trees || []), ...(green.get(name) || []).flatMap(([x, z, kind, size]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q), kind, size])]);
    /** Out of the emergency lane, and behind the rail. */
    const over = (x, z, deep) => {
      const b = by2(x, z), m = b && room2(b) + deep;
      if (!b || b[1] >= m || b[1] < -0.6) return null;
      const [t] = [...Array(b[0].pts.length - 1).keys()].map((k) => [b[0].pts[k], b[0].pts[k + 1]]).sort((p, q) => far(x, z, ...p) - far(x, z, ...q)), l = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]) || 1, s = (b[2] ? 1 : -1) * (m - b[1]);
      const to = [x - ((t[1][1] - t[0][1]) / l) * s, z + ((t[1][0] - t[0][0]) / l) * s];
      return to[0] > ox + 0.1 && to[1] > oz + 0.1 && to[0] < ox + S - 0.1 && to[1] < oz + S - 0.1 ? to : null;
    };
    if ((!c.moved || again) && c.s.lamps) for (let k = 0, L = (c.s.lamps = c.s.lamps.slice()); k < L.length; k += 4) { if (L[k + 3] > 1) continue; const p = over(X(L[k]), Z(L[k + 1]), 0.85); if (p) (L[k] = Math.round((p[0] - ox) * Q)), (L[k + 1] = Math.round((p[1] - oz) * Q)), sum.lamps++; }
    /** In the middle of a toll station, where the roof has the light. */
    const amid = (x, z) => open2.some((p) => p.edges.some(({ e }) => e.pts.some((v, k) => k && far(x, z, e.pts[k - 1], v) < e.hw + 0.3)));
    if (c.s.lamps) c.s.lamps = filter(c.s.lamps, 4, 'lamps', ([x, z]) => !amid(X(x), Z(z)));
    if (!c.moved || again) c.traffic = c.traffic.filter((t) => !amid(X(t[0]), Z(t[1]))).flatMap((t) => {
      const b = by2(X(t[0]), Z(t[1])), s = b ? t[3].filter(([kind]) => ![5, 6, 8].includes(kind)) : t[3]; // nobody parks there anyway, and no zebra
      if (!s.length) return sum.signs++, [];
      const p = over(X(t[0]), Z(t[1]), 0.9);
      return [[...(p ? [Math.round((p[0] - ox) * Q), Math.round((p[1] - oz) * Q)] : [t[0], t[1]]), t[2], s]];
    });
    c.moved = 1;
    const mine = by.get(name) || [];
    if (mine.length) c.s.way = Int16Array.from(mine.flatMap(([kind, ax, az, bx, bz, a, b, ends]) => [...[ax - ox, az - oz, bx - ox, bz - oz].map((v) => Math.round(v * Q)), kind, Math.round(a * 100), Math.round(b * 100), ends]));
    else delete c.s.way;
    write(f, c), sum.pieces++;
  }
  fs.writeFileSync(file, JSON.stringify(graph));
  const km = (k) => Math.round(things.filter((t) => t[0] === k).reduce((s, [, a, b, c, d]) => s + Math.hypot(c - a, d - b), 0) / 100) / 10;
  console.log(all.length, 'streets,', main.size, 'of them main ones;', JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v)]))), 'km:', Object.entries(KINDS).map(([n, k]) => `${n} ${km(k)}`).join(', '));
}
