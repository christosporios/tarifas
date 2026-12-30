// Cars left where nobody may leave one: in the outer lanes of an avenue, along both kerbs, as on Μεγάλου Αλεξάνδρου by the Μακεδονία Παλλάς. PLACE.illegal in tools/cities/<id>.mjs names the stretches.
// The two outer lanes are lost to the traffic there, as in reality: to everybody who drives by themselves the street has two lanes less and a row of parked cars on each side, so they keep to the lanes between, and the buses stop beside the cars.
// The lines stay painted as they are. Between the cars there are gaps, in which a cab can stop, and none stands near the lights, a side street, a bus stop or a taxi rank.
// No alcohol test may be in such a street (SPOTS in the city's roads.js): the police close the lanes between, and one would drive past them in the gaps.
// It works on the map as it is, and may run as often as one likes: it first takes away the cars it put there before.  CITY_ID=thessaloniki node tools/illegal.mjs
//   graph.json               `lanes` and `parked cars dm` of those streets
//   c/*.bin                  the cars, among the others, with numbers from ILLEGAL on
// Run it after tools/straight.mjs, and tools/rehang.mjs, tools/avenues.mjs and tools/pieces.mjs after it.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, rnd, X0, Z0 } from './geo.mjs';
import { PLACE } from './cities/index.mjs';
import { bends, clear, far, open, Town, whole, write } from './halfup.mjs';
import { Flow } from '../src/game/flow.js';
import { STANDS } from '../src/game/stands.js';
import { inPublic } from './whole.mjs';

export const ILLEGAL = 1000; // added to the number that says which make and colour such a car is. Those from 2000 on stand half on the pavement: see src/world/halfup.js
export const LANE = 3.3; // metres of the road that they take on each side: a whole lane
const Q = 50, LONG = 2.35, KERB = 1.15; // stored units per metre, half of a car's length, and from the kerb to its middle
const LINE = 14, AFTER = 9, MOUTH = 5, TURN = 1.4, STOP = [22, 12], RANK = 12; // metres kept free: before the lights and behind them, from a side street, from whoever turns into one, before and behind a bus stop, round a taxi rank
const ROW = [1, 6], GAP = [9, 24]; // how many stand in a row, and metres from one row to the next: a cab has to get in and out
export const ours = (v) => v >= ILLEGAL && v < ILLEGAL + 1000;

/** The streets of a stretch: { name, from, to }, by the z of where they begin and end. */
export const stretch = (nav, { name, from, to }) => nav.edges.filter((e) => e && nav.names[e.name]?.[0] === name && e.one && e.pts[0][1] > from && e.pts.at(-1)[1] < to && e.pts[0][0] > 0);

/** Where they stand: [x, z, heading, number]. */
export function cars(nav, streets, town) {
  const flow = new Flow(nav, 0), out = [];
  for (const e of streets) {
    const ends = [e.a, e.b].flatMap((n) => bends(nav, flow, e, n)), xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]);
    const others = [...new Set([...nav.hash.query(Math.min(...xs) - 15, Math.min(...zs) - 15, Math.max(...xs) + 15, Math.max(...zs) + 15)].map((v) => v.e))].filter((o) => o.name !== e.name || !o.one);
    const mouth = (x, z) => others.some((o) => o.pts.some((p, k) => k && far(x, z, o.pts[k - 1], p) < o.hw + MOUTH));
    const lit = nav.nodes[e.a].cl ? AFTER : 0, line = e.stop?.[1]?.s ?? Infinity, stops = nav.halts.get(e.i) || [];
    for (const side of [1, -1]) {
      const salt = side > 0 ? 0 : 1000;
      for (let d = lit + LONG, n = 0, left = 0; d < e.len - LONG; n++) {
        const r = (k) => rnd(e.i, n, k + salt), [mx, mz, dx, dz] = nav.at(e, d), o = side * (e.hw - KERB - 0.12 + 0.24 * r(41)), x = mx - dz * o, z = mz + dx * o;
        if (left < 1) left = ROW[0] + Math.floor(r(42) * (ROW[1] - ROW[0] + 1));
        const ok = (d < line - LINE || d > line + AFTER + 8) && !mouth(x, z) && clear(ends, TURN, x, z, dx, dz) && town.room(x, z, dx, dz) && !out.some(([a, b]) => Math.hypot(a - x, b - z) < 2 * LONG + 0.6)
          && !(side > 0 && stops.some((s) => d > s.s - STOP[0] && d < s.s + STOP[1]))
          && !STANDS.some((s) => Math.hypot(s.x - x, s.z - z) < RANK + LONG);
        if (!ok) { d += 1, left = 0; continue; }
        out.push([x, z, Math.atan2(dz, dx) + (r(43) - 0.5) * 0.06, ILLEGAL + Math.floor(r(44) * 1000)]);
        d += 2 * LONG + 0.7 + 1.3 * r(45);
        if (--left < 1) d += GAP[0] + (GAP[1] - GAP[0]) * r(46);
      }
    }
  }
  return out;
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), takes = Math.round(LANE * 10) * 101, all = (PLACE.illegal || []).flatMap((s) => stretch(whole(), s)).map((e) => e.i);
  if (!all.length) throw new Error('no such street in this city: is CITY_ID right?');
  for (const i of all) { const t = graph.edges[i]; if (t[11] !== takes) (t[8] -= 2), (t[11] = takes); } // a stretch that is no longer named has to get its two lanes back by hand
  fs.writeFileSync(file, JSON.stringify(graph));
  const town = new Town(), nav = whole(), by = new Map();
  for (const k of town.files.keys()) { // without those of the last time
    const f = town.files.get(k)[0], c = open(f), was = c.s.cars || [];
    if (was.some((v, q) => q % 4 === 3 && ours(v))) (c.s.cars = Int16Array.from(was.filter((_, q) => !ours(was[q - (q % 4) + 3])))), write(f, c);
  }
  const stand = cars(nav, all.map((i) => nav.edges[i]), town);
  for (const [x, z, h, v] of stand) {
    const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), k = `${i}_${j}`;
    by.set(k, [...(by.get(k) || []), Math.round((x - X0 - i * CHUNK) * Q), Math.round((z - Z0 - j * CHUNK) * Q), Math.round(h * 1000), v]);
  }
  for (const [k, l] of by) { const f = town.files.get(k)[0], c = open(f); (c.s.cars = Int16Array.from([...(c.s.cars || []), ...l])), write(f, c); }
  console.log(`${stand.length} cars in the outer lanes of ${all.length} streets, ${Math.round(all.reduce((n, i) => n + nav.edges[i].len, 0))} m, in ${by.size} pieces of the map`);
}
