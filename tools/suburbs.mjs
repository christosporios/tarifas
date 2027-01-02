// Κηφισιά with Νέα Ερυθραία and Κεφαλάρι, Εκάλη, and Πέραμα, more like the real ones. The map had made them like the rest of Athens: blocks of five floors, orange trees in a row, and bare slabs between the houses.
//   node tools/suburbs.mjs        works on the map as it is (public/attica), after dividers.mjs and before poles.mjs, which stands its poles clear of these houses; may run as often as one likes
// - Houses: no map says how high they are, apart from 50 of them. Those two suburbs are garden cities with two or three floors, Πέραμα has houses of one to three on the hill and a few blocks on the two avenues.
// - Trees: wherever one stands there, and as high: tools/suburbs-trees.bin.gz, from the canopy height map of Meta and the World Resources Institute (CC BY 4.0, https://registry.opendata.aws/dataforgood-fb-forests/),
//   made by tools/suburbs-trees.py. Which kind it is follows from its height and its place.
// - The sea at the shipyards, and nothing else there: see below.
// - Ground: what the map took for fields between the villas are gardens, so that their walls and hedges come (src/world/plots.js). Parks and woods of OpenStreetMap stay (`greens` in tools/suburbs.json, with the three outlines).
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ATTICA, CELL, CHUNK, Hash, pointInRing, rnd, X0, Z0 } from './geo.mjs';
import { outlines } from './cleared.mjs';
import { tall } from './floors.mjs';
import { far } from './halfup.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const SEA = 7, SCRUB = 6; // in cover.bin
const Q = 50, { hypot, max, min, round, floor } = Math;
export const { kifisia, ekali, perama, greens, station } = JSON.parse(fs.readFileSync(new URL('./suburbs.json', import.meta.url), 'utf8'));
/** Where something stands that the map knows nothing of, and no tree: [from, to, how far to each side]. */
const BUILT = [[...station, 11], [[7160, -10768], [7176, -10768], 9], [[6722, -10752], [6722, -10752], 5]];
const TREES = new URL('./suburbs-trees.bin.gz', import.meta.url);
/** Which of the three a place is in, or nothing. */
export const zone = (x, z) => (pointInRing(x, z, ekali) ? 'ekali' : pointInRing(x, z, kifisia) ? 'kifisia' : pointInRing(x, z, perama) ? 'perama' : null);
/** The middle of Κηφισιά with its shops, that of Νέα Ερυθραία, and Νέα Κηφισιά beside the motorway: fewer gardens, a floor more. */
const TOWN = [[6560, 7290, -11060, -10380], [6900, 7700, -13350, -12500], [4300, 5900, -12400, -10300]];
const inTown = (x, z) => TOWN.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
/** The two avenues of Πέραμα, Δημοκρατίας and Ειρήνης, and what lies between them and the sea. */
const avenues = (x, z) => z > 1180 && z < 1560;

/** How many floors a house has, by its place, its size and its own number. */
export function levels(where, x, z, area, seed) {
  const r = rnd(seed, 2), of = (...share) => { let k = 0, sum = share[0]; while (r > sum && k < share.length - 1) sum += share[++k]; return k + 1; };
  if (area < 45) return 1;
  if (where === 'ekali') return area < 90 ? 1 : area > 700 ? of(0, 0.6, 0.4) : of(0.06, 0.74, 0.2);
  if (where === 'kifisia') return area < 80 ? of(0.6, 0.4) : inTown(x, z) ? of(0.06, 0.3, 0.44, 0.2) : area > 420 ? of(0, 0.25, 0.55, 0.2) : of(0.07, 0.51, 0.42);
  return area < 70 ? of(0.5, 0.5) : avenues(x, z) ? of(0.08, 0.28, 0.34, 0.22, 0.08) : of(0.2, 0.44, 0.28, 0.08);
}
/** How many of ten are old houses, or look it: with a tiled roof and shutters. */
const OLD = { ekali: 2, kifisia: 2.6, perama: 0.8 };

const [ORANGE, MULBERRY, PINE, CYPRESS, PLANE, BUSH, THICKET] = [0, 1, 2, 3, 5, 6, 7];
/** As high is each of them at size 1, in metres. */
const HIGH = { [ORANGE]: 4.7, [MULBERRY]: 6.3, [PINE]: 8.9, [CYPRESS]: 8, [PLANE]: 10, [BUSH]: 1.6, [THICKET]: 7.3 };
/** Which kind a tree is. street: does it stand on the pavement? green: in a park or a wood? */
export function kind(where, h, street, green, r) {
  const of = (...list) => { let q = r; for (let k = 0; k < list.length; k += 2) if ((q -= list[k + 1]) < 0) return list[k]; return list[0]; };
  if (where === 'perama') return green ? (h > 3 ? PINE : THICKET) : street ? of(MULBERRY, 0.55, ORANGE, 0.45) : h > 7 ? of(PINE, 0.55, CYPRESS, 0.2, MULBERRY, 0.25) : of(MULBERRY, 0.35, ORANGE, 0.35, THICKET, 0.3);
  if (h < 3.2) return of(THICKET, 0.5, ORANGE, street ? 0.5 : 0.1, BUSH, 0.4);
  if (where === 'ekali') return green ? of(PINE, 0.94, CYPRESS, 0.06) : h > 6 ? of(PINE, 0.8, CYPRESS, 0.12, PLANE, 0.08) : of(PINE, 0.4, CYPRESS, 0.2, THICKET, 0.25, MULBERRY, 0.15);
  if (street) return h > 6 ? of(PLANE, 0.72, PINE, 0.14, MULBERRY, 0.14) : of(ORANGE, 0.45, MULBERRY, 0.55);
  return h > 7 ? of(PINE, green ? 0.6 : 0.46, PLANE, 0.28, CYPRESS, 0.12, MULBERRY, 0.14) : of(MULBERRY, 0.28, CYPRESS, 0.2, PINE, 0.2, THICKET, 0.2, ORANGE, 0.12);
}
const MOST = { ekali: 640, kifisia: 460, perama: 300 }, ROW = 26, APART = 2.6, HOUSES = 42, WOOD = 220; // trees to a piece, those within so many metres of a kerb first; metres between two of them; from a house to ground that is its garden; and how many trees more in its parks and woods

const box = (r) => [0, 1].flatMap((k) => [min(...r.map((p) => p[k])), max(...r.map((p) => p[k]))]);
/** The triangles of one sort of ground of a piece in metres from its corner, by squares of ten metres. */
function triangles(c, name) {
  const P = c.s[`${name}P`], I = c.s[`${name}I`], by = new Map();
  if (P) for (let k = 0; k < I.length; k += 3) {
    const t = [0, 1, 2].map((e) => [P[I[k + e] * 2] / Q, P[I[k + e] * 2 + 1] / Q]), [x0, x1, z0, z1] = box(t);
    for (let i = floor(x0 / 10); i <= x1 / 10; i++) for (let j = floor(z0 / 10); j <= z1 / 10; j++) by.get(i * 100 + j)?.push(t) ?? by.set(i * 100 + j, [t]);
  }
  return (x, z) => !!by.get(floor(x / 10) * 100 + floor(z / 10))?.some((t) => pointInRing(x, z, t));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = inPublic('attica/c'), raw = gunzipSync(fs.readFileSync(TREES)), T = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), tops = new Map(), park = new Hash(60), low = new Hash(20);
  const sum = { pieces: 0, houses: 0, lower: 0, trees: 0, was: 0, gardens: 0, far: 0 };
  for (let k = 0; k < T.length; k += 3) { const [x, z, h] = [T[k] / 2, T[k + 1] / 2, T[k + 2] / 2], key = `${floor((x - X0) / CHUNK)}_${floor((z - Z0) / CHUNK)}`; tops.get(key)?.push([x, z, h]) ?? tops.set(key, [[x, z, h]]); }
  for (const g of greens) { const r = Array.from({ length: g.length / 2 }, (_, k) => [g[k * 2], g[k * 2 + 1]]), [x0, x1, z0, z1] = box(r); park.insert(x0, z0, x1, z1, { r }); }
  const green = (x, z) => [...park.query(x, z, x, z)].some(({ r }) => pointInRing(x, z, r));
  for (const f of fs.readdirSync(dir)) {
    const key = f.slice(0, -4), [i, j] = key.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (![0, 1, 2, 3, 4].some((a) => [0, 1, 2, 3, 4].some((b) => zone(ox + (a * CHUNK) / 4, oz + (b * CHUNK) / 4)))) continue;
    const c = open(`${dir}/${f}`), B = c.s.bld, list = outlines(B || [], ox, oz);
    sum.pieces++;
    // the houses
    for (const h of list) {
      const [x0, x1, z0, z1] = box(h.rings[0]), [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2], where = zone(h.rings[0][0][0], h.rings[0][0][1]), area = B[h.from + 4];
      Object.assign(h, { x0, x1, z0, z1 });
      if (!where || h.style > 2) continue;
      const n = levels(where, x, z, area, h.seed), style = h.rings.length === 1 && area < 420 && rnd(h.seed, 61) * 10 < OLD[where] ? 1 : 0, high = round(tall(n, style) * 10);
      sum.houses++, (sum.lower += high < B[h.from + 2] ? 1 : 0);
      (B[h.from] = style), (B[h.from + 1] = n), (B[h.from + 2] = high);
      low.insert(x0, z0, x1, z1, { x, z, high, h });
    }
    // what is not a park but lies between houses is their garden
    const near = (x, z) => list.some((h) => x > h.x0 - HOUSES && x < h.x1 + HOUSES && z > h.z0 - HOUSES && z < h.z1 + HOUSES && h.style !== 4);
    for (const name of ['grass', 'forest']) {
      const P = c.s[`${name}P`], I = c.s[`${name}I`];
      if (!P) continue;
      const stay = [], go = [], G = [...(c.s.groundP || [])], GI = [...(c.s.groundI || [])];
      for (let k = 0; k < I.length; k += 3) { const x = ox + (P[I[k] * 2] + P[I[k + 1] * 2] + P[I[k + 2] * 2]) / 3 / Q, z = oz + (P[I[k] * 2 + 1] + P[I[k + 1] * 2 + 1] + P[I[k + 2] * 2 + 1]) / 3 / Q; (zone(x, z) && !green(x, z) && near(x, z) ? go : stay).push(I[k], I[k + 1], I[k + 2]); }
      if (!go.length) continue;
      const at = new Map(), have = new Map();
      for (let k = 0; k < G.length; k += 2) have.set(`${G[k]},${G[k + 1]}`, k / 2);
      for (const v of go) { if (!at.has(v)) { const q = `${P[v * 2]},${P[v * 2 + 1]}`; have.has(q) || (have.set(q, G.length / 2), G.push(P[v * 2], P[v * 2 + 1])), at.set(v, have.get(q)); } GI.push(at.get(v)); }
      sum.gardens += go.length / 3;
      (c.s.groundP = Int16Array.from(G)), (c.s.groundI = (G.length > 131000 ? Uint32Array : Uint16Array).from(GI)), (c.s[`${name}I`] = I.constructor.from(stay));
      if (!stay.length) delete c.s[`${name}P`], delete c.s[`${name}I`];
    }
    // the trees
    const road = triangles(c, 'asphalt'), walk = triangles(c, 'walk'), out = [], taken = new Hash(4), had = c.s.trees || [], kerb = c.s.kerb || [], edges = new Hash(8), L = c.s.lamps || [];
    for (let k = 0; k < kerb.length; k += 4) { const [a, b, d, e] = [0, 1, 2, 3].map((n) => kerb[k + n] / Q); edges.insert(min(a, d), min(b, e), max(a, d), max(b, e), [[a, b], [d, e]]); }
    for (let k = 0; k < L.length; k += 4) taken.insert(L[k] / Q, L[k + 1] / Q, L[k] / Q, L[k + 1] / Q, [L[k] / Q, L[k + 1] / Q, 1.5]);
    for (let k = 0; k < had.length; k += 4) { const x = ox + had[k] / Q, z = oz + had[k + 1] / Q; if (!zone(x, z)) out.push(...had.slice(k, k + 4)), taken.insert(had[k] / Q, had[k + 1] / Q, had[k] / Q, had[k + 1] / Q, [had[k] / Q, had[k + 1] / Q, APART]); else sum.was++; }
    const free = (x, z) => x > 0.3 && z > 0.3 && x < CHUNK - 0.3 && z < CHUNK - 0.3 && ![...taken.query(x - APART, z - APART, x + APART, z + APART)].some((p) => hypot(p[0] - x, p[1] - z) < p[2]) && !list.some((h) => ox + x > h.x0 - 0.5 && ox + x < h.x1 + 0.5 && oz + z > h.z0 - 0.5 && oz + z < h.z1 + 0.5 && (pointInRing(ox + x, oz + z, h.rings[0]) || h.rings[0].some((p, n, r) => far(ox + x, oz + z, p, r[(n + 1) % r.length]) < 0.5)));
    const seen = (x, z) => [...edges.query(x - ROW, z - ROW, x + ROW, z + ROW)].some(([a, b]) => far(x, z, a, b) < ROW);
    let many = 0, more = 0;
    for (const [X, Z, h] of (tops.get(key) || []).filter((t) => zone(t[0], t[1]) && !BUILT.some(([a, b, wide]) => far(t[0], t[1], a, b) < wide)).map((t) => [...t, seen(t[0] - ox, t[1] - oz) ? 0 : 1]).sort((a, b) => a[3] - b[3] || b[2] - a[2] || a[0] - b[0])) {
      const wood = green(X, Z);
      if (wood ? more >= WOOD : many >= MOST[zone(X, Z)]) continue;
      let x = X - ox, z = Z - oz;
      const r = rnd(round(X * 2), round(Z * 2), 71);
      let street = walk(x, z);
      if (street || road(x, z)) {
        // its trunk stands at the kerb, wherever the middle of its crown is
        let best = 5, to = null;
        for (const [a, b] of edges.query(x - 5, z - 5, x + 5, z + 5)) {
          const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), p = [a[0] + dx * t, a[1] + dz * t], d = hypot(p[0] - x, p[1] - z);
          if (d >= best) continue;
          for (const s of [1, -1]) { const n = [(-dz / Math.sqrt(l)) * s, (dx / Math.sqrt(l)) * s], q = [p[0] + n[0] * 0.75, p[1] + n[1] * 0.75]; if (walk(...q)) (best = d), (to = q); }
        }
        if (!to) continue;
        ([x, z] = to), (street = true);
      }
      if (!free(x, z)) continue;
      const where = zone(X, Z), k = kind(where, h, street, wood, r), size = max(k === BUSH ? 0.8 : 0.45, min(k === PINE ? 1.75 : k === CYPRESS ? 1.7 : 1.45, h / HIGH[k]));
      out.push(round(x * Q), round(z * Q), k, round(size * 100)), taken.insert(x, z, x, z, [x, z, APART]), wood ? more++ : many++;
    }
    // what is called a wood above Πέραμα has a few pines: the rest is scrub as high as a knee or a shoulder, which no map of tree tops shows
    if (c.s.forestP && zone(ox + CHUNK / 2, oz + CHUNK / 2) === 'perama') for (let k = 0, hill = triangles(c, 'forest'); k < 900; k++) { const x = rnd(i * 1000 + j, k, 72) * CHUNK, z = rnd(i * 1000 + j, k, 73) * CHUNK; if (!hill(x, z) || !free(x, z)) continue; out.push(round(x * Q), round(z * Q), THICKET, round(16 + 26 * rnd(i * 1000 + j, k, 74) ** 2)), taken.insert(x, z, x, z, [x, z, APART]), more++; }
    (sum.trees += many + more), (c.s.trees = Int16Array.from(out));
    write(`${dir}/${f}`, c);
  }
  // South of the last streets of Πέραμα there is only the sea: the quays stand in it (tools/perama.mjs). The net of 25 m had made shoals of them.
  const port = ATTICA.find((s) => s.id === 'perama'), at = inPublic('attica/perama/cover.bin'), cover = fs.readFileSync(at);
  for (let j = 0; j < port.nz; j++) for (let i = 0; i < port.nx; i++) { const x = port.x0 + i * CELL, z = port.z0 + j * CELL; if (z > 1510 && x < -13840) cover[j * port.nx + i] = SEA; else if (x < -15510 && z < 1240 && cover[j * port.nx + i] !== SEA) cover[j * port.nx + i] = SCRUB; }
  fs.writeFileSync(at, cover);
  // the same houses from far away
  for (const s of ATTICA.filter((s) => ['kifisia', 'perama', 'acharnes', 'anatoli'].includes(s.id))) {
    const file = inPublic(`attica/${s.id}/far.bin`), b = fs.readFileSync(file), A = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), [fx, fz, fine] = s.at;
    for (let k = 0; k < A.length; k += 8) { const x = A[k] / fine + fx, z = A[k + 1] / fine + fz; let d = 5, on = null; for (const o of low.query(x, z, x, z)) { const m = hypot(o.x - x, o.z - z); if (m < d) (d = m), (on = o); } if (on) (A[k + 5] = on.high), sum.far++; }
    fs.writeFileSync(file, Buffer.from(A.buffer));
  }
  console.log(JSON.stringify(sum));
}
