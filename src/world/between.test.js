// What stands between two places: a house hides whoever is behind it, a fence does not.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Hash } from '../../tools/geo.mjs';
import { covered } from './between.js';

/** One straight wall, as city.js keeps them. */
const wall = (...w) => { const h = new Hash(12); h.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w); return [new Hash(12), h]; };
const seen = (walls, to = [100, 2.35, 7]) => !covered(walls, 0, 1.4, 0, ...to);

test('a house hides whoever is behind it, wherever along the way it stands', () => {
  for (const x of [3, 12, 50, 97]) assert.equal(seen(wall(x, -20, x + 1, 20, 9)), false, `${x}`);
  assert.equal(seen(wall(50, -20, 51, 20, 9), [-100, 2.35, 7]), true, 'the other way');
  assert.equal(seen(wall(101, -20, 101, 20, 9)), true, 'in front of a house');
  assert.equal(seen(wall(0, 9, 100, 9, 9)), true, 'along a street');
  assert.equal(seen(wall(50, 5, 51, 20, 9)), true, 'past a corner');
});
test('a fence does not, nor a house below the line of sight', () => {
  assert.equal(seen(wall(5, -20, 5, 20, 2)), true);
  assert.equal(seen(wall(50, -20, 50, 20, 6), [100, 20, 7]), true);
  assert.equal(seen(wall(50, -20, 50, 20, 12), [100, 20, 7]), false);
});
