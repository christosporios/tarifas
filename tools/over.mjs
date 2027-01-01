// Bridges over a railway, and how wide a bridge is. tools/bridges.mjs lifts a street only where it crosses another one, so a road over nothing but tracks lay flat across them. PLACE.over in tools/cities/<id>.mjs has { at: [x, z] of a street that OpenStreetMap has as a bridge,
// ramp: metres that its road takes to come down on either side }, or { at, hw: half the width of a bridge that is there, which tools/widen.mjs leaves alone }. The whole street stays up, and the ramps lie on those that go on from it.
//   CITY_ID=larissa node tools/over.mjs        on the map as it is, and as often as one likes. After widen, verge and lower; then dividers, railside, poles, avenues and pieces
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLEAR, ease, STEP } from './bridges.mjs';
import { theGround } from './camber.mjs';
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';
import { bridge } from './lower.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const TRACK = 2.2; // metres from the middle of a track to where a pillar may stand

/** How high the bridge there and its ramps are: street -> metres above the ground, at so many places evenly from one end to the other. */
export function raised(nav, { at: [x, z], ramp }) {
  const deck = nav.nearest(x, z, 12, (e) => e.cls < 6).e, out = new Map([[deck, Array.from({ length: Math.max(2, Math.round(deck.len / STEP) + 1) }, () => CLEAR)]]);
  for (const start of [deck.a, deck.b]) for (let node = start, from = deck, gone = 0; gone < ramp; ) {
    const next = nav.nodes[node].all.filter((e) => e !== from && e.cls < 6);
    if (next.length !== 1) throw new Error(`the ramp at ${x}, ${z} meets another street after ${Math.round(gone)} m`);
    const [e] = next, n = Math.max(1, Math.round(e.len / STEP)), up = Array.from({ length: n + 1 }, (_, k) => Math.round(CLEAR * ease((gone + (k / n) * e.len) / ramp) * 100) / 100);
    out.set(e, e.a === node ? up : up.reverse());
    (gone += e.len), (node = e.a === node ? e.b : e.a), (from = e);
  }
  return out;
}
/** Strips along the tracks, where no pillar may stand: { rings }. */
export const tracks = () => JSON.parse(fs.readFileSync(inPublic('map/rail.json'), 'utf8')).tracks.flatMap((t) => {
  const out = [];
  let [x, z] = [t[0] / 10, t[1] / 10];
  for (let k = 2; k < t.length; k += 2) {
    const [u, v] = [x + t[k] / 10, z + t[k + 1] / 10], l = Math.hypot(u - x, v - z) || 1, a = ((v - z) / l) * TRACK, b = ((u - x) / l) * TRACK;
    out.push({ rings: [[[x + a, z - b], [u + a, v - b], [u - a, v + b], [x - a, z + b]]] }), ([x, z] = [u, v]);
  }
  return out;
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { nav, sheet, base } = theGround(), file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), moved = new Set();
  for (const { at, hw } of PLACE.over || []) if (hw) for (const e of bridge(nav, ...at).all) if (e.hw < hw && e.name === nav.nearest(...at, 12, (o) => o.cls < 3).e.name) (e.hw = hw), (graph.edges[e.i][5] = hw * 10), moved.add(e);
  for (const place of PLACE.over || []) if (place.ramp) for (const [e, up] of raised(nav, place)) {
    if (e.up?.length === up.length && up.every((v, k) => Math.abs(v - e.up[k]) < 0.02)) continue;
    (e.up = up), moved.add(e);
    graph.lifts = [...graph.lifts.filter(([i]) => i !== e.i), [e.i, up.map((v) => Math.round(v * 100))]].sort((a, b) => a[0] - b[0]);
  }
  if (moved.size) {
    fs.writeFileSync(file, JSON.stringify(graph));
    const patch = patcher(nav, G.makeHeight(base, sheet), (e) => moved.has(nav.edges[e.i]), tracks()), gone = {}; // it asks with copies of them
    let n = 0;
    for (const name of piecesOf(nav, moved)) {
      const f = inPublic(`map/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f);
      if (!r) continue;
      write(f, r.c), n++;
      for (const [k, v] of Object.entries(r.gone)) gone[k] = (gone[k] || 0) + v;
    }
    console.log(`${moved.size} streets, built again in ${n} pieces. Gone:`, Object.entries(gone).map(([k, v]) => `${v} ${k}`).join(', ') || 'nothing');
  }
}
