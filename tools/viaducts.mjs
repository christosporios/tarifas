// Roads of the south that run on a bridge from one end to the other. Its map lifts a street where it crosses another one and lets it down again right after that (bridges.mjs), so 600 m of
// Ηετιώνεια Ακτή, above the port of Piraeus, lay on the ground with trees along them. This keeps the streets of `viaducts` in tools/cities/athens.mjs up from end to end, in the map as it is:
//   node tools/viaducts.mjs    after a new map of the south, before the tools that the README names for a change of streets, and once more after straight.mjs, which moves the lanes
//   public/south/graph.json    how high they are (`lifts`), and that nobody parks there
//   public/south/c/*.bin       the pieces that they run through, with a line between their lanes
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLEAR, ease, GRADE, STEP } from './bridges.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { lines, open } from './halfup.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { PLACE } from './cities/index.mjs';
import { ground, inPublic, whole } from './whole.mjs';
import { SHEETS } from '../src/game/sheets.js';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const NEAR = 3; // metres: a new map may have moved the street by so much
const SEEN = 0.02; // metres up or down that nobody sees
const Q = 50, DASH = [10, 12], FAR = 1.4; // stored units per metre, how wide the line between two lanes is, and from how far away one belongs to them, metres

/** How high these streets are when they stay up between their ends: street -> metres above the ground, at so many places evenly from one end to the other. */
export function raised(nav, streets) {
  const out = new Map(), all = new Set(streets), meet = (n) => nav.nodes[n].all.filter((o) => o.cls < 6), whole = (n) => meet(n).every((o) => all.has(o));
  for (const e of streets) {
    const n = Math.max(1, Math.round(e.len / STEP)), was = Array.from({ length: n + 1 }, (_, k) => liftAt(e, (k / n) * e.len)), up = was.map(() => CLEAR);
    for (const end of [0, 1]) {
      if (whole(end ? e.b : e.a)) continue; // the bridge goes on
      const at = (k) => (end ? n - k : k), top = was.findIndex((_, k) => was[at(k)] > CLEAR - SEEN);
      if (top >= 0) { for (let k = 0; k < top; k++) up[at(k)] = was[at(k)]; continue; } // it has a ramp there already
      // the ramp begins where the street has parted from those that stay up
      const low = was[at(0)], beside = meet(end ? e.a : e.b).filter((o) => o !== e && !(o.a === e.b || o.b === e.a)), parts = (k) => { const [x, z] = nav.at(e, (at(k) / n) * e.len); return !beside.some((o) => onStreet(o, x, z)[0] < o.hw + e.hw + 0.4); };
      let far = n;
      while (far > 1 && !parts(far)) far--;
      const long = Math.min((1.5 * (CLEAR - low)) / GRADE, (far / n) * e.len);
      for (let k = 0; k <= n; k++) up[at(k)] = Math.min(up[at(k)], CLEAR - (CLEAR - low) * ease(((k / n) * e.len) / long));
    }
    out.set(e, up.map((v) => Math.round(v * 100) / 100));
  }
  return out;
}
/** The streets that PLACE names. */
export const viaducts = (nav) => (PLACE.viaducts || []).map(([x, z]) => {
  const e = nav.nearest(x, z, NEAR + 3, (o) => { const [mx, mz] = nav.at(o, o.len / 2); return o.main && Math.hypot(mx - x, mz - z) < NEAR; })?.e;
  if (!e) throw new Error(`no street any more at ${x}, ${z}: see \`viaducts\` in tools/cities`);
  return e;
});

/** What is painted between the lanes of these streets where they are off the ground: each(where its row begins, [metres to the right of the middle, and where it belongs], which way the street goes). */
export function dashes(streets, nav, i, j, high = [], each) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (let k = 0; k < high.length; k += 8) {
    if (high[k + 5] || !DASH.includes(high[k + 4])) continue;
    const x = ox + (high[k] + high[k + 2]) / 2 / Q, z = oz + (high[k + 1] + high[k + 3]) / 2 / Q;
    for (const e of streets) {
      const [far, s] = onStreet(e, x, z);
      if (far > e.hw) continue;
      const [mx, mz, dx, dz] = nav.at(e, s), off = (z - mz) * dx - (x - mx) * dz, along = (high[k + 2] - high[k]) * dx + (high[k + 3] - high[k + 1]) * dz;
      if (Math.abs(along) < 0.98 * Math.hypot(high[k + 2] - high[k], high[k + 3] - high[k + 1])) continue;
      const to = lines(e).reduce((b, v) => (Math.abs(v - off) < Math.abs(b - off) ? v : b), Infinity);
      if (Math.abs(to - off) < FAR && Math.abs(off) < e.hw - 1) { each(k, [off, to], [dx, dz]); break; }
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), streets = viaducts(nav), parts = SHEETS.slice(1).map((name) => ({ name, said: JSON.parse(fs.readFileSync(inPublic(`${name}/graph.json`), 'utf8')) })), now = new Set();
  for (const [e, up] of raised(nav, streets)) if (up.length !== e.up?.length || up.some((v, k) => Math.abs(v - e.up[k]) > SEEN)) (e.up = up), now.add(e.i);
  const changed = nav.edges.filter((e) => now.has(e.i)), gone = {};
  for (const e of changed) {
    const { said } = parts.findLast(({ said }) => e.i >= said.after[2] || said.now.edges.some(([i]) => i === e.i)); // the last of them that says something about it is the one that counts
    const row = said.edges[e.i - said.after[2]] || said.now.edges.find(([i]) => i === e.i)[1]; // without cars at the kerb, and its lanes as they are without those: see `street` in src/game/nav.js
    said.lifts = [...said.lifts.filter(([i]) => i !== e.i), [e.i, e.up.map((v) => Math.round(v * 100))]].sort((a, b) => a[0] - b[0]);
    (row[11] = 0), row.length > 14 && (row.length = 14), (e.kerbside = e.kerbleft = 0), (e.laid = undefined);
  }
  if (changed.length) for (const { name, said } of parts) fs.writeFileSync(inPublic(`${name}/graph.json`), JSON.stringify(said));
  const patch = patcher(nav, ground(), (e) => now.has(e.i)), piece = (name) => inPublic(`${parts.findLast((p) => fs.existsSync(inPublic(`${p.name}/c/${name}.bin`)))?.name ?? 'south'}/c/${name}.bin`);
  let pieces = 0, moved = 0;
  for (const name of piecesOf(nav, changed)) {
    const r = fs.existsSync(piece(name)) && patch(name, piece(name));
    if (!r) continue;
    write(piece(name), r.c), pieces++;
    for (const [k, n] of Object.entries(r.gone)) gone[k] = (gone[k] || 0) + n;
  }
  for (const name of piecesOf(nav, streets)) {
    if (!fs.existsSync(piece(name))) continue;
    const c = open(piece(name)), high = c.s.markHigh, was = moved;
    dashes(streets, nav, ...name.split('_').map(Number), high, (k, [off, to], [dx, dz]) => {
      if (Math.abs(to - off) < 0.03) return;
      for (const q of [0, 2]) (high[k + q] = Math.round(high[k + q] - dz * (to - off) * Q)), (high[k + q + 1] = Math.round(high[k + q + 1] + dx * (to - off) * Q));
      moved++;
    });
    if (moved > was) write(piece(name), c);
  }
  console.log(`${changed.length} streets are up from one end to the other now, in ${pieces} pieces, and ${moved} lines moved to their lanes. Gone from them:`, Object.entries(gone).map(([k, n]) => `${n} ${k}`).join(', ') || 'nothing');
}
