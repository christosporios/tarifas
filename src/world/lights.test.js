import test from 'node:test';
import assert from 'node:assert/strict';
import { carLights, height } from './lights.js';

const car = (more) => ({ x: 0, z: 0, h: 0, len: 4.4, hw: 0.9, lights: 1, brake: 0, ...more });

test('from behind a car is red, from the front white', () => {
  const [back] = carLights(car(), -20, 0), [front] = carLights(car(), 20, 0);
  assert.ok(back[0] < 0 && back[3] > back[4] * 10);
  assert.ok(front[0] > 0 && front[5] > front[3] * 0.5);
  assert.ok(front[3] > back[3] * 5);
});
test('the brake makes it redder, and shows without lights as well', () => {
  assert.ok(carLights(car({ brake: 1 }), -20, 0)[0][3] > 2 * carLights(car(), -20, 0)[0][3]);
  assert.equal(carLights(car({ lights: 0, brake: 1 }), -20, 0).length, 2);
  assert.equal(carLights(car({ lights: 0 }), -20, 0).length, 0);
});
test('two lights close by, one of the same strength further off, and one for a motorcycle', () => {
  const near = carLights(car(), -20, 0), sum = (l) => l.reduce((s, q) => s + q[3], 0), far = carLights(car(), -60, 0), moto = carLights(car({ hw: 0.35, len: 2 }), -20, 0);
  assert.equal(near.length, 2);
  assert.notEqual(near[0][1], near[1][1]);
  assert.equal(far.length, 1);
  assert.ok(Math.abs(sum(near) - sum(far)) < 1e-9);
  assert.equal(moto.length, 1);
});
test('from the side hardly anything', () => assert.equal(carLights(car(), 0, 20).length, 0));
test('street lamps hang high and windows low', () => {
  assert.ok(height(8.8) > height(7) && height(7) > height(6.2) && height(6.2) > 5 && height(3.6) < 2.5);
});
