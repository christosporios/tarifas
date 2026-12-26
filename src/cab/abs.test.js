// The ABS: it works on a wet road, and there the cab still steers.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car } from './drive.js';

/** From 60 km/h to a stop: how often it let go, how far it went and how far it turned. */
function stop(wet, input = {}) {
  const c = new Car({ H: () => 0, rocks: null, around: () => [] }, null);
  c.place(0, 0, 0), (c.v = 60 / 3.6);
  let beats = 0;
  for (let t = 0; t < 600 && c.v > 0.3; t++) c.update(1 / 60, { gas: 0, brake: 1, steer: 0, ...input }, wet, []), c.pulse && (beats++, (c.pulse = false));
  return { beats, far: c.travel, turned: Math.abs(c.h) };
}

test('hard on the brakes in the rain it pulses, on a dry road or with a light foot it does not', () => {
  const rain = stop(1), dry = stop(0);
  assert.ok(rain.beats > 12 && rain.beats < 35, `${rain.beats} beats`);
  assert.equal(dry.beats, 0);
  assert.equal(stop(1, { brake: 0.5 }).beats, 0);
  assert.ok(rain.far > dry.far * 1.4 && rain.far < dry.far * 1.7, `${dry.far.toFixed(1)} m dry, ${rain.far.toFixed(1)} m wet`);
});

test('and it steers while it brakes', () => assert.ok(stop(1, { steer: 0.5 }).turned > 0.4));
