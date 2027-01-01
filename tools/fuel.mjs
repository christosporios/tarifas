// The petrol stations of the city: which of the real ones (tools/cities/<id>-fuel.mjs) have, on our map too, an open plot beside a street on which a cab can stand at a pump, and where on it everything goes.
// In the middle of the city hardly any has: there two pumps stand on the pavement, and the rest is on the ground floor of a house.
//   [CITY_ID=thessaloniki] node --import tsx tools/fuel.mjs        writes src/cities/<id>/fuel-map.js. Again after a change of the streets or houses: src/game/fuel.test.js says when
import { writeFileSync } from 'node:fs';
import { GROUND } from '#ground';
import { CITY } from '#here';
import { liftAt } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';
import { closing } from '../src/game/shut.js';
import { STANDS } from '../src/game/stands.js';
import { PAVED, PUMPS } from '../src/game/stations.js';
import { CHUNK, pointInRing, toX, toZ, X0, Z0 } from './geo.mjs';
import { open, Town } from './halfup.mjs';
import { wall } from '../src/world/lowly.js';
import { tend } from '../src/world/portrait.js';
import { ground, inCity, inPublic, whole } from './whole.mjs';

export const LONG = [26, 22, 19], DEEP = [16, 14.5, 13, 11.5, 10.5]; // metres: a plot along its street and away from it, the first that fits
const SHOP = 4; // metres at the back of a plot that the shop takes, as in src/game/stations.js
const FAR = 42; // metres from the middle of the plot to the real station
const APART = 9, CORNER = 6; // metres from a stop line and from a junction
const BLOCK = 60, WIDE = [3.3, 7.5], ALONG = 10, WALL = 6.4; // metres, for those on the pavement: from the real station, how wide the pavement is, how much of it is theirs along the street, and how long the wall is
const STEEP = 0.055, TILT = 0.05, HILLY = 1.65; // how much the ground may rise along the street, and away from it; and so many times that where there is no flatter place, as in a real street on a hill
const Q = 50;

const { graph, places, stops } = whole();
export const nav = new Nav().read(graph, places).serve(stops);
export const town = new Town();
const shuts = new Set(closing(nav).map((e) => e.i));
const H = ground();

const RANKS = STANDS.flatMap((s) => s.places.map((p) => [p.x, p.z]));

const raw = new Map(), measured = new Map(await Promise.all([...town.files.keys()].map(async (k) => [k, (await GROUND.portraits?.(k)) || {}]))); // houses measured on photographs, by piece and number: they have another outline than on the map, and a ground floor of their own (src/world/portrait.js)
/** What no station can move in a piece of the map: houses, stops, kiosks, traffic lights, and what is a park, a square or no dry land. */
function fixed(i, j) {
  const k = `${i}_${j}`;
  if (raw.has(k)) return raw.get(k);
  const f = town.files.get(k)?.[0], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  let p = null;
  if (f) {
    const c = open(f), B = c.s.bld || [], houses = [], walls = [], at = (a, n) => Array.from({ length: (a?.length || 0) / n }, (_, q) => [ox + a[q * n] / Q, oz + a[q * n + 1] / Q]);
    for (let q = 0; q < B.length; ) {
      const [style, levels, tall, seed, , rings] = B.slice(q, q + 6), own = measured.get(k)[seed];
      q += 6;
      for (let r = 0; r < rings; r++) {
        const m = B[q++], ring = at(B.slice(q, q + m * 3), 3);
        if (!r) houses.push(own ? own.ring.map(([x, z]) => [x + own.at[0], z + own.at[1]]) : ring);
        if (!own && style !== 4 && style !== 6 && levels > 1 && tall > 45) ring.forEach((a, n) => wall(B[q + n * 3 + 2])[0] === 1 && walls.push([...a, ...ring[(n + 1) % m]])); // where a shop could be: as in fronts() of chunk.worker.js
        q += m * 3;
      }
    }
    const seen = { ox, oz, portraits: measured.get(k), s: { kerb: c.s.kerb } }; // and the trees and kiosks that were photographed before those houses: they are put there after the station
    tend(seen, CHUNK, () => {});
    p = { houses, walls, posts: [...(c.halts || []), ...(c.kiosks || []), ...(seen.kiosks || [])].map((h) => [ox + h[0] / Q, oz + h[1] / Q, 4]).concat([...at(c.s.signals, 5), ...at(seen.s.trees, 4), ...at(seen.s.stuff, 4)].map((s) => [...s, 0.6])), wet: ['water', 'pitch', 'forest', 'rock', 'grass', 'ped'].flatMap((l) => { const P = at(c.s[`${l}P`], 2), I = c.s[`${l}I`] || []; return Array.from({ length: I.length / 3 }, (_, t) => [P[I[t * 3]], P[I[t * 3 + 1]], P[I[t * 3 + 2]]]); }) };
  }
  raw.set(k, p);
  return p;
}

/** Is a box free: from the kerb at x, z on for `long` metres along dx, dz and `deep` to the right of that? */
function free(x, z, dx, dz, long, deep, e) {
  const rx = -dz, rz = dx, at = (u, v) => [x + dx * u + rx * v, z + dz * u + rz * v], pieces = new Set(), b = [at(0, 0), at(long, 0), at(0, deep), at(long, deep)];
  const x0 = Math.min(...b.map((p) => p[0])) - 1, x1 = Math.max(...b.map((p) => p[0])) + 1, z0 = Math.min(...b.map((p) => p[1])) - 1, z1 = Math.max(...b.map((p) => p[1])) + 1;
  for (const a of [x0, x1]) for (const c of [z0, z1]) pieces.add(`${Math.floor((a - X0) / CHUNK)}_${Math.floor((c - Z0) / CHUNK)}`);
  const u = (a, c) => (a - x) * dx + (c - z) * dz, v = (a, c) => (a - x) * rx + (c - z) * rz, spots = [];
  for (let a = 1; a < long; a += 2) for (let c = 0.9; c < deep; c += 2) spots.push(at(a, c));
  if ([...pieces].flatMap((k) => town.standing.get(k) || []).some((p) => u(p.x, p.z) > -0.4 && u(p.x, p.z) < long + 0.4 && v(p.x, p.z) > -0.6 && v(p.x, p.z) < deep + 0.3)) return false; // the wooden ones, with their wires
  // no other street runs through it
  for (const { e: o, k } of nav.hash.query(x0 - 12, z0 - 12, x1 + 12, z1 + 12)) if (o !== e && !(o.up && Math.abs(liftAt(o, o.len / 2)) > 4)) { const A = o.pts[k - 1], B = o.pts[k], n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1])); for (let t = 0; t <= n; t++) { const a = A[0] + ((B[0] - A[0]) * t) / n, c = A[1] + ((B[1] - A[1]) * t) / n, U = u(a, c), V = v(a, c); if (U > -o.hw - 1 && U < long + o.hw + 1 && V > -0.5 && V < deep + o.hw + 0.4) return false; } }
  const around = new Set([...pieces].flatMap((k) => { const [i, j] = k.split('_').map(Number); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => `${i + a}_${j + b}`)); })); // a house belongs to the piece that its middle is in, and may reach into this one
  for (const k of around) {
    const [i, j] = k.split('_').map(Number), p = fixed(i, j), w = town.piece(i, j);
    if (!p || !w) { if (pieces.has(k)) return false; continue; }
    for (const [a, c, r] of p.posts) if (u(a, c) > -r && u(a, c) < long + r && v(a, c) > -r && v(a, c) < deep + r) return false;
    const back = pieces.has(k) ? deep + 0.2 : deep - SHOP; // behind the shop a corner of the next piece's houses does no harm
    for (const [a, c, d, f] of w.walls.query(x0, z0, x1, z1)) { const n = Math.ceil(Math.hypot(d - a, f - c) / 0.25); for (let t = 0; t <= n; t++) { const X = a + ((d - a) * t) / n, Z = c + ((f - c) * t) / n; if (u(X, Z) > -0.2 && u(X, Z) < long + 0.2 && v(X, Z) > -0.3 && v(X, Z) < back) return false; } }
    for (const [a, c] of spots) if (p.houses.some((h) => pointInRing(a, c, h)) || p.wet.some((h) => pointInRing(a, c, h))) return false;
  }
  return true;
}

/** The best plot near a place: { e, dir, s, x, z: where it begins at the kerb, dx, dz, long, deep, off: metres from the real one }. */
export function plot(x, z, far = FAR, hilly = 1) {
  let best = null;
  const streets = new Set([...nav.hash.query(x - far - 20, z - far - 20, x + far + 20, z + far + 20)].map((o) => o.e));
  for (const e of [...streets].sort((a, b) => a.i - b.i)) for (const dir of e.one ? [1, -1] : [1, -1]) {
    if (e.cls > 5 || shuts.has(e.i) || e.up) continue; // a plot on the left of a one-way street is as good: one drives in from there too
    const A = nav.nodes[dir > 0 ? e.a : e.b], B = nav.nodes[dir > 0 ? e.b : e.a], from = A.deg > 2 ? A.hw + CORNER : 1, to = e.len - (B.deg > 2 ? B.hw + CORNER : 1);
    for (const long of LONG) for (let s = from; s + long <= to; s += 1.5) {
      const [ax, az, dx, dz] = nav.at(e, s, dir), [bx, bz, ex, ez] = nav.at(e, s + long, dir), px = ax - dz * e.hw, pz = az + dx * e.hw, l = Math.hypot(bx - ax, bz - az), cx = (bx - ax) / l, cz = (bz - az) / l;
      if (dx * ex + dz * ez < 0.995 || cx * dx + cz * dz < 0.998) continue; // straight all along
      const mx = px + (cx * long) / 2 - cz * 6, mz = pz + (cz * long) / 2 + cx * 6, off = Math.hypot(mx - x, mz - z);
      if (off > far) continue;
      if ((x - px) * -cz + (z - pz) * cx < 0) continue; // the real one is on the other side of the street
      if (RANKS.some(([a, c]) => { const u = (a - px) * cx + (c - pz) * cz, v = (c - pz) * cx - (a - px) * cz; return u > -8 && u < long + 8 && v > -4 && v < 4; })) continue;
      const rise = Math.abs(H(px + cx * long, pz + cz * long) - H(px, pz)) / long;
      if (rise > STEEP * hilly) continue;
      for (const deep of DEEP) {
        const cost = off + (LONG[0] - long) * 1.6 + (DEEP[0] - deep) * 3 + (e.cls > 3 ? 6 : 0) + rise * 200;
        if (best && cost >= best.cost) break;
        if (Math.abs(H(px + (cx * long) / 2 - cz * deep, pz + (cz * long) / 2 + cx * deep) - H(px + (cx * long) / 2, pz + (cz * long) / 2)) / deep > TILT * hilly) continue;
        if (free(px, pz, cx, cz, long, deep, e)) { best = { cost, e, dir, s, x: px, z: pz, dx: cx, dz: cz, long, deep, off, rise }; break; }
      }
    }
  }
  return best;
}

/** Two pumps on the pavement near a place, before a house whose ground floor has the rest: { e, dir, x, z: the kerb before their middle, dx, dz, deep: from there to the wall, off }.
    Workshops ask for the same without pumps (garages.mjs): narrow, how wide the pavement is at least; corner, metres from a junction to the middle; halt, from a bus stop to either end; fits(p), what else there has to be. */
export function paved(x, z, far = BLOCK, { narrow = WIDE[0], corner = [CORNER + 6, APART + 6], halt = 0, hilly = 1, fits } = {}) {
  let best = null;
  for (const e of [...new Set([...nav.hash.query(x - far - 20, z - far - 20, x + far + 20, z + far + 20)].map((o) => o.e))].sort((a, b) => a.i - b.i)) for (const dir of [1, -1]) {
    if (e.cls > 4 || e.up || shuts.has(e.i)) continue;
    const A = nav.nodes[dir > 0 ? e.a : e.b], B = nav.nodes[dir > 0 ? e.b : e.a], from = A.deg > 2 ? A.hw + corner[0] : 7, to = e.len - (B.deg > 2 ? B.hw + corner[1] : 7); // clear of those who wait at a light
    for (let s = from; s <= to; s += 1) {
      const [mx, mz, dx, dz] = nav.at(e, s, dir), px = mx - dz * e.hw, pz = mz + dx * e.hw, off = Math.hypot(px - x, pz - z);
      if (off > far || (best && off >= best.cost)) continue;
      const [ax, az] = nav.at(e, s - ALONG / 2 - 1, dir), [bx, bz] = nav.at(e, s + ALONG / 2 + 1, dir), l = Math.hypot(bx - ax, bz - az);
      if (((bx - ax) * dx + (bz - az) * dz) / l < 0.9995) continue;
      if (Math.abs(H(px + dx * 5, pz + dz * 5) - H(px - dx * 5, pz - dz * 5)) / 10 > STEEP * hilly) continue;
      const u = (a, c) => (a - px) * dx + (c - pz) * dz, v = (a, c) => (c - pz) * dx - (a - px) * dz, near = new Set([[-8, 0], [8, 0], [-8, 9], [8, 9]].map(([a, b]) => `${Math.floor((px + dx * a - dz * b - X0) / CHUNK)}_${Math.floor((pz + dz * a + dx * b - Z0) / CHUNK)}`)), bits = [...near].map((k) => fixed(...k.split('_').map(Number)));
      if (bits.some((p) => !p)) continue;
      // a wall that runs along the street right behind, long enough for the front
      const w = bits.flatMap((p) => p.walls).map((q) => [u(q[0], q[1]), v(q[0], q[1]), u(q[2], q[3]), v(q[2], q[3])]).find(([a, b, c, d]) => Math.min(a, c) < -WALL / 2 && Math.max(a, c) > WALL / 2 && Math.abs(b - d) / Math.abs(a - c) < 0.03 && Math.max(b, d) < WIDE[1] + 1 && Math.min(b, d) > narrow);
      if (!w) continue;
      const deep = w[1] + ((w[3] - w[1]) * (0 - w[0])) / (w[2] - w[0]);
      if (deep > WIDE[1]) continue;
      if (bits.some((p) => p.posts.some(([a, c, r]) => Math.abs(u(a, c)) < ALONG / 2 + r + (r > 1 ? halt : 0) && v(a, c) > -2.5 - r && v(a, c) < deep + r))) continue; // stops, kiosks, lights
      if ([...near].flatMap((k) => town.standing.get(k) || []).some((p) => Math.abs(u(p.x, p.z)) < ALONG / 2 + 0.5 && v(p.x, p.z) > -0.6 && v(p.x, p.z) < deep)) continue;
      if (bits.some((p) => p.houses.some((h) => h.some((a, k) => { const b = h[(k + 1) % h.length]; for (let t = 0; t <= 1; t += 0.05) { const X = a[0] + (b[0] - a[0]) * t, Z = a[1] + (b[1] - a[1]) * t; if (Math.abs(u(X, Z)) < ALONG / 2 && v(X, Z) > -1 && v(X, Z) < Math.min(deep - 0.4, 3.4)) return true; } return false; })))) continue; // a house that comes out further
      if (RANKS.some(([a, c]) => Math.abs(u(a, c)) < ALONG / 2 + 8 && Math.abs(v(a, c)) < 4)) continue;
      const p = { cost: off + (e.cls > 3 ? 10 : 0), e, dir, x: px, z: pz, dx, dz, deep, off };
      if (!fits || fits(p, bits)) best = p;
    }
  }
  return best;
}

if (process.argv[1] === import.meta.filename) {
  const { default: real, PAVEMENT = [], THERE = [], PLACED = [] } = await import(`./cities/${CITY.id}-fuel.mjs`), rows = [], dm = (v) => Math.round(v * 10) / 10;
  const put = (p, u, v, long, deep, ...more) => rows.push(`  [${[dm(p.x + p.dx * u - p.dz * v), dm(p.z + p.dz * u + p.dx * v), Math.round(Math.atan2(p.dz, p.dx) * 1000), long, deep, ...more].join(', ')}],`), called = (p) => nav.names[p.e.name]?.[0] || '(no name)';
  for (const [lat, lon] of real) {
    const p = plot(toX(lon), toZ(lat)) || plot(toX(lon), toZ(lat), FAR, HILLY);
    console.log(p ? `${called(p)}: ${p.long} by ${p.deep} m, ${Math.round(p.off)} m from the real one` : `no room for ${lat}, ${lon}`);
    if (p) put(p, p.long / 2, PUMPS, p.long, p.deep);
  }
  const taken = []; // two real ones close together can find the same pavement: in Volos two stations stood in one another until 31 December 2026
  for (const [lat, lon] of PAVEMENT) {
    const p = paved(toX(lon), toZ(lat)) || paved(toX(lon), toZ(lat), BLOCK, { hilly: HILLY });
    console.log(p ? `${called(p)}: on the pavement, ${p.deep.toFixed(1)} m wide, ${Math.round(p.off)} m from the real one` : `no pavement for ${lat}, ${lon}`);
    if (p && taken.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 2 * ALONG)) { console.log('  another one stands there already: left out'); continue; }
    if (p) taken.push(p), put(p, 0, PAVED, ALONG, dm(p.deep), 1);
  }
  for (const row of [...PLACED, ...THERE]) rows.push(`  [${row.join(', ')}],`);
  writeFileSync(inCity('fuel-map.js'), `// Written by tools/fuel.mjs. Petrol stations: x and z of the middle of the pumps, which way the street goes there in thousandths (the kerb is ${PUMPS} m to the left of that), and how long and deep the plot is, in metres. A 1 behind that: on the pavement before a house, the kerb is ${PAVED} m away and the wall as far from it as the plot is deep. A 2: the same, and a photographed house has the pumps.\nexport const FUEL = [\n${rows.join('\n')}\n];\n`);
  console.log(`${rows.length} of ${real.length + PAVEMENT.length} stations, ${THERE.length} that were there`);
}
