// The nail salons of the city: made up, every one of them, but where there could be one: on a street with many shops, with a house whose ground floor can be opened and room at the kerb for a cab, far from each other, from the garages and from the petrol.
//   [CITY_ID=thessaloniki] node --import tsx tools/salons.mjs        writes src/cities/<id>/salons-map.js. After tools/garages.mjs, and again after a change of the streets or houses: src/world/salon.test.js says when
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { CITY, ROADS } from '#here';
import { PAVED } from '../src/game/stations.js';
import { nav, paved, town } from './fuel.mjs';
import { fits } from './garages.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { open } from './halfup.mjs';
import { inCity } from './whole.mjs';

const MANY = { athens: 10, thessaloniki: 7, patra: 5, larissa: 4, volos: 4, london: 7 }; // the owner wants three to ten in every city
const APART = 1300, GARAGE = 260, CELL = 120, NEAR = 60, LONG = 10; // metres: between two of them, from a garage, the squares in which shops are counted, from the middle of one to the place, and how much of the kerb is kept free

const NOT = { larissa: [[-1893, -2949]] }; // where src/world/salon.test.js has found that the kerb is not free, or that the house does not open

/** The shops, x and z in turn: of the city's list, or where there is none (London) of the map itself. */
function listed() {
  if (existsSync(inCity('trades.bin'))) { const raw = readFileSync(inCity('trades.bin')); return new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)); }
  return [...town.files].flatMap(([k, [f]]) => { const [i, j] = k.split('_').map(Number); return (open(f).shops || []).flatMap(([x, z]) => [Math.round(X0 + i * CHUNK + x / 50), Math.round(Z0 + j * CHUNK + z / 50)]); });
}
const shops = listed(), cells = new Map();
for (let k = 0; k < shops.length; k += 2) { const key = `${Math.floor(shops[k] / CELL)} ${Math.floor(shops[k + 1] / CELL)}`, c = cells.get(key) ?? cells.set(key, { n: 0, x: 0, z: 0 }).get(key); c.n++, (c.x += shops[k]), (c.z += shops[k + 1]); }
const busy = [...cells.values()].map(({ n, x, z }) => ({ n, x: x / n, z: z / n })).sort((a, b) => b.n - a.n || a.x - b.x), out = [], dm = (v) => Math.round(v * 10) / 10, far = (list, x, z, m) => list.every((p) => Math.hypot((p.x ?? p[0]) - x, (p.z ?? p[1]) - z) > m);
for (const { n, x, z } of busy) {
  if (out.length >= MANY[CITY.id] || n < 6) break;
  if (!far([...out, ...(NOT[CITY.id] || [])], x, z, APART + NEAR) || !far(ROADS.garages, x, z, GARAGE + NEAR)) continue;
  const p = paved(x, z, NEAR, { narrow: 1.7, corner: [13, 13], halt: 9, fits: (q, bits) => q.e.cls > 1 && q.e.cls < 5 && fits(q, bits, ROADS.fuel) });
  if (p) out.push(p), console.log(`${nav.names[p.e.name][0]}: ${n} shops around, pavement ${p.deep.toFixed(1)} m wide`);
}
writeFileSync(inCity('salons-map.js'), `// Written by tools/salons.mjs. Nail salons, in rows like those of the garages (garages-map.js). None of them is a real one.\nexport const SALONS = [\n${out.map((p) => `  [${[dm(p.x - p.dz * PAVED), dm(p.z + p.dx * PAVED), Math.round(Math.atan2(p.dz, p.dx) * 1000), LONG, dm(p.deep), 1].join(', ')}],`).join('\n')}\n];\n`);
console.log(`${out.length} salons`);
