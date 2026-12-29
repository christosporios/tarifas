// Houses for the last two hundred metres inside the centre's western, northern and eastern edges, where the map was made with streets but without houses. From data/raw/rim.json
// (tools/fetch-beyond.py) and the pieces of the map as they are: whoever comes back does not have to load the map again. Writes src/cities/athens/rim.bin, for each piece its houses as the map has them
// (`bld` in tools/chunk-worker.mjs), and rim-map.js: where in it those of a piece begin, and how long they are. tools/pieces.mjs makes a file of each, and src/world/chunk.worker.js puts them to the others.
//   usage: node tools/rim.mjs        half a minute. Again when the streets there change. After it tools/greens.mjs and tools/beyond.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { segDist } from './cemetery.mjs';
import { clean, CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, SC, toC } from './clip.mjs';
import { floors, old, tall } from './floors.mjs';
import * as G from './geo.mjs';
import { piece } from './greens.mjs';
import { Nav } from '../src/game/nav.js';
import { taken } from '../src/world/works.js';

const root = new URL('../', import.meta.url), at = (f) => new URL(f, root), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), { CHUNK, X0, Z0 } = G, Q = 50, hyp = Math.hypot;
const SMALL = 40, LEFT = 0.4, SHALLOW = 3, HALL = 1500; // square metres that a house has at least, how much of it has to be left when it has given way, metres that it is deep, and square metres of a workshop
const FREE = { asphalt: 0.3, walk: 0, ped: 0.3, water: 2, pitch: 2, tram: 4, solid: 2 }, GREEN = ['grass', 'forest']; // metres that it keeps from these. In a park there is none
const TREE = 1.2, FRONT = 9, SQUARE = 34; // metres: from a trunk to a wall, and from the edge of a street to a front on it, or to one across a square
const boxOf = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const size = (rings) => rings.reduce((s, r) => s + G.ringArea(r.map((p) => [p.X, p.Y])), 0) / SC / SC, near = (hash, [a, b, c, d], m = 0) => [...hash.query(a - m, b - m, c + m, d + m)];
const middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length), of = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];

export function write() {
  const found = read('data/raw/rim.json').map(([height, storeys, flat]) => ({ height, storeys, ring: Array.from({ length: flat.length / 2 }, (_, k) => [flat[k * 2], flat[k * 2 + 1]]) }));
  const count = { standing: 0, 'in the way': 0, 'given way': 0 }, houses = new G.Hash(40), full = new G.Hash(20), green = new G.Hash(40), trunks = new G.Hash(20), streets = new G.Hash(20), wanted = new Set();
  for (const { ring } of found) { const [i, j] = of(...middle(ring)); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) wanted.add(`${i + a}_${j + b}`); }
  for (const k of wanted) {
    const map = piece(...k.split('_').map(Number), false);
    if (!map) continue;
    for (const r of map.house) houses.insert(...boxOf(r), r);
    for (const [p] of map.old) trunks.insert(...p, ...p, p);
    for (const [l, m] of Object.entries(FREE)) for (const t of map.tris(l)) full.insert(...boxOf(t), [t, m]);
    for (const l of GREEN) for (const t of map.tris(l)) green.insert(...boxOf(t), t);
  }
  const lines = (list, m) => { for (const pts of list) for (let k = 1; k < pts.length; k++) full.insert(...boxOf([pts[k - 1], pts[k]]), [[pts[k - 1], pts[k]], m]); };
  for (const m of ['map', 'south', 'dytika']) lines(read(`public/${m}/rail.json`).tracks.map((s) => { let x = 0, z = 0; return Array.from({ length: s.length / 2 }, (_, k) => [(x += s[k * 2]) / 10, (z += s[k * 2 + 1]) / 10]); }), FREE.tram);
  for (const l of [...read('public/map/landmarks.json'), ...read('src/cities/athens/more.json')]) lines((l.solid || []).map(([a, b, c, d]) => [[a, b], [c, d]]), FREE.solid);
  const nav = new Nav().read(read('public/map/graph.json'), read('public/map/places.json'));
  for (const e of nav.edges) for (let k = 1; k < e.pts.length; k++) streets.insert(...boxOf([e.pts[k - 1], e.pts[k]]), { e, a: e.pts[k - 1], b: e.pts[k] });

  // ---------------------------------------------------------------- those that are missing, and what is left of them beside the streets
  const out = [], ours = new G.Hash(40);
  for (const h of found.sort((a, b) => Math.abs(G.ringArea(b.ring)) - Math.abs(G.ringArea(a.ring)))) {
    const [x, z] = middle(h.ring), bb = boxOf(h.ring), shape = [orient(toC(h.ring, x, z))], all = size(shape), on = near(houses, bb).map((r) => orient(toC(r, x, z)));
    if (all < SMALL || !G.central(x, z)) continue;
    if (on.length && size(op(ctIntersection, shape, on)) > 0.1 * all) { count.standing++; continue; }
    if (near(green, [x, z, x, z]).some((t) => G.pointInRing(x, z, t)) || taken(x, z, 8)) { count['in the way']++; continue; }
    const by = new Map();
    for (const [r, m] of near(full, bb, 5)) (by.get(m) ?? by.set(m, []).get(m)).push(r.length > 2 ? orient(toC(r, x, z)) : toC(r, x, z).concat(toC([r[0]], x, z)));
    const cut = [...[...by].flatMap(([m, l]) => (m ? offset(op(ctUnion, l.filter((r) => size([r]))).concat(l.filter((r) => !size([r]))), m, CLOSED) : l)), ...on, ...near(ours, bb).map((r) => orient(toC(r, x, z)))];
    const left = clean(cut.length ? op(ctDifference, shape, op(ctUnion, cut)) : shape).map((r) => [r, size([r])]).sort((a, b) => b[1] - a[1])[0];
    const ring = left && left[1] >= Math.max(SMALL, LEFT * all) && offset([left[0]], -SHALLOW / 2, CLOSED).length ? G.cleanRing(left[0].map((p) => [x + p.X / SC, z + p.Y / SC])) : [];
    if (ring.length < 3) { count['given way']++; continue; }
    if (near(trunks, boxOf(ring), TREE).some((p) => G.pointInRing(...p, ring) || ring.some((a, k) => segDist(...p, a, ring[(k + 1) % ring.length]) < TREE))) { count['in the way']++; continue; }
    if (G.ringArea(ring) < 0) ring.reverse();
    ours.insert(...boxOf(ring), ring);
    const [cx, cz] = middle(ring), area = Math.abs(G.ringArea(ring)), seed = Math.floor(G.rnd(Math.round(cx * 10), Math.round(cz * 10), 7) * 32749), style = area > HALL ? 3 : area < 420 && !h.storeys && !h.height && old(cx, cz, seed) ? 1 : 0;
    const levels = h.storeys || (h.height ? Math.max(1, Math.round((h.height - 1) / 3.1)) : floors({ cx, cz, area, seed, style }));
    out.push({ ring, cx, cz, area, seed, style, levels, height: h.height || tall(levels, style) });
  }
  // ---------------------------------------------------------------- what is before each wall, as tools/chunk-worker.mjs sees it
  const within = (x, z, not) => near(ours, [x, z, x, z]).concat(near(houses, [x, z, x, z])).some((r) => r !== not && G.pointInRing(x, z, r)), pieces = new Map();
  const before = (p, q, ring) => {
    const dx = q[0] - p[0], dz = q[1] - p[1], l = hyp(dx, dz) || 1, nx = dz / l, nz = -dx / l, x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
    if (within(x + nx * 0.6, z + nz * 0.6, ring)) return 0;
    let best = null, d0 = 1e9;
    for (const { e, a, b } of near(streets, [x, z, x, z], SQUARE)) {
      if (e.cls >= 6) continue;
      const sx = b[0] - a[0], sz = b[1] - a[1], t = Math.min(Math.max(((x - a[0]) * sx + (z - a[1]) * sz) / (sx * sx + sz * sz || 1), 0), 1), ex = a[0] + sx * t - x, ez = a[1] + sz * t - z, d = hyp(ex, ez) || 1, to = d - e.hw;
      if (to > (e.cls < 5 && l > 3 ? SQUARE : FRONT) || (ex * nx + ez * nz) / d < 0.7 || to >= d0) continue;
      let open = true;
      for (let k = 1.5; k < d && open; k += 2) open = !within(x + (ex / d) * k, z + (ez / d) * k);
      if (open) (best = e), (d0 = to);
    }
    return best ? 1 + (best.cls <= 2 ? 2 : best.cls === 3 ? 1 : 0) * 4 : 2;
  };
  for (const b of out) {
    const [i, j] = of(b.cx, b.cz).map((v) => Math.max(0, v)), /* the middle of some is a step outside the map */ k = `${i}_${j}`, rel = (v, o) => Math.round((v - o) * Q), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    (pieces.get(k) ?? pieces.set(k, []).get(k)).push(b.style, b.levels, Math.round(b.height * 10), b.seed, Math.min(Math.round(b.area), 32000), 1, b.ring.length, ...b.ring.flatMap((p, n) => [rel(p[0], ox), rel(p[1], oz), before(p, b.ring[(n + 1) % b.ring.length], b.ring)]));
  }
  const index = {}, rows = [];
  for (const [k, list] of [...pieces].sort(([a], [b]) => (a < b ? -1 : 1))) { index[k] = [rows.length, list.length]; for (const v of list) rows.push(v); }
  return { index, rows: Int16Array.from(rows), houses: out, count };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { index, rows, houses, count } = write();
  fs.writeFileSync(at('src/cities/athens/rim.bin'), Buffer.from(rows.buffer)), fs.writeFileSync(at('src/cities/athens/rim-map.js'), `// Written by tools/rim.mjs. For each piece of the map: where its houses begin in rim.bin, and how many numbers they are.\nexport const RIM = ${JSON.stringify(index)};\n`);
  console.log(`${houses.length} houses in ${Object.keys(index).length} pieces, ${Math.round(rows.length / 512)} KB. Not taken: ${JSON.stringify(count)}`);
}
