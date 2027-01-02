// Round Athens a few outlines of the map lie on a street where no house can be: over the way out of a tunnel of Αττική Οδός, or a house that OpenStreetMap has on the lanes. Whoever drove there ran into its wall. They are not built.
//   node tools/cleared.mjs        takes them out of public/attica/c, and may run as often as one likes: before forecourt.mjs, and once more after poles.mjs
// The same goes for the few parked cars beside which no cab gets through, and those that a wooden pole stands in.
// A house that a bridge goes over stays, and so does one over a closed tunnel, and one that is only grazed by a corner.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, Hash, pointInRing, X0, Z0 } from './geo.mjs';
import { Town, whole } from './halfup.mjs';
import { gone as left, HALF, half, up } from '../src/world/halfup.js';
import { Flow } from '../src/game/flow.js';
import { open, write } from './patch.mjs';
import { inPublic, says } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';

/** The roofs over the pumps and the shops of the service areas (ΣΕΑ) of Αττική Οδός: OpenStreetMap has them as houses, and here they are petrol stations of ours (THERE in tools/cities/athens-fuel.mjs). */
const PUMPS = [[12664, 570.4], [12645.4, 581.8], [12692.7, 386.5], [12712.5, 375]];
/** Lamps that a cab brushed on its way round the corner: [x, z], and how far they move. */
const LAMPS = [[5088, -13069.7, -2.2, -1.4]];
const Q = 50, LANDMARK = 6, STREETS = 4, EVERY = 2, FEW = 3, SIDE = 1.9, ROOF = 4.4, LANE = 1.001, CLEAR = 1.34; // the kind that somebody drew by hand; classes of streets; metres from one place looked at to the next; so many of them may be under a house; metres from the edge of a street that count as grazed; and how deep a tunnel has a roof; and from the middle of a lane to a car that stands half on the pavement beside it, or to the middle of a lamp

/** The houses of a piece: where each is in its numbers, and its outline in metres. */
export function outlines(B, ox, oz) {
  const out = [];
  for (let q = 0; q < B.length; ) {
    const from = q, style = B[q], high = B[q + 2] / 10, seed = B[q + 3], rings = [];
    q += 6;
    for (let r = B[q - 1]; r > 0; r--) { const m = B[q++]; rings.push(Array.from({ length: m }, (_, n) => [ox + B[q + n * 3] / Q, oz + B[q + n * 3 + 1] / Q])), (q += m * 3); }
    out.push({ from, to: q, style, high, seed, rings });
  }
  return out;
}
/** Whether a street that is `up` metres over the ground there meets a house so high. */
export const meets = (up, high) => up > -ROOF && up < high - 1;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), town = new Town(), { GONE } = await says('gone.js'), hash = new Hash(40), pieces = new Map();
  for (const [k, files] of town.files) for (const f of files.filter((f) => f.includes('/attica/'))) {
    const [i, j] = k.split('_').map(Number), gone = new Set((GONE[k] || []).map(([seed]) => seed)), list = outlines(open(f).s.bld || [], X0 + i * CHUNK, Z0 + j * CHUNK);
    for (const h of list) if (!gone.has(h.seed) && h.style !== LANDMARK) { const [x, z] = [0, 1].map((a) => h.rings[0].map((p) => p[a])); hash.insert(Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z), Object.assign(h, { f, hits: 0 })); }
  }
  const from = nav.edges.length - JSON.parse(fs.readFileSync(inPublic('attica/graph.json'), 'utf8')).edges.length;
  for (const e of nav.edges) if (e?.main && e.i >= from && e.cls <= STREETS) for (let s = 0; s <= e.len; s += EVERY) {
    const [x, z, dx, dz] = nav.at(e, s), up = liftAt(e, s), side = Math.max(0, e.hw - (e.cls ? SIDE : 0.8));
    for (const o of [-side, 0, side]) { const a = x - dz * o, b = z + dx * o; for (const h of hash.query(a, b, a, b)) if (meets(up, h.high) && pointInRing(a, b, h.rings[0]) && !h.rings.slice(1).some((r) => pointInRing(a, b, r)) && ++h.hits === FEW) pieces.has(h.f) ? pieces.get(h.f).push(h) : pieces.set(h.f, [h]); }
  }
  for (const [x, z] of PUMPS) for (const h of hash.query(x, z, x, z)) if (pointInRing(x, z, h.rings[0]) && h.hits < FEW) (h.hits = FEW), pieces.has(h.f) ? pieces.get(h.f).push(h) : pieces.set(h.f, [h]);
  for (const [f, list] of pieces) {
    const c = open(f), B = [...c.s.bld];
    for (const h of list.sort((a, b) => b.from - a.from)) B.splice(h.from, h.to - h.from);
    (c.s.bld = c.s.bld.constructor.from(B)), write(f, c);
  }
  console.log([...pieces.values()].flat().length, 'houses stood on a street:', [...pieces.values()].flat().map((h) => h.rings[0][0].map(Math.round).join()).join(' '));
  const parked = [], wood = new Hash(12), lanes = new Hash(12), flow = new Flow(nav, 0);
  for (const e of nav.edges) if (e && (half(e.kerbside) || half(e.kerbleft))) for (const dir of [1, -1]) for (let k = 0; k < flow.lanes(e, dir).n; k++) {
    const L = flow.lane(e, dir, k);
    for (let d = 0; d <= L.len; d += 0.5) { const [x, z] = L.at(d, [0, 0]); lanes.insert(x, z, x, z, { x, z }); }
  }
  for (const p of town.poles) wood.insert(p.x, p.z, p.x, p.z, p);
  for (const [k, files] of town.files) for (const f of files.filter((f) => f.includes('/attica/'))) {
    const [i, j] = k.split('_').map(Number), c = open(f), S = c.s.cars || [], stay = [];
    for (let q = 0; q < S.length; q += 4) {
      const x = X0 + i * CHUNK + S[q] / Q, z = Z0 + j * CHUNK + S[q + 1] / Q, h = S[q + 2] / 1000, C = Math.cos(h), N = Math.sin(h);
      const pole = up(S[q + 3]) && [...wood.query(x - 4, z - 4, x + 4, z + 4)].some((p) => Math.hypot(Math.max(0, Math.abs((p.x - x) * C + (p.z - z) * N) - 2.35), Math.max(0, Math.abs((p.z - z) * C - (p.x - x) * N) - HALF)) < 0.1);
      const close = up(S[q + 3]) && [...lanes.query(x - 4, z - 4, x + 4, z + 4)].some((p) => Math.hypot(Math.max(0, Math.abs((p.x - x) * C + (p.z - z) * N) - 2.35), Math.max(0, Math.abs((p.z - z) * C - (p.x - x) * N) - HALF)) < LANE);
      if (pole || close || (!left(S[q + 3]) && !town.passed(nav, x, z, h))) parked.push([Math.round(x), Math.round(z)].join()); else stay.push(...S.slice(q, q + 4));
    }
    if (stay.length < S.length) (c.s.cars = S.constructor.from(stay)), write(f, c);
  }
  console.log(parked.length, 'parked cars were in the way:', parked.join(' '));
  for (const [x, z, dx, dz] of LAMPS) {
    const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), f = inPublic(`attica/c/${i}_${j}.bin`), c = open(f), L = c.s.lamps || [], k = Array.from(L).findIndex((_, q) => q % 4 === 0 && Math.hypot(X0 + i * CHUNK + L[q] / Q - x, Z0 + j * CHUNK + L[q + 1] / Q - z) < 0.2);
    if (k >= 0) (L[k] += Math.round(dx * Q)), (L[k + 1] += Math.round(dz * Q)), write(f, c);
  }
  // a lamp on the kerb that a car comes past too closely, where the lanes moved over for the cars on the other pavement
  let back = 0;
  for (const [k, files] of town.files) for (const f of files.filter((f) => f.includes('/attica/'))) {
    const [i, j] = k.split('_').map(Number), c = open(f), L = c.s.lamps || [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, was = back;
    for (let q = 0; q < L.length; q += 4) if (L[q + 3] !== 2) {
      const x = ox + L[q] / Q, z = oz + L[q + 1] / Q;
      let d = CLEAR, by = null;
      for (const p of lanes.query(x - 2, z - 2, x + 2, z + 2)) { const m = Math.hypot(p.x - x, p.z - z); if (m < d && m > 0.1) (d = m), (by = p); }
      if (by) (L[q] += Math.round(((x - by.x) / d) * (CLEAR + 0.05 - d) * Q)), (L[q + 1] += Math.round(((z - by.z) / d) * (CLEAR + 0.05 - d) * Q)), back++;
    }
    if (back > was) write(f, c);
  }
  console.log(back, 'lamps stood too close to a lane');
}
