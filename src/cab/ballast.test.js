// The railway of Athens is no short cut, and a crossing is as smooth as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ballast } from '../world/ballast.js';
import { Car } from './drive.js';

const line = new Ballast();
line.add([[0, 0, 5000, 0, 5000, 0], [0, 40, 10000, 0]]); // two tracks to the east, 4 m apart

/** A cab that drives along at so many metres from the first track. */
function along(z, { v = 0, secs = 15, road = false, gas = 1, brake = 0, fps = 60, kind } = {}) {
  const car = new Car({ H: () => 0, rocks: null, around: () => [], ballast: line }, { offRoad: () => !road, aside: () => (road ? 0 : 5) });
  if (kind) car.finer = true;
  car.place(20, z, 0), (car.v = v);
  let hardest = 0, knocks = 0, shook = 0;
  for (let k = 0; k < secs * fps; k++) {
    const was = car.v;
    car.update(1 / fps, { gas, brake, steer: 0 }, 0, []), (hardest = Math.max(hardest, (was - car.v) * fps)), (shook = Math.max(shook, Math.abs(car.lean.y)));
    if (car.kerb) knocks++, (car.kerb = 0);
  }
  return { v: car.v * 3.6, hardest, knocks, shook };
}

test('along the tracks, and between two of them, a cab is slow and shakes', () => {
  for (const z of [0, 1.5, 2, 4]) for (const fps of [20, 60]) for (const v of [0, 14, 30]) for (const kind of [false, true]) {
    const on = along(z, { fps, v, kind }), told = `${z} m, ${fps} a second, from ${v}: ${JSON.stringify(on)}`;
    assert.ok(on.v > 15 && on.v < 30, told);
    assert.ok(on.hardest < 7 && on.knocks > 15 && on.shook > 0.005 && on.shook < 0.08, told);
  }
});
test('nobody gets stuck: it pulls away, and it goes backwards', () => {
  assert.ok(along(0, { secs: 3 }).v > 10);
  assert.ok(along(0, { gas: 0, brake: 1, secs: 6 }).v < -8);
});
test('a crossing, and the ground beside the tracks, are as they were', () => {
  const free = along(60);
  assert.ok(free.v > 60 && !free.knocks);
  assert.equal(along(7.1).v, free.v);
  assert.equal(along(0, { road: true }).v, along(60, { road: true }).v);
});
test('the tracks of both maps of Athens are found where they are drawn', () => {
  for (const of of ['map', 'south']) {
    const { tracks } = JSON.parse(readFileSync(new URL(`../../public/${of}/rail.json`, import.meta.url))), all = new Ballast();
    all.add(tracks);
    for (const flat of tracks) for (let k = 0, x = 0, z = 0; k < flat.length; k += 2) (x += flat[k]), (z += flat[k + 1]), assert.equal(all.at(x / 10, z / 10), 1);
  }
});
