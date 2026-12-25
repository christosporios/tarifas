// Narrow streets where no car fits at the kerb: in Athens people leave them there all the same, with two wheels up on the pavement. This finds the streets with room for that, and a place for each car.
// It works on the map as it is, and may run as often as one likes: it first takes away the cars it put there before.  node tools/halfup.mjs
//   public/*/graph.json      `parked cars dm` of those streets, so that the lanes keep off them: for the page and the city server
//   public/*/c/*.bin         the cars, among the others (their number says that they stand like that, see src/world/halfup.js)
// Run it after tools/build-map.mjs, tools/levels.mjs, tools/dividers.mjs and tools/poles.mjs.
// Of all parked cars, also of those at the kerb, it takes away the few beside which no cab gets through, because a house on the map stands on the road.
// Only the right-hand side, and only where whoever drives still gets through: the cars take TAKES metres of the road. In a two-way street with less than BOTH left, two cars could not pass each other, so it stays as it is.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { liftAt } from '../src/game/decks.js';
import { Flow } from '../src/game/flow.js';
import { Nav } from '../src/game/nav.js';
import { both } from '../src/game/sheets.js';
import { closing } from '../src/game/shut.js';
import { SPOTS } from '../src/game/check.js';
import { read as poles } from '../src/world/poles.js';
import { walls as fences } from '../src/world/yards.js';
import { FAR, HALF, IN, TAKES, UP, up } from '../src/world/halfup.js';

const at = (f) => new URL(`../${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const Q = 50, LONG = 2.35; // stored units per metre, and half of a car's length
const ONE = 3.3, BOTH = 4.2; // metres that have to stay free in a one-way street, and in a two-way one
const PASS = 1.05, CORNER = 1.2, WALL = 0.1, LINE = 1.2; // metres from a car to the middle of whoever drives past, or turns the corner, to a wall, and to a zebra or a stop line
const ASIDE = 1.2; // metres that the lanes, moved to the left, still have to keep from the walls, trees and other cars there: a cab is 0.88 to each side
const STOP = 9, RAMP = 25, TRACK = 3.4; // metres from a bus stop, along the street from the foot of a ramp, and from the middle of a tram's way
const WAY = 1.95; // metres beside a parked car up to the first house or tree: a cab takes 1.76
const BEND = 0.17; // radians: more than that within a car's length and it would stick out
const REACH = [0.75, 0.7, 0.6, 0.5, 0.5, 0.9, 0.12, 0.25, 0.25]; // how far a scooter, a bin and so on reaches from its middle, see `stuff` in chunk-worker.mjs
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
    const buf = fs.readFileSync(at('public/south/poles.bin'));
    this.poles = [...poles(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)).values()].flat();
    for (const sheet of ['south', 'map', 'levels']) for (const f of fs.readdirSync(at(`public/${sheet}/c/`))) { const k = f.slice(0, -4), l = this.files.get(k) || []; this.files.set(k, [`public/${sheet}/c/${f}`, ...l]); } // the first is the one that the page loads
  }
  piece(i, j) {
    const k = `${i}_${j}`;
    if (this.known.has(k)) return this.known.get(k);
    let p = null;
    if (this.files.has(k)) {
      const c = open(at(this.files.get(k)[0])), { s } = c, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, things = [], cars = [], put = (a, n, f) => { for (let q = 0; q < (a?.length || 0); q += n) f(ox + a[q] / Q, oz + a[q + 1] / Q, q); };
      put(s.trees, 4, (x, z) => things.push([x, z, 0.35]));
      put(s.stuff, 4, (x, z, q) => things.push([x, z, REACH[s.stuff[q + 3]]]));
      put(s.lamps, 4, (x, z, q) => s.lamps[q + 3] !== 2 && things.push([x, z, 0.2])); // 2: on a wall
      put(s.signals, 5, (x, z) => things.push([x, z, 0.4]));
      for (const { x, z } of this.poles) if (x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK) things.push([x, z, 0.2]);
      for (const h of c.halts || []) things.push([ox + h[0] / Q, oz + h[1] / Q, STOP - LONG]);
      for (const h of c.kiosks || []) things.push([ox + h[0] / Q, oz + h[1] / Q, 2.6]);
      put(s.mark, 6, (x, z, q) => { if (s.mark[q + 5] === 0) for (const t of [0, 0.5, 1]) things.push([x + ((s.mark[q + 2] - s.mark[q]) / Q) * t, z + ((s.mark[q + 3] - s.mark[q + 1]) / Q) * t, LINE]); });
      put(s.cars, 4, (x, z, q) => up(s.cars[q + 3]) || cars.push([x, z, Math.cos(s.cars[q + 2] / 1000), Math.sin(s.cars[q + 2] / 1000)]));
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
      for (const [a, b, c, s] of p.stand.query(x - R, z - R, x + R, z + R)) d = Math.min(d, Math.hypot(Math.max(0, Math.abs((x - a) * c + (z - b) * s) - LONG), Math.max(0, Math.abs((z - b) * c - (x - a) * s) - HALF)));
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
      if (p.cars.some(([a, b]) => Math.abs(a - x) < 5 && Math.abs(b - z) < 5 && Math.hypot(a - x, b - z) < 2 * LONG + 0.1)) return false;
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
function tracks(nav) {
  const out = new Hash(12);
  for (const { rail } of nav.trams?.lines || []) for (let s = 0; s < rail.len; s++) { const [x, z] = rail.at(s, []); out.insert(x, z, x, z, [x, z]); }
  return out;
}
/** Streets that others need as they are: markets, alcohol tests. */
function kept(nav) {
  const out = new Set(closing(nav));
  for (const n of SPOTS.keys()) { const o = nav.checks.place(0, n, 0, 0); if (o?.e) out.add(o.e); }
  return out;
}
/** May cars stand like that in this street? As far as one can tell without looking at what is in it. */
export function fits(e, busy) {
  if (e.cls < 3 || e.cls > 4 || e.bus || e.wire || e.up || busy?.has(e) || e.len < 16 || e.fwd.length > 1) return false;
  if (e.kerbside && e.kerbside !== TAKES) return false; // they stand at the kerb
  const wide = 2 * e.hw;
  if (!e.kerbside && wide >= (e.cls === 4 ? 6.2 : 7.6)) return false; // here, too: as in `lanesOf` of nav.js
  return wide - TAKES >= (e.one ? ONE : BOTH) && rnd(e.name || e.i, 73) < 0.94; // and in a few streets nobody does it
}
/** The cars of a street, with their lanes already where they will be: [x, z, heading]. */
function along(nav, flow, town, rails, e) {
  const ends = [e.a, e.b].flatMap((n) => bends(nav, flow, e, n)), lanes = [1, -1].flatMap((dir) => all(flow, e, dir).flatMap((L) => points(L))), out = [], others = [];
  const ramp = [e.a, e.b].map((n) => nav.nodes[n].all.some((o) => o.up?.some((v) => Math.abs(v) > 0.3)) && RAMP);
  for (const { e: o } of nav.hash.query(...box(e, 8))) if (o !== e && !others.includes(o)) others.push(o);
  const off = (x, z) => { let d = 99; for (const o of others) for (let k = 1; k < o.pts.length; k++) d = Math.min(d, far(x, z, o.pts[k - 1], o.pts[k]) - o.hw); return d; };
  const M = TRACK + LONG, track = (x, z) => [...rails.query(x - M, z - M, x + M, z + M)].some(([a, b]) => Math.hypot(a - x, b - z) < M);
  for (let d = 5, n = 0; d < e.len - 5; n++) {
    const q = rnd(e.i, n, 77), [mx, mz, dx, dz] = nav.at(e, d), more = 0.05 - 0.1 * q;
    // where the houses come too close to the kerb it stands further out
    let x = 0, z = 0;
    const ok = !(ramp[0] && d < RAMP) && !(ramp[1] && e.len - d < RAMP)
      && [-1, 1].every((s) => { const [, , ax, az] = nav.at(e, d + s * (LONG + 0.4)); return Math.abs(ax * dz - az * dx) < BEND; })
      && (e.one ? [IN, FAR] : [IN]).some((o) => ((o -= e.hw + more), (x = mx + dz * o), (z = mz - dx * o), town.room(x, z, dx, dz)))
      && [-LONG, 0, LONG].every((u) => off(x + dx * u, z + dz * u) > 1.6)
      && clear(ends, CORNER, x, z, dx, dz) && clear(lanes, PASS, x, z, dx, dz)
      && !track(x, z);
    if (!ok) { d += 0.6; continue; }
    if (q < 0.13) { d += 3 + q * 22; continue; } // somebody has just left
    out.push([x, z, Math.atan2(dz, dx) + (rnd(e.i, n, 78) - 0.5) * 0.035, Math.floor(rnd(e.i, n, 79) * 1000)]);
    d += 2 * LONG + 0.35 + 0.7 * rnd(e.i, n, 80);
  }
  return out;
}
const box = (e, m) => { const xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]); return [Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m]; };
const far = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
/** Do they all come past a car at x, z with so much room? */
const clear = (points, room, x, z, dx, dz) => points.every(([a, b]) => { const u = Math.max(0, Math.abs((a - x) * dx + (b - z) * dz) - LONG), v = Math.max(0, Math.abs((b - z) * dx - (a - x) * dz) - HALF); return u * u + v * v > room * room; });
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

export const whole = () => { const sheet = (s) => ({ graph: read(`public/${s}/graph.json`), places: read(`public/${s}/places.json`), stops: read(`public/${s}/stops.json`) }), w = both(sheet('map'), sheet('south')); return new Nav().read(w.graph, w.places).serve(w.stops); };
/** All of them: which streets, and by street where each car stands. */
export function halfUp(nav = whole(), town = new Town()) {
  const busy = kept(nav), some = [], cars = new Map();
  const park = (e, m) => { (e.kerbside = m), (e.ways = null), nav.lanesOf(e); };
  for (const e of nav.edges) {
    if (e.kerbside === TAKES) park(e, 0);
    if (fits(e, busy)) some.push(e);
  }
  // whoever drives must not get closer to a house on the left than before, or not so that it matters
  const before = new Flow(nav, 0), was = new Map(some.map((e) => [e, least(nav, before, town, e)]));
  for (const e of some) park(e, TAKES);
  for (let look = [...some]; look.length; ) {
    const now = new Flow(nav, 0), tight = new Set(look.filter((e) => least(nav, now, town, e) < was.get(e) - 0.02));
    for (const e of tight) park(e, 0), was.delete(e);
    look = [...was.keys()].filter((e) => [e.a, e.b].some((n) => nav.nodes[n].all.some((o) => tight.has(o)))); // for these the way round the corner is another one now
  }
  const flow = new Flow(nav, 0), rails = tracks(nav);
  for (const e of was.keys()) { const l = along(nav, flow, town, rails, e).filter(([x, z, h]) => town.passed(nav, x, z, h)); if (l.length) cars.set(e, l); }
  return { nav, cars, town };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { nav, cars, town } = halfUp(), by = new Map(), dm = Math.round(TAKES * 10);
  let count = 0, km = 0;
  for (const [e, l] of cars) {
    km += e.len / 1000;
    for (const [x, z, h, v] of l) {
      const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), k = `${i}_${j}`;
      (by.get(k) || by.set(k, []).get(k)).push(Math.round((x - X0 - i * CHUNK) * Q), Math.round((z - Z0 - j * CHUNK) * Q), Math.round(Math.atan2(Math.sin(h), Math.cos(h)) * 1000), v + UP), count++;
    }
  }
  let changed = 0, gone = 0;
  for (const [k, files] of town.files) for (const f of files) {
    const c = open(at(f)), was = c.s.cars || [], now = [], [ox, oz] = k.split('_').map((v, n) => [X0, Z0][n] + v * CHUNK);
    for (let q = 0; q < was.length; q += 4) {
      if (up(was[q + 3])) continue;
      if (town.passed(nav, ox + was[q] / Q, oz + was[q + 1] / Q, was[q + 2] / 1000)) now.push(...was.slice(q, q + 4));
      else gone++;
    }
    now.push(...(by.get(k) || []));
    if (now.length === was.length && now.every((v, q) => v === was[q])) continue;
    c.s.cars = Int16Array.from(now), write(at(f), c), changed++;
  }
  // the streets: those of the centre are in its own file, and those at the border in both
  const centre = read('public/map/graph.json'), south = read('public/south/graph.json'), n = centre.edges.length, has = new Set([...cars.keys()].map((e) => e.i)), set = (row, i) => { if (row[11] === dm || has.has(i)) row[11] = has.has(i) ? dm : 0; };
  centre.edges.forEach(set), south.edges.forEach((row, k) => set(row, n + k)), south.now.edges.forEach(([i, row]) => set(row, i));
  fs.writeFileSync(at('public/map/graph.json'), JSON.stringify(centre)), fs.writeFileSync(at('public/south/graph.json'), JSON.stringify(south));
  console.log(count, 'cars in', cars.size, 'streets,', Math.round(km), 'km;', changed, 'pieces of the map changed,', gone, 'cars at the kerb in the way');
}
