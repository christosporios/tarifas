// The bridges and underpasses of the centre. The map was finished without them: its pieces have streets that cross in the plane where one of them really runs over the
// other. This works out how high every street is (bridges.mjs, from what levels.json says), builds the bridges and the cuttings (decks.mjs) and puts them into those pieces (patch.mjs).
// Run it again after `npm run map`:  node tools/levels.mjs
// After a change of `meets` or `besides` in tools/cities:  node tools/levels.mjs --again 13_34 12_34    those pieces alone, and how high the streets are. The others stay as they are
//   src/cities/<id>/lifts.js  how high the streets are, for the page and the city server
//   public/levels/c/*.bin    the pieces that are different now. public/map stays as it is, or everybody who comes back would download all of it again
import fs from 'node:fs';
import { CITY } from '#here';
import * as G from './geo.mjs';
import { lift } from './bridges.mjs';
import { PLACE } from './cities/index.mjs';
import { readHeights } from './gentle.mjs';
import { meets } from './meets.mjs';
import { besides } from './dividers.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const at = (f) => new URL(`../${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const graph = read('public/map/graph.json'), nav = new Nav().read({ ...graph, lifts: [] }, null), H = G.makeHeight(readHeights(at('public/map/height.bin')));
const pairs = (flat, unit) => { const p = flat.slice(); G.fromSteps(p); return Array.from({ length: p.length / 2 }, (_, k) => [p[k * 2] / unit, p[k * 2 + 1] / unit]); };

// ---- how high the streets are
const stations = read('public/map/rail.json').open.filter((o) => o.up < 0).flatMap((o) => o.mid.map((v, k, a) => [v, a[k + 1]]).filter((_, k) => k % 2 === 0));
for (const e of nav.edges) e.tags = {};
for (const [x, z, layer] of read('tools/levels.json')) {
  const e = nav.nearest(x / 10, z / 10, 1, (e) => { const [mx, mz] = nav.at(e, e.len / 2); return Math.hypot(mx - x / 10, mz - z / 10) < 0.2; })?.e;
  if (e && layer < 0 && stations.some(([sx, sz]) => onStreet(e, sx, sz)[0] < e.hw)) continue; // the old line is as deep there as the street would be, and its trains can be seen
  if (e) (e.tags = { layer: String(layer) }), (e.roof = layer < 0);
  else console.log('no street any more at', x / 10, z / 10);
}
const tracks = [...graph.tram.lines.map((l) => pairs(l.pts, 100)), ...read('public/map/rail.json').tracks.map((t) => pairs(t, 10))];
if (process.argv.includes('--again') && fs.existsSync(at(`src/cities/${CITY.id}/lifts.js`))) for (const [i, up] of (await import(`../src/cities/${CITY.id}/lifts.js`)).LIFTS) nav.edges[i].up = up.map((v) => v / 100); // only the pieces
else for (const [e, up] of lift(nav.edges, { fixed: () => false, tracks, names: nav.names, log: console.log })) e.up = up;
meets(nav, PLACE.meets), besides(nav, true); // those of the south are not in this map
const lifted = nav.edges.filter((e) => e.up);
const save = (pieces) => fs.writeFileSync(at(`src/cities/${CITY.id}/lifts.js`), `// Written by tools/levels.mjs. The streets of the centre that run over or under others: [which, cm above the ground at so many places evenly from one end to the other]
export const LIFTS = ${JSON.stringify(lifted.map((e) => [e.i, e.up.map((v) => Math.round(v * 100))]))};
/** So many streets the centre has. With any other number this is not its map, or it has changed since. */
export const STREETS = ${nav.edges.length};
/** The pieces of the city that are in public/levels, and not in public/map. */
export const PIECES = '${pieces.join(' ')}';
`);

// ---- and the pieces they run through
const only = process.argv.filter((a) => /^\d+_\d+$/.test(a)), patch = patcher(nav, H), out = at('public/levels/c/'), done = [], all = {}, there = new Set(read('public/map/index.json').map(([i, j]) => `${i}_${j}`));
if (!only.length) fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
let tris = 0;
for (const name of only.length ? only : [...piecesOf(nav, lifted)].filter((p) => there.has(p)).sort()) {
  const r = patch(name, at(`public/map/c/${name}.bin`));
  if (!r) continue;
  write(new URL(`${name}.bin`, out), r.c);
  done.push(name), (tris += r.triangles);
  for (const [k, n] of Object.entries(r.gone)) all[k] = (all[k] || 0) + n;
}
console.log(done.length, 'pieces,', tris, 'triangles of bridges and tunnels. Gone from the streets that left the ground:', Object.entries(all).map(([k, n]) => `${n} ${k}`).join(', '));
save(only.length ? (await import(`../src/cities/${CITY.id}/lifts.js`)).PIECES.split(' ') : done);
