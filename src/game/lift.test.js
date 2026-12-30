// The removal with a lift: that it is rare, only by day, and that the sofa goes up and never jumps.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { momentOf } from './clock.js';
import { does, due, GOODS, ROUND, SAY, SHARE, turn } from './lift.js';
import { call } from './seldom.js';

test('one square in twenty-five has one, another one each time, and none at night', () => {
  const day = 90000, at = (h) => turn(momentOf(day, h) + 1);
  assert.deepEqual([at(3), at(7.9), at(20.1)], [-1, -1, -1]);
  assert.equal(new Set([at(8.1), at(12.1), at(16.1), turn(momentOf(day + 1, 8.1))]).size, 4);
  let n = 0;
  for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) n += due(i, j, at(9));
  assert.ok(Math.abs(n / 1e4 - SHARE) < 0.01 && SHARE < 0.2, `${n}`);
  assert.equal(due(1, 2, -1), false);
  call('lift'), assert.ok(due(1, 2, turn(momentOf(day, 3)))), call('');
});
test('up with a thing and down without, and nothing jumps', () => {
  let was = does(0), top = 0;
  for (let ms = 50; ms < GOODS.length * ROUND * 1000; ms += 50) {
    const w = does(ms);
    top = Math.max(top, w.up);
    if (w.n === was.n) for (const k of ['up', 'on', 'in']) assert.ok(Math.abs(w[k] - was[k]) < 0.02, `${k} at ${ms}`);
    else assert.deepEqual([was.in, Math.round(was.up * 100), w.on, w.up], [1, 0, 0, 0], 'the next one is on the lorry when the last one is in the flat');
    if (w.up > 0 && w.in === 0) assert.equal(w.on, 1);
    was = w;
  }
  assert.ok(top > 0.999 && SAY.every(([el, en]) => el && en));
});
