// What grows where the map has nothing: which squares of ten metres are open ground with trees, scrub or grass, and on which of them something is planted. From data/raw/cover.png (of another city: data/raw/<id>/), what a satellite
// saw (tools/fetch-hills.py), and the pieces of the map as they are, so nobody has to load the map again. Writes src/cities/<id>/greens-map.js for src/world/greens.js.
//   usage: node tools/greens.mjs        half a minute. Again when streets or houses change (greens.test.js says so)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import sharp from 'sharp';
import * as G from './geo.mjs';
import { PLACE } from './cities/index.mjs';
import { FOLDERS, inCity, inPublic, says } from './whole.mjs';
import { SHEETS } from '../src/game/sheets.js';
import { BANDS, CELL, FIRST, LOW, RUN, SIDE, SORTS, TREE, spot } from '../src/world/greens.js';
import { taken } from '../src/world/works.js';

const { CHUNK, X0, Z0, rnd } = G, Q = 1 / 50, hyp = Math.hypot;
const read = (f) => JSON.parse(fs.readFileSync(f)), COVER = fileURLToPath(new URL(`../data/raw/${CITY.attica ? 'attica/satellite' : `${CITY.files}cover`}.png`, import.meta.url));
const [, , wide, long] = CITY.centre.sheet, [WEST, W, H, NORTH] = CITY.attica ? [-16500, 3700, 3900, -19500] : [X0, wide * SIDE, long * SIDE, Z0]; // the picture: its corner, and its squares
const [TREES, SCRUB, GRASS] = [10, 20, 30], GREEN = [TREES, SCRUB, GRASS, 40, 60, 90]; // numbers of ESA WorldCover; the last three are fields, bare earth and wet ground. Not 50: what is built or paved
const LEAST = 3, HOUSE = 9; // squares that are worth it, and metres from the middle of one to a house: closer by it is somebody's yard
/** How far the foot of a tree is from each of these, in metres. */
const CLEAR = { asphalt: 4, walk: 2.2, ped: 2.2, water: 3, pitch: 3, house: 4.5, rail: 7, solid: 4, old: 4 };

const { RIM = {} } = await says('rim-map.js'), RIMS = fs.existsSync(inCity('rim.bin')) ? fs.readFileSync(inCity('rim.bin')) : Buffer.alloc(0), rims = new Int16Array(RIMS.buffer.slice(RIMS.byteOffset, RIMS.byteOffset + RIMS.length));
/** One piece of the map, as the worker takes it: what is on its ground as triangles, its houses as rings, its trees. Along the edge between them both halves of Athens have a piece, and people see the south's.
 * round: with what lies round Athens, where that has the piece. rim: with the houses that tools/rim.mjs put to the centre's. Without them it is the centre's own, for that tool. */
export function piece(i, j, rim = true, round = true) {
  const file = (rim ? FOLDERS : FOLDERS.toSorted((a, b) => /^(south|dytika|attica)$/.test(a) - /^(south|dytika|attica)$/.test(b))).filter((m) => round || m !== 'attica').map((m) => inPublic(`${m}/c/${i}_${j}.bin`)).find((f) => fs.existsSync(f));
  if (!file) return null;
  const b = fs.readFileSync(file), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)).s, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
  const s = (name) => { if (!head[name]) return []; const [t, o, l] = head[name], at = b.byteOffset + 4 + n + o; return new T[t](b.buffer.slice(at, at + l * T[t].BYTES_PER_ELEMENT)); };
  const tris = (l) => { const P = s(`${l}P`), I = s(`${l}I`), out = []; for (let k = 0; k < I.length; k += 3) out.push([0, 1, 2].map((e) => [ox + P[I[k + e] * 2] * Q, oz + P[I[k + e] * 2 + 1] * Q])); return out; };
  const house = [], old = [], t = s('trees');
  const [from, len] = (rim && !['south/', 'dytika/', 'attica/'].some((d) => file.startsWith(inPublic(d))) && RIM[`${i}_${j}`]) || [0, 0];
  for (const B of [s('bld'), rims.subarray(from, from + len)]) for (let p = 0; p < B.length; ) { let m = B[p + 5]; for (p += 6; m--; ) { const c = B[p++], r = []; for (let k = 0; k < c; k++, p += 3) r.push([ox + B[p] * Q, oz + B[p + 1] * Q]); house.push(r); } }
  for (let k = 0; k < t.length; k += 4) old.push([[ox + t[k] * Q, oz + t[k + 1] * Q]]);
  return { ox, oz, tris, house, old };
}
const off = ([x, z], [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return hyp(x - a - vx * t, z - b - vz * t); };
/** How far a place is from a shape: from its rim, or nothing at all when it is inside. open: it is a line, and has no inside. */
const away = (p, { r, open }) => (!open && r.length > 2 && G.pointInRing(...p, r) ? 0 : r.reduce((d, a, k) => (open && k === r.length - 1 && k ? d : Math.min(d, off(p, a, r[(k + 1) % r.length]))), 1e9));
const line = (s, unit) => { const out = []; let x = 0, z = 0; for (let k = 0; k + 1 < s.length; k += 2) out.push([(x += s[k]) / unit, (z += s[k + 1]) / unit]); return out; };
/** Between 0 and 1, and changing slowly over the ground: where a wood is dense and where one can walk through it. */
function clumps(x, z, size = 45) {
  const u = x / size, v = z / size, a = Math.floor(u), b = Math.floor(v), s = (t) => t * t * (3 - 2 * t), p = s(u - a), q = s(v - b), r = (i, j) => rnd(a + i, b + j, 9);
  return (r(0, 0) * (1 - p) + r(1, 0) * p) * (1 - q) + (r(0, 1) * (1 - p) + r(1, 1) * p) * q;
}

/** round: what grows on the pieces of public/attica, and not on those of the others. */
export async function write(round = false) {
  const { data, info } = await sharp(COVER).greyscale().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== W || info.height !== H) throw new Error(`${COVER} is another picture`);
  const at = (x, z) => [Math.floor((x - WEST) / CELL), Math.floor((z - NORTH) / CELL)], own = new Uint8Array(W * H), street = new Float32Array(W * H).fill(1e6);
  const names = [], theirs = (i, j) => fs.existsSync(inPublic(`attica/c/${i}_${j}.bin`));
  for (let i = (WEST - X0) / CHUNK; i * CHUNK + X0 < WEST + W * CELL; i++) for (let j = (NORTH - Z0) / CHUNK; j * CHUNK + Z0 < NORTH + H * CELL; j++) names.push([i, j]);

  // ---------------------------------------------------------------- squares of bare ground on which something grows
  const FINE = 2, N = CHUNK / FINE, bare = new Uint8Array(N * N);
  for (const [i, j] of names) {
    const map = piece(i, j, true, round), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (!map) continue;
    for (const t of map.tris('asphalt')) for (const p of [...t, ...t.map((a, k) => [(a[0] + t[(k + 1) % 3][0]) / 2, (a[1] + t[(k + 1) % 3][1]) / 2])]) { const [u, v] = at(...p); if (u >= 0 && v >= 0 && u < W && v < H) street[v * W + u] = 0; }
    bare.fill(0);
    for (const t of map.tris('ground')) {
      const xs = t.map((p) => p[0]), zs = t.map((p) => p[1]), to = (v, o) => Math.max(0, Math.min(N - 1, Math.floor((v - o) / FINE)));
      for (let u = to(Math.min(...xs), ox); u <= to(Math.max(...xs), ox); u++) for (let v = to(Math.min(...zs), oz); v <= to(Math.max(...zs), oz); v++) if (!bare[v * N + u] && G.pointInRing(ox + (u + 0.5) * FINE, oz + (v + 0.5) * FINE, t)) bare[v * N + u] = 1;
    }
    const M = CELL / FINE;
    for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
      const x = ox + (a + 0.5) * CELL, z = oz + (b + 0.5) * CELL, [u, v] = at(x, z);
      if (!GREEN.includes(data[v * W + u]) || PLACE.tended?.(x, z) || taken(x, z, CELL / 2)) continue;
      let n = 0;
      for (let q = 0; q < M; q++) for (let p = 0; p < M; p++) n += bare[(b * M + q) * N + a * M + p];
      if (n > (M * M) / 2) own[v * W + u] = 1;
    }
  }

  // ---------------------------------------------------------------- what is in the way there
  const hash = new G.Hash(12), all = [];
  const add = (kind, r, open) => {
    const m = Math.max(CLEAR[kind], HOUSE), xs = r.map((p) => p[0]), zs = r.map((p) => p[1]), b = [Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m], [u0, v0] = at(b[0], b[1]), [u1, v1] = at(b[2], b[3]);
    for (let v = Math.max(0, v0); v <= Math.min(H - 1, v1); v++) for (let u = Math.max(0, u0); u <= Math.min(W - 1, u1); u++) if (own[v * W + u]) return hash.insert(...b, { kind, r, open });
  };
  for (const [i, j] of names) {
    const map = piece(i, j, true, round);
    if (!map) continue;
    for (const l of ['asphalt', 'walk', 'ped', 'water', 'pitch']) for (const t of map.tris(l)) add(l, t);
    for (const r of map.house) add('house', r);
    for (const r of map.old) add('old', r);
  }
  for (const l of [inPublic('map/landmarks.json'), inCity('more.json'), inCity('more-south.json'), inCity('more-dytika.json'), inCity('more-attica.json')].filter((f) => fs.existsSync(f)).flatMap(read)) for (const [a, b, c, d] of l.solid || []) add('solid', [[a, b], [c, d]], true);
  for (const m of SHEETS) {
    for (const s of [...(read(inPublic(`${m}/graph.json`)).tram?.lines ?? []).map((l) => line(l.pts, 100)), ...(m === 'attica' ? CITY.attica.map((s) => `${m}/${s.id}`) : [m]).flatMap((f) => read(inPublic(`${f}/rail.json`)).tracks || []).map((t) => line(t, 10))]) for (let k = 1; k < s.length; k++) add('rail', [s[k - 1], s[k]], true);
  }
  const near = (p, kinds) => [...hash.query(...p, ...p)].filter((s) => !kinds || kinds.includes(s.kind));
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (own[v * W + u]) { const p = [WEST + (u + 0.5) * CELL, NORTH + (v + 0.5) * CELL]; if (near(p, ['house', 'solid']).some((s) => away(p, s) < HOUSE)) own[v * W + u] = 0; }

  // ---------------------------------------------------------------- without the crumbs
  const seen = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) if (own[k] && !seen[k]) {
    const group = [k];
    seen[k] = 1;
    for (let q = 0; q < group.length; q++) for (const d of [1, -1, W, -W]) if (own[group[q] + d] && !seen[group[q] + d]) (seen[group[q] + d] = 1), group.push(group[q] + d);
    if (group.length < LEAST) for (const g of group) own[g] = 0;
  }
  // how far from a street every square is, there and back again
  for (const [from, to, d] of [[0, W * H, 1], [W * H - 1, -1, -1]]) for (let k = from; k !== to; k += d) for (const [o, l] of [[-d, 1], [-W * d, 1], [(-W - 1) * d, 1.414], [(-W + 1) * d, 1.414]]) if (k + o >= 0 && k + o < W * H) street[k] = Math.min(street[k], street[k + o] + l * CELL);

  // ---------------------------------------------------------------- what is planted
  const out = {}, count = { squares: 0, trees: 0, bushes: 0 };
  for (const [i, j] of names) {
    if (round && !theirs(i, j)) continue;
    const v = new Uint8Array(SIDE * SIDE), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    for (let k = 0; k < v.length; k++) {
      const x = ox + (k % SIDE) * CELL, z = oz + Math.floor(k / SIDE) * CELL, [a, b] = at(x + 1, z + 1), n = b * W + a, kind = data[n];
      if (!own[n]) continue;
      const first = kind === TREES ? 1 : 1 + SORTS; // on earth, or in the grass
      (v[k] = first), count.squares++;
      const p = spot(x, z), r = rnd(x, z, 8), wood = kind === TREES ? 0.25 + 0.75 * clumps(x, z) : kind === SCRUB ? 0.1 * clumps(x, z) : kind === GRASS ? 0.05 * clumps(x, z) : 0, low = kind === SCRUB ? 0.4 : kind === GRASS ? 0.09 : 0.04;
      const sort = r < wood ? TREE : r < wood + low ? LOW : 0;
      if (!sort || taken(...p, 3) || near(p).some((s) => away(p, s) < CLEAR[s.kind])) continue;
      v[k] = first + sort + BANDS.findIndex((m) => street[n] < m), count[sort === TREE ? 'trees' : 'bushes']++;
    }
    let s = '', last = v.length;
    while (last && !v[last - 1]) last--;
    for (let k = 0; k < last; ) { let n = 1; while (n < RUN && k + n < last && v[k + n] === v[k]) n++; s += String.fromCharCode(FIRST + v[k] * RUN + n - 1); k += n; }
    if (s) out[`${i}_${j}`] = s;
  }
  if (round) return { out, count };
  const text = `// Written by tools/greens.mjs. For each piece of the map its squares of ten metres, row by row: see squares() in greens.js. What grows there: © ESA WorldCover project 2021, contains modified\n// Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0.\nexport const GREENS = {\n${Object.entries(out).map(([k, s]) => `  '${k}': ${JSON.stringify(s)},\n`).join('')}};\n`;
  return { text, count, own };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const says = ({ squares, trees, bushes }, size) => console.log(`${squares} squares, ${trees} trees, ${bushes} bushes, ${(size / 1024) | 0} KB`), only = process.argv[2];
  if (only !== 'attica') {
    const { text, count } = await write();
    fs.writeFileSync(inCity('greens-map.js'), text), says(count, text.length);
  }
  // round Athens every part has its own with the list of its pieces, for a page to load when somebody comes near
  if (CITY.attica) {
    const { out, count } = await write(true);
    let size = 0;
    for (const { id } of CITY.attica) {
      const f = inPublic(`attica/${id}/index.json`), text = JSON.stringify(read(f).map(([i, j]) => [i, j, ...(out[`${i}_${j}`] ? [out[`${i}_${j}`]] : [])]));
      fs.writeFileSync(f, text), (size += text.length);
    }
    says(count, size);
  }
}
