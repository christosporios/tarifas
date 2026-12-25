// The wooden poles that carry electricity and telephone along quiet streets: in Athens along those west of the Kifisos and every third one of the other suburbs in the south. PLACE.poles says where.
//   [CITY_ID=thessaloniki] node tools/poles.mjs       after the map, some seconds. Writes poles.bin beside the last sheet of the map, which src/world/poles.js reads
// They stand at the kerb of one side of a street, one behind another through its junctions, where nothing else stands. They are made up: OpenStreetMap has none.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, Hash, X0, Z0, pointInRing, rnd } from './geo.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { chains, everything } from './dividers.mjs';
import { SHEETS } from '../src/game/sheets.js';
import { inPublic } from './whole.mjs';

const LAST = SHEETS.at(-1), { cos, floor, hypot, max, min, round, sin } = Math, Q = 1 / 50;
export const APART = 33, REACH = 47, NEXT = 12; // metres from one to the next, the longest cable, and how near another pole may stand
const TRY = [0, 2, -2, 4, -4, 6, -6, 8, -8, 10], KERB = 0.32, CORNER = 7, THICK = 0.2; // metres: where else along the street, from the kerb, from a street that crosses, half a pole and some air
const CLEAR = 0.45, HIGH = 5.4; // how far cables stay from the walls of houses that are higher than this

/** What stands on the pavements of the last sheet, in Athens the south, how much room it takes, the houses, and which places no other sheet has. */
export function standing() {
  const things = new Hash(6), houses = new Hash(20), put = (x, z, r) => things.insert(x - r, z - r, x + r, z + r, [x, z, r]), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
  for (const name of fs.readdirSync(inPublic(`${LAST}/c`))) {
    const buf = fs.readFileSync(inPublic(`${LAST}/c/${name}`)), n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n)), [i, j] = name.split(/[_.]/).map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    const s = (k) => { const e = head.s[k]; return e ? new T[e[0]](buf.buffer.slice(buf.byteOffset + 4 + n + e[1], buf.byteOffset + 4 + n + e[1] + e[2] * T[e[0]].BYTES_PER_ELEMENT)) : []; };
    for (const [k, step, r] of [['trees', 4, 0.9], ['lamps', 4, 1.6], ['signals', 5, 1.2], ['stuff', 4, 0.75]]) { const A = s(k); for (let p = 0; p < A.length; p += step) put(ox + A[p] * Q, oz + A[p + 1] * Q, r); }
    for (const [k, r] of [['kiosks', 3.2], ['traffic', 0.7], ['signs', 0.7], ['halts', 3.4]]) for (const [x, z] of head[k] || []) put(ox + x * Q, oz + z * Q, r);
    const B = s('bld');
    for (let p = 0; p < B.length; ) {
      const high = B[p + 2] / 10;
      let rings = B[p + 5];
      for (p += 6; rings--; ) {
        const m = B[p++], ring = [];
        for (let e = 0; e < m; e++, p += 3) ring.push([ox + B[p] * Q, oz + B[p + 1] * Q]);
        const x = ring.map((q) => q[0]), z = ring.map((q) => q[1]);
        houses.insert(min(...x) - 1, min(...z) - 1, max(...x) + 1, max(...z) + 1, { ring, high });
      }
    }
  }
  const others = new Set(SHEETS.slice(0, -1).flatMap((s) => fs.readdirSync(inPublic(`${s}/c`)))), south = new Set(fs.readdirSync(inPublic(`${LAST}/c`)).filter((f) => !others.has(f)));
  return { things, houses, south: (x, z) => south.has(`${floor((x - X0) / CHUNK)}_${floor((z - Z0) / CHUNK)}.bin`) };
}

/** The rows: { side, at: [[x, z], ...] } in metres, each pole tied to the one before it. side: 1 if the street is to the left of who goes along them (x east, z south), else -1. */
export function rows(nav, { things, houses, south }) {
  const out = [], quiet = (e) => e?.main && e.cls >= 4 && e.cls <= 5 && !e.wire && e.lanes < 2 && e.walk >= 0.9 && e.len > 1, streets = new Map();
  for (const e of nav.edges) if (quiet(e)) (streets.get(e.name) ?? streets.set(e.name, []).get(e.name)).push(e);
  /** How far a place is from the asphalt of the nearest street, and from any that is not `own`. */
  const near = (x, z, own) => {
    let all = 1e9, other = 1e9;
    for (const { e } of nav.hash.query(x - 14, z - 14, x + 14, z + 14)) {
      if (e.cls > 6) continue;
      const d = onStreet(e, x, z)[0] - e.hw;
      all = min(all, d);
      if (!own.has(e)) other = min(other, d);
    }
    return [all, other];
  };
  const free = (x, z, r) => [...things.query(x - r, z - r, x + r, z + r)].every((t) => hypot(t[0] - x, t[1] - z) > t[2] + r);
  const inside = (x, z, low = 0) => [...houses.query(x, z, x, z)].some((h) => h.high > low && pointInRing(x, z, h.ring));
  /** Nothing in the way of a cable from a to b, nor right beside it. */
  const open = (a, b) => {
    const l = hypot(b[0] - a[0], b[1] - a[1]), n = [((b[1] - a[1]) / l) * CLEAR, (-(b[0] - a[0]) / l) * CLEAR];
    for (let d = 0.5; d < l; d += 0.8) for (const s of [-1, 1]) if (inside(a[0] + ((b[0] - a[0]) * d) / l + n[0] * s, a[1] + ((b[1] - a[1]) * d) / l + n[1] * s, HIGH)) return false;
    return true;
  };
  for (const list of streets.values()) for (const way of chains(nav, list)) {
    const own = new Set(way.edges), [mx, mz] = nav.at(way.edges[0], 0);
    if (way.len < 40 || rnd(way.edges[0].i, 7, 31) > PLACE.poles(mx, mz)) continue;
    const at = (d) => { for (const e of way.edges) { if (d <= e.len) return [e, ...nav.at(e, d)]; d -= e.len; } };
    const [, , , ux, uz] = at(way.len / 2), side = (-uz * 0.6 + ux * 0.8 > 0) ? 1 : -1; // one side of the street for all of it, whichever way it was drawn
    let row = [];
    const end = () => { if (row.length > 1) out.push({ side, at: row }); row = []; };
    for (let d = 9; d < way.len - 5; d += APART) {
      let got = null;
      for (const more of TRY) {
        const e = d + more > 3 && at(d + more);
        if (!e || liftAt(e[0], 0) || liftAt(e[0], e[0].len)) continue;
        const [q, x, z, dx, dz] = e, o = q.hw + KERB, p = [x - dz * side * o, z + dx * side * o], [all, other] = near(...p, own);
        if (!south(...p) || all < KERB - 0.1 || other < CORNER || !free(...p, THICK) || inside(...p) || inside(p[0] - dz * side * 0.5, p[1] + dx * side * 0.5)) continue;
        if (row.length && (hypot(p[0] - row.at(-1)[0], p[1] - row.at(-1)[1]) > REACH || !open(row.at(-1), p))) continue;
        got = p; break;
      }
      if (!got) { end(); continue; }
      row.push(got), things.insert(got[0] - NEXT, got[1] - NEXT, got[0] + NEXT, got[1] + NEXT, [...got, NEXT]);
    }
    end();
  }
  return out;
}

/** As the page reads them: whole metres in x and z, how many poles (less than nothing: the street is on the other side), then the step to each in decimetres. */
export function packed({ side, at }) {
  const from = at[0].map((v) => floor(v)), out = [...from, at.length * side];
  let p = from.map((v) => v * 10);
  for (const [x, z] of at) { const q = [round(x * 10), round(z * 10)]; out.push(q[0] - p[0], q[1] - p[1]), (p = q); }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = performance.now(), all = rows(everything(), standing()), out = Int16Array.from(all.flatMap(packed)), n = all.reduce((s, r) => s + r.at.length, 0);
  fs.writeFileSync(inPublic(`${LAST}/poles.bin`), Buffer.from(out.buffer));
  console.log(n, 'poles in', all.length, 'rows;', round(out.byteLength / 1024), 'KB;', round((performance.now() - t0) / 1000), 's');
}
