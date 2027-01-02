// The quay of Πασαλιμάνι is no street: nobody drives, stops or parks there, people walk in the middle of it. Puts that into graph.json, on the map as it is, and may run as often as one likes. What it looks like: src/cities/athens/zea.js.
//   usage: node tools/promenade.mjs        after tools/build-map.mjs --south, before tools/halfup.mjs and tools/poles.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { whole } from './halfup.mjs';
import { inPublic } from './whole.mjs';

const BARE = 60000, HALF = 3, FAR = 30; // nobody parks and hardly anybody drives (src/game/nav.js); half as wide as what is left of the asphalt, and how far from it people walk, in tenths of a metre
const NAME = 'Νικολάου Γουλανδρή', BEGINS = [-7619, 4440]; // before the bollards is where cars turn round
/** The streets of the quay, and the stub beside it. */
export const quay = (nav) => {
  const all = nav.edges.filter((e) => e && nav.names[e.name]?.[0] === NAME && e.pts.some(([x, z]) => x < -7390 && x > -7815 && z > 4060 && z < 4436)), ends = new Set(all.flatMap((e) => [e.a, e.b]).filter((n) => Math.hypot(nav.nodes[n].x - BEGINS[0], nav.nodes[n].z - BEGINS[1]) > 3));
  return nav.edges.filter((e) => e && (all.includes(e) || (e.cls === 6 && e.len < 12 && (ends.has(e.a) || ends.has(e.b)))));
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = inPublic('south/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), nav = whole(), first = graph.after[2];
  for (const e of quay(nav)) {
    const row = graph.edges[e.i - first], long = Math.round(e.len * 10);
    (row[5] = HALF), (row[7] = 0), (row[10] = FAR), (row[11] = BARE), (row[12] = e.cls < 5 && long > 200 ? [10, long - 10, 5, FAR, 10, long - 10, 5, FAR] : 0);
    console.log(`row ${e.i - first}, street ${e.i}: ${Math.round(e.len)} m`);
  }
  fs.writeFileSync(file, JSON.stringify(graph));
}
