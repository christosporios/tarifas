// A bridge over a small river lies hardly higher than its banks, but tools/bridges.mjs gives each the five metres that one over a street needs. PLACE.lower in tools/cities/<id>.mjs has [x, z, metres that the highest point of such a bridge is above its banks].
//   CITY_ID=larissa node tools/lower.mjs        on the map as it is, and as often as one likes. After even.mjs; then dividers, poles and pieces
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { theGround } from './camber.mjs';
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const NEAR = 25; // metres from the place to a street of the bridge; those that join it there up in the air come down with it

/** The streets off the ground there, and how high their highest point is. */
export function bridge(nav, x, z) {
  const all = new Set([...nav.hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)].map((o) => o.e).filter((e) => e.up));
  for (const e of all) for (const n of [e.a, e.b]) for (const o of nav.nodes[n].all) if (o.up && Math.abs(o.up[o.a === n ? 0 : o.up.length - 1]) > 0.02) all.add(o);
  return { all, top: Math.max(0, ...[...all].flatMap((e) => e.up)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { nav, sheet, base } = theGround(), file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), moved = new Set(), before = new Set();
  for (const [x, z, high] of PLACE.lower || []) {
    const { all, top } = bridge(nav, x, z);
    if (top <= high + 0.05) continue;
    for (const name of piecesOf(nav, all)) before.add(name);
    for (const e of all) (e.up = e.up.map((v) => Math.round(((v * high) / top) * 100) / 100)), moved.add(e);
    console.log(`${nav.names[[...all][0].name]?.[0]}: ${all.size} streets, ${top.toFixed(1)} -> ${high} m`);
  }
  if (moved.size) {
    const patch = patcher(nav, G.makeHeight(base, sheet), (e) => moved.has(nav.edges[e.i])); // it asks with copies of them
    for (const [i, up] of graph.lifts) { const e = nav.edges[i]; if (moved.has(e)) up.splice(0, up.length, ...e.up.map((v) => Math.round(v * 100))); }
    fs.writeFileSync(file, JSON.stringify(graph));
    let n = 0;
    for (const name of before) { const f = inPublic(`map/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f); if (r) write(f, r.c), n++; }
    console.log('built again in', n, 'pieces');
  }
}
