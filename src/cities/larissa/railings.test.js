// No wall, fence or railing of Larissa stands in a street: src/world/railings.test.js has the same for Athens.
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'larissa'; // before anything asks which city it is
const [{ everything }, { inTheRoad }, { Town }, { GROUND }, { edges }, { walls }] = await Promise.all(['../../../tools/dividers.mjs', '../../../tools/graveside.mjs', '../../../tools/halfup.mjs', '#ground', '../../world/edges.js', '../../world/yards.js'].map((f) => import(f)));

test('nothing stands in the road', () => {
  const nav = everything(), found = inTheRoad(nav, new Town(), { yards: walls, corners: (i, j, c) => { edges(c); return c.edges.map(([ax, az, bx, bz]) => [ax + c.ox, az + c.oz, bx + c.ox, bz + c.oz]); }, sites: (i, j) => GROUND.sites.flatMap((s) => s.walls?.(i, j) || []) });
  assert.deepEqual(found, [], 'a cemetery: CITY_ID=larissa node tools/graveside.mjs');
});
