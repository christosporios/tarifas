// What stands along the streets of Thessaloniki by our own hand belongs to the map as it is: nothing on the carriageway, nothing in a house. Has the map been made anew? Then run tools/metro-posts.mjs and tools/egnatia.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { POSTS, SIGNS } from './egnatia-map.js';
import { HOTELS, TRADES } from './egnatia-words.js';
import METRO from './metro-posts.js';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { FOUNTAIN, POOL, tend } = await import('./egnatia.js'), { inPublic } = await import('../../../tools/whole.mjs'), { around, off, within } = await import('../../../tools/around.mjs');
const only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' };
const inRoad = (x, z) => around(x, z).road.some((t) => within(x, z, t)), inHouse = (x, z) => around(x, z).houses.some((r) => within(x, z, r));

test('every station of the metro has its tall sign, on the pavement', only, () => {
  const { stations } = JSON.parse(readFileSync(inPublic('map/rail.json'), 'utf8'));
  assert.deepEqual(stations.map((s) => s.name).filter((name) => !METRO[name]?.length), []);
  assert.ok(stations.length <= 18, 'the bands of the roofs have room for 18 names in the picture: src/world/metro.js');
  for (const [name, list] of Object.entries(METRO)) for (const [x, z, a] of list) for (const v of [-0.6, 0, 0.6]) {
    const [px, pz] = [x - Math.sin(a) * v, z + Math.cos(a) * v];
    assert.ok(!inRoad(px, pz) && !inHouse(px, pz), `${name}, ${x} ${z}`);
  }
});
test('the trees of Εγνατία are large privets, and nobody else gets them', only, () => {
  const c = { ox: 0, oz: -500, s: { trees: Int16Array.of(119 * 50, 12 * 50, 1, 70, 119 * 50, 12 * 50, 5, 90, 200 * 50, 200 * 50, 1, 70) } };
  tend(c), assert.deepEqual([c.s.trees[2], c.s.trees[6], c.s.trees[10], c.s.trees[11]], [8, 5, 1, 70]), assert.ok(c.s.trees[3] > 110);
});
test('the signs of Εγνατία hang on a wall and say something, and its posts leave the carriageway free', only, () => {
  for (const [x, z] of [...SIGNS, ...POSTS]) assert.ok(z > -1000 && z < 300, `${x} ${z} is in the Εγνατία of another municipality`);
  for (const [x, z, a, high, n] of SIGNS) {
    assert.ok(n < 100 ? HOTELS[n] : TRADES[Math.floor(n / 100) - 1][2][n % 100], `sign ${n}`);
    const { houses } = around(x, z), at = (u) => [x + Math.cos(a) * u, z + Math.sin(a) * u];
    assert.ok(Math.min(...houses.flatMap((r) => r.map((p, i) => off(x, z, [...p, ...r[(i + 1) % r.length]])))) < 0.1, `no wall at ${x} ${z}`);
    assert.ok(high > 2.5 && houses.some((r) => r.high >= 6 + high && within(...at(-0.3), r)) && !houses.some((r) => within(...at(2), r)), `${x} ${z} looks into a house, or is higher than it`);
  }
  for (const [x, z] of POSTS.filter((_, k) => k % 7 === 0)) assert.ok(!inRoad(x, z) && !inHouse(x, z), `post ${x} ${z}`);
});
test('nobody drives into the fountain of Σιντριβάνι by keeping to the street', only, () => {
  for (let k = 0; k < 16; k++) assert.ok(!inRoad(FOUNTAIN[0] + Math.cos((k * Math.PI) / 8) * (POOL + 1), FOUNTAIN[1] + Math.sin((k * Math.PI) / 8) * (POOL + 1)));
});
