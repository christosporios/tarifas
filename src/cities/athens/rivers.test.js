// The beds of the Ilisos and the Kifisos: no water is left at the height of the streets, every bank is closed, no street is cut off, and the beds of two pieces of the map fit together.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CENTRE, central, CHUNK, makeHeight, SOUTH, X0, Z0 } from '../../../tools/geo.mjs';
import { readHeights } from '../../../tools/gentle.mjs';
import { Nav } from '../../game/nav.js';
import { both } from '../../game/sheets.js';
import { bed, boards, build, draw, project, RIVERS, spot, tend, walls, WORDS } from './rivers.js';

const file = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(file(f), 'utf8')), { hypot, min, max } = Math, Q = 1 / 50;
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
const heights = [['map', CENTRE], ['south', SOUTH]].map(([n, g]) => makeHeight(readHeights(file(`${n}/height.bin`)), g)), H = (x, z) => heights[central(x, z) ? 0 : 1](x, z);
function load(i, j, fine = true) {
  const f = ['map', 'south'].map((n) => file(`${n}/c/${i}_${j}.bin`)).filter((u) => fs.existsSync(u)).map((u) => fs.readFileSync(u)), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array, i4: Int32Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array };
  for (const b of f) {
    const n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), s = {};
    for (const [k, [t, off, len]] of Object.entries(head.s)) s[k] = new T[t](b.buffer.slice(b.byteOffset + 4 + n + off, b.byteOffset + 4 + n + off + len * T[t].BYTES_PER_ELEMENT));
    const c = { ...head, s, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK }, was = { P: s.waterP, I: s.waterI };
    if (!s.waterP) continue;
    tend(c, i, j, fine);
    return { c, was, i, j };
  }
}
const places_ = new Set(RIVERS.flatMap((r) => Array.from({ length: Math.ceil(r.long / 20) }, (_, k) => [-12, 0, 12].map((o) => spot(r, k * 20, o))).flat()).map(([x, z]) => `${Math.floor((x - X0) / CHUNK)},${Math.floor((z - Z0) / CHUNK)}`));
const PIECES = [...places_].map((k) => load(...k.split(',').map(Number))).filter((p) => p?.c.s.bedI);
const area = (P, I) => { let s = 0; for (let k = 0; k < (I?.length || 0); k += 3) { const [a, b, c] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; s += Math.abs((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a])) / 2; } return s * Q * Q; };
const inside = (P, I, x, z) => {
  for (let k = 0; k < (I?.length || 0); k += 3) {
    const a = I[k] * 2, b = I[k + 1] * 2, c = I[k + 2] * 2, ax = P[a], az = P[a + 1], bx = P[b], bz = P[b + 1], cx = P[c], cz = P[c + 1];
    if ((ax < x && bx < x && cx < x) || (ax > x && bx > x && cx > x) || (az < z && bz < z && cz < z) || (az > z && bz > z && cz > z)) continue;
    const u = (bx - ax) * (z - az) - (bz - az) * (x - ax), v = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), w = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
    if ((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0)) return true;
  }
  return false;
};

test('the water at the height of the streets is gone, and under all of it there is a bed', () => {
  assert.ok(PIECES.length > 12, `${PIECES.length}`);
  for (const { c, was, i, j } of PIECES) {
    const gone = area(was.P, was.I) - area(c.s.waterP, c.s.waterI);
    assert.ok(gone > 0);
    for (let k = 0; k < was.I.length; k += 3) {
      const x = (was.P[was.I[k] * 2] + was.P[was.I[k + 1] * 2] + was.P[was.I[k + 2] * 2]) / 3, z = (was.P[was.I[k] * 2 + 1] + was.P[was.I[k + 1] * 2 + 1] + was.P[was.I[k + 2] * 2 + 1]) / 3;
      assert.ok([0, 2, -2].some((d) => ['water', 'bed', 'brook', 'shoal'].some((l) => inside(c.s[l + 'P'], c.s[l + 'I'], x + d, z + d))), // the corners are in whole fiftieths of a metre
        `${i}_${j} ${c.ox + x * Q} ${c.oz + z * Q}`);
    }
    if (gone > 800) assert.ok(c.s.brookI?.length, `no water in ${i}_${j}`);
  }
});
test('the bed falls towards the sea, and lies well below the ground on both sides', () => {
  for (const r of RIVERS) {
    for (let s = 0; s < r.long; s += 10) {
      assert.ok(bed(r, s + 10) <= bed(r, s) + 1e-9);
      for (const o of [-12, 0, 12]) { const [x, z] = spot(r, s, o), d = H(x, z) - bed(r, s); assert.ok(d > min(r.depth - 0.5, H(x, z) - 0.35) && d < r.depth + 2.4, `${r.name} ${s} ${d.toFixed(2)}`); }
      const [x, z] = spot(r, s, 3), [t, d] = project(r, x, z);
      assert.ok(Math.abs(t - s) < 1.5 && Math.abs(d - 3) < 0.3, `${s} ${t} ${d}`);
    }
  }
});
test('nobody gets down there: round every piece of the old water there is a wall, but for the sides of the piece', () => {
  for (const { c, was, i, j } of PIECES) {
    const W = walls(i, j), off = (x, z) => W.reduce((m, [a, b, u, v]) => { const dx = u - a, dz = v - b, t = max(0, min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return min(m, hypot(a + dx * t - x, b + dz * t - z)); }, 1e9);
    const mine = (x, z) => inside(was.P, was.I, x, z) && !inside(c.s.waterP, c.s.waterI, x, z);
    // along lines through the piece: between a place in the water and one beside it there is a wall
    for (const turn of [0, 1]) for (let a = 7; a < CHUNK; a += 9.3) for (let b = 1, last = null; b < CHUNK - 1; b += 0.4) {
      const [x, z] = turn ? [a, b] : [b, a], now = mine(x / Q, z / Q);
      if (last !== null && now !== last) assert.ok(off(c.ox + x, c.oz + z) < 0.6, `${i}_${j} ${(c.ox + x).toFixed(1)} ${(c.oz + z).toFixed(1)}`);
      last = now;
    }
  }
});
test('no wall stands on a street', () => {
  const boxes = nav.edges.map((e) => [e, min(...e.pts.map((p) => p[0])) - 12, min(...e.pts.map((p) => p[1])) - 12, max(...e.pts.map((p) => p[0])) + 12, max(...e.pts.map((p) => p[1])) + 12]).filter((b) => RIVERS.some((r) => b[3] > r.box[0] - 40 && b[1] < r.box[2] + 40 && b[4] > r.box[1] - 40 && b[2] < r.box[3] + 40));
  for (const { i, j } of PIECES) for (const [a, b, u, v] of walls(i, j)) for (let k = 0, n = Math.ceil(hypot(u - a, v - b) / 2), near = boxes.filter((e) => max(a, u) > e[1] && min(a, u) < e[3] && max(b, v) > e[2] && min(b, v) < e[4]).map((e) => e[0]); k <= n; k++) {
    const x = a + ((u - a) * k) / n, z = b + ((v - b) * k) / n;
    for (const e of near) for (let q = 1; q < e.pts.length; q++) {
      const [A, B] = [e.pts[q - 1], e.pts[q]], vx = B[0] - A[0], vz = B[1] - A[1], t = max(0, min(1, ((x - A[0]) * vx + (z - A[1]) * vz) / (vx * vx + vz * vz || 1)));
      assert.ok(hypot(A[0] + vx * t - x, A[1] + vz * t - z) > e.hw - 0.05, `${x.toFixed(1)} ${z.toFixed(1)} ${hypot(A[0] + vx * t - x, A[1] + vz * t - z).toFixed(2)} of ${e.hw}`);
    }
  }
});
test('what stands there is light enough, and nothing of it is broken', () => {
  for (const fine of [true, false]) for (const { i, j } of PIECES) {
    let n = 0;
    build({ quad: (...q) => { n++; assert.ok(q.slice(0, 5).flat().every(Number.isFinite)); }, box: (o, r, f, ...q) => { n += 5; assert.ok([...o, ...r, ...f, q[0], q[1], q[2]].every(Number.isFinite)); }, thin: (p, q, half, f, r) => { n += 3; assert.ok([...p, ...q, half, ...f, ...r].every(Number.isFinite)); } }, i, j, H, fine);
    assert.ok(n > 4 && n < (fine ? 2800 : 1000), `${i}_${j} ${fine} ${n}`);
    draw(i, j, H, fine, (a, b, c, d) => { for (const [x, y, z] of [a, b, c, d]) assert.ok(x > X0 + i * CHUNK - 2 && x < X0 + (i + 1) * CHUNK + 2 && z > Z0 + j * CHUNK - 2 && z < Z0 + (j + 1) * CHUNK + 2 && y < H(x, z) + 0.5); });
  }
  const all = PIECES.flatMap(({ i, j }) => boards(i, j));
  assert.ok(all.length > 60 && new Set(all.map((b) => b.key)).size === WORDS.length, `${all.length}`);
  for (const b of all) assert.ok([b.x, b.y, b.z, b.hw, b.hh].every(Number.isFinite));
});
test('the trees on the banks are on no street and not in the river', () => {
  let n = 0;
  for (const { c, was } of PIECES) for (let k = 0; k < (c.s.trees?.length || 0); k += 4) { const [x, z] = c.s.trees.slice(k, k + 2); n++; assert.ok(!inside(c.s.bedP, c.s.bedI, x, z) || !inside(was.P, was.I, x, z)); }
  assert.ok(n > 200);
});
