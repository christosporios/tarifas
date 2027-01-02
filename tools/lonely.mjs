// Nobody leaves a car where there is no house, shop or bus to walk to. The map gives every street with room for them cars at the kerb, and a city whose map reaches far into the fields has thousands of them out there.
// This marks such streets, takes their cars away, and those of the avenues in PLACE.unparked and of the roads in PLACE.verges.  CITY_ID=larissa node tools/lonely.mjs
//   graph.json               the mark that tools/halfup.mjs heeds (`lone` in src/game/nav.js), and no lane keeps off a car that is gone
//   c/*.bin                  the cars and scooters
// It works on the map as it is, and may run as often as one likes. Run it before tools/halfup.mjs, stands, avenues and pieces.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { far, lines, open, repaint, Town, whole, write } from './halfup.mjs';
import { bare } from './verge.mjs';
import { inPublic } from './whole.mjs';

const Q = 50; // stored units per metre
const LONELY = 60; // metres to the nearest wall
const MOST = 0.5; // how much of a block has to lie that far out: at its other end somebody may live
const LINES = [10, 12]; // how wide those between lanes are painted, in cm
const SCOOTER = 0; // in `stuff`, see tools/chunk-worker.mjs
const LONE = 80000; // as in tools/halfup.mjs. Not BARE, which is for the grounds of a university: out here there are wooden poles

/** The walls of all houses. Not those of `Town`, among which there are fences too, and one along a railway is nobody's home. */
export function houses(town) {
  const out = new Hash(40);
  for (const [k, [f]] of town.files) {
    const [i, j] = k.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, B = open(f).s.bld || [];
    for (let q = 0; q < B.length; ) for (let rings = B[(q += 6) - 1]; rings > 0; rings--) {
      const m = B[q++], p = Array.from({ length: m }, (_, n) => [ox + B[q + n * 3] / Q, oz + B[q + n * 3 + 1] / Q]);
      q += m * 3;
      p.forEach((a, n) => { const b = p[(n + 1) % m]; out.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]); });
    }
  }
  return out;
}
const near = (walls, x, z) => [...walls.query(x - LONELY, z - LONELY, x + LONELY, z + LONELY)].some(([a, b]) => far(x, z, a, b) < LONELY);
/** The streets where nobody parks. */
export function lonely(nav, walls) {
  const known = nav.places.landmarks.map((f) => [f[4] / 10, f[5] / 10]), alone = (x, z) => !near(walls, x, z) && !known.some(([a, b]) => Math.hypot(a - x, b - z) < 2 * LONELY); // the famous ones are not among the houses of a piece
  return nav.edges.filter((e) => {
    if (!e || e.cls > 5) return false;
    if (e.one && e.cls < 3 && PLACE.unparked?.test(nav.names[e.name]?.[0] || '')) return true;
    if (bare(nav, e)) return true;
    const n = Math.max(2, Math.round(e.len / 15));
    let out = 0;
    for (let k = 0; k < n; k++) { const [x, z] = nav.at(e, ((k + 0.5) / n) * e.len); out += alone(x, z); }
    return out / n > MOST;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), nav = whole(), town = new Town(), none = new Set(lonely(nav, houses(town)));
  const { over } = repaint(nav, [...none].map((e) => {
    const from = lines(e), row = graph.edges[e.i];
    (e.kerbside = 0), (e.kerbleft = 0), (e.moved = false), (e.laid = null), (e.ways = null), nav.lanesOf(e);
    (row[11] = LONE), row.length > 14 && (row.length = 14);
    return [e, from, lines(e)];
  }));
  let cars = 0, scooters = 0, moved = 0;
  for (const [k, files] of town.files) for (const f of files) {
    const [i, j] = k.split('_').map(Number), c = open(f), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, was = c.s.cars || [], stay = [], M = c.s.mark, S = c.s.stuff || [], still = [], before = moved;
    for (let q = 0; q < was.length; q += 4) if (!none.has(nav.nearest(ox + was[q] / Q, oz + was[q + 1] / Q, 12, (e) => e.cls < 6)?.e)) stay.push(...was.subarray(q, q + 4));
    for (let q = 0; q < (M?.length || 0); q += 6) if (M[q + 5] === 0 && LINES.includes(M[q + 4])) {
      const to = over([...M.subarray(q, q + 4)].map((v, n) => (n % 2 ? oz : ox) + v / Q));
      if (to) M.set(to.map((v, n) => Math.round((v - (n % 2 ? oz : ox)) * Q)), q), moved++;
    }
    // on a strip in the middle of an avenue they stand further from its lanes than a car
    for (let q = 0; q < S.length; q += 4) if (S[q + 3] !== SCOOTER || !none.has(nav.nearest(ox + S[q] / Q, oz + S[q + 1] / Q, 12, (e) => e.cls < 6)?.e)) still.push(...S.subarray(q, q + 4));
    if (stay.length === was.length && still.length === S.length && moved === before) continue;
    (scooters += (S.length - still.length) / 4), S.length && (c.s.stuff = Int16Array.from(still));
    (cars += (was.length - stay.length) / 4), was.length && (c.s.cars = Int16Array.from(stay)), write(f, c);
  }
  fs.writeFileSync(file, JSON.stringify(graph));
  console.log(`${none.size} streets, ${Math.round([...none].reduce((n, e) => n + e.len, 0) / 1000)} km, where nobody parks: ${cars} cars and ${scooters} scooters gone, ${moved} lines moved`);
}
