// What a city has by the kerb and the airport of Athens has not: rows of plane trees, and cars left along the streets. Takes out of the map what was made up there, and puts in what photographs from the air show.
//   node tools/bare.mjs        works on the map as it is (public/attica), after apron.mjs; may run as often as one likes
// At the airport a tree stays only where OpenStreetMap has one. The hedges between the rows of the long-stay car park are OpenStreetMap's as well (tools/airport-hedges.json), with the small trees that a photograph from the air has in them («Athens airport aerial», docs/airport.md).
// Along the road from Κορωπί to the airport there is next to nothing either but what OpenStreetMap has: on 25 photographs of 2018 and 2024 one looks over the guard rail at fields and olive groves.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, Hash, pointInRing, rnd, toX, toZ, X0, Z0 } from './geo.mjs';
import { far, whole } from './halfup.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, NEAR = 1.6, BESIDE = 22, CARS = 3; // metres from a tree of OpenStreetMap that is the same one; from the edge of the motorway; of a car from the outline of its car park
/** x from, to, z from, to: the grounds on this side of the western runway. */
export const GROUNDS = [17550, 19350, 3250, 5750];
const ROAD = 'Κορωπί - Αεροδρόμιο', BUSH = 6, ROUND = 1, RAW = new URL('../data/raw/attica/', import.meta.url);
/** And everything inside the fence: as far as 350 m beyond either runway and 500 m past their ends, along 03R. */
const FIELD = [18334.1, 5742, 0.6015, -0.7988], ALONG = [-500, 4500], ASIDE = [-350, 1950];
export const inGrounds = (x, z) => {
  const s = (x - FIELD[0]) * FIELD[2] + (z - FIELD[1]) * FIELD[3], left = (x - FIELD[0]) * FIELD[3] - (z - FIELD[1]) * FIELD[2];
  return (x > GROUNDS[0] && x < GROUNDS[1] && z > GROUNDS[2] && z < GROUNDS[3]) || (s > ALONG[0] && s < ALONG[1] && left > ASIDE[0] && left < ASIDE[1]);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const known = new URL('./airport-trees.json', import.meta.url), seen = new Map();
  if (fs.existsSync(RAW)) { // the trees of OpenStreetMap near the road, kept beside this file for whoever has not fetched the map
    for (const f of fs.readdirSync(RAW).filter((n) => /^tile_/.test(n))) for (const e of JSON.parse(fs.readFileSync(new URL(f, RAW), 'utf8')).elements) if (e.tags?.natural === 'tree' && e.lat) { const x = toX(e.lon), z = toZ(e.lat); if (x > 12500) seen.set(e.id, [x, z].map((v) => Math.round(v * 10) / 10)); }
    fs.writeFileSync(known, JSON.stringify([...seen.values()]));
  }
  const real = new Hash(10), nav = whole(), road = new Hash(25), ways = JSON.parse(fs.readFileSync(new URL('./airport-ways.json', import.meta.url), 'utf8')), lots = ways.cars.map(([r]) => r), sum = { trees: 0, cars: 0, hedges: 0, pieces: 0 };
  for (const [x, z] of JSON.parse(fs.readFileSync(known, 'utf8'))) real.insert(x, z, x, z, [x, z]);
  for (const e of nav.edges) if (e && nav.names[e.name]?.[0] === ROAD) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; road.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, hw: e.hw }); }
  const is = (x, z) => [...real.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)].some(([a, b]) => Math.hypot(a - x, b - z) < NEAR), by = (x, z) => [...road.query(x - 32, z - 32, x + 32, z + 32)].some(({ a, b, hw }) => far(x, z, a, b) - hw < BESIDE);
  const green = new Map();
  for (const l of JSON.parse(fs.readFileSync(new URL('./airport-hedges.json', import.meta.url), 'utf8'))) for (let k = 1; k < l.length; k++) {
    const [a, b] = [l[k - 1], l[k]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 1.5));
    for (let q = 0; q < n; q++) {
      const t = (q + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, key = `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, r = rnd(Math.round(x * 10), Math.round(z * 10), 3);
      green.has(key) || green.set(key, []), green.get(key).push([x, z, BUSH, 62 + Math.round(20 * r)]), q % 7 === 3 && green.get(key).push([x, z, ROUND, 50 + Math.round(22 * r)]);
    }
  }
  const dir = inPublic('attica/c');
  for (const f of fs.readdirSync(dir)) {
    const key = f.split('.')[0], [i, j] = key.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (ox + CHUNK < 12500 || oz > 10000) continue;
    if (![0, 1, 2].some((a) => [0, 1, 2].some((b) => inGrounds(ox + (a * CHUNK) / 2, oz + (b * CHUNK) / 2))) && ![...road.query(ox - 30, oz - 30, ox + CHUNK + 30, oz + CHUNK + 30)].length) continue;
    const c = open(`${dir}/${f}`), at = (a, k) => [ox + a[k] / Q, oz + a[k + 1] / Q], keep = (a, what, ok) => { if (!a) return a; const out = []; for (let k = 0; k < a.length; k += 4) ok(...at(a, k)) ? out.push(...a.slice(k, k + 4)) : sum[what]++; return a.constructor.from(out); };
    c.s.trees = Int16Array.from([...(keep(c.s.trees, 'trees', (x, z) => is(x, z) || !(inGrounds(x, z) || by(x, z))) || []), ...(green.get(key) || []).flatMap(([x, z, kind, size]) => (sum.hedges++, [Math.round((x - ox) * Q), Math.round((z - oz) * Q), kind, size]))]);
    c.s.cars = keep(c.s.cars, 'cars', (x, z) => !inGrounds(x, z) || lots.some((r) => pointInRing(x, z, r) || r.some((p, k) => far(x, z, p, r[(k + 1) % r.length]) < CARS)));
    write(`${dir}/${f}`, c), sum.pieces++;
  }
  console.log(JSON.stringify(sum));
}
