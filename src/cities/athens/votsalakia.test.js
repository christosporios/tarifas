// The pools above the beach of Βοτσαλάκια: on a level terrace that no street crosses, with nothing of the map left standing in the water.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { open, whole } from '../../../tools/halfup.mjs';
import { houses as read } from '../../../tools/aside.mjs';
import { inPublic } from '../../../tools/whole.mjs';
import { build, EDGE, HOUSES, LEVEL, onTerrace, POOLS, tend, walls } from './votsalakia.js';

const PIECES = Object.keys(HOUSES).map((k) => k.split('_').map(Number)), file = (i, j) => inPublic(`south/c/${i}_${j}.bin`);
const houses = (f, i, j) => [...read(open(f).s.bld, X0 + i * CHUNK, Z0 + j * CHUNK)];
const corners = ([x, z, fx, fz, a, b], more = 0) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [x + fx * u * (a + more) - fz * v * (b + more), z + fz * u * (a + more) + fx * v * (b + more)]);

test('the pools and their rims lie on the terrace, and no street comes near', () => {
  for (const p of POOLS) for (const [x, z] of corners(p, 0.5)) assert.ok(onTerrace(x, z), `${x} ${z}`);
  const nav = whole();
  for (const [a, b] of EDGE.map((p, k) => [p, EDGE[(k + 1) % EDGE.length]])) for (let t = 0; t < 1; t += 0.02) {
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, hit = nav.nearest(x, z, 20);
    assert.ok(!hit || hit.d > hit.e.hw + 1, `in street ${hit?.e.i} at ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
test('the houses it speaks of are on the map, and the others stay out of the pools', () => {
  for (const [i, j] of PIECES) {
    const all = houses(file(i, j), i, j);
    for (const [n] of HOUSES[`${i}_${j}`]) assert.ok(all.some((h) => h.seed === n), `no house ${n}`);
    for (const h of all) for (const [x, z] of h.ring || h.rings[0]) for (const p of POOLS) { const u = (x - p[0]) * p[2] + (z - p[1]) * p[3], v = (z - p[1]) * p[2] - (x - p[0]) * p[3]; assert.ok(Math.abs(u) > p[4] || Math.abs(v) > p[5], `house ${h.seed} in the water`); }
  }
  assert.ok(houses(file(-10, 44), -10, 44).some((h) => h.seed === 3577), 'the stand');
});
test('its ground is cut out of both pieces, and a wall stops cabs all round', () => {
  let cut = 0, stop = 0, whole = 0;
  for (const [i, j] of PIECES) {
    const c = { ...open(file(i, j)), ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
    tend(c, i, j);
    const P = c.s.pitP, I = c.s.pitI;
    for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [0, 1, 2].map((e) => I[k + e] * 2); cut += Math.abs((P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[d] - P[a])) / 5000; }
    assert.ok(c.sunk.pit < LEVEL);
    for (const l of ['trees', 'stuff', 'lamps']) for (let k = 0; k < (c.s[l]?.length || 0); k += 4) assert.ok(!onTerrace(c.ox + c.s[l][k] / 50, c.oz + c.s[l][k + 1] / 50), l);
    for (const [a, b, x, z] of walls(i, j)) stop += Math.hypot(x - a, z - b);
  }
  EDGE.forEach((p, k) => { const q = EDGE[(k + 1) % EDGE.length]; whole += Math.hypot(q[0] - p[0], q[1] - p[1]); });
  assert.ok(Math.abs(stop - whole) < 0.1, `${stop} m of ${whole}`), assert.ok(cut > 1700 && cut < 2100, `${cut} m2`);
});
test('one piece builds it all, and all of it above the floor', () => {
  const ys = [], P = { box: ([, y], f, r, a, b, h) => ys.push(y, y + h), quad: (...q) => ys.push(...q.slice(0, 4).map((p) => p[1])) };
  for (const p of [...PIECES, [0, 0]]) build(P, ...p, () => LEVEL - 4, true);
  assert.ok(ys.length > 300 && ys.every(Number.isFinite) && Math.min(...ys) > LEVEL - 5 && Math.max(...ys) < LEVEL + 4);
  assert.deepEqual(walls(0, 0), []);
});
