// Takes away street trees and shrubs that a photograph does not show. The map plants trees along every avenue and oleanders on every strip in the middle of one, and on every island of some size.
//   CITY_ID=larissa node tools/thinned.mjs        works on the map as it is, and may run as often as one likes. `thinned` in tools/cities/<id>.mjs says where. After tools/build-map.mjs, before tools/halfup.mjs and pieces
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { open, Town, whole, write } from './halfup.mjs';
import { OLEANDER } from './streets.mjs';
import { bare } from './verge.mjs';

const Q = 50; // stored units per metre
const ROW = 3.5; // metres from the kerb: what stands further back is no street tree, and photographs do show trees there
const NEAR = 80; // metres from the middle of a roundabout
const STRIP = 20; // metres: no strip is wider
const WIDE = 14; // metres from the middle of a street, for its half and ROW, and for the strip in the middle

/** Is a place on the strip between the two directions of an avenue? Between the halves of a smaller street there may be a square, as before the station of Larissa. */
function between(nav, x, z) {
  const q = nav.nearest(x, z, 14, (e) => e.one && e.cls < 3);
  if (!q) return false;
  const [mx, mz, dx, dz] = nav.at(q.e, q.s);
  if ((z - mz) * dx - (x - mx) * dz > 0) return false; // to the right of whoever drives there
  return [...nav.hash.query(x - STRIP, z - STRIP, x + STRIP, z + STRIP)].some(({ e }) => {
    if (e === q.e || !e.one || e.cls > 2) return false;
    const o = nav.nearest(x, z, STRIP, (v) => v === e);
    if (!o) return false;
    const [ax, az, ux, uz] = nav.at(e, o.s);
    return ux * dx + uz * dz < -0.8 && (z - az) * ux - (x - ax) * uz < 0;
  });
}
/** What goes, as a question to ask of a place. { streets: names of avenues, strips: those among them where no shrubs grow in the middle either, islands: [x, z] of roundabouts with nothing but a lawn, and no shrubs between the directions of the streets that come to them } */
export function goes(nav, { streets, strips, islands = [] }) {
  const rounds = islands.map(([x, z]) => { const q = nav.nearest(x, z, 60, (e) => e.cls < 5 && e.one); return [x, z, q.d - q.e.hw]; });
  return (x, z, kind) => {
    const road = nav.nearest(x, z, WIDE, (e) => bare(nav, e));
    if (road && road.d < road.e.hw + ROW) return true;
    if (rounds.some(([a, b, r]) => { const d = Math.hypot(x - a, z - b); return d < r || (d < NEAR && between(nav, x, z)); })) return true;
    const q = nav.nearest(x, z, WIDE, (e) => e.one && e.cls < 3), name = q && nav.names[q.e.name]?.[0];
    if (!q || !streets?.test(name)) return false;
    return between(nav, x, z) ? kind !== OLEANDER || !!strips?.test(name) : q.d < q.e.hw + ROW;
  };
}
/** Every tree of the map: the piece it is in, and where. */
export function* trees(town) {
  for (const [k, files] of town.files) for (const f of files) {
    const [i, j] = k.split('_').map(Number), c = open(f), T = c.s.trees || [];
    yield { f, c, T, at: Array.from({ length: T.length / 4 }, (_, n) => [X0 + i * CHUNK + T[n * 4] / Q, Z0 + j * CHUNK + T[n * 4 + 1] / Q, T[n * 4 + 2]]) };
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url) && PLACE.thinned) {
  const gone = goes(whole(), PLACE.thinned);
  let n = 0, pieces = 0;
  for (const { f, c, T, at } of trees(new Town())) {
    const stay = at.flatMap(([x, z, kind], k) => (gone(x, z, kind) ? [] : [...T.subarray(k * 4, k * 4 + 4)]));
    if (stay.length === T.length) continue;
    (n += (T.length - stay.length) / 4), pieces++, (c.s.trees = Int16Array.from(stay)), write(f, c);
  }
  console.log(`${n} trees and shrubs gone, in ${pieces} pieces`);
}
