// The houses that the map was made without, just inside the centre's edge (tools/rim.mjs): the worker can read them, they are in no street, in no other house, and they have fronts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CELL, CENTRE, CHUNK, Hash, pointInRing, ringArea, X0, Z0 } from '../../tools/geo.mjs';
import { piece } from '../../tools/greens.mjs';
import { RIM } from '../cities/athens/rim-map.js';

const read = (f) => readFileSync(new URL(f, import.meta.url)), raw = read('../cities/athens/rim.bin'), B = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const all = Object.entries(RIM).map(([k, [from, n]]) => {
  const [i, j] = k.split('_').map(Number), list = [];
  let p = from;
  while (p < from + n) {
    const [style, levels, height, , area, rings, count] = B.subarray(p, p + 7), ring = Array.from({ length: count }, (_, q) => [X0 + i * CHUNK + B[p + 7 + q * 3] / 50, Z0 + j * CHUNK + B[p + 8 + q * 3] / 50]), sorts = Array.from({ length: count }, (_, q) => B[p + 9 + q * 3]);
    list.push({ style, levels, height: height / 10, area, rings, ring, sorts }), (p += 7 + count * 3);
  }
  assert.equal(p, from + n);
  return { i, j, list };
});

test('they are houses as the map has them, near its edge, and those beside a street have a front on it', () => {
  let fronts = 0, sum = 0;
  for (const { i, j, list } of all) for (const h of list) {
    const [x, z] = h.ring[0], off = Math.min(x - CENTRE.x0, z - CENTRE.z0, CENTRE.x0 + (CENTRE.nx - 1) * CELL - x);
    assert.ok([0, 1, 3].includes(h.style) && h.levels > 0 && h.height > 2 && h.rings === 1 && h.ring.length > 2 && off > -100 && off < 400, `${i}_${j}: ${JSON.stringify(h)}`);
    assert.ok(ringArea(h.ring) > 30 && Math.abs(ringArea(h.ring) - h.area) < 0.05 * h.area + 5, `${i}_${j}: ${ringArea(h.ring)} m2, and not ${h.area}`);
    sum++, (fronts += h.sorts.some((s) => (s & 3) === 1));
  }
  assert.equal(all.reduce((n, { i, j }) => n + RIM[`${i}_${j}`][1], 0), B.length);
  assert.ok(sum > 8000 && fronts > 0.45 * sum, `${fronts} fronts on ${sum} houses`);
});

test('none stands in a street, on a pavement or in another house', () => {
  for (const { i, j, list } of all.filter((_, k) => k % 4 === 0)) {
    const map = piece(i, j, false), hash = new Hash(20), wrong = [];
    for (const r of [...['asphalt', 'walk', 'ped', 'water', 'pitch'].flatMap(map.tris), ...map.house, ...list.map((h) => h.ring)]) hash.insert(Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1])), r);
    for (const { ring } of list) {
      const [x, z] = [0, 1].map((e) => ring.reduce((s, p) => s + p[e], 0) / ring.length);
      for (const p of [...ring, ...ring.map((a, k) => [(a[0] + ring[(k + 1) % ring.length][0]) / 2, (a[1] + ring[(k + 1) % ring.length][1]) / 2])]) {
        const l = Math.hypot(x - p[0], z - p[1]) || 1, q = [p[0] + ((x - p[0]) / l) * 0.3, p[1] + ((z - p[1]) / l) * 0.3];
        if (pointInRing(...q, ring) && [...hash.query(...q, ...q)].some((r) => r !== ring && pointInRing(...q, r))) wrong.push(q);
      }
    }
    assert.ok(wrong.length <= list.length * 0.02, `${i}_${j}: ${wrong.length} corners in the way, like ${wrong[0]}: node tools/rim.mjs`);
  }
});
