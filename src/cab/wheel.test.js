// The steering wheel: it comes back by itself when it is let go, and not like a machine.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car } from './drive.js';

/** From full lock at one speed: seconds until the wheel is nearly straight, and how far it swings past that, as a part of the lock. */
function back(kmh, steer, fps = 60) {
  const c = new Car({ H: () => 0, rocks: null, around: () => [] }, null), go = (steer) => ((c.v = kmh / 3.6), c.update(1 / fps, { gas: 0, brake: 0, steer }, 0, []));
  c.place(0, 0, 0);
  for (let t = 0; t < 2 * fps; t++) go(1);
  const lock = c.steer;
  let secs = 0, past = 0;
  for (let t = 1; t <= 3 * fps; t++) go(steer), !secs && c.steer < lock * 0.1 && (secs = t / fps), (past = Math.max(past, -c.steer / lock));
  return { secs, past, end: Math.abs(c.steer) / lock };
}

test('let go, it runs back by itself, faster at speed, and settles in the middle', () => {
  const [walk, town, road] = [6, 40, 80].map((v) => back(v, 0));
  assert.ok(walk.secs > town.secs * 1.4 && town.secs > road.secs, `${walk.secs}, ${town.secs}, ${road.secs} s`);
  for (const b of [walk, town, road]) assert.ok(b.past < 0.03 && b.end < 0.005, `${b.past} past the middle, ${b.end} left`);
});

test('and turned back by hand it is faster', () => assert.ok(back(40, -1).secs < back(40, 0).secs * 0.7));

test('at any frame rate', () => assert.ok(Math.abs(back(40, 0, 25).secs - back(40, 0, 120).secs) < 0.05));
