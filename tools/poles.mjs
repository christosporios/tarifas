// The wooden poles that carry electricity and telephone along the streets of a city, quiet ones and main ones. PLACE.poles says on how many of them.
//   [CITY_ID=thessaloniki] node tools/poles.mjs       after the map, some seconds. Writes src/cities/<id>/poles.bin. tools/pieces.mjs cuts it into squares of two kilometres (`squares`), which src/world/poles.js reads
// They stand at the kerb of one side of a street, one behind another through its junctions, where nothing else stands and not before a door. Parked cars with two wheels up make room for them: run tools/halfup.mjs after it. Where two rows come near each other a cable
// joins them. They are made up: OpenStreetMap has none. How many there are is counted in photos of 82 places in Athens (26 Dec 2026): a pole in sight in 2 of 8 within two kilometres
// of Syntagma, in 7 of 18 up to four, and in 39 of 58 further out, on main streets as often as on small ones.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, Hash, X0, Z0, fromSteps, pointInRing, rnd } from './geo.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { DECK_WALL } from './decks.mjs';
import { chains, everything } from './dividers.mjs';
import { block, OUTS, TIE, WIDER } from '../src/world/poles.js';
import * as works from '../src/world/works.js';
import * as yards from '../src/world/yards.js';
import { FOLDERS, inCity, inPublic } from './whole.mjs';

const { abs, ceil, cos, floor, hypot, max, min, round, sin } = Math, Q = 1 / 50;
export const APART = 33, REACH = 47, NEXT = 12; // metres from one to the next, the longest cable, and how near another pole may stand
const TRY = [0, 2, -2, 4, -4, 6, -6, 8, -8, 10], KERB = 0.32, CORNER = 7, THICK = 0.2; // metres: where else along the street, from the kerb, from a street that crosses, half a pole and some air
const CLEAR = 0.45, HIGH = 5.4; // how far cables stay from the walls of houses that are higher than this
const LEDGE = 0.15; // and from balconies
const OVER = 0.5; // metres: over a road that is higher up than this no cable goes. It hangs five metres above the ground, and a bridge is as high
const BESIDE = [[0, 0], [0, 0.5], [0.3, 0], [-0.3, 0]]; // metres along the street and away from it: where no house and no balcony is
export const DOOR = [0.9, 4];
const RAIL = 2.4; // metres that stay free to each side of a front door and before it, and from the middle of a tram's track
const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, where = (x, z) => `${floor((x - X0) / CHUNK)}_${floor((z - Z0) / CHUNK)}`;

/** What stands on the pavements, how much room it takes, the houses with their balconies and front doors, and whether a place is on the map. Not the cars with two wheels up: they come after the poles. */
export function standing(nav) {
  const things = new Hash(6), houses = new Hash(20), doors = new Hash(8), files = new Map(), put = (x, z, r) => things.insert(x - r, z - r, x + r, z + r, [x, z, r]);
  for (const name of FOLDERS) for (const f of fs.readdirSync(inPublic(`${name}/c`))) if (!files.has(f)) files.set(f, `${name}/c/${f}`); // the first is the one that people see
  for (const [name, path] of files) {
    const buf = fs.readFileSync(inPublic(path)), n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n)), [i, j] = name.split(/[_.]/).map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    const s = (k) => { const e = head.s[k]; return e ? new T[e[0]](buf.buffer.slice(buf.byteOffset + 4 + n + e[1], buf.byteOffset + 4 + n + e[1] + e[2] * T[e[0]].BYTES_PER_ELEMENT)) : []; };
    for (const [k, step, r] of [['trees', 4, 0.9], ['lamps', 4, 1.6], ['signals', 5, 1.2], ['stuff', 4, 0.75]]) { const A = s(k); for (let p = 0; p < A.length; p += step) put(ox + A[p] * Q, oz + A[p + 1] * Q, r); }
    for (const [k, r] of [['kiosks', 3.2], ['traffic', 0.7], ['signs', 0.7], ['halts', 3.4]]) for (const [x, z] of head[k] || []) put(ox + x * Q, oz + z * Q, r);
    const F = s('fences');
    const lines = [...yards.walls(i, j), ...works.walls(i, j)];
    for (let p = 0; p < F.length; p += 6) lines.push([ox + F[p] * Q, oz + F[p + 1] * Q, ox + F[p + 2] * Q, oz + F[p + 3] * Q]);
    for (const [ax, az, bx, bz] of lines) for (let l = hypot(bx - ax, bz - az), m = ceil(l / 0.5), k = 0; k <= m; k++) put(ax + ((bx - ax) * k) / (m || 1), az + ((bz - az) * k) / (m || 1), 0.1);
    const B = s('bld');
    for (let p = 0; p < B.length; ) {
      const [style, levels, tall, seed] = B.subarray(p, p + 4), high = tall / 10;
      let rings = B[p + 5];
      for (p += 6; rings--; ) {
        const m = B[p++], ring = [], sort = [];
        for (let e = 0; e < m; e++, p += 3) ring.push([ox + B[p] * Q, oz + B[p + 1] * Q]), sort.push(B[p + 2] & 3);
        const x = ring.map((q) => q[0]), z = ring.map((q) => q[1]);
        houses.insert(min(...x) - 1, min(...z) - 1, max(...x) + 1, max(...z) + 1, { ring, high });
        for (let k = 0; k < m; k++) {
          const a = ring[k], b = ring[(k + 1) % m], l = hypot(a[0] - b[0], a[1] - b[1]);
          if (sort[k] !== 1 || l < 1.7) continue;
          const { n, b0, b1, door } = plan(style, levels, seed, l), r = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], at = (u, o) => [b[0] + r[0] * u - r[1] * o, b[1] + r[1] * u + r[0] * o], d = [...at(((door + 0.5) * l) / n, 0), ...r];
          if (l > 2.4) doors.insert(d[0] - 4, d[1] - 4, d[0] + 4, d[1] + 4, d);
          if (b1 === b0) continue;
          const deep = style === 1 ? 0.95 : 1.35, u0 = (b0 * l) / n, u1 = (b1 * l) / n, box = [at(u0, 0), at(u1, 0), at(u1, deep), at(u0, deep)];
          houses.insert(...[0, 1].map((q) => min(...box.map((c) => c[q])) - 1), ...[0, 1].map((q) => max(...box.map((c) => c[q])) + 1), { ring: box, high, ledge: true });
        }
      }
    }
  }
  for (const { pts } of [...(nav.tram?.lines ?? []), ...(nav.tram?.south?.lines ?? [])]) {
    const p = [...pts];
    fromSteps(p); // centimetres
    for (let k = 2; k < p.length; k += 2) for (let l = hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]) / 100, m = ceil(l / 2), q = 0; q < m; q++) put((p[k - 2] + ((p[k] - p[k - 2]) * q) / m) / 100, (p[k - 1] + ((p[k + 1] - p[k - 1]) * q) / m) / 100, RAIL);
  }
  return { things, houses, doors, here: (x, z) => files.has(`${where(x, z)}.bin`) };
}
/** Where a front has its balconies, from bay b0 up to b1 of n, and its door: as `wallPlan` in chunk.worker.js. */
function plan(style, levels, seed, l) {
  const n = max(1, round(l / 3.1)), r = rnd(seed, 50), q = rnd(seed, round(l * 10), 51), door = style ? n >> 1 : floor(rnd(seed, 52) * n);
  let b0 = 0, b1 = 0;
  if (style === 0 && levels > 1) {
    if (n <= 1) b1 = l > 2.5 && r < 0.75 ? 1 : 0;
    else if (n > 4) (b0 = q < 0.5 ? 1 : 0), (b1 = n - (q < 0.75 ? 1 : 0));
    else if (r < 0.9) (b0 = r >= 0.62 && q < 0.5 ? 1 : 0), (b1 = r < 0.62 || q < 0.5 ? n : n - 1);
  } else if (style === 2 && r < 0.35 && n > 1) b1 = n;
  else if (style === 1 && n >= 3 && levels > 1) (b0 = n >> 1), (b1 = b0 + 1);
  return { n, b0, b1, door };
}

/** Whether a cable from a to b would go through a bridge, or low over the way up to one. */
export function bridged(nav, a, b) {
  const l = hypot(b[0] - a[0], b[1] - a[1]);
  for (let d = 0; d <= l; d += 0.5) {
    const x = a[0] + ((b[0] - a[0]) * d) / l, z = a[1] + ((b[1] - a[1]) * d) / l;
    if (nav.decks?.near(x, z)?.some((e) => { const [far, s] = onStreet(e, x, z); return far < e.hw + DECK_WALL && liftAt(e, s) > OVER; })) return true;
  }
  return false;
}

/** The rows: { side, out, at: [[x, z], ...] } in metres, each pole tied to the one before it. side: 1 if the street is to the left of who goes along them (x east, z south), else -1. out: how far towards
    the street the cables hang, one of OUTS: in narrow streets they are held clear of the balconies. And the ties: { tie: true, at: [[x, z], [x, z]] }, a cable from the end of one row to a pole of another. */
export function rows(nav, { things, houses, doors, here }) {
  const out = [], fit = (e) => e?.main && e.cls <= 5 && !e.wire && !e.bare && e.walk >= 0.9 && e.len > 1, streets = new Map();
  for (const e of nav.edges) if (fit(e)) (streets.get(e.name) ?? streets.set(e.name, []).get(e.name)).push(e);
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
  const free = (x, z, r) => [...things.query(x - r, z - r, x + r, z + r)].every((t) => hypot(t[0] - x, t[1] - z) > t[2] + r)
    && [...doors.query(x, z, x, z)].every(([a, b, c, s]) => abs((x - a) * c + (z - b) * s) > DOOR[0] || abs((z - b) * c - (x - a) * s) > DOOR[1]);
  const inside = (x, z, low = 0, ledges = true) => [...houses.query(x, z, x, z)].some((h) => h.high > low && (ledges || !h.ledge) && pointInRing(x, z, h.ring));
  /** Nothing in the way of a cable from a to b, nor right beside it. out: how far to the left of that it hangs. */
  const open = (a, b, out = 0) => {
    const l = hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    for (let d = 0.5; d < l; d += 0.8) for (const [o, ledges] of [[CLEAR, false], [-CLEAR, false], [LEDGE, true], [-LEDGE, true]]) if (inside(a[0] + ((b[0] - a[0]) * d) / l + n[0] * (o + out), a[1] + ((b[1] - a[1]) * d) / l + n[1] * (o + out), HIGH, ledges)) return false;
    return true;
  };
  for (const list of streets.values()) for (const way of chains(nav, list)) {
    const own = new Set(way.edges), [mx, mz] = nav.at(way.edges[0], 0);
    if (way.len < 40 || rnd(way.edges[0].i, 7, 31) > PLACE.poles(mx, mz, way.edges[0].cls)) continue;
    const at = (d) => { for (const e of way.edges) { if (d <= e.len) return [e, ...nav.at(e, d)]; d -= e.len; } };
    const [mid, , , ux, uz] = at(way.len / 2), side = mid.one && mid.cls < 3 ? 1 : -uz * 0.6 + ux * 0.8 > 0 ? 1 : -1; // one side of the street for all of it, whichever way it was drawn, and never the island of an avenue
    let row = [], far = 0;
    const end = () => { if (row.length > 1) out.push({ side, out: far, at: row }); (row = []), (far = 0); };
    for (let d = 9; d < way.len - 5; d += APART) {
      let got = null;
      for (const more of TRY) {
        const e = d + more > 3 && at(d + more);
        if (!e || liftAt(e[0], 0) || liftAt(e[0], e[0].len)) continue;
        const [q, x, z, dx, dz] = e, o = q.hw + KERB, p = [x - dz * side * o, z + dx * side * o], [all, other] = near(...p, own);
        if (liftAt(q, onStreet(q, x, z)[1]) > 0.05 || !here(...p) || all < KERB - 0.1 || other < CORNER || !free(...p, THICK) || !PLACE.poles(...p, q.cls) || BESIDE.some(([u, v]) => inside(p[0] + dx * u - dz * side * v, p[1] + dz * u + dx * side * v))) continue;
        if (row.length && bridged(nav, row.at(-1), p)) end(); // on the other side of a bridge another row begins
        if (row.length) {
          const k = hypot(p[0] - row.at(-1)[0], p[1] - row.at(-1)[1]) > REACH ? -1 : OUTS.findIndex((o, k) => k >= far && open(row.at(-1), p, o * side));
          if (k < 0) continue;
          far = k;
        }
        got = p; break;
      }
      if (!got) { end(); continue; }
      if (row.length === WIDER - 1) end();
      row.push(got), things.insert(got[0] - NEXT, got[1] - NEXT, got[0] + NEXT, got[1] + NEXT, [...got, NEXT]);
    }
    end();
  }
  // from the ends of a row to one that is near: along the same street where something stood in between, and over the junctions
  const stand = new Hash(24), tied = new Set();
  for (const r of out) for (const p of r.at) stand.insert(...p, ...p, [p, r]);
  for (const r of [...out]) for (const [p, q] of [[r.at[0], r.at[1]], [r.at.at(-1), r.at.at(-2)]]) {
    if (tied.has(p)) continue;
    const from = [p[0] - q[0], p[1] - q[1]], l = hypot(...from);
    const [best] = [...stand.query(p[0] - REACH, p[1] - REACH, p[0] + REACH, p[1] + REACH)].filter(([o, of]) => of !== r && !tied.has(o))
      .map(([o]) => ({ o, d: hypot(o[0] - p[0], o[1] - p[1]) })).filter(({ o, d }) => d < REACH && ((o[0] - p[0]) * from[0] + (o[1] - p[1]) * from[1]) / (d * l) > -0.35).sort((a, b) => a.d - b.d).filter(({ o }, k) => k < 5 && open(p, o) && !bridged(nav, p, o)); // not back along itself
    if (best) tied.add(p).add(best.o), out.push({ tie: true, side: 1, at: [p, best.o] });
  }
  return out;
}

/** As the page reads them: whole metres in x and z, how many poles, with WIDER for every step in OUTS (less than nothing: the street is on the other side; TIE and two: a cable alone), then the step to each in decimetres. */
export function packed({ side, out = 0, at, tie }) {
  const from = at[0].map((v) => floor(v)), all = [...from, (at.length + (tie ? TIE : out * WIDER)) * side];
  let p = from.map((v) => v * 10);
  for (const [x, z] of at) { const q = [round(x * 10), round(z * 10)]; all.push(q[0] - p[0], q[1] - p[1]), (p = q); }
  return all;
}
/** The same list by squares of `block`: a row that goes through two is in both. */
export function squares(list) {
  const out = new Map();
  for (let p = 0, q; p < list.length; p = q) {
    const row = list.subarray(p, (q = p + 3 + 2 * (abs(list[p + 2]) % WIDER))), at = [row[0] * 10, row[1] * 10], keys = new Set();
    for (let k = 3; k < row.length; k += 2) keys.add(block((at[0] += row[k]) / 10, (at[1] += row[k + 1]) / 10));
    for (const k of keys) (out.get(k) ?? out.set(k, []).get(k)).push(...row);
  }
  return out;
}

/** Around the terminal all cables are under the ground: x, z and how far from there, in metres. */
const AIRPORT = [18450, 4400, 1100];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = performance.now(), nav = everything(), all = rows(nav, standing(nav)).filter(({ at }) => at.every(([x, z]) => hypot(x - AIRPORT[0], z - AIRPORT[1]) > AIRPORT[2])), list = Int16Array.from(all.flatMap(packed)), ties = all.filter((r) => r.tie).length;
  fs.writeFileSync(inCity('poles.bin'), Buffer.from(list.buffer));
  console.log(all.reduce((s, r) => s + (r.tie ? 0 : r.at.length), 0), 'poles in', all.length - ties, 'rows,', ties, 'ties;', round(list.byteLength / 1024), 'KB;', round((performance.now() - t0) / 1000), 's');
}
