// Underpasses where two sheets of the map meet. levels.mjs knows only the centre, and there Θηβών ended before it crossed Αθηνών, so the avenue stayed on the ground. The sheet of the west brought the rest of Θηβών, and keeps
// the height of every street that was there before, so its cars drove straight through the junction, past the lights and through each other (a player told us on 30 Dec 2026).
// The same happened again where what lies round all of Athens came (tools/attica.mjs). There it is also bridges that end in the older map: `overs` and `raised` in the same place.
//   node tools/unders.mjs       on the map as it is: after a new map of the west, before the tools that the README names for a change of streets
//   public/dytika/graph.json    how deep the streets of `unders` in tools/cities/athens.mjs are, and their ramps (`lifts`)
//   public/*/c/*.bin            the pieces that they run through, in each sheet that has one there: until the west has come in a page shows that of the centre
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLEAR, crossings, ease, lift, STEP } from './bridges.mjs';
import { PLACE } from './cities/index.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { FOLDERS, ground, inPublic, whole } from './whole.mjs';
import { SHEETS } from '../src/game/sheets.js';
import { Nav } from '../src/game/nav.js';

const NEAR = 3, AROUND = 700; // metres: a new map may have moved the street by so much; and no ramp gets further than that
const SLAB = 2; // metres that a road stays down beyond the edge of the last street above it

/** The streets that PLACE names, by the place halfway along each. */
const named = (nav, list = []) => list.map(([x, z, long]) => {
  const e = nav.nearest(x, z, NEAR + 3, (o) => { const [mx, mz] = nav.at(o, o.len / 2); return o.main && Math.hypot(mx - x, mz - z) < NEAR; })?.e;
  if (!e) throw new Error(`no street any more at ${x}, ${z}: see \`unders\`, \`overs\` and \`raised\` in tools/cities`);
  return Object.assign(e, { long });
});
export const unders = (nav) => named(nav, PLACE.unders);
/** How high a street is that PLACE.raised says it of: [metres along it, metres up], again and again, with an easy way between them. */
export const profile = (e, list) => {
  const n = Math.max(1, Math.round(e.len / STEP)), points = Array.from({ length: list.length / 2 }, (_, k) => [list[2 * k], list[2 * k + 1]]);
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (i / n) * e.len, k = points.findIndex(([at]) => at >= s);
    if (k < 1) return points.at(k)[1];
    const [[a, from], [b, to]] = [points[k - 1], points[k]];
    return Math.round((to + (from - to) * ease((s - a) / (b - a))) * 100) / 100;
  });
};
/** bridges.mjs keeps a tunnel level from one end of its street to the other, and only then lets the ramps begin. Where the side road comes too close for that, they begin right behind the last street above, and are `long` metres long: [before, behind]. Changes `up`, also of the streets that go on from there. */
export function sooner(nav, e, list) {
  const spots = list.flatMap(({ low, up, dl }) => (low.i === e.i ? [[dl - up.hw, dl + up.hw]] : [])), edges = [Math.min(...spots.map((s) => s[0])) - SLAB, Math.max(...spots.map((s) => s[1])) + SLAB], changed = new Set();
  /** How deep it is there: from `edges` on, metres out of the tunnel to either side. */
  const deep = (s) => -CLEAR * Math.min(ease((edges[0] - s) / e.long[0]), ease((s - edges[1]) / e.long[1]));
  const put = (o, at) => { const n = Math.max(1, Math.round(o.len / STEP)); (o.up = Array.from({ length: n + 1 }, (_, k) => Math.round(deep(at((k / n) * o.len)) * 100) / 100)), changed.add(o); };
  put(e, (s) => s);
  for (const [node, begins, out] of [[e.a, 0, -1], [e.b, e.len, 1]]) {
    for (let from = node, far = begins, was = e; out < 0 ? far > edges[0] - e.long[0] : far < edges[1] + e.long[1]; ) {
      const next = nav.nodes[from].all.filter((o) => o !== was && o.cls < 6);
      if (next.length !== 1 || !next[0].up) throw new Error(`the ramp of ${nav.names[e.name][0]} has no room before the next junction at ${nav.nodes[from].x}, ${nav.nodes[from].z}`);
      const [o] = next, start = far, ahead = o.a === from;
      put(o, (s) => start + out * (ahead ? s : o.len - s));
      (far += out * o.len), (from = ahead ? o.b : o.a), (was = o);
    }
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), mine = unders(nav).filter((e) => !e.up), over = named(nav, PLACE.overs).filter((e) => !e.up), high = named(nav, PLACE.raised).filter((e) => JSON.stringify(e.up && [...e.up]) !== JSON.stringify(profile(e, e.long))), changed = new Set(), now = new Set(), gone = {};
  if (mine.length + over.length + high.length) {
    const near = nav.edges.filter((e) => e.pts.some(([x, z]) => [...mine, ...over].some((o) => { const [u, v] = nav.at(o, o.len / 2); return Math.hypot(u - x, v - z) < AROUND; })));
    for (const e of near) e.tags = mine.includes(e) ? { layer: '-1' } : over.includes(e) ? { layer: '1', bridge: 'yes' } : {};
    for (const [e, up] of lift(near, { fixed: (e) => !!e.up, names: nav.names, log: console.log })) (e.up = up), changed.add(e), now.add(e.i);
    for (const e of [...mine, ...over]) if (changed.has(e)) e.roof = mine.includes(e) || e.roof;
      else throw new Error(`${nav.names[e.name][0]} finds no way under the others, or over them`);
    for (const e of high) (e.up = profile(e, e.long)), changed.add(e), now.add(e.i);
    const above = crossings(near.filter((e) => e.main && e.cls < 6).map((e) => Object.assign(e, { floor: mine.includes(e) ? -1 : 0 })));
    for (const e of mine) if (e.long) sooner(nav, e, above);
    const file = inPublic(`${SHEETS.at(-1)}/graph.json`), said = JSON.parse(fs.readFileSync(file, 'utf8')); // what the last sheet says of a street counts, also of one that is not its own (src/game/sheets.js)
    said.lifts = [...said.lifts.filter(([i]) => !now.has(i)), ...[...changed].map((e) => [e.i, e.up.map((v) => Math.round(v * 100))])].sort((a, b) => a[0] - b[0]);
    fs.writeFileSync(file, JSON.stringify(said));
  }
  const patch = patcher(nav, ground(), (e) => now.has(e.i)), done = [];
  for (const name of piecesOf(nav, changed)) for (const folder of FOLDERS) {
    const file = inPublic(`${folder}/c/${name}.bin`), r = fs.existsSync(file) && patch(name, file);
    if (!r) continue;
    write(file, r.c), done.push(`${folder}/${name}`);
    for (const [k, n] of Object.entries(r.gone)) gone[k] = (gone[k] || 0) + n;
  }
  console.log(`${changed.size} streets run under or over others now, in ${done.length} pieces: ${done.join(', ')}. Gone from them:`, Object.entries(gone).map(([k, n]) => `${n} ${k}`).join(', ') || 'nothing');
}
