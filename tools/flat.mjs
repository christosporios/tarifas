// Junctions of the south that lay in a pit. Its map lets a ramp begin as far out as it likes (bridges.mjs), and where the mouth of a tunnel is right behind a junction, the junction and 60 m of every street to it went down with the ramp.
// This puts those named in `flat` of tools/cities/<id>.mjs back on the ground, and lets a short steep ramp begin behind them, in the map as it is. The centre has meets.mjs for that, whose pieces are made from others that know of no pits.
//   node tools/flat.mjs        after viaducts.mjs and tunnels.mjs; then pieces.mjs. A second time it finds nothing to do
//   public/south/graph.json    how deep these streets are (`lifts`)
//   public/south/c/*.bin       the pieces round those junctions: the pit is filled in, with asphalt and kerbs on it. Nothing outside of `within` changes
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { open } from './halfup.mjs';
import { patcher, write } from './patch.mjs';
import { ground, inPublic, whole } from './whole.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const NEAR = 3, SEEN = 0.03, ROUND = 3, FLOOR = 0.05; // metres: a new map may have moved a junction by so much; what nobody sees; over how many a ramp gets steep; and what counts as on the ground
const Q = 50, BESIDE = 1.3; // metres from the lanes of a ramp to a traffic light, beyond its wall

/** How deep a ramp is d metres behind its beginning. It gets steep over the first few. */
export const ramp = (d, grade) => grade * (d <= 0 ? 0 : d < ROUND ? (d * d) / (2 * ROUND) : d - ROUND / 2);

/** What those streets are then: street -> metres above the ground at so many places evenly from one end to the other, or null for one that lies on it. Only those that are not so yet. */
export function flat(nav, { on, grade }) {
  const out = new Map(), nodes = new Set(on.map(([x, z]) => {
    const near = nav.nodes.map((o, n) => [o ? Math.hypot(o.x - x, o.z - z) : 1e9, n]).sort((a, b) => a[0] - b[0])[0];
    if (near[0] > NEAR) throw new Error(`no junction any more at ${x}, ${z}: see \`flat\` in tools/cities`);
    return near[1];
  })), sunk = (e) => e.up && Math.min(...e.up) < -FLOOR;
  const down = []; // streets that lead on into the tunnel, with the end at which one comes from the junction, and how far that is
  for (const e of nav.edges) for (const end of [0, 1]) {
    if (!sunk(e) || !nodes.has(end ? e.b : e.a)) continue;
    if (nodes.has(end ? e.a : e.b) || Math.abs(e.up[end ? 0 : e.up.length - 1]) < FLOOR) out.set(e, null);
    else down.push([e, end, 0]);
  }
  const seen = new Set();
  while (down.length) {
    const [e, end, from] = down.shift();
    if (seen.has(e)) continue;
    seen.add(e);
    const n = Math.round(e.len), up = Array.from({ length: n + 1 }, (_, k) => Math.round(Math.max(liftAt(e, (k / n) * e.len), -ramp(from + ((end ? n - k : k) / n) * e.len, grade)) * 100) / 100); // every metre, for the ramp is short
    if (up.some((v, k) => Math.abs(v - liftAt(e, (k / n) * e.len)) > SEEN)) out.set(e, up);
    const far = from + e.len, node = end ? e.a : e.b;
    if (ramp(far, grade) < -liftAt(e, end ? 0 : e.len) + SEEN || ramp(far, grade) < 6) for (const o of nav.nodes[node].all) if (o !== e && sunk(o) && !seen.has(o)) down.push([o, o.a === node ? 0 : 1, far]);
  }
  return out;
}

/** Takes what lies within these rectangles from one piece, and all else from the other. stride: numbers to a row, the place first. */
const within = (only, x, z) => only.some(([a, b, u, v]) => x >= a && x < u && z >= b && z < v);
function rows(was, now, stride, at, only) {
  const out = [], take = (A, inner) => { for (let k = 0; k < (A?.length || 0); k += stride) if (within(only, ...at(A, k)) === inner) for (let q = 0; q < stride; q++) out.push(A[k + q]); };
  return take(was, false), take(now, true), out;
}
/** The same for triangles, which are cut where they cross the edge: [corners, which of them]. */
function shapes(was, now, ox, oz, only) {
  const P = [], I = [], known = new Map(), put = (v) => { const r = v.map(Math.round), k = r.join(); if (!known.has(k)) known.set(k, P.push(...r) / 4 - 1); return known.get(k); };
  const cut = (poly, side) => { // in two: [what is on this side of a line, the rest]
    const inn = [], rest = [];
    poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], a = side(p), b = side(q); a >= 0 && inn.push(p), a <= 0 && rest.push(p); if (a * b < 0) { const m = p.map((v, e) => (e === 3 ? v : v + ((q[e] - v) * a) / (a - b))); inn.push(m), rest.push(m); } });
    return [inn.length > 2 ? inn : null, rest.length > 2 ? rest : null];
  };
  const flat = (p) => { const [a, b, d] = p; return p.every((v) => Math.round(v[0]) === Math.round(a[0]) && Math.round(v[1]) === Math.round(a[1]) && Math.round(v[2]) === Math.round(a[2])) || !b || !d; };
  const add = (poly) => { if (flat(poly)) return; const v = poly.map(put); for (let k = 2; k < v.length; k++) if (v[0] !== v[k - 1] && v[k - 1] !== v[k] && v[0] !== v[k]) I.push(v[0], v[k - 1], v[k]); };
  for (const [p, t, inner] of [[was.pos, was.idx, false], [now.pos, now.idx, true]]) for (let k = 0; k < t.length; k += 3) {
    let rest = [[0, 1, 2].map((e) => [...p.slice(t[k + e] * 4, t[k + e] * 4 + 4)])];
    for (const [a, b, u, v] of only) {
      const box = [(a - ox) * Q, (b - oz) * Q, (u - ox) * Q, (v - oz) * Q], next = [];
      for (let poly of rest) {
        for (const side of [(o) => o[0] - box[0], (o) => box[2] - o[0], (o) => o[1] - box[1], (o) => box[3] - o[1]]) {
          if (!poly) break;
          const [inn, out] = cut(poly, side);
          if (inn && out && inn.length === poly.length && inn.every((o, e) => o === poly[e])) continue; // it only touches the line
          if (out) next.push(out);
          poly = inn;
        }
        if (poly && inner) add(poly);
      }
      rest = next;
    }
    if (!inner) rest.forEach(add);
  }
  return [P, I];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), said = JSON.parse(fs.readFileSync(inPublic('south/graph.json'), 'utf8')), lifts = new Map(said.lifts), H = ground(), gone = {};
  let streets = 0, pieces = 0;
  for (const one of PLACE.flat || []) {
    const changed = flat(nav, one), only = one.within;
    if (!changed.size) continue;
    for (const [e, up] of changed) { (e.roof = !!up), (e.up = up), up ? lifts.set(e.i, up.map((v) => Math.round(v * 100))) : lifts.delete(e.i); streets++; }
    const names = new Set(only.flatMap(([a, b, u, v]) => { const l = []; for (let i = Math.floor((a - X0) / CHUNK); X0 + i * CHUNK < u; i++) for (let j = Math.floor((b - Z0) / CHUNK); Z0 + j * CHUNK < v; j++) l.push(`${i}_${j}`); return l; }));
    const back = (e) => changed.has(nav.edges[e.i]), patch = patcher(nav, H, back, { back, only });
    for (const name of names) {
      const file = inPublic(`south/c/${name}.bin`), [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, was = open(file).s, r = patch(name, file);
      if (!r) continue;
      const s = r.c.s, at = (A, k) => [ox + A[k] / Q, oz + A[k + 1] / Q], middle = (A, k) => [ox + (A[k] + A[k + 2]) / 2 / Q, oz + (A[k + 1] + A[k + 3]) / 2 / Q];
      const [P, I] = shapes({ pos: was.deckP || [], idx: was.deckI || [] }, { pos: s.deckP || [], idx: s.deckI || [] }, ox, oz, only);
      (s.deckP = Int16Array.from(P)), (s.deckI = P.length / 4 > 65535 ? Uint32Array.from(I) : Uint16Array.from(I));
      s.rails = Int16Array.from(rows(was.rails, s.rails, 6, middle, only)), s.dark = Int16Array.from(rows(was.dark, s.dark, 3, (A, k) => [ox + A[k] + 0.5, oz + A[k + 1] + 0.5], only)), s.lamps = Int16Array.from(rows(was.lamps, s.lamps, 4, at, only));
      // a traffic light that stood where the ramp begins now stands beside it
      const kept = [...(s.signals || [])], has = (k) => kept.some((v, q) => q % 5 === 0 && [0, 1, 2, 3, 4].every((e) => kept[q + e] === was.signals[k + e]));
      for (let k = 0; k < (was.signals?.length || 0); k += 5) if (!has(k)) {
        const [x, z] = at(was.signals, k), [d, along, e] = [...changed.keys()].filter((e) => e.up).map((e) => [...onStreet(e, x, z), e]).sort((a, b) => a[0] - b[0])[0], [mx, mz, dx, dz] = nav.at(e, along), side = Math.sign((z - mz) * dx - (x - mx) * dz) || 1, out = side * (e.hw + BESIDE);
        if (d < e.hw + BESIDE) kept.push(Math.round((mx - dz * out - ox) * Q), Math.round((mz + dx * out - oz) * Q), was.signals[k + 2], was.signals[k + 3], was.signals[k + 4]), r.gone['traffic lights']--;
      }
      s.signals = Int16Array.from(kept);
      write(file, r.c), pieces++;
      for (const [k, n] of Object.entries(r.gone)) if (n) gone[k] = (gone[k] || 0) + n;
    }
  }
  if (streets) fs.writeFileSync(inPublic('south/graph.json'), JSON.stringify({ ...said, lifts: [...lifts].sort((a, b) => a[0] - b[0]) }));
  console.log(`${streets} streets are on the ground now or have a shorter ramp, in ${pieces} pieces. Gone from them:`, Object.entries(gone).map(([k, n]) => `${n} ${k}`).join(', ') || 'nothing');
}
