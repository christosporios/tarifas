// Ramps come down to the street that they lead to. Whatever lifts a fast road can leave the foot of its ramps in the air: when the bridge to Αντίρριο was raised, its slip roads still crossed Σώμερσετ up to 1.8 m above it, so that
// whoever drove along the street went over a hump, or under cars that hung in the air, and hit the side of the ramp. This lets such ramps down, in the map as it is:
//   CITY_ID=patra node tools/landings.mjs [--dry]     after build-map.mjs, or whatever else changes how high streets are; then dividers.mjs and pieces.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { STEP } from './bridges.mjs';
import { readHeights } from './gentle.mjs';
import { CENTRE, makeHeight } from './geo.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { bores } from './tunnels.mjs';
import { inPublic, whole } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const APART = 0.35; // metres between two streets at a junction that one sees and feels
const SAGS = 0.6; // metres: a street that is no higher was only taken along by the ramp
const FOOT = 0.03; // metres: so high a ramp still is where it lands. With nothing at all the hole in the ground under it would be open (decks.mjs)
const GRADE = 0.065, SOFT = 8; // how much steeper than the ground a ramp gets, and in how many metres
const ramp = (e) => e.cls <= 1;

/** The junctions where a ramp and a street are not as high as each other: [node, how far apart]. */
export function hanging(nav) {
  const at = new Map();
  for (const e of nav.edges) if (!e.none && e.cls < 6) for (const [n, v] of [[e.a, e.up?.[0] || 0], [e.b, e.up?.at(-1) || 0]]) at.has(n) ? at.get(n).push([e, v]) : at.set(n, [[e, v]]);
  return [...at].map(([n, all]) => [n, Math.max(...all.map((o) => o[1])) - Math.min(...all.map((o) => o[1])), all]).filter(([, d]) => d > APART);
}
/** How high the streets are once these ramps are down: street -> metres above the ground, at so many places evenly from one end to the other. */
export function landed(nav) {
  const far = new Map(), next = [], out = new Map();
  for (const [n, , all] of hanging(nav)) if (all.some(([e]) => ramp(e)) && all.some(([e, v]) => !ramp(e) && v < SAGS)) next.push([n, 0]);
  const ends = new Map();
  for (const e of nav.edges) if (e.up && ramp(e)) for (const n of [e.a, e.b]) ends.has(n) ? ends.get(n).push(e) : ends.set(n, [e]);
  const feet = new Set(next.map(([n]) => n));
  while (next.length) {
    const [n, d] = next.sort((p, q) => q[1] - p[1]).pop();
    if (far.has(n)) continue;
    far.set(n, d);
    for (const e of ends.get(n) || []) next.push([e.a === n ? e.b : e.a, d + e.len]);
  }
  for (const e of nav.edges) {
    if (!e.up) continue;
    const sags = !ramp(e) && (feet.has(e.a) || feet.has(e.b)) && e.up.every((v) => v >= 0 && v < SAGS), n = Math.max(1, Math.round(e.len / STEP));
    if (!sags && !(ramp(e) && (far.has(e.a) || far.has(e.b)))) continue;
    const up = Array.from({ length: n + 1 }, (_, k) => {
      const s = (k / n) * e.len, d = Math.min((far.get(e.a) ?? 1e9) + s, (far.get(e.b) ?? 1e9) + e.len - s), v = liftAt(e, s);
      return Math.round(Math.min(v, sags ? FOOT : FOOT + GRADE * (Math.hypot(d, SOFT) - SOFT)) * 100) / 100;
    });
    if (up.some((v, k) => Math.abs(v - liftAt(e, (k / n) * e.len)) > 0.01)) out.set(e, up);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (CITY.south) throw new Error('only for a city that is one sheet');
  const { graph, places } = whole(), nav = new Nav().read(graph, places), file = inPublic('map/graph.json'), said = JSON.parse(fs.readFileSync(file, 'utf8')), H = makeHeight(readHeights(inPublic('map/height.bin')), CENTRE);
  const now = landed(nav), were = new Map([...now.keys()].map((e) => [e, e.up])), before = piecesOf(nav, [...now.keys()]), lifts = new Map(said.lifts);
  for (const [e, up] of now) console.log(' ', e.i, nav.names[e.name]?.[0] || '-', Math.round(e.len), 'm:', were.get(e).map((v) => v.toFixed(1)).join(' '), '->', up.map((v) => v.toFixed(1)).join(' ')), (e.up = up), lifts.set(e.i, up.map((v) => Math.round(v * 100)));
  console.log(now.size, 'streets lower, still hanging:', hanging(nav).length);
  if (!process.argv.includes('--dry') && now.size) {
    fs.writeFileSync(file, JSON.stringify({ ...said, lifts: [...lifts].sort((a, b) => a[0] - b[0]) }));
    for (const { all } of bores(nav)) for (const { e } of all) e.roof = e.bore = true;
    const ids = new Set([...now.keys()].map((e) => e.i)), patch = patcher(nav, H, (e) => ids.has(e.i));
    let pieces = 0;
    for (const name of new Set([...before, ...piecesOf(nav, [...now.keys()])])) { const f = inPublic(`map/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f); if (r) write(f, r.c), pieces++; }
    console.log('built again in', pieces, 'pieces');
  }
}
