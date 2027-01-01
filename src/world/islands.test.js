// The islands of the avenues: that the lamps stand on them and shine to both sides, that no hedge grows out over a lane or a crossing, that everybody meets the same, and that there is about as much of everything as in photographs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, pointInRing, X0, Z0 } from '../../tools/geo.mjs';
import { open, Town } from '../../tools/halfup.mjs';
import { everything } from '../../tools/dividers.mjs';
import { islands as facts } from '../../tools/islands.mjs';
import { ISLANDS } from '../cities/athens/islands.js';
import { islands, painted, tend } from './islands.js';
import { stones, yellow } from './kerbs.js';

const town = new Town(), four = (A) => Array.from({ length: (A || []).length / 4 }, (_, k) => [A[k * 4] / 50, A[k * 4 + 1] / 50, A[k * 4 + 2], A[k * 4 + 3]]);
const piece = (key) => {
  const [i, j] = key.split('_').map(Number), c = open(town.files.get(key)[0]), was = { lamps: four(c.s.lamps), trees: four(c.s.trees) };
  (c.ox = X0 + i * CHUNK), (c.oz = Z0 + j * CHUNK);
  tend(c, i, j);
  return { key, c, was };
};
const some = [...town.files.keys()].sort().filter((_, k) => k % 7 === 0).map(piece), km = (f) => some.reduce((n, { c }) => n + (c.islands || []).reduce((m, r) => m + (f(r) ? r.at.length : 0), 0), 0) / 1000;
/** Is there asphalt at x, z, or within `room` metres of it to any side? */
const road = (c, x, z, room = 0) => {
  const P = c.s.asphaltP || [], I = c.s.asphaltI || [];
  for (let k = 0; k < I.length; k += 3) {
    const t = [0, 1, 2].map((q) => [P[I[k + q] * 2] / 50, P[I[k + q] * 2 + 1] / 50]);
    if (t.every((p) => p[0] < x - room) || t.every((p) => p[0] > x + room) || t.every((p) => p[1] < z - room) || t.every((p) => p[1] > z + room)) continue;
    if ([[0, 0], [room, 0], [-room, 0], [0, room], [0, -room]].some(([u, v]) => pointInRing(x + u, z + v, t))) return true;
  }
  return false;
};

test('the file is what tools/islands.mjs makes of the notes', () => assert.deepEqual(ISLANDS, facts(everything())));

test('there is no road down the middle of an island', () => {
  for (const { key, c } of some) for (const r of c.islands || []) for (const [x, z] of r.at.filter((_, k) => k % 9 === 4)) assert.ok(!road(c, x, z, 0.2), `${key}: ${x}, ${z}`);
});

test('a hedge stays behind the kerb and away from where people cross, and no oleander stands in it', () => {
  let long = 0;
  for (const { key, c } of some) {
    const M = c.s.mark || [], bushes = four(c.s.trees).filter((t) => t[2] === 6);
    for (const row of c.hedges || []) {
      long += row.length - 1;
      for (const [x, z, half] of [row[0], row.at(-1)]) {
        assert.ok(half >= 0.25 && half <= 0.5 && !road(c, x, z, half + 0.05), `${key}: ${x}, ${z}`);
        assert.ok(bushes.every(([a, b]) => Math.hypot(a - x, b - z) > 1.29), key);
        for (let k = 0; k < M.length; k += 6) if (M[k + 4] === 50) assert.ok(Math.hypot((M[k] + M[k + 2]) / 100 - x, (M[k + 1] + M[k + 3]) / 100 - z) > 3.4, `${key}: a hedge on a crossing at ${x}, ${z}`);
      }
    }
  }
  assert.ok(long > 1500 && long < 7500, `${long} m of hedges`);
});

test('lamps on an island are two back to back, down its middle, and all others stay as they were', () => {
  let pairs = 0;
  for (const { key, c, was } of some) {
    const old = new Set(was.lamps.map(String)), fresh = four(c.s.lamps).filter((l) => !old.has(String(l)));
    for (const [x, z, a] of fresh) assert.equal(fresh.filter(([p, q, b]) => p === x && q === z && Math.abs(Math.abs(a - b) - 3142) < 3).length, 1, `${key}: ${x}, ${z}`);
    for (const [x, z] of fresh) assert.ok(!road(c, x, z, 0.2), `${key}: a lamp on the road at ${x}, ${z}`);
    pairs += fresh.length / 2;
    if (!c.islands?.some((r) => r.double)) assert.equal(c.s.lamps?.length || 0, was.lamps.length * 4, key);
  }
  assert.ok(pairs > 300, `${pairs} pairs`);
});

test('about as many kerbs are painted, hedges planted and lamps doubled as in photographs', () => {
  const all = km(() => true), share = (f) => km(f) / all;
  assert.ok(all > 20, `${all} km`);
  for (const [name, least, most] of [['yellow', 0.35, 0.6], ['hedge', 0.15, 0.4], ['double', 0.4, 0.7]]) assert.ok(share((r) => r[name]) > least && share((r) => r[name]) < most, `${name}: ${share((r) => r[name])}`);
});

test('an island that is known to be yellow is so all round, and one known to be grey is not', () => {
  for (const { key, c } of some) {
    const is = painted(c), all = stones(c), on = yellow(c, undefined, is);
    all.forEach((s, k) => is(s) !== undefined && assert.equal(!!on[k], is(s), key));
  }
});

test('everybody meets the same', () => { for (const { key, c } of some.slice(0, 40)) { const again = piece(key).c; assert.deepEqual([again.hedges, again.s.lamps], [c.hedges, c.s.lamps]); assert.equal(islands(again), again.islands); } });
