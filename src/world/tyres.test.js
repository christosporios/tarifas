import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Tyres } from './tyres.js';

const edge = { id: 1, pts: [[-120, 0], [120, 0]], len: 240, fwd: [-1.75], bwd: [-1.75], hw: 3.5, cls: 3 };
const nav = { hash: { query: () => [{ e: edge }] }, at: (e, s) => [e.pts[0][0] + s, 0, 1, 0] };

function makeCar(extra = {}) {
  return { x: 0, z: 0, h: 0, v: 14, slip: 0, drift: 0, deck: 0, roofed: false, nav, city: { H: () => 0 }, road: () => 0, ...extra };
}

test('potholes around the cab are stamped onto the road and kept until it moves fifteen metres', () => {
  const tyres = new Tyres(new THREE.Scene()), car = makeCar();
  tyres.roads(car);
  assert.ok(car.holes.length > 0 && tyres.pits.count === car.holes.length);
  car.holes[0].contact = -1;
  car.x = 5;
  const first = car.holes;
  tyres.roads(car);
  assert.equal(car.holes, first, 'not looked up again every step');
  car.x = 20;
  tyres.roads(car);
  assert.notEqual(car.holes, first);
});

test('a sliding cab leaves two black marks and a puff of smoke, and wet asphalt throws up spray', () => {
  const tyres = new Tyres(new THREE.Scene()), car = makeCar({ slip: 1.4, drift: 0.8 });
  for (let i = 0; i < 6; i++) {
    car.x += 0.45;
    tyres.update(0.03, car, [], 0, 0);
  }
  assert.equal(tyres.tracks.count, 10, 'two rear-wheel streaks for each of the five moves');
  assert.ok(tyres.dot > 0 && tyres.cloud.visible, 'dry slide throws up smoke');

  const sprayed = tyres.dot, other = { x: car.x + 8, z: -2, h: 0, v: 12, len: 4.5, hw: 0.9, deck: 0 };
  car.slip = car.drift = 0;
  tyres.update(0.05, car, [other], 0.8, 0);
  assert.ok(tyres.dot > sprayed, 'wet road throws up water behind the cab and nearby traffic');

  car.v = 0;
  tyres.update(2.0, car, [], 0, 0);
  assert.equal(tyres.cloud.visible, false, 'the cloud hides itself once everything has settled');
});
