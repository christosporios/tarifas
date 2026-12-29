// The garages of the city: which place before a real car workshop (tools/cities/<id>-garages.mjs) has, on our map too, a house with a wall to the street that can be opened, and room at the kerb for a cab to stop.
//   [CITY_ID=thessaloniki] node --import tsx tools/garages.mjs        writes src/cities/<id>/garages-map.js. After tools/fuel.mjs, and again after a change of the streets or houses: src/world/mechanic.test.js says when
import { writeFileSync } from 'node:fs';
import { CITY, ROADS } from '#here';
import { PAVED } from '../src/game/stations.js';
import { nav, paved } from './fuel.mjs';
import { pointInRing, toX, toZ } from './geo.mjs';
import { inCity, says } from './whole.mjs';

const NEAR = 45, FUEL = 170, CHECK = 60; // metres from the real workshop at most, and at least from a petrol station and from where the police stand
const ROOM = [3.3, 6.3]; // metres: half as wide as what lies behind the shutter, and how deep that is (src/world/mechanic.js)
const LONG = 10; // metres of kerb that are kept free, as in fuel-map.js

/** Nothing else in the way, and a house that is large enough: it would come out at the back. */
export function fits(p, bits, fuel) {
  const at = (u, v) => [p.x + p.dx * u - p.dz * v, p.z + p.dz * u + p.dx * v], far = (list, m) => list.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > m), [w, d] = ROOM;
  if (!nav.names[p.e.name] || !far(fuel, FUEL) || !far(ROADS.checks.map((s) => [s[1], s[2]]), CHECK)) return false;
  return [-w, -w / 2, 0, w / 2, w].every((u) => [0.5, d / 2, d].every((v) => { const [x, z] = at(u, p.deep + v); return bits.some((b) => b.houses.some((h) => pointInRing(x, z, h))); }));
}
if (process.argv[1] === import.meta.filename) {
  const { default: real } = await import(`./cities/${CITY.id}-garages.mjs`), { FUEL: fuel } = await says('fuel-map.js'), rows = [], dm = (v) => Math.round(v * 10) / 10;
  for (const [lat, lon, along = 0] of real) {
    const p = paved(toX(lon), toZ(lat), NEAR, { narrow: 1.7, corner: [13, 13], halt: 9, fits: (q, bits) => fits(q, bits, fuel) });
    console.log(p ? `${nav.names[p.e.name][0]}: pavement ${p.deep.toFixed(1)} m wide, ${Math.round(p.off)} m from the real one` : `no room for ${lat}, ${lon}`);
    if (p) rows.push(`  [${[dm(p.x + p.dx * along - p.dz * PAVED), dm(p.z + p.dz * along + p.dx * PAVED), Math.round(Math.atan2(p.dz, p.dx) * 1000), LONG, dm(p.deep), 1].join(', ')}],`);
  }
  writeFileSync(inCity('garages-map.js'), `// Written by tools/garages.mjs. Garages, in rows like those of the petrol stations on the pavement (fuel-map.js): x and z of a place ${PAVED} m from the kerb, which way the street goes there in thousandths (the kerb is to the left of that), how much of the kerb is kept free, how wide the pavement is, and a 1.\nexport const GARAGES = [\n${rows.join('\n')}\n];\n`);
  console.log(`${rows.length} of ${real.length} garages`);
}
