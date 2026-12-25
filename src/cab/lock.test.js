// How far the wheel goes at speed: as far as the tyres can hold, and no further.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car } from './drive.js';

const FLAT = { H: () => 0, rocks: null, around: () => [] };
/** Two and a half seconds in a bend at one speed. */
function bend(kmh, steer, wet = 0, hand = false) {
  const c = new Car(FLAT, null);
  c.place(0, 0, 0);
  for (let t = 0; t < 150; t++) (c.v = kmh / 3.6), c.update(1 / 60, { gas: 0, brake: 0, steer, hand }, wet, []);
  return c;
}

test('at full lock the cab turns as tightly as the tyres hold, and does not run wide', () => {
  for (const wet of [0, 1]) for (const kmh of [50, 70, 90]) {
    const c = bend(kmh, 1, wet), hold = (0.95 - 0.34 * wet) * 9.81;
    assert.ok(Math.abs(c.yaw * c.v) > hold * 0.97, `${kmh} km/h, wet ${wet}: turns with ${(c.yaw * c.v).toFixed(1)} of ${hold.toFixed(1)}`);
    assert.ok(Math.abs(c.side) < 0.35, `${kmh} km/h, wet ${wet}: slides at ${c.side.toFixed(2)} m/s`);
    assert.ok(c.slip > 0.7, 'and one hears it'); // from there on in src/game/audio.js
  }
});

test('all of a stick does something, also in the rain', () => {
  for (const wet of [0, 1]) for (const kmh of [50, 90]) {
    const [half, most, full] = [0.5, 0.75, 1].map((s) => bend(kmh, s, wet).yaw);
    assert.ok(most > half * 1.3 && full > most * 1.15, `${kmh} km/h, wet ${wet}: ${[half, most, full].map((y) => y.toFixed(2))}`);
  }
});

test('parking is as before, and the handbrake still lets the tail go', () => {
  assert.ok(Math.abs(bend(10, 1).steer - 0.6 / (1 + (10 / 3.6) ** 2 * 0.011)) < 0.01);
  assert.equal(bend(10, 1).slip, 0);
  const c = bend(50, 1, 0, true);
  assert.ok(c.drift > 0.9 && Math.abs(c.side) > 2, `${c.drift.toFixed(2)}, ${c.side.toFixed(1)} m/s`);
});
