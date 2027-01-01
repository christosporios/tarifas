// The lanes of a street are spread over what its parked cars leave of it, as if there were no other street. So wherever a row of cars began or ended, or a street got a little wider, all of its lanes jumped aside, by up to a metre and a half,
// and the lines with them. This gives the lanes one place along the whole avenue, as real ones have: they keep their distance from each other and go straight on, and only move over where there is no room for them.
// It works on the map as it is, and may run as often as one likes.  node tools/straight.mjs   (CITY_ID=thessaloniki for the other city)
//   graph.json               column 14 of a street whose lanes are not where they would be by themselves: see `street` in src/game/nav.js
//   c/*.bin                  the lines between the lanes, which go with them
// Run it after tools/widen.mjs and tools/halfup.mjs, and tools/avenues.mjs and tools/pieces.mjs after it.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY, ROADS } from '#here';
import { found } from './airport.mjs';
import { forks } from './delta-signs.mjs';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { Flow } from '../src/game/flow.js';
import { half, HALF, up } from '../src/world/halfup.js';
import { SHEETS } from '../src/game/sheets.js';
import { kept, least, lines, open, repaint, Town, tracks, whole, write } from './halfup.mjs';
import { lanes as beside, packed, room as spare } from './shoulder.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, LONG = 2.35; // stored units per metre, and half of a car's length
const EDGE = 1.35, SIDE = 1.2, ROW = 0.15; // metres from the middle of the outer lane to the kerb or to the cars there: on an avenue, where buses go, and elsewhere, and more where they park along a wide kerb, not all of them close to it
const LANE = 3, FAST = 3.2, APART = 3.1; // metres: no lane gets narrower than that for it, on a fast road, and those who come towards each other no closer
const STRAIGHT = 0.9, ROUNDS = 3, STEPS = 700, STILL = 0.0002; // how much a street has to go on from another one, as the cosine of the angle
const HOME = 0.004; // how much it wants to be where it would be by itself, against 1 for going straight on
const LITTLE = 0.04, PAST = 1.03, WALL = 1.05; // metres: less than that is not worth a number, and from the middle of a lane to a parked car at least, and to a wall or a tree where no buses go
const RAILED = new Map(ROADS.narrow);
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));

/** The places of the lanes of all streets. still: those that keep theirs. Gives [metres to the right, width of a lane] by street. */
export function straighten(nav, still = new Set()) {
  const all = new Map(), flow = new Flow(nav, 0);
  for (const e of nav.edges) {
    if (!e || !e.main || e.cls > 4) continue;
    const { n, at, lane, pr, pl } = nav.usual(e), mid = (n - 1) / 2, reach = e.one ? mid : n - 0.5, edge = Math.min(e.hw - pr - at - reach * lane, (e.cls <= 2 ? EDGE : SIDE) + (Math.max(pr, pl) >= 1.9 ? ROW : 0));
    const fixed = still.has(e) || e.bus || RAILED.has(e.i), least = Math.min(lane, e.one ? (e.cls ? LANE : FAST) : APART);
    all.set(e, { e, n, fixed, at, lane, home: [at, lane], reach, lo: pl - e.hw + edge, hi: e.hw - pr - edge, least, on: [] });
  }
  /** Lane k in that direction is `turn * at + step * lane` to the right of who drives there. */
  const is = (o, dir, k) => (o.e.one ? [1, k - (o.n - 1) / 2] : [dir, k + 0.5]), place = (o, dir, k) => { if (o.fixed) return (dir > 0 ? o.e.fwd : o.e.bwd)[k]; const [turn, step] = is(o, dir, k); return turn * o.at + step * o.lane; };
  const heading = (e, dir, ends) => nav.at(e, ends ? Math.max(0, e.len - 0.1) : 0.1, dir).slice(2);
  // which streets go on from which: [street, its direction, the next one, its direction]
  const joints = [];
  for (const N of nav.nodes) {
    const into = [], from = [];
    for (const { e, dir } of N?.out || []) if (all.has(e)) from.push([all.get(e), dir, heading(e, dir, false)]);
    for (const e of N?.all || []) if (all.has(e)) for (const dir of e.one ? [1] : [1, -1]) if (nav.nodes[dir > 0 ? e.b : e.a] === N) into.push([all.get(e), dir, heading(e, dir, true)]);
    const on = into.map(([a, da, u]) => from.filter(([b, , v]) => a !== b && u[0] * v[0] + u[1] * v[1] > STRAIGHT).map(([b, db]) => [a, da, b, db])).filter((l) => l.length);
    if (on.length) joints.push(on.flat());
  }
  for (let round = 0; round < ROUNDS; round++) {
    // a lane goes on into the nearest one that it may, if that one has none nearer
    for (const o of all.values()) o.on = [];
    for (const on of joints) {
      const ways = on.flatMap(([a, da, b, db]) => Array.from({ length: a.n * b.n }, (_, i) => [a, da, i % a.n, b, db, Math.floor(i / a.n)])).filter(([a, da, k, b, db, q]) => flow.pair(a.e, da, k, b.e, db, q));
      const far = ([a, da, k, b, db, q]) => Math.abs(place(a, da, k) - place(b, db, q)), first = (same) => { const best = new Map(); for (const w of ways) { const key = same(w), o = best.get(key); if (!o || far(w) < far(o) - 0.01) best.set(key, w); } return best; };
      const goes = first(([a, da, k]) => `${a.e.i} ${da} ${k}`), comes = first(([, , , b, db, q]) => `${b.e.i} ${db} ${q}`);
      for (const w of goes.values()) if (comes.get(`${w[3].e.i} ${w[4]} ${w[5]}`) === w) w[0].on.push([is(w[0], w[1], w[2]), w[3], w[4], w[5]]), w[3].on.push([is(w[3], w[4], w[5]), w[0], w[1], w[2]]);
    }
    const loose = [...all.values()].filter((o) => !o.fixed && o.on.length);
    for (const o of loose) o.goals = o.on.flatMap(([[turn, by], next, dir, k]) => (next.fixed ? [[turn, by, null, 0, 0, place(next, dir, k)]] : [[turn, by, next, ...is(next, dir, k), 0]]));
    for (let step = 0, most = 1; step < STEPS && most > STILL; step++, loose.reverse()) {
      most = 0;
      for (const o of loose) {
        // its place, with the lanes as wide as they are, and then how wide they are
        let a = HOME, b = HOME * o.home[0], c = HOME, d = HOME * o.home[1];
        const { at, lane } = o, there = ([, , next, turn, by, fixed]) => (next ? turn * next.at + by * next.lane : fixed);
        for (const g of o.goals) (a += 1), (b += g[0] * (there(g) - g[1] * lane));
        o.at = clamp(b / a, o.lo + o.reach * lane, o.hi - o.reach * lane);
        if (o.reach) {
          for (const g of o.goals) (c += g[1] * g[1]), (d += g[1] * (there(g) - g[0] * o.at));
          o.lane = clamp(d / c, o.least, Math.min(o.home[1], (o.hi - o.at) / o.reach, (o.at - o.lo) / o.reach));
        }
        most = Math.max(most, Math.abs(o.at - at), Math.abs(o.lane - lane));
      }
    }
  }
  return new Map([...all].filter(([, o]) => !o.fixed).map(([e, o]) => [e, [o.at, o.lane].map((v) => Math.round(v * 100) / 100)]).filter(([e, [at, lane]]) => { const [a, l] = all.get(e).home; return Math.abs(at - a) > LITTLE || Math.abs(lane - l) > LITTLE; }));
}
/** Where an avenue or a main street goes straight on into the next one with as many lanes: how many such places there are, and at which of them a lane goes on more than `metres` beside where it came from. */
export function jumps(nav, metres = 0.5) {
  const far = [];
  let n = 0;
  for (const e of nav.edges) for (const dir of e.cls > 3 ? [] : e.one ? [1] : [1, -1]) {
    const [, , dx, dz] = nav.at(e, e.len - 0.1, dir), turn = ({ e: o, dir: d }) => { const [, , ux, uz] = nav.at(o, 0.1, d); return dx * ux + dz * uz; };
    const [on] = nav.nodes[dir > 0 ? e.b : e.a].out.filter((o) => o.e !== e && o.e.cls <= 3 && turn(o) > STRAIGHT).sort((a, b) => turn(b) - turn(a)), from = dir > 0 ? e.fwd : e.bwd, to = on && (on.dir > 0 ? on.e.fwd : on.e.bwd);
    if (!on || from.length !== to.length) continue;
    n++;
    if (from.some((o) => to.every((v) => Math.abs(v - o) > metres))) far.push([e.i, on.e.i]);
  }
  return { n, far };
}
/** The lanes where that says. */
export function lay(nav, places) {
  for (const e of nav.edges) if (e && (e.laid || places.has(e))) (e.laid = places.get(e) || null), (e.ways = null), nav.lanesOf(e);
}
/** Cars that stand half up on the pavement, which `least` does not know: how far is it to the nearest of them? */
export function standing(town) {
  const cars = new Hash(12);
  for (const [k, files] of town.files) {
    const [i, j] = k.split('_').map(Number), S = open(files[0]).s.cars || [];
    for (let q = 0; q < S.length; q += 4) if (up(S[q + 3])) { const x = X0 + i * CHUNK + S[q] / Q, z = Z0 + j * CHUNK + S[q + 1] / Q, h = S[q + 2] / 1000; cars.insert(x, z, x, z, [x, z, Math.cos(h), Math.sin(h)]); }
  }
  return (x, z) => [...cars.query(x - 5, z - 5, x + 5, z + 5)].reduce((d, [a, b, c, s]) => Math.min(d, Math.hypot(Math.max(0, Math.abs((x - a) * c + (z - b) * s) - LONG), Math.max(0, Math.abs((z - b) * c - (x - a) * s) - HALF))), 99);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), town = new Town(), painted = new Map(nav.edges.filter((e) => e.cls <= 3).map((e) => [e, lines(e)])), near = standing(town), rails = tracks(nav), T = Date.now(), say = (...l) => console.log(`${((Date.now() - T) / 1000).toFixed(0)}s`, ...l);
  // markets, alcohol tests, taxi ranks and trams need them where they are, and so do the boards over a fork, whose roads were laid lane by lane
  const still = kept(nav);
  for (const { stem, L, R, boards = [], before } of CITY.id === 'thessaloniki' ? found(nav) : forks(nav)) for (const e of [stem, L, R, ...boards.map((m) => before(m).e)]) still.add(e);
  for (const e of nav.edges) if (e.cls <= 4) for (let s = 0; s <= e.len; s += 6) { const [x, z] = nav.at(e, s), R = e.hw + 3; if (rails.query(x - R, z - R, x + R, z + R).size) { still.add(e); break; } }
  // beside an emergency lane they keep to the left of its line
  const own = new Map(nav.edges.flatMap((e) => { const r = spare(e, nav.names[e.name]?.[0]); return r ? [[e, beside(e, r)]] : []; }));
  for (const e of own.keys()) still.add(e);
  lay(nav, own);
  const before = new Flow(nav, 0), was = new Map();
  const close = (flow, e) => { let d = 99; for (const dir of [1, -1]) for (let k = 0; k < flow.lanes(e, dir).n; k++) { const L = flow.lane(e, dir, k), p = [0, 0, 0, 0]; for (let s = 0; s <= L.len; s++) L.at(s, p), (d = Math.min(d, near(p[0], p[1]))); } return d; };
  const room = (flow, e) => [least(nav, flow, town, e), half(e.kerbside) || half(e.kerbleft) ? close(flow, e) : 99];
  let places = new Map();
  for (let n = 0; n < 20; n++) {
    lay(nav, own);
    const last = places, other = (e) => String(places.get(e)) !== String(last.get(e));
    places = new Map([...straighten(nav, still), ...own]);
    // those that have moved, and those beside one that has
    const next = new Set([...places.keys(), ...last.keys()].filter(other).flatMap((e) => [e.a, e.b].flatMap((k) => nav.nodes[k].all)).filter((e) => e.cls <= 5));
    for (const e of next) if (!was.has(e)) was.set(e, room(before, e));
    lay(nav, places);
    const now = new Flow(nav, 0), tight = [...next].filter((e) => { const [a, b] = was.get(e), [c, d] = room(now, e); return c < Math.min(a, e.cls <= 2 ? 9 : WALL) - 0.01 || (d < PAST && d < b - 0.005); });
    say(`${places.size} streets, ${tight.length} of ${next.size} with less room than before`);
    if (!tight.length) break;
    for (const e of tight) for (const o of still.has(e) || !places.has(e) ? [e.a, e.b].flatMap((k) => nav.nodes[k].all) : [e]) still.add(o);
  }
  const { over } = repaint(nav, [...painted].map(([e, from]) => [e, from, lines(e)]));
  let changed = 0, moved = 0;
  for (const [k, files] of town.files) for (const f of files) {
    const c = open(f), M = c.s.mark, [i, j] = k.split('_').map(Number), O = [X0 + i * CHUNK, Z0 + j * CHUNK];
    let any = false;
    for (let q = 0; q < (M?.length || 0); q += 6) if (M[q + 5] === 0 && (M[q + 4] === 12 || M[q + 4] === 10)) {
      const to = over([...M.subarray(q, q + 4)].map((v, n) => O[n % 2] + v / Q))?.map((v, n) => Math.round((v - O[n % 2]) * Q));
      if (to?.some((v, n) => v !== M[q + n])) M.set(to, q), moved++, (any = true);
    }
    if (any) write(f, c), changed++;
  }
  const set = (row, i) => { const laid = nav.edges[i].laid; row.length = Math.min(row.length, 14); if (laid) (row[13] ??= 0), (row[14] = packed(laid)); };
  let n = 0;
  for (const name of SHEETS) {
    const file = inPublic(`${name}/graph.json`), g = JSON.parse(fs.readFileSync(file, 'utf8'));
    g.edges.forEach((row, k) => set(row, n + k)), g.now?.edges.forEach(([i, row]) => set(row, i)), (n += g.edges.length);
    fs.writeFileSync(file, JSON.stringify(g));
  }
  say(`the lanes of ${places.size} streets go straight on, ${moved} lines moved, in ${changed} pieces of the map`);
}
