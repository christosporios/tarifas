// The houses round the map, up to a kilometre beyond its edge, so that the city does not end where its streets do: as boxes, like all houses far away (src/world/far.js). From data/raw/beyond.json
// (tools/fetch-beyond.py, of another city data/raw/<id>/). They stand on the net of the hills as src/world/hills.js draws it there. Writes src/cities/<id>/beyond.bin and beyond.json; tools/pieces.mjs cuts them with the others.
//   usage: node tools/beyond.mjs        some seconds. Again after tools/hills.mjs (beyond.test.js says so) and tools/rim.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { brimmed, ENDS, outlines, settle, unfold, WIDE } from '../src/world/hills-shape.js';
import { CITY } from '#here';
const { drawn } = G.ATTICA.length ? await import('./attica.mjs') : G.DYTIKA ? await import('./dytika.mjs') : {}; // only Athens has it
import { ground, inCity, says } from './whole.mjs';

const { RIM = {} } = await says('rim-map.js'), RAW = new URL(`../data/raw/${CITY.files}beyond.json`, import.meta.url), { CENTRE, SOUTH, WEST, DYTIKA, CELL, rnd, tintIndex } = G, PARTS = G.ATTICA.filter((s) => !s.bare), WHOLE = PARTS.length ? G.ALL : DYTIKA ? G.sheet([-28, 0, 67, 84]) : G.WHOLE, hyp = Math.hypot;
const SQUARE = 1000, THIN = 600, RING = 1100, LEFT = 0.35, EDGE = 3; // metres; from THIN to RING there are fewer and fewer of them, down to this share. Those of the edge itself count as so far away
const FLOOR = 3.1, ROUND = 2250; // metres: and so far beyond the map we look at the land

const on = ({ x0, z0, nx, nz }) => (x, z) => x >= x0 && x <= x0 + (nx - 1) * CELL && z >= z0 && z <= z0 + (nz - 1) * CELL;

/** How high the land lies that hills.js draws, round about the map. */
export function land() {
  const b = fs.readFileSync(inCity('hills/shape.bin')), { points: p, sides } = unfold(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), all = [CENTRE, SOUTH, WEST, DYTIKA, ...PARTS].filter(Boolean), sheets = all.map(on), city = (x, z) => sheets.some((has) => has(x, z)), brims = PARTS.length ? outlines(all).map(brimmed) : [brimmed((WIDE || ENDS).at(-1))], brim = (x, z) => brims.some((is) => is(x, z)), own = ground();
  const high = Array.from({ length: p.length / 3 }, (_, k) => settle(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], city, own, brim)), hash = new G.Hash(500);
  for (const s of sides) for (let k = 0; k < s.length; k += 3) {
    const t = [0, 1, 2].map((e) => [p[s[k + e] * 3], p[s[k + e] * 3 + 2], high[s[k + e]]]), xs = t.map((q) => q[0]), zs = t.map((q) => q[1]), box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    if (box[2] > WHOLE.x0 - ROUND && box[0] < WHOLE.x0 + (WHOLE.nx - 1) * CELL + ROUND && box[3] > WHOLE.z0 - ROUND && box[1] < WHOLE.z0 + (WHOLE.nz - 1) * CELL + ROUND) hash.insert(...box, t);
  }
  const net = (x, z) => {
    for (const [a, b, c] of hash.query(x, z, x, z)) {
      const n = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / n, w = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / n;
      if (v >= -1e-6 && w >= -1e-6 && v + w <= 1 + 1e-6) return a[2] + (b[2] - a[2]) * v + (c[2] - a[2]) * w;
    }
    return 0;
  };
  return (x, z) => (city(x, z) ? own(x, z) : brim(x, z) && own(x, z) > 0.6 ? Math.max(own(x, z), net(x, z)) : net(x, z));
}
/** An outline as a box: its longest side says which way it is turned, and it is as large as the house is. */
function box(r) {
  const p = Array.from({ length: r.length / 2 }, (_, k) => [r[k * 2], r[k * 2 + 1]]), area = Math.abs(G.ringArea(p));
  let most = 0, turn = 0;
  p.forEach((a, k) => { const b = p[(k + 1) % p.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l > most) (most = l), (turn = Math.atan2(b[1] - a[1], b[0] - a[0])); });
  const c = Math.cos(turn), s = Math.sin(turn), u = p.map(([x, z]) => x * c + z * s), v = p.map(([x, z]) => z * c - x * s), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], um = (u0 + u1) / 2, vm = (v0 + v1) / 2, k = Math.sqrt(Math.min(1, area / ((u1 - u0) * (v1 - v0))));
  return { x: um * c - vm * s, z: um * s + vm * c, w: (u1 - u0) * k, d: (v1 - v0) * k, turn, area };
}
/** Nobody says how many floors most of them have. Large ones are halls. */
const floors = (area, seed) => (area < 60 ? 1 + (rnd(seed, 1) < 0.4) : area > 1500 ? 2 : area < 120 ? 1 + Math.floor(rnd(seed, 1) * 3) : 2 + Math.floor((rnd(seed, 1) + rnd(seed, 2)) * 2.2));

/** Those inside the edge that tools/rim.mjs put into the map: from afar the city has them, too. */
function* inside() {
  if (!Object.keys(RIM).length) return;
  const b = fs.readFileSync(inCity('rim.bin')), B = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  for (const [k, [from, n]] of Object.entries(RIM)) {
    const [i, j] = k.split('_').map(Number);
    for (let p = from; p < from + n; ) { const c = B[p + 6], ring = []; for (let q = 0; q < c; q++) ring.push(G.X0 + i * G.CHUNK + B[p + 7 + q * 3] / 50, G.Z0 + j * G.CHUNK + B[p + 8 + q * 3] / 50); yield [B[p + 2] / 10, B[p + 1], ring, true]; p += 7 + c * 3; }
  }
}

/** In the boxes that came later in the west, but not in one of their pieces. */
const later = [WEST, DYTIKA, ...PARTS].filter(Boolean).map(on), added = (x, z) => later.some((has) => has(x, z)), blank = (x, z) => added(x, z) && !drawn(x, z);
export function write() {
  const all = JSON.parse(fs.readFileSync(RAW, 'utf8')), H = land(), squares = new Map(), away = ({ x0, z0, nx, nz }, x, z) => hyp(Math.max(x0 - x, 0, x - x0 - (nx - 1) * CELL), Math.max(z0 - z, 0, z - z0 - (nz - 1) * CELL));
  for (const [height, storeys, ring, rim] of [...all, ...inside()]) {
    const b = box(ring), far = rim || blank(b.x, b.z) ? EDGE : Math.min(...[CENTRE, SOUTH, WEST, DYTIKA, ...PARTS].filter(Boolean).map((s) => away(s, b.x, b.z))), seed = Math.round(b.x * 3 + b.z * 7919) >>> 0;
    if (b.area < 30 || !(far > EDGE - 1) || far > RING || rnd(seed, 5) > 1 - (1 - LEFT) * Math.max(0, (far - THIN) / (RING - THIN))) continue;
    // it goes down to where the land is lowest under it, and is as high as it should be where that is highest
    const c = Math.cos(b.turn), s = Math.sin(b.turn), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [b.x + (p * b.w * c - q * b.d * s) / 2, b.z + (p * b.w * s + q * b.d * c) / 2]), under = corners.map((p) => H(...p)), low = Math.min(...under), high = height || (storeys || floors(b.area, seed)) * FLOOR + 1;
    if (Math.max(...under) < 0.3) continue; // the sea
    if (added(b.x, b.z) && corners.some((p) => drawn(...p))) continue; // it would reach into a piece, which has it already or has a street there
    const part = PARTS.length && G.outside(b.x, b.z) ? PARTS.map((s) => [away(s, b.x, b.z), s]).sort((p, q) => p[0] - q[0]).find(([d]) => d < RING) : null;
    const key = `${part && away(CENTRE, b.x, b.z) >= RING && away(SOUTH, b.x, b.z) >= RING && away(DYTIKA, b.x, b.z) >= RING ? 3 + G.ATTICA.indexOf(part[1]) : DYTIKA && b.x < CENTRE.x0 && b.z < SOUTH.z0 && away(DYTIKA, b.x, b.z) < RING && !on(WEST)(b.x, b.z) ? 2 : away(CENTRE, b.x, b.z) < RING ? 0 : 1}_${Math.floor(b.x / SQUARE)}_${Math.floor(b.z / SQUARE)}`, list = squares.get(key) || squares.set(key, []).get(key);
    list.push([Math.round(b.x * 5), Math.round(b.z * 5), Math.round(b.w * 10), Math.round(b.d * 10), Math.round(b.turn * 1000), Math.round((Math.min(high, 60) + Math.max(...under) - low) * 10), Math.round(low * 10), tintIndex(seed, 0)]);
  }
  const index = [], rows = []; // of each square: whether it comes with the centre (0), with the south (1), with the west (2) or with a part of what lies round these (3 and more), its corner in fifths of a metre, and how many houses
  for (const [key, list] of [...squares].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (list.length < 12) continue;
    const x0 = Math.min(...list.map((b) => b[0])), z0 = Math.min(...list.map((b) => b[1]));
    index.push([Number(key[0]), x0, z0, list.length]);
    for (const b of list.sort((a, b) => a[0] - b[0] || a[1] - b[1])) rows.push(b[0] - x0, b[1] - z0, ...b.slice(2));
  }
  if (rows.some((v) => Math.abs(v) > 32767)) throw new Error('a house that is too large');
  return { index, rows: Buffer.from(Int16Array.from(rows).buffer) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { index, rows } = write();
  fs.writeFileSync(inCity('beyond.bin'), rows), fs.writeFileSync(inCity('beyond.json'), `${JSON.stringify(index)}\n`);
  console.log(`${rows.length / 16} houses in ${index.length} squares, ${Math.round(rows.length / 1024)} KB`);
}
