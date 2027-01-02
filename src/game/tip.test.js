import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leaves, most } from './tip.js';

test('no ordinary passenger leaves more than the most, and the best of them leaves just that', () => {
  for (const wet of [false, true]) for (const fare of [4, 11.3, 60]) {
    for (const stars of [1, 2.5, 4, 5]) for (const mood of [-9, 0, 2, 9]) for (const luck of [0, 0.5, 1]) assert.ok(leaves(fare, stars, { wet, mood }, luck) <= most(fare, { wet }));
    assert.equal(leaves(fare, 5, { wet, mood: 9 }, 1), most(fare, { wet }));
  }
  assert.equal(most(10, {}), 5.4);
  assert.equal(leaves(10, 2.5, { mood: 9 }, 1), 0);
});
