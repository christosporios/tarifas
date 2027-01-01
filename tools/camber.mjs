// Lays every street level from one side to the other. The heights know a point every 25 m and nothing of the streets on them, so a street along a hillside leaned as much as the hill does: Ακτή Θεμιστοκλέους, above the
// rocks of Πειραϊκή, by 24 % towards the sea, where a real one has two or three so that the rain runs off. This moves the ground under and beside such a street, up on the lower side and down on the upper one, until
// it leans little; streets that cross on a slope share what is left between them. How steep a street climbs stays much as it was, and streets, houses and pieces are not touched.
//   node tools/camber.mjs [thessaloniki has CITY_ID=thessaloniki] [--dry: only says what it would do]     half a minute, on the map as it is. After tools/ground.mjs and gentle.mjs; then more, dividers, fuel, greens and pieces
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { PLACE } from './cities/index.mjs';
import { famous } from './famous.mjs';
import * as G from './geo.mjs';
import { cornersOf, gentle, readHeights, slope as steep, STEEPEST, under as halves } from './gentle.mjs';
import { inPublic, says, whole } from './whole.mjs';
import { Nav } from '../src/game/nav.js';

const BANK = 65; // metres from the edge of a river within which the ground stays as it is
export const LEAN = [0.03, 0.045]; // how much a main street and a small one may lean, which nobody notices
const STEP = 8, LET = 0.001, HOLD = 0.25; // metres between two places looked at, how dear a metre is by which the ground moves, and a change of how steep the street climbs
const WORTH = [1, 1, 1, 0.8, 0.45, 0.35]; // by the class of the street
const ROUNDS = 5, TURNS = 70, C = G.CELL;

/** Where a point is in the ground: the three corners of its half of a cell, and how the slope in x and in z comes from them. */
export function under(x, z, { x0, z0, nx, nz }) {
  const fx = (x - x0) / C, fz = (z - z0) / C, i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return null;
  const k = j * nx + i;
  return fx - i + fz - j > 1 ? [k + nx + 1, k + nx, k + 1, -1] : [k, k + 1, k + nx, 1];
}
/** How much the ground leans across a street at so many metres from its start: above 0 to the right. */
export function leans(nav, H, e, s) {
  const [x, z, dx, dz] = nav.at(e, s), w = Math.min(e.hw, 6);
  return (H(x + dz * w, z - dx * w) - H(x - dz * w, z + dx * w)) / (2 * w);
}

/** Moves the points of h, metres on `sheet`, that are not `still`. */
export function level(h, nav, { sheet, still }) {
  const from = [], rows = [];
  for (const e of nav.edges) {
    if (e.cls > 5) continue;
    const n = Math.max(1, Math.round(e.len / STEP)), w = WORTH[e.cls], may = LEAN[+(e.cls > 3)];
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * e.len, [x, z, dx, dz] = nav.at(e, s);
      for (const o of [-e.hw, e.hw]) { // each side may lie on a facet of its own
        const t = under(x - dz * o, z + dx * o, sheet);
        if (!t) continue;
        const [a, b, c, way] = t, p = (-dz * way) / C, q = (dx * way) / C; // the slope to the right
        if (still(a) && still(b) && still(c)) continue;
        const u = (dx * way) / C, v = (dz * way) / C, much = (w * e.len) / n / STEP / 2; // and the slope ahead
        rows.push(a, b, c, a, b, c), from.push(-p - q, p, q, may, much, -u - v, u, v, 0, much * HOLD);
      }
    }
  }
  // only the points that some street has a say in, one after the other
  const spot = new Map(), A = Int32Array.from(rows, (k) => { if (!spot.has(k)) spot.set(k, spot.size); return spot.get(k); }), at = [...spot.keys()], N = at.length, n = A.length / 3;
  const K = Float64Array.from(from), was = Float64Array.from(at, (k) => h[k]), d = new Float64Array(N), free = Uint8Array.from(at, (k) => +!still(k)), on = new Float64Array(n), all = (f) => { const out = new Float64Array(N); for (let k = 0; k < N; k++) if (free[k]) out[k] = f(k); return out; };
  const slope = (v, r) => K[r * 5] * v[A[r * 3]] + K[r * 5 + 1] * v[A[r * 3 + 1]] + K[r * 5 + 2] * v[A[r * 3 + 2]], add = (out, r, v) => { for (let q = 0; q < 3; q++) out[A[r * 3 + q]] += K[r * 5 + q] * v; };
  const times = (v) => { const out = new Float64Array(N); for (let r = 0; r < n; r++) if (on[r]) add(out, r, on[r] * slope(v, r)); return all((k) => out[k] + LET * v[k]); };
  const dot = (a, b) => { let s = 0; for (let k = 0; k < N; k++) s += a[k] * b[k]; return s; };
  for (let round = 0; round < ROUNDS; round++) {
    // whatever leans more than it may is drawn to that; the others do not count
    const now = was.map((v, k) => v + d[k]), want = new Float64Array(N), own = new Float64Array(N).fill(LET);
    for (let r = 0; r < n; r++) {
      const s = slope(now, r), may = K[r * 5 + 3];
      on[r] = !may || Math.abs(s) > may * 0.8 ? K[r * 5 + 4] : 0;
      if (may && on[r]) add(want, r, on[r] * (Math.sign(s) * may * 0.8 - slope(was, r)));
      for (let q = 0; q < 3; q++) own[A[r * 3 + q]] += on[r] * K[r * 5 + q] ** 2;
    }
    const first = times(d), left = all((k) => want[k] - first[k]), easy = () => all((k) => left[k] / own[k]);
    let z = easy(), p = z, rz = dot(left, z);
    for (let turn = 0, end = rz * 1e-5; turn < TURNS && rz > end; turn++) {
      const q = times(p), a = rz / dot(p, q);
      for (let k = 0; k < N; k++) (d[k] += a * p[k]), (left[k] -= a * q[k]);
      z = easy();
      const next = dot(left, z), b = next / rz, before = p;
      p = all((k) => z[k] + b * before[k]), (rz = next);
    }
  }
  at.forEach((k, i) => { if (free[i]) h[k] = Math.round((was[i] + d[i]) * 10) / 10; });
}

/** Where a street came out steeper than a cab can climb (gentle.mjs), the ground goes back towards what it was, which none of them was too steep for. */
export function ease(h, was, road, nx) {
  const all = [...road].map((id) => cornersOf(id >> 1, id & 1, nx));
  for (let left = 1, round = 0; left && round < 90; round++) {
    left = 0;
    for (const t of all) {
      if (steep(h, t) <= Math.max(STEEPEST - 0.002, steep(was, t))) continue;
      left++;
      for (const k of t) h[k] = round > 60 ? was[k] : Math.round((was[k] + (h[k] - was[k]) * 0.75) * 10) / 10;
    }
  }
}

/** The ground of the whole city on one sheet, metres, with the streets on it. NaN in `was` where the map has none. */
export function theGround() {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), south = fs.existsSync(inPublic('south/height.bin')), sheet = south ? G.WHOLE : G.CENTRE, { x0, z0, nx, nz } = sheet;
  const sheets = [...(south ? [['south', G.SOUTH]] : []), ['map', G.CENTRE]].map(([name, s]) => ({ name, s, i: (s.x0 - x0) / C, j: (s.z0 - z0) / C })), was = new Float32Array(nx * nz).fill(NaN);
  for (const { name, s, i, j } of sheets) { const own = readHeights(inPublic(`${name}/height.bin`)); for (let v = 0; v < s.nz; v++) was.set(own.subarray(v * s.nx, (v + 1) * s.nx), (j + v) * nx + i); }
  return { graph, nav, sheet, sheets, was, base: was.map((v) => (Number.isNaN(v) ? 0 : v)) };
}
/** Which points no tool may move: the edge of the map, which the hills around it meet, the water, and what was made for its ground by hand. `round` adds those around a place. */
export async function still({ sheet, was }) {
  const { x0, z0, nx, nz } = sheet, fixed = new Uint8Array(nx * nz), xOf = (k) => x0 + (k % nx) * C, zOf = (k) => z0 + Math.floor(k / nx) * C;
  const round = (x, z, r) => { for (let b = Math.max(0, Math.ceil((z - r - z0) / C)); b <= Math.min(nz - 1, (z + r - z0) / C); b++) for (let a = Math.max(0, Math.ceil((x - r - x0) / C)); a <= Math.min(nx - 1, (x + r - x0) / C); a++) if (Math.hypot(x0 + a * C - x, z0 + b * C - z) < r) fixed[b * nx + a] = 1; };
  const { SEA = [] } = await says('coast.js'), { ROCKS } = await says('rocks.js'), { inside, SITE } = await says('airfield-plan.js');
  for (let k = 0; k < fixed.length; k++) {
    const x = xOf(k), z = zOf(k), i = k % nx, j = Math.floor(k / nx);
    if (Number.isNaN(was[k])) round(x, z, 2 * C);
    if (i < 3 || j < 3 || i > nx - 4 || j > nz - 4 || SEA.reduce((n, r) => n + G.inRing(r, x, z), 0) % 2 || (SITE && inside([x, z], SITE))) fixed[k] = 1;
  }
  // the bed that tools/river.mjs dug, with its banks: else those are smoothed, and the bridges, whose decks are measured from the ground, sag with them
  if (CITY.river) for (const ring of JSON.parse(fs.readFileSync(inPublic('map/river.json'), 'utf8'))) for (let k = 0; k < ring.length; k += 2) {
    const [ax, az, bx, bz] = [ring[k], ring[k + 1], ring[(k + 2) % ring.length], ring[(k + 3) % ring.length]], n = Math.ceil(Math.hypot(bx - ax, bz - az) / C) || 1;
    for (let q = 0; q < n; q++) round(ax + ((bx - ax) * q) / n, az + ((bz - az) * q) / n, BANK);
  }
  if (ROCKS) { for (const [x, z] of ROCKS.acropolis.ring) round(x, z, 60); round(-720, 420, 120), round(757, -707, 170), round(540, 780, 170); }
  return { fixed, round };
}
/** Says how far the ground moved, and puts it into the map, with the houses in the distance and the famous ones on it. */
export function putGround({ sheet, sheets, was, base }, solid, dry) {
  const { nx } = sheet, old = G.makeHeight(base, sheet), now = G.makeHeight(solid, sheet), by = (x, z) => now(x, z) - old(x, z);
  let moved = 0, far = 0, sum = 0;
  solid.forEach((v, k) => { const d = Math.abs(v - was[k]); if (d > 0.05) moved++, (sum += d), (far = Math.max(far, d)); });
  console.log(`${moved} of ${was.length} points moved, by ${(sum / (moved || 1)).toFixed(1)} m on average and ${far.toFixed(1)} m at most`);
  if (dry) return;
  for (const { name, s, i, j } of sheets) {
    const mine = new Int16Array(s.nx * s.nz), f = fs.readFileSync(inPublic(`${name}/far.bin`)), boxes = new Int16Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)), [fx, fz, fine] = s.at;
    for (let v = 0; v < s.nz; v++) for (let u = 0; u < s.nx; u++) mine[v * s.nx + u] = Math.round(solid[(j + v) * nx + i + u] * 10);
    for (let k = 0; k < boxes.length; k += 8) boxes[k + 6] += Math.round(by(boxes[k] / fine + fx, boxes[k + 1] / fine + fz) * 10);
    fs.writeFileSync(inPublic(`${name}/height.bin`), Buffer.from(mine.buffer)), fs.writeFileSync(inPublic(`${name}/far.bin`), Buffer.from(boxes.buffer));
    const file = inPublic(`${name}/landmarks.json`), text = fs.readFileSync(file, 'utf8'), marks = JSON.parse(text);
    let n = 0;
    // what was drawn on the ground piece by piece, as the old walls and the FlyOver, is drawn again; a house goes up or down as a whole
    const drawn = (PLACE.landmarks || []).filter(([, ids]) => Array.isArray(ids[0]) && ids.some(([x, z]) => Math.abs(by(x, z)) > 0.05)), again = `${file}.new`;
    if (drawn.length) {
      famous([], { H: now, file: (fs.writeFileSync(again, '[]'), again), log() {}, list: drawn, only: true });
      for (const l of JSON.parse(fs.readFileSync(again, 'utf8'))) { const k = marks.findIndex((o) => o.name === l.name); if (k >= 0) (marks[k] = l), n++; }
      fs.rmSync(again);
    }
    const fresh = new Set(drawn.map(([name]) => name));
    for (const l of marks) if (!fresh.has(l.name)) { const d = by(l.x, l.z); if (Math.abs(d) > 0.05) (l.y = +(l.y + d).toFixed(2)), n++; }
    if (n) fs.writeFileSync(file, JSON.stringify(marks) + (text.endsWith('\n') ? '\n' : ''));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = theGround(), { nav, sheet, base } = all, { fixed, round } = await still(all), solid = base.slice(), stays = (k) => fixed[k], streets = nav.edges.map((e) => [e.pts, e.hw]);
  // the ground that bridges and underpasses were built for stays too
  for (const e of nav.edges) if (e.up) for (let s = 0; s <= e.len; s += 10) { const [x, z] = nav.at(e, s); round(x, z, e.hw + 44); }
  level(solid, nav, { sheet, still: stays });
  gentle(solid, streets, { sheet, still: stays, rounds: 600 });
  ease(solid, base, halves(streets, sheet), sheet.nx);
  const tell = (h, main) => { const H = G.makeHeight(h, sheet); let n = 0, over = 0, lots = 0; for (const e of nav.edges) if (e.cls < 6 && e.cls <= 3 === main) for (let s = 5; s < e.len; s += 10) { const v = Math.abs(leans(nav, H, e, s)); n++, (over += v > 0.06), (lots += v > 0.1); } return `${((over / n) * 100).toFixed(1)} % lean more than 6 %, ${((lots / n) * 100).toFixed(1)} % more than 10 %`; };
  for (const main of [true, false]) console.log(main ? 'main streets' : 'small streets', '\n  before:', tell(base, main), '\n  after: ', tell(solid, main));
  putGround(all, solid, process.argv.includes('--dry'));
}
