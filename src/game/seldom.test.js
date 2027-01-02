import assert from 'node:assert/strict';
import { test } from 'node:test';
import { call, called, SELDOM } from './seldom.js';

test('a driver meets one or two of all the scenes in an hour', () => {
  const all = Object.values(SELDOM), sum = all.reduce((a, b) => a + b);
  assert.ok(sum >= 1 && sum <= 2 && all.every((n) => n > 0), `${sum}`);
});
test('a scene can be called up, and one at a time', () => {
  call('wedding');
  assert.deepEqual(Object.keys(SELDOM).filter(called), ['wedding']);
  call('');
  assert.deepEqual(Object.keys(SELDOM).filter(called), []);
});
