// The pines and the scrub on Volos's open ground stand where the map of today has open ground. Larissa's once grew by a row of pieces and they did not: two hundred trees stood in the streets.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is
const { CHUNK, pointInRing, X0, Z0 } = await import('../../../tools/geo.mjs'), { piece } = await import('../../../tools/greens.mjs'), { spot, squares, SIDE, CELL } = await import('../../world/greens.js');
const { GREENS } = await import('./greens-map.js');

test('no tree stands in a street, and what is laid between the houses lies on bare ground', () => {
  let planted = 0, bare = 0, laid = 0;
  for (const name of Object.keys(GREENS)) {
    const [i, j] = name.split('_').map(Number), map = piece(i, j);
    assert.ok(map, `${name} is not on the map any more: CITY_ID=volos node tools/greens.mjs`);
    const box = (r) => ({ r, w: Math.min(...r.map((p) => p[0])), e: Math.max(...r.map((p) => p[0])), n: Math.min(...r.map((p) => p[1])), s: Math.max(...r.map((p) => p[1])) });
    const within = (list, [x, z]) => list.some(({ r, w, e, n, s }) => x > w && x < e && z > n && z < s && pointInRing(x, z, r)), roads = map.tris('asphalt').map(box), ground = map.tris('ground').map(box);
    squares(i, j).forEach((v, k) => {
      if (!v) return;
      const x = X0 + i * CHUNK + (k % SIDE) * CELL, z = Z0 + j * CHUNK + Math.floor(k / SIDE) * CELL, p = spot(x, z);
      laid++, (bare += within(ground, [x + 5.37, z + 4.71]));
      if ((v - 1) % 9) planted++, assert.ok(!within(roads, p), `a tree is in the street at ${p}: CITY_ID=volos node tools/greens.mjs`);
    });
  }
  assert.ok(planted > 250, `${planted} trees`);
  assert.ok(bare > laid * 0.85, `${bare} of ${laid} squares lie on bare ground: CITY_ID=volos node tools/greens.mjs`);
});
