// In Athens people leave their cars on both sides of a street, and where it is too narrow for that, with two wheels up on the pavement. This finds the streets with room for it, also avenues, and a place for each car.
// It works on the map as it is, and may run as often as one likes: it first takes away the cars it put there before.  node tools/halfup.mjs
//   graph.json               `parked cars dm` of those streets, so that the lanes keep off them: for the page and the city server. Its digits: dm on the right, 100 times those on the left, and MOVED
//   c/*.bin                  the cars, among the others (their number says that they stand like that, see src/world/halfup.js), and the lines between the lanes, which move over with them
// Run it after tools/build-map.mjs, tools/levels.mjs, tools/dividers.mjs and tools/poles.mjs, and tools/straight.mjs and tools/avenues.mjs after it: here every street gets its lanes as if there were no other one.
// Of all parked cars, also of those at the kerb, it takes away the few beside which no cab gets through, because a house on the map stands on the road.
// Only where whoever drives still gets through: no lane gets lost, and none narrower than `need` says. In a two-way street with less than BOTH left, two cars could not pass each other, so it stays as it is.
// Photographs of 82 places in Athens (26 Dec 2026) had cars on both sides at 54 of 100, and on avenues at least on one side at 74.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROADS } from '#here';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { liftAt } from '../src/game/decks.js';
import { Flow } from '../src/game/flow.js';
import { beside, kerbs, Nav } from '../src/game/nav.js';
import { SHEETS } from '../src/game/sheets.js';
import { closing } from '../src/game/shut.js';
import { SPOTS } from '../src/game/check.js';
import { STANDS as RANKS } from '../src/game/stands.js';
import { read as poles } from '../src/world/poles.js';
import { walls as fences } from '../src/world/yards.js';
import { GONE, HALF, LEFT, STANDS, UP, gaps, gone, half, up, wide } from '../src/world/halfup.js';
import { PLACE } from './cities/index.mjs';
import { FOLDERS, inCity, inPublic, whole as everything } from './whole.mjs';

const read = (f) => JSON.parse(fs.readFileSync(inPublic(f), 'utf8'));
const Q = 50, LONG = 2.35; // stored units per metre, and half of a car's length
const ONE = 3.2, BOTH = 4.2; // metres that have to stay free in a one-way street, and in a two-way one
const MAIN = 5, AVENUE = [3.6, 2.7, 5.4]; // the same in a main street with two directions, where buses meet. On an avenue and under the wires of the trolleys, where buses have to fit in as before (`fits` in flow.js): with one lane, for each of several, and with two directions
const FAST = 60, MOVED = 10000, QUIET = 20000, BARE = 40000, LONE = 80000; // km/h: nobody parks where they drive faster. In graph.json: cars at the kerb have gone from the right-hand side for those that stand half up now. The next two are for tools/campus.mjs, see nav.js, and the last for tools/lonely.mjs
const STAND = 7, KIOSK = 5; // metres to each side of a well-known place, and of a kiosk, where nobody parks
const PASS = 1.05, CORNER = 1.2, WALL = 0.1, LINE = 1.2; // metres from a car to the middle of whoever drives past, or turns the corner, to a wall, and to a zebra or a stop line
const ASIDE = 1.2; // metres that the lanes, moved to the left, still have to keep from the walls, trees and other cars there: a cab is 0.88 to each side
const STOP = 9, RAMP = 25, TRACK = 3.4; // metres from a bus stop, along the street from the foot of a ramp, and from the middle of a tram's way
const WAY = 1.95; // metres beside a parked car up to the first house or tree: a cab takes 1.76
const BEND = 0.17; // radians: more than that within a car's length and it would stick out
const REACH = [0.75, 0.7, 0.6, 0.5, 0.5, 0.9, 0.12, 0.25, 0.25]; // how far a scooter, a bin and so on reaches from its middle, see `stuff` in chunk-worker.mjs
const PAIRS = [0, 0, 0.9, 0.9, 0.9]; // in how many of the streets with room for it they stand on both sides, by class
const RAILED = new Map(ROADS.narrow); // streets with a guard rail, see nav.js
const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };

// ---------------------------------------------------------------- the pieces of the map
export function open(file) {
  const buf = fs.readFileSync(file), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  return { ...head, s: Object.fromEntries(Object.entries(head.s).map(([k, [t, off, len]]) => [k, new T[t](ab, 4 + n + off, len)])) };
}
/** As tools/chunk-worker.mjs writes them. */
export function write(file, c) {
  const s = {}, parts = [];
  let off = 0;
  for (const [k, a] of Object.entries(c.s)) {
    if (!a.length) continue;
    s[k] = [a.BYTES_PER_ELEMENT === 4 ? 'u4' : a instanceof Uint16Array ? 'u2' : 'i2', off, a.length];
    const buf = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (buf.length % 4)) % 4;
    parts.push(buf, Buffer.alloc(pad)), (off += buf.length + pad);
  }
  let json = Buffer.from(JSON.stringify({ ...c, s }), 'utf8');
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
  const len = Buffer.alloc(4);
  len.writeUInt32LE(json.length);
  fs.writeFileSync(file, Buffer.concat([len, json, ...parts]));
}
/** All pieces, by number: where each is, its cars without ours, and what a car must not touch. */
export class Town {
  constructor() {
    this.files = new Map(), this.known = new Map();
    const wood = inCity('poles.bin'), buf = fs.existsSync(wood) ? fs.readFileSync(wood) : Buffer.alloc(0);
    this.poles = [...poles(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)).values()].flat().filter((p) => p.r);
    this.standing = Map.groupBy(this.poles, ({ x, z }) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`);
    for (const name of FOLDERS) for (const f of fs.readdirSync(inPublic(`${name}/c`))) { const k = f.slice(0, -4); (this.files.get(k) || this.files.set(k, []).get(k)).push(inPublic(`${name}/c/${f}`)); } // the first is the one that the page loads
  }
  piece(i, j) {
    const k = `${i}_${j}`;
    if (this.known.has(k)) return this.known.get(k);
    let p = null;
    if (this.files.has(k)) {
      const c = open(this.files.get(k)[0]), { s } = c, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, things = [], cars = [], put = (a, n, f) => { for (let q = 0; q < (a?.length || 0); q += n) f(ox + a[q] / Q, oz + a[q + 1] / Q, q); };
      put(s.trees, 4, (x, z) => things.push([x, z, 0.35]));
      put(s.stuff, 4, (x, z, q) => things.push([x, z, REACH[s.stuff[q + 3]]]));
      put(s.lamps, 4, (x, z, q) => s.lamps[q + 3] !== 2 && things.push([x, z, 0.15])); // 2: on a wall
      put(s.signals, 5, (x, z) => things.push([x, z, 0.4]));
      for (const { x, z } of this.standing.get(k) || []) things.push([x, z, 0.2]);
      for (const h of c.halts || []) things.push([ox + h[0] / Q, oz + h[1] / Q, STOP - LONG]);
      for (const h of c.kiosks || []) things.push([ox + h[0] / Q, oz + h[1] / Q, KIOSK]);
      put(s.mark, 6, (x, z, q) => { if (s.mark[q + 5] === 0 && s.mark[q + 4] > 30) for (const t of [0, 0.5, 1]) things.push([x + ((s.mark[q + 2] - s.mark[q]) / Q) * t, z + ((s.mark[q + 3] - s.mark[q + 1]) / Q) * t, LINE]); });
      put(s.cars, 4, (x, z, q) => up(s.cars[q + 3]) || cars.push(Object.assign([x, z, Math.cos(s.cars[q + 2] / 1000), Math.sin(s.cars[q + 2] / 1000)], { off: gone(s.cars[q + 3]) }))); // off: it has gone, see `clear`
      const walls = new Hash(12), B = s.bld || [];
      for (let q = 0; q < B.length; ) {
        const rings = B[q + 5];
        q += 6;
        for (let r = 0; r < rings; r++) { const m = B[q++]; for (let n = 0; n < m; n++) { const a = q + n * 3, b = q + ((n + 1) % m) * 3, w = [ox + B[a] / Q, oz + B[a + 1] / Q, ox + B[b] / Q, oz + B[b + 1] / Q]; walls.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w); } q += m * 3; }
      }
      const F = s.fences || [], G = Array.from({ length: F.length / 6 }, (_, q) => [ox + F[q * 6] / Q, oz + F[q * 6 + 1] / Q, ox + F[q * 6 + 2] / Q, oz + F[q * 6 + 3] / Q]);
      for (const w of [...G, ...fences(i, j)]) { walls.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w); }
      const near = new Hash(12);
      for (const t of things) near.insert(t[0] - t[2], t[1] - t[2], t[0] + t[2], t[1] + t[2], t);
      const stand = new Hash(12);
      for (const c of cars) stand.insert(c[0] - LONG, c[1] - LONG, c[0] + LONG, c[1] + LONG, c);
      p = { near, walls, cars, stand };
    }
    this.known.set(k, p);
    return p;
  }
  /** How far is it from here to the next thing that one would run into? No more than ASIDE. */
  gap(x, z) {
    const R = ASIDE, seen = new Set();
    let d = R;
    for (const u of [-3, 3]) for (const v of [-3, 3]) seen.add(`${Math.floor((x + u - X0) / CHUNK)}_${Math.floor((z + v - Z0) / CHUNK)}`);
    for (const k of seen) {
      const p = this.piece(...k.split('_').map(Number));
      if (!p) continue;
      for (const w of p.walls.query(x - R, z - R, x + R, z + R)) d = Math.min(d, far(x, z, [w[0], w[1]], [w[2], w[3]]));
      for (const [a, b, r] of p.near.query(x - R, z - R, x + R, z + R)) if (r < 1) d = Math.min(d, Math.hypot(a - x, b - z) - r);
      for (const { 0: a, 1: b, 2: c, 3: s, off } of p.stand.query(x - R, z - R, x + R, z + R)) if (!off) d = Math.min(d, Math.hypot(Math.max(0, Math.abs((x - a) * c + (z - b) * s) - LONG), Math.max(0, Math.abs((z - b) * c - (x - a) * s) - HALF)));
    }
    return d;
  }
  /** Is there room for a car with its middle at x, z that looks along dx, dz? */
  room(x, z, dx, dz) {
    const R = LONG + 1, seen = new Set();
    for (const u of [-R, R]) for (const v of [-R, R]) seen.add(`${Math.floor((x + u - X0) / CHUNK)}_${Math.floor((z + v - Z0) / CHUNK)}`);
    for (const k of seen) {
      const p = this.piece(...k.split('_').map(Number));
      if (!p) { if (k === `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`) return false; continue; } // nothing is drawn there
      for (const [a, b, r] of p.near.query(x - R, z - R, x + R, z + R)) if (Math.abs((a - x) * dx + (b - z) * dz) < LONG + r && Math.abs((b - z) * dx - (a - x) * dz) < HALF + r) return false;
      for (const w of p.walls.query(x - R, z - R, x + R, z + R)) if (cuts(w, x, z, dx, dz)) return false;
      if (p.cars.some(({ 0: a, 1: b, off }) => !off && Math.abs(a - x) < 5 && Math.abs(b - z) < 5 && Math.hypot(a - x, b - z) < 2 * LONG + 0.1)) return false;
    }
    return true;
  }
  /** Does a cab get past a car that stands there, between it and what is on the other side of the way? */
  passed(nav, x, z, h) {
    const q = nav.nearest(x, z, 9, (e) => e.cls < 6 && !e.up);
    if (!q) return true;
    const dx = Math.cos(h), dz = Math.sin(h), [mx, mz] = nav.at(q.e, q.s), o = (HALF + WAY / 2) * (Math.sign((mz - z) * dx - (mx - x) * dz) || 1), a = x - dz * o, b = z + dx * o, R = LONG + 1, seen = new Set();
    for (const u of [-R, R]) for (const v of [-R, R]) seen.add(`${Math.floor((a + u - X0) / CHUNK)}_${Math.floor((b + v - Z0) / CHUNK)}`);
    for (const k of seen) {
      const p = this.piece(...k.split('_').map(Number));
      if (!p) continue;
      for (const w of p.walls.query(a - R, b - R, a + R, b + R)) if (cuts(w, a, b, dx, dz, WAY / 2)) return false;
      for (const [u, v, r] of p.near.query(a - R, b - R, a + R, b + R)) if (r < 1 && Math.abs((u - a) * dx + (v - b) * dz) < LONG + r && Math.abs((v - b) * dx - (u - a) * dz) < WAY / 2 + r) return false;
    }
    return true;
  }
}
/** Does a wall reach into the box round a car, or into another one of that length? */
function cuts([ax, az, bx, bz], x, z, dx, dz, half = HALF + WALL) {
  let from = 0, to = 1;
  const a = [(ax - x) * dx + (az - z) * dz, (az - z) * dx - (ax - x) * dz], b = [(bx - x) * dx + (bz - z) * dz, (bz - z) * dx - (bx - x) * dz], size = [LONG, half];
  for (const k of [0, 1]) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) { if (Math.abs(a[k]) > size[k]) return false; continue; }
    const p = (-size[k] - a[k]) / d, q = (size[k] - a[k]) / d;
    (from = Math.max(from, Math.min(p, q))), (to = Math.min(to, Math.max(p, q)));
  }
  return from < to;
}

// ---------------------------------------------------------------- the streets
/** Every metre of the tram's tracks. */
export function tracks(nav) {
  const out = new Hash(12);
  for (const { rail } of nav.trams?.lines || []) for (let s = 0; s < rail.len; s++) { const [x, z] = rail.at(s, []); out.insert(x, z, x, z, [x, z]); }
  return out;
}
/** Streets that others need as they are: markets, alcohol tests, taxi ranks. */
export function kept(nav) {
  const out = new Set(closing(nav));
  for (const n of SPOTS.keys()) { const o = nav.checks.place(0, n, 0, 0); if (o?.e) out.add(o.e); }
  for (const { places } of RANKS) for (const { x, z } of places) out.add(nav.nearest(x, z, 20)?.e);
  return out;
}
/** What is there without us: metres that cars at the kerb take on the right and on the left. */
const before = (e) => { const [r, l] = kerbs(e); return [e.first || r, l]; };
/** How cars may stand there besides, the best first: [on the right, on the left, whether those at the right-hand kerb go], each in metres of the road, or 0 for as it is. As far as one can tell without looking at what is in the street. */
export function ways(e, busy) {
  if (e.cls > 4 || e.up || e.bus || e.bare || e.lone || busy?.has(e) || e.len < 16 || e.speed > FAST || !e.cls || RAILED.has(e.i)) return [];
  if (rnd(e.name || e.i, 73) >= 0.94) return []; // and in a few streets nobody does it
  const road = 2 * e.hw, n = e.fwd.length, [R, L] = before(e), big = e.cls < 3;
  if (e.wire && e.cls > 3) return []; // trolley buses need all of it
  const long = big || e.wire, need = e.one ? (n > 1 ? n * AVENUE[1] : long ? AVENUE[0] : ONE) : long ? AVENUE[2] : e.cls === 3 ? MAIN : BOTH, [some, more, most] = STANDS.keys();
  /** What each of so many rows can take beside so much, the most first. */
  const row = (rows, beside = 0) => (e.cls > 3 ? [some] : big || n > 1 ? [most, more] : [most, more, some]).filter((m) => road - rows * m - beside >= need - 1e-6);
  // the left side of a one-way street is mostly another one, but on an avenue it is the island in the middle
  // and there people walk everywhere, so there has to be room left for them
  const right = !big || beside(e.sides[0]), left = big ? beside(e.sides[1]) : !e.one || e.cls === 4 || beside(e.sides[1]);
  if (R && L) return [];
  const two = left && right ? row(2) : [], one = left ? row(1, R) : [];
  if (R) return one.length ? one.map((m) => [0, m]) : two.map((m) => [m, m, true]);
  // on an avenue nobody leaves a car on the left alone
  return [...(rnd(e.name || e.i, 74) < PAIRS[Math.min(4, Math.max(2, e.cls))] ? two.map((m) => [m, m]) : []), ...(right ? row(1).map((m) => [m, 0]) : []), ...(left && !big ? one.map((m) => [0, m]) : [])];
}
/** The cars of one side of a street, with the lanes already where they will be: [x, z, heading, number]. side: 1 the right, -1 the left. */
function along(nav, flow, town, rails, e, side, keep) {
  const ends = [e.a, e.b].flatMap((n) => bends(nav, flow, e, n)), lanes = [1, -1].flatMap((dir) => all(flow, e, dir).flatMap((L) => points(L))), out = [], others = [], takes = side > 0 ? e.kerbside : e.kerbleft;
  const ramp = [e.a, e.b].map((n) => nav.nodes[n].all.some((o) => o.up?.some((v) => Math.abs(v) > 0.3)) && RAMP), salt = side > 0 ? 0 : 1000, room = wide(e) / 2 + LONG, open = gaps(e, side), from = e.cls < 3 ? 10 : 5;
  for (const { e: o } of nav.hash.query(...box(e, 8))) if (o !== e && !others.includes(o)) others.push(o);
  const off = (x, z) => { let d = 99; for (const o of others) for (let k = 1; k < o.pts.length; k++) d = Math.min(d, far(x, z, o.pts[k - 1], o.pts[k]) - o.hw); return d; };
  const M = TRACK + LONG, track = (x, z) => [...rails.query(x - M, z - M, x + M, z + M)].some(([a, b]) => Math.hypot(a - x, b - z) < M);
  for (let d = from, n = 0; d < e.len - from; n++) {
    const q = rnd(e.i, n, 77 + salt), [mx, mz, dx, dz] = nav.at(e, d), more = 0.05 - 0.1 * q;
    // where the houses come too close to the kerb it stands further out
    let x = 0, z = 0;
    const ok = !(ramp[0] && d < RAMP) && !(ramp[1] && e.len - d < RAMP)
      && open.every((s) => Math.abs(s - d) > room)
      && [-1, 1].every((s) => { const [, , ax, az] = nav.at(e, d + s * (LONG + 0.4)); return Math.abs(ax * dz - az * dx) < BEND; })
      && STANDS.get(takes).slice(0, e.one ? 2 : 1).some((o) => ((o = side * (e.hw + more - o)), (x = mx - dz * o), (z = mz + dx * o), town.room(x, z, dx, dz)))
      && [-LONG, 0, LONG].every((u) => off(x + dx * u, z + dz * u) > 1.6)
      && clear(ends, CORNER, x, z, dx, dz) && clear(lanes, PASS, x, z, dx, dz)
      && !track(x, z) && !keep.some(([a, b]) => Math.hypot(a - x, b - z) < STAND + LONG);
    if (!ok) { d += 0.6; continue; }
    if (q < 0.13) { d += 3 + q * 22; continue; } // somebody has just left
    const back = side < 0 && !e.one; // there they drive the other way
    out.push([x, z, Math.atan2(dz, dx) + (back ? Math.PI : 0) + (rnd(e.i, n, 78 + salt) - 0.5) * 0.035, Math.floor(rnd(e.i, n, 79 + salt) * 1000) + (side < 0 && e.one ? LEFT : UP)]);
    d += 2 * LONG + 0.35 + 0.7 * rnd(e.i, n, 80 + salt);
  }
  return out;
}
const box = (e, m) => { const xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]); return [Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m]; };
export const far = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
/** Do they all come past a car at x, z with so much room? */
export const clear = (points, room, x, z, dx, dz) => points.every(([a, b]) => { const u = Math.max(0, Math.abs((a - x) * dx + (b - z) * dz) - LONG), v = Math.max(0, Math.abs((b - z) * dx - (a - x) * dz) - HALF); return u * u + v * v > room * room; });
const all = (flow, e, dir) => Array.from({ length: flow.lanes(e, dir).n }, (_, k) => flow.lane(e, dir, k));
/** Every half metre of a lane, or of the way round a corner. */
const points = (P) => { const out = [], p = [0, 0, 0, 0]; for (let s = 0; s <= P.len; s += 0.5) P.at(s, p), out.push([p[0], p[1]]); return out; };
/** Where the middle of a car comes past that turns into the street or out of it at this junction. */
export function bends(nav, flow, e, node) {
  const into = [], from = [];
  for (const o of nav.nodes[node].all) if (o.cls < 6) for (const dir of [1, -1]) for (const L of all(flow, o, dir)) (L.node === node ? into : from).push(L);
  return into.flatMap((A) => from.flatMap((B) => (A.e !== B.e && (A.e === e || B.e === e) ? points(flow.turn(A, B)) : [])));
}

/** How close whoever drives comes to anything solid, in the street and round its corners, where the lanes of others count too. */
export const least = (nav, flow, town, e) => Math.min(...[1, -1].flatMap((dir) => all(flow, e, dir).flatMap(points)).concat(bends(nav, flow, e, e.a), bends(nav, flow, e, e.b)).map(([x, z]) => town.gap(x, z)));

export const whole = () => { const w = everything(); return new Nav().read(w.graph, w.places).serve(w.stops); };
/** Where the lines between the lanes of a street are, metres to the right of its middle: as tools/chunk-worker.mjs painted them, and moved over by the cars and by tools/straight.mjs. */
export function lines(e) {
  if (e.cls > 3) return [];
  const [r, l] = kerbs(e), R = half(e.kerbside) ? e.kerbside : r, L = e.kerbleft || l, free = 2 * e.hw - R - L, n = e.fwd.length + e.shut, [mid, lane] = e.laid || [(L - R) / 2, Math.min(free / n, 3.6)];
  if (e.one) return Array.from({ length: n - 1 }, (_, k) => mid + (k + 1 - n / 2) * lane);
  const more = PLACE.laned && e.cls <= 1 && e.lanes >> 1 === n && !e.bus ? n - 1 : 0, wide = e.laid ? lane : e.hw / n; // on either side of the double line in the middle
  return [mid, ...[1, -1].flatMap((s) => Array.from({ length: more }, (_, k) => (e.laid ? mid : 0) + s * wide * (k + 1)))];
}
/** Lines that move. all: [street, where they are, where they go], as `lines` says. over(line): where one goes, [x0, z0, x1, z1], or null if it is none of these or stays. */
export function repaint(nav, all) {
  const moved = new Hash(40);
  for (const [e, from, to] of all) if (from.length && from.some((v, k) => Math.abs(v - to[k]) > 0.02)) for (let k = 1; k < e.pts.length; k++) moved.insert(...box({ pts: [e.pts[k - 1], e.pts[k]] }, 9), { e, from, to });
  const end = (x, z, u, w) => {
    let best = null;
    for (const { e, from, to } of new Set(moved.query(x, z, x, z))) {
      const q = nav.nearest(x, z, 12, (o) => o === e);
      if (!q || q.s < 0.5 || q.s > e.len - 0.5) continue;
      const [mx, mz, dx, dz] = nav.at(e, q.s), o = (z - mz) * dx - (x - mx) * dz;
      if (Math.abs(u * dz - w * dx) > 0.12) continue;
      from.forEach((v, k) => { const d = Math.abs(Math.abs(o - v) - (e.cls <= 1 && !e.one && !k ? 0.13 : 0)); if (d < 0.12 && (!best || d < best.d)) best = { d, at: [x - dz * (to[k] - v), z + dx * (to[k] - v)] }; });
    }
    return best?.at;
  };
  return { over([ax, az, bx, bz]) { const l = Math.hypot(bx - ax, bz - az) || 1, u = (bx - ax) / l, w = (bz - az) / l, a = end(ax, az, u, w), b = a && end(bx, bz, u, w); return b ? [...a, ...b] : null; } };
}
/** Our cars gone, and the streets as they were before. Returns where their lines are. */
export function undo(nav, town) {
  const painted = new Map();
  for (const e of nav.edges) {
    if (e.laid) painted.set(e, lines(e)), (e.laid = null), nav.lanesOf(e);
    e.first = half(e.kerbside) ? (e.moved && !kerbs(e)[0] ? 1.9 : 0) : e.kerbside;
    if (!half(e.kerbside) && !e.kerbleft) continue;
    if (!painted.has(e)) painted.set(e, lines(e));
    (e.kerbside = e.first), (e.kerbleft = 0), (e.moved = false), (e.ways = null), nav.lanesOf(e);
  }
  for (const k of town.files.keys()) for (const c of town.piece(...k.split('_').map(Number)).cars) c.off = false;
  return painted;
}
/** All of them: which streets, and by street where each car stands. */
export function halfUp(nav = whole(), town = new Town()) {
  const painted = undo(nav, town), busy = kept(nav), cars = new Map(), at = new Map(), kerb = new Map(), P = nav.places;
  const park = (e, [r, l, go] = [0, 0]) => {
    (e.kerbside = r || (go ? 0 : e.first)), (e.kerbleft = l), (e.moved = !!go), (e.ways = null), nav.lanesOf(e);
    for (const c of kerb.get(e) || []) c.off = !!go;
  };
  // whose are the cars at the kerb on the right
  for (const k of town.files.keys()) for (const c of town.piece(...k.split('_').map(Number)).cars) {
    const q = nav.nearest(c[0], c[1], 9, (e) => e.cls < 6 && !e.up);
    if (!q || !ways(q.e, busy)[0]?.[2]) continue;
    const [mx, mz, dx, dz] = nav.at(q.e, q.s), o = (c[1] - mz) * dx - (c[0] - mx) * dz;
    if (o > q.e.hw - 1.4 && Math.abs(c[2] * dz - c[3] * dx) < 0.2) (kerb.get(q.e) || kerb.set(q.e, []).get(q.e)).push(c);
  }
  const start = new Flow(nav, 0), was = new Map(), lanes = new Map();
  for (const e of nav.edges) { const w = ways(e, busy); if (w.length) at.set(e, w), was.set(e, least(nav, start, town, e)), lanes.set(e, e.fwd.length); }
  // no lane may get lost, nor whoever drives come closer to a house than before, or not so that it matters: then the next best way of parking there, and at last none
  const next = (e) => { const w = at.get(e); w.shift(); park(e, w[0]); if (!w.length) at.delete(e); };
  for (const [e, w] of at) { park(e, w[0]); while (at.has(e) && e.fwd.length !== lanes.get(e)) next(e); }
  for (let look = [...at.keys()]; look.length; ) {
    const now = new Flow(nav, 0), tight = new Set(look.filter((e) => least(nav, now, town, e) < was.get(e) - 0.02));
    for (const e of tight) do next(e); while (at.has(e) && e.fwd.length !== lanes.get(e));
    look = [...at.keys()].filter((e) => tight.has(e) || [e.a, e.b].some((n) => nav.nodes[n].all.some((o) => tight.has(o)))); // for these the way round the corner is another one now
  }
  const flow = new Flow(nav, 0), rails = tracks(nav), keep = [...P.famous.map((f) => [f[2] / 10, f[3] / 10]), ...P.landmarks.map((f) => [f[4] / 10, f[5] / 10])], near = new Hash(50);
  for (const k of keep) near.insert(k[0], k[1], k[0], k[1], k);
  const empty = [], cornered = (some) => [...new Set(some.flatMap((e) => [e.a, e.b].flatMap((n) => nav.nodes[n].all)))].filter((o) => cars.has(o));
  for (const e of [...at.keys()]) {
    const free = [...near.query(...box(e, 12))], l = [[1, e.kerbside], [-1, e.kerbleft]].flatMap(([side, takes]) => (half(takes) ? along(nav, flow, town, rails, e, side, free) : [])).filter(([x, z, h]) => town.passed(nav, x, z, h));
    if (l.length) cars.set(e, l);
    else empty.push(e), park(e);
  }
  // where no car found a place the lanes are as before, and with them the way round the corner into the next street
  for (let look = cornered(empty); look.length; ) {
    const now = new Flow(nav, 0), tight = look.filter((e) => least(nav, now, town, e) < was.get(e) - 0.02);
    for (const e of tight) cars.delete(e), park(e);
    empty.push(...tight), (look = cornered(tight));
  }
  // and a lane leans over to the one that goes on from it, so those that go on into such a street lie a little elsewhere too. None of them stands quite straight, hence the 4 cm
  const last = new Flow(nav, 0);
  for (const e of cornered(empty)) {
    const lanes = [1, -1].flatMap((dir) => all(last, e, dir).flatMap(points));
    cars.set(e, cars.get(e).filter(([x, z, h]) => clear(lanes, PASS - 0.04, x, z, Math.cos(h), Math.sin(h))));
  }
  return { nav, cars, town, painted };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { nav, cars, town, painted } = halfUp(), by = new Map(), piece = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)], sum = {};
  let count = 0, km = 0;
  for (const [e, l] of cars) {
    km += e.len / 1000;
    const kind = `${e.cls < 3 ? 'avenues' : e.cls === 3 ? 'main' : 'small'}, ${e.kerbleft && (e.kerbside || kerbs(e)[0]) ? 'both sides' : 'one side'}`;
    sum[kind] = (sum[kind] || 0) + e.len / 1000;
    for (const [x, z, h, v] of l) {
      const [i, j] = piece(x, z), k = `${i}_${j}`;
      (by.get(k) || by.set(k, []).get(k)).push(Math.round((x - X0 - i * CHUNK) * Q), Math.round((z - Z0 - j * CHUNK) * Q), Math.round(Math.atan2(Math.sin(h), Math.cos(h)) * 1000), v), count++;
    }
  }
  // the lines between the lanes
  const { over } = repaint(nav, [...new Set([...painted.keys(), ...cars.keys()])].map((e) => {
    const { kerbside, kerbleft } = e, to = lines(e);
    if (painted.has(e)) return [e, painted.get(e), to];
    (e.kerbside = 0), (e.kerbleft = 0);
    const from = lines(e);
    return (e.kerbside = kerbside), (e.kerbleft = kerbleft), [e, from, to];
  }));
  let changed = 0, lost = 0, away = 0, painted2 = 0;
  for (const [k, files] of town.files) for (const f of files) {
    const c = open(f), was = c.s.cars || [], now = [], [i, j] = k.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, off = new Set(town.piece(i, j).cars.filter((v) => v.off).map((v) => `${Math.round((v[0] - ox) * Q)} ${Math.round((v[1] - oz) * Q)}`));
    for (let q = 0; q < was.length; q += 4) {
      const [x, z, h, v] = was.slice(q, q + 4);
      if (up(v)) continue;
      const hid = off.has(`${x} ${z}`), id = gone(v) ? v - GONE : v;
      if (hid) now.push(x, z, h, id + GONE), away++;
      else if (town.passed(nav, ox + x / Q, oz + z / Q, h / 1000)) now.push(x, z, h, id);
      else lost++;
    }
    now.push(...(by.get(k) || []));
    const M = c.s.mark, lined = M && Int16Array.from(M);
    if (M) for (let q = 0; q < M.length; q += 6) if (M[q + 5] === 0 && (M[q + 4] === 12 || M[q + 4] === 10)) {
      const to = over([...M.subarray(q, q + 4)].map((v, n) => (n % 2 ? oz : ox) + v / Q));
      if (to) lined.set(to.map((v, n) => Math.round((v - (n % 2 ? oz : ox)) * Q)), q), painted2++;
    }
    if (now.length === was.length && now.every((v, q) => v === was[q]) && (!M || lined.every((v, q) => v === M[q]))) continue;
    c.s.cars = Int16Array.from(now), M && (c.s.mark = lined), write(f, c), changed++;
  }
  // the streets: those of the centre are in its own file, and those at the border in both
  const dm = (v) => Math.round(v * 10), set = (row, i) => { const e = nav.edges[i]; row[11] = dm(e.kerbside) + 100 * dm(e.kerbleft) + (e.moved ? MOVED : 0) + (e.quiet ? QUIET : 0) + (e.bare ? BARE : 0) + (e.lone ? LONE : 0), row.length > 14 && (row.length = 14); }, graphs = SHEETS.map((name) => [name, read(`${name}/graph.json`)]);
  let n = 0;
  for (const [, g] of graphs) g.edges.forEach((row, k) => set(row, n + k)), g.now?.edges.forEach(([i, row]) => set(row, i)), (n += g.edges.length);
  for (const [name, g] of graphs) fs.writeFileSync(inPublic(`${name}/graph.json`), JSON.stringify(g));
  console.log(count, 'cars in', cars.size, 'streets,', Math.round(km), 'km', Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v)])));
  console.log(changed, 'pieces of the map changed,', away, 'cars at the kerb gave way to others,', lost, 'were in the way,', painted2, 'lines moved');
}
