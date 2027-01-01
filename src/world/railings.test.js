// No wall, fence or railing of Athens stands in a street. Thessaloniki has the same test in its own folder.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { everything } from '../../tools/dividers.mjs';
import { aside, inTheRoad } from '../../tools/graveside.mjs';
import { Town } from '../../tools/halfup.mjs';
import { ROADS } from '#here';
import { Nav } from '../game/nav.js';
import { edges } from './edges.js';
import { walls } from './yards.js';

/** Between two lanes of a barrier stands the island with its machine. */
const between = (x, z) => [...(ROADS.gates || []), ...(ROADS.tolls || [])].some((g) => Math.hypot(x - g.at[0], z - g.at[1]) < 14);

test('nothing stands in the road', () => {
  const nav = everything(), found = inTheRoad(nav, new Town(), { yards: walls, corners: (i, j, c) => { edges(c); return c.edges.map(([ax, az, bx, bz]) => [ax + c.ox, az + c.oz, bx + c.ox, bz + c.oz]); }, sites: (i, j) => GROUND.sites.flatMap((s) => s.walls?.(i, j) || []).filter(([x, z]) => !between(x, z)) });
  assert.deepEqual(found, [], 'a cemetery: node tools/graveside.mjs');
});
test('a wall along the middle of a street moves to the back of the pavement, on the side of the tombs', () => {
  const nav = new Nav(), e = { i: 0, cls: 4, hw: 3, walk: 2, len: 100, pts: [[0, 0], [100, 0]], cum: [0, 100] };
  nav.hash = { query: () => [{ e, k: 1 }] };
  const along = [[20, 1, 25, 1], [25, 1, 30, 1], [30, 1, 30, 40]], [a, b, c] = aside(nav, along, [[24, 12], [27, 12]]);
  for (const [, z, , w] of [a, b]) assert.ok(z > 5.1 && z < 5.4 && Math.abs(z - w) < 1, `${z} ${w}`);
  assert.deepEqual(c.slice(2), [30, 40]);
  assert.ok(aside(nav, along.slice(0, 2), [[24, -12]])[0][1] < -5.1);
  const far = [[20, 9, 25, 9]];
  assert.equal(aside(nav, far, [])[0], far[0]);
});
