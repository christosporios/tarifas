// OpenStreetMap draws houses and streets from different pictures. In the western suburbs of the centre (Peristeri, Kamatero, Ilion) whole rows of houses stood on the road, so that the traffic came out of their walls and a cab could not get through.
// The south has tools/middle.mjs for that, while its map is made. This moves the houses that the middle of a street runs through on the map as it is, and of two that leave no way between them the one that stands further out, away from the street, up to the edge of its pavement: with the shops in them and the lamps on their walls.
//   node tools/aside.mjs       some seconds. After tools/build-map.mjs and tools/levels.mjs, before tools/poles.mjs and tools/halfup.mjs. Whoever runs it again moves nothing.
// One for which there is no place on either side is taken away, unless it is as large as a factory: those only reach over the kerb.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { behind, CHUNK, Hash, ringArea, X0, Z0 } from './geo.mjs';
import { onStreet } from '../src/game/decks.js';
import { open, Town, whole, write } from './halfup.mjs';

const Q = 50, at = (f) => new URL(`../${f}`, import.meta.url);
const WALK = 1; // metres between the road and a house that was moved
const TIGHT = 2.2; // metres between two houses, with the road between them: a cab takes 1.76
const MOST = 14; // metres that one is moved at most
const LARGE = 1000; // square metres
const HELD = 1.2; // metres from a house to the shops and lamps that go with it

/** The houses of a piece: where each begins in its numbers and where the next one does, and its outline in metres. */
export function* houses(B, ox, oz) {
  for (let p = 0; p < B.length; ) {
    const from = p, rings = [];
    p += 6;
    for (let r = 0; r < B[from + 5]; r++) {
      const n = B[p++];
      rings.push(Array.from({ length: n }, (_, k) => [ox + B[p + k * 3] / Q, oz + B[p + k * 3 + 1] / Q]));
      p += n * 3;
    }
    yield { from, end: p, seed: B[from + 3], ring: rings[0] };
  }
}
const walls = (ring) => ring.map((a, k) => [...a, ...ring[(k + 1) % ring.length]]);
const box = (ring, m = 0) => { const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]); return [Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m]; };
/** The streets on the ground that somebody drives in. */
const driven = (e) => e && e.cls < 5 && !e.up;

/** Where the middle of a street runs through this outline, metre by metre: [x, z, and which way it goes]. */
export function through(nav, ring) {
  const W = walls(ring), [x0, z0, x1, z1] = box(ring), out = new Map();
  for (const { e, k } of nav.hash.query(x0, z0, x1, z1)) {
    if (!driven(e)) continue;
    const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k], l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l;
    for (let s = 0.5; s < l; s++) {
      const x = ax + dx * s, z = az + dz * s;
      if (x > x0 && x < x1 && z > z0 && z < z1 && behind(W, x, z)) (out.get(e) || out.set(e, []).get(e)).push([x, z, dx, dz]);
    }
  }
  return out;
}
/** How far an outline is from the middle of each street round it. */
function reach(nav, ring) {
  const out = new Map(), edge = walls(ring).flatMap(([a, b, c, d]) => { const n = Math.ceil(Math.hypot(c - a, d - b)); return Array.from({ length: n }, (_, k) => [a + ((c - a) * k) / n, b + ((d - b) * k) / n]); });
  for (const { e } of nav.hash.query(...box(ring, 8))) if (driven(e) && !out.has(e)) out.set(e, Math.min(...edge.map(([x, z]) => onStreet(e, x, z)[0])));
  return out;
}
/** Would it be clear of all roads there, or at least reach no further into another one than it does already? */
const clear = (nav, ring, was) => [...reach(nav, ring)].every(([e, d]) => d >= Math.min(e.hw - 0.3, (was.get(e) ?? 99) - 0.05)) && !through(nav, ring).size;
const middle = (runs) => { const [e, on] = [...runs].sort((a, b) => b[1].length - a[1].length)[0]; return [e, on[on.length >> 1]]; };
/** Where to, for a house that stands on the road: [x, z] in metres, null if there is no place. */
export function aside(nav, ring, [e, [mx, mz, dx, dz]] = middle(through(nav, ring))) {
  const was = reach(nav, ring), far = ring.map(([x, z]) => (z - mz) * dx - (x - mx) * dz), room = e.hw + WALK, ways = [room - Math.min(...far), -room - Math.max(...far)].sort((a, b) => Math.abs(a) - Math.abs(b));
  for (const way of ways) for (const more of [0, 0.5, 1, 1.5]) { // where the street bends a little more
    const by = way + Math.sign(way) * more, d = [-dz * by, dx * by];
    if (Math.abs(by) <= MOST && clear(nav, ring.map(([x, z]) => [x + d[0], z + d[1]]), was)) return d;
  }
  return null;
}
/** How far it is from the middle of the road to the first house on the left and on the right, and which these are. */
function sides(near, x, z, dx, dz) {
  const far = [9, 9], who = [];
  for (const { h, w: [ax, az, bx, bz] } of near.query(x - TIGHT, z - TIGHT, x + TIGHT, z + TIGHT)) {
    const a = (ax - x) * dx + (az - z) * dz, b = (bx - x) * dx + (bz - z) * dz;
    if (a > 0 === b > 0) continue;
    const u = (az - z) * dx - (ax - x) * dz, v = (bz - z) * dx - (bx - x) * dz, o = u - ((v - u) * a) / (b - a), k = +(o > 0);
    if (Math.abs(o) < far[k]) (far[k] = Math.abs(o)), (who[k] = h);
  }
  return { far, who };
}
/** Every house that stands in the way, by piece of the map: [its number, where to]. */
export function astray(nav = whole(), town = new Town()) {
  const out = new Map(), near = new Hash(12), add = (h, to) => (out.get(h.k) || out.set(h.k, []).get(h.k)).push(Object.assign(h, { to }));
  for (const [k, files] of town.files) {
    const [i, j] = k.split('_').map(Number);
    for (const h of houses(open(at(files[0])).s.bld || [], X0 + i * CHUNK, Z0 + j * CHUNK)) {
      h.k = k;
      if ([...through(nav, h.ring).values()].some((on) => on.length > 1)) {
        const to = aside(nav, h.ring);
        if (to || Math.abs(ringArea(h.ring)) < LARGE) add(h, to);
      } else for (const w of walls(h.ring)) near.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), { h, w });
    }
  }
  for (const e of nav.edges) if (driven(e)) for (let s = 1; s < e.len; s++) {
    const m = nav.at(e, s), { far, who } = sides(near, ...m), h = who[+(far[1] < far[0])];
    if (far[0] + far[1] >= TIGHT || who.some((o) => o.to !== undefined)) continue; // and one of the two is enough
    const to = aside(nav, h.ring, [e, m]);
    if (to) add(h, to);
  }
  return { out, town, nav };
}

/** The numbers of a piece's houses with those in `l` moved or left out. each: hears of every one that is. */
function shifted(B, ox, oz, l, each = () => {}) {
  const now = [];
  for (const { from, end, seed, ring } of houses(B, ox, oz)) {
    const one = l.find((o) => o.seed === seed && Math.hypot(o.ring[0][0] - ring[0][0], o.ring[0][1] - ring[0][1]) < 0.1), H = B.slice(from, end);
    if (one) each(ring, one.to);
    if (one && !one.to) continue;
    if (one) for (let p = 6, r = 0; r < H[5]; r++) for (let n = H[p++]; n--; p += 3) (H[p] += Math.round(one.to[0] * Q)), (H[p + 1] += Math.round(one.to[1] * Q));
    for (const v of H) now.push(v);
  }
  return Int16Array.from(now);
}
/** A wall that stood against another house has no windows. Where that house has moved, and where one now looks at the street, it is a front (1) or a back (2), as in tools/chunk-worker.mjs. */
function faced(nav, B, ox, oz, stand, touched) {
  const inside = (x, z) => [...stand.query(x, z, x, z)].some((W) => behind(W, x, z));
  let n = 0;
  for (const { from, ring } of houses(B, ox, oz)) {
    if (!touched.query(...box(ring)).size) continue;
    walls(ring).forEach(([ax, az, bx, bz], k) => {
      const p = from + 7 + k * 3 + 2, sort = B[p] & 3, l = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, nx = (bz - az) / l, nz = (ax - bx) / l;
      if (sort === 1 || l < 1 || inside(mx + nx * 0.6, mz + nz * 0.6)) return;
      const near = nav.nearest(mx, mz, 14, driven), faces = near && near.d < near.e.hw + 9 && ((near.x - mx) * nx + (near.z - mz) * nz) / near.d > 0.7 && !inside(mx + nx * 2.5, mz + nz * 2.5);
      const now = faces ? 1 : 2;
      if (now !== sort) (B[p] += now - sort), n++;
    });
  }
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { out, town, nav } = astray(), moved = [...out.values()].flat(), stand = new Hash(20), touched = new Hash(20), corner = (k) => k.split('_').map((v, n) => [X0, Z0][n] + v * CHUNK);
  const ways = moved.filter((o) => o.to).map((o) => Math.hypot(...o.to)), round = new Set([...out.keys()].flatMap((k) => { const [i, j] = k.split('_').map(Number); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => `${i + a}_${j + b}`)); }).filter((k) => town.files.has(k)));
  for (const { ring, to } of moved) for (const [dx, dz] of [[0, 0], to || [0, 0]]) touched.insert(...box(ring.map(([x, z]) => [x + dx, z + dz]), 2), ring);
  const near = (ring, x, z) => walls(ring).some(([a, b, u, v]) => { const dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a + dx * t - x, b + dz * t - z) < HELD; });
  const all = [...round].flatMap((k) => town.files.get(k).map((f, n) => {
    const c = open(at(f)), [ox, oz] = corner(k), L = c.s.lamps || [];
    c.s.bld = shifted(c.s.bld || [], ox, oz, out.get(k) || [], (ring, to) => {
      const [dx, dz] = (to || [0, 0]).map((v) => Math.round(v * Q));
      for (const s of c.shops || []) if (near(ring, ox + s[0] / Q, oz + s[1] / Q)) (s[0] += dx), (s[1] += dz);
      for (let q = 0; q < L.length; q += 4) if (L[q + 3] === 2 && near(ring, ox + L[q] / Q, oz + L[q + 1] / Q)) (L[q] += dx), (L[q + 1] += dz);
    });
    if (!n) for (const { ring } of houses(c.s.bld, ox, oz)) stand.insert(...box(ring), walls(ring));
    return { f, k, c, n, ox, oz };
  }));
  let fronts = 0;
  for (const { f, k, c, n, ox, oz } of all) {
    const by = faced(nav, c.s.bld, ox, oz, stand, touched);
    fronts += n ? 0 : by;
    if (by || out.has(k)) write(at(f), c);
  }
  console.log(ways.length, 'houses moved off the road, by', Math.max(0, ...ways).toFixed(1), 'm at most,', moved.length - ways.length, 'taken away,', fronts, 'walls that others look at now');
}
