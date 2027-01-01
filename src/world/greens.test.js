// Pines, scrub and grass on open ground: what is laid over the map there still fits the map, stands in nobody's way, and costs a phone little.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, pointInRing, X0, Z0 } from '../../tools/geo.mjs';
import { piece } from '../../tools/greens.mjs';
import { SIDE, shapes, squares, tend } from './greens.js';
import { GREENS } from '../cities/athens/greens-map.js';

const NAMES = Object.keys(GREENS).map((k) => k.split('_').map(Number)), SOME = NAMES.filter((_, k) => k % 6 === 0);
/** The layers of a piece that matter here, as the worker has them. */
function ground(map) {
  const s = {};
  for (const l of ['ground']) { const T = map.tris(l).flat(); (s[l + 'P'] = Uint16Array.from(T.flatMap(([x, z]) => [Math.round((x - map.ox) * 50), Math.round((z - map.oz) * 50)]))), (s[l + 'I'] = Uint32Array.from(T, (_, k) => k)); }
  return { s: { ...s, trees: Int16Array.from(map.old.flatMap(([[x, z]]) => [(x - map.ox) * 50, (z - map.oz) * 50, 1, 100])) } };
}
const area = (c) => ['ground', 'wood', 'site'].reduce((sum, l) => { const P = c.s[l + 'P'], I = c.s[l + 'I'] || []; let a = 0; for (let k = 0; k < I.length; k += 3) { const [p, q, r] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; a += Math.abs((P[q] - P[p]) * (P[r + 1] - P[p + 1]) - (P[q + 1] - P[p + 1]) * (P[r] - P[p])) / 5000; } return sum + a; }, 0);

test('every piece has as many squares as it has room for, and each of them is laid once', () => {
  for (const [i, j] of NAMES) {
    const own = squares(i, j), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, wide = shapes(own, ox, oz).reduce((s, { ring: r }) => s + r.reduce((a, p, k) => a + p[0] * r[(k + 1) % 4][1] - r[(k + 1) % 4][0] * p[1], 0) / 2, 0), n = own.filter(Boolean).length;
    assert.equal(own.length, SIDE * SIDE);
    assert.ok(n > 0 && Math.abs(wide - n * 100) < n * 100 * 0.2 + 60, `${i}_${j}: ${wide} m2 for ${n} squares`);
  }
});

test('nothing is planted in a street, on a pavement, in the water or in a house, and the ground has no holes', () => {
  let planted = 0;
  for (const [i, j] of SOME) {
    const map = piece(i, j, true, false);
    assert.ok(map, `${i}_${j} is not on the map any more: node tools/greens.mjs`);
    const c = ground(map), had = c.s.trees.length, was = area(c), ways = [...['asphalt', 'walk', 'ped', 'water', 'pitch'].flatMap(map.tris), ...map.house].map((r) => ({ r, w: Math.min(...r.map((p) => p[0])), e: Math.max(...r.map((p) => p[0])) }));
    tend(c, i, j, true);
    assert.ok(Math.abs(area(c) - was) < was * 0.002 + 1, `${i}_${j}: ${was} m2 of ground, and now ${area(c)}`);
    for (let k = had; k < c.s.trees.length; k += 4, planted++) { const x = map.ox + c.s.trees[k] / 50, z = map.oz + c.s.trees[k + 1] / 50; assert.ok(!ways.some(({ r, w, e }) => x > w && x < e && pointInRing(x, z, r)), `a tree is in the way at ${x} ${z}: node tools/greens.mjs`); }
  }
  assert.ok(planted > 1000, `${planted} trees`);
});

test('phones get few of them, of one tall sort and one low one, and hardly more ground to draw', () => {
  for (const [i, j] of NAMES) { // all of them: of one in six it depended on luck whether the two dearest were among them
    const map = piece(i, j, true, false), c = ground(map), had = c.s.trees.length, count = () => ['ground', 'wood', 'site'].reduce((n, l) => n + (c.s[l + 'I']?.length || 0) / 3, 0), was = count();
    tend(c, i, j, false);
    const more = c.s.trees.slice(had), sorts = new Set(more.filter((_, k) => k % 4 === 2));
    assert.ok(more.length / 4 <= 120 && sorts.size <= 2, `${i}_${j}: ${more.length / 4} trees of ${sorts.size} sorts`);
    assert.ok(count() - was < 2400, `${i}_${j}: ${count() - was} triangles more`);
  }
});
