// Potholes: always at the same places, and felt by the wheel that drops into one, also at speed and at a low frame rate.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car } from './drive.js';
import { potholes } from './potholes.js';

const flat = { H: () => 0, rocks: null, around: () => [] };
const input = { gas: 0, brake: 0, steer: 0 };

/** At 252 km/h over one pothole, in one picture of 20 fps. */
function drive(z, deck = 0) {
  const car = new Car(flat, null);
  car.place(0, 0, 0);
  car.v = 70;
  car.holes = [{ x: 3.1, z, deck, r: 0.39, depth: 0.078 }];
  car.update(0.05, input, 0, []);
  return car;
}

test('a pothole under one wheel shakes the body and slows the cab, between the wheels or on another road it does nothing', () => {
  const right = drive(0.78), left = drive(-0.78), between = drive(0), bridge = drive(0.78, 5);
  assert.ok(right.bump > 0.7 && left.bump > 0.7);
  assert.ok(right.v < between.v && right.springs.up < 0 && right.springs.nod < 0);
  assert.ok(left.springs.sway * right.springs.sway < 0, 'it leans to the side of the wheel');
  assert.equal(bridge.v, between.v);
  assert.ok(!bridge.bump && !between.bump);
});

test('they follow from the streets alone: the same in any order, in the tracks of the wheels and never off the asphalt', () => {
  const street = (id, ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    return { id, pts: [[ax, az], [bx, bz]], len, fwd: [-1.75], bwd: [-1.75], hw: 3.5, cls: 3, dx, dz };
  };
  const streets = [street(1, -200, 0, 200, 0), street(2, 0, -200, 0, 200), street(3, -150, 60, 150, 90)];
  const nav = (list) => ({ hash: { query: () => list.map((e) => ({ e })) }, at: (e, s) => [e.pts[0][0] + e.dx * s, e.pts[0][1] + e.dz * s, e.dx, e.dz] });
  const one = potholes(nav(streets), 0, 0), other = potholes(nav([...streets].reverse()), 0, 0);
  assert.ok(one.length > 3);
  assert.deepEqual(one, other);
  for (const p of one) assert.ok(Math.hypot(p.x, p.z) <= 88 && p.r > 0.3 && p.depth < 0.09);
  assert.ok(one.every((p) => streets.some((e) => Math.abs((p.z - e.pts[0][1]) * e.dx - (p.x - e.pts[0][0]) * e.dz) < e.hw)), 'on a street');
});
