// Who walks at the airport: along their way, and not before a car.
import test from 'node:test';
import assert from 'node:assert/strict';
import { keeps, step } from './travel.js';

test('somebody walks from one end of a way to the other', () => {
  assert.deepEqual(step([0, 0], [10, 0], 4), [4, 0, false]);
  assert.deepEqual(step([0, 0], [3, 4], 5), [3, 4, true]);
});
test('a car that comes keeps them at the kerb, one that stands or has passed does not', () => {
  const a = [0, -5], b = [0, 5];
  assert.equal(keeps(a, b, { x: -20, z: 0, h: 0, v: 8 }), true);
  assert.equal(keeps(a, b, { x: -20, z: 0, h: Math.PI, v: 8 }), false);
  assert.equal(keeps(a, b, { x: -4, z: 0, h: 0, v: 0 }), false);
  assert.equal(keeps(a, b, { x: -60, z: 0, h: 0, v: 20 }), false);
});
