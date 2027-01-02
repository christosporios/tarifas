import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Car } from './drive.js';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { Damage, dentBonnet } from './damage.js';

const flat = { H: () => 0, around: () => [] };
const idle = { gas: 0, brake: 0, steer: 0 };
const hit = (force, way = [1, 0]) => ({ force, way });
const taxi = (damage) => {
  const car = new Car(flat, null);
  car.place(0, 0, 0);
  car.damage = damage;
  return car;
};

test('slow parking, missing directions and disabled collisions leave the taxi unchanged', () => {
  const d = new Damage();
  d.update(.1, [hit(3), {force: 14}], 0);
  assert.equal(d.worst, 0);
  const disabled = new Damage(false);
  disabled.update(.1, [hit(20)], 0);
  assert.equal(disabled.worst, 0);
  const a = taxi(disabled), b = taxi();
  for (const car of [a, b]) for (let i = 0; i < 180; i++) car.update(1 / 60, { ...idle, gas: 1, steer: .2 }, .4, []);
  for (const key of ['v', 'x', 'z', 'h']) assert.equal(a[key], b[key]);
});

test('the peak contact counts once per side, then a later crash adds damage', () => {
  const d = new Damage(), one = new Damage();
  d.update(.01, [hit(8), hit(8)], 0);
  d.update(.06, [hit(12), hit(6), hit(12, [0, -1])], 0);
  one.update(.01, [hit(12)], 0);
  assert.deepEqual(d.zones, [one.worst, 0, one.worst, 0]);
  d.update(.4, [hit(12)], 0);
  assert.equal(d.zones[0], 2 * one.worst);
  d.update(.4, [hit(75)], 0);
  assert.equal(d.worst, 1);
});

test('diagonal blows split between panels in local coordinates; other players cannot cause damage', () => {
  const d = new Damage(), c = taxi(d);
  d.update(.02, [hit(13, [Math.SQRT1_2, Math.SQRT1_2])], Math.PI / 2);
  assert.ok(d.zones[0] > 0 && Math.abs(d.zones[0] - d.zones[2]) < 1e-10);
  assert.equal(d.zones[1] + d.zones[3], 0);
  d.repair();
  c.bumped([1, 0], 12);
  c.update(.01, idle, 0, []);
  d.update(.01, c.hits, c.h);
  d.update(.02, [{ ...hit(20), by: 42 }], 0);
  assert.equal(d.worst, 0);
});

test('a wall hit at road speed has the same effect at 20, 60 and 120 fps', () => {
  const crash = hz => {
    const c = taxi(new Damage());
    c.city = { ...flat, rocks: { query: () => [[6, -8, 6, 8, 5]] } };
    c.v = 15;
    for (let i = 0; i < hz; i++) {
      c.update(1 / hz, idle, 0, []);
      c.damage.update(1 / hz, c.hits, c.h);
    }
    assert.ok(c.damage.zones[0] > .6 && c.damage.zones[0] < .8);
    assert.deepEqual(c.damage.zones.slice(1), [0, 0, 0]);
    return c.damage.worst;
  };
  const results = [20, 60, 120].map(crash);
  assert.ok(Math.max(...results) - Math.min(...results) < .002);
});

test('power, braking and wheel alignment respond to the damaged panel and recover', () => {
  const d = new Damage();
  const drive = (v, input) => {
    const c = taxi(d);
    c.v = v;
    for (let i = 0; i < 90; i++) c.update(1 / 60, { ...idle, ...input }, 0, []);
    return c;
  };
  const fast = drive(0, { gas: 1 }), stop = drive(21, { brake: 1 });
  d.update(1, [hit(22)], 0);
  assert.ok(drive(0, { gas: 1 }).v < fast.v * .7);
  assert.ok(drive(21, { brake: 1 }).x > stop.x);
  assert.equal(drive(15, {}).h, 0);
  d.update(1, [hit(21, [0, 1])], 0);
  assert.ok(drive(15, {}).h > 0);
  d.repair();
  assert.equal(drive(0, { gas: 1 }).v, fast.v);
  assert.equal(drive(21, { brake: 1 }).x, stop.x);
  d.update(1, [hit(21, [0, -1])], 0);
  assert.ok(drive(15, {}).h < 0);
  d.update(1, [hit(21, [0, 1]), hit(25, [-1, 0])], 0);
  assert.equal(drive(15, {}).h, 0);
  assert.ok(d.grip >= .69 && d.brake >= .8);
});

test('a front impact buckles the bonnet once and a repair restores its exact shape', () => {
  const d = new Damage(), hood = new BufferGeometry();
  const pos = new Float32BufferAttribute([1.75, .8, 0, 1.1, .9, -.68, 1.1, .9, .68], 3);
  const base = pos.array.slice();
  hood.setAttribute('position', pos);
  dentBonnet(hood, d);
  d.update(.1, [hit(22)], 0);
  assert.ok(pos.getY(0) > base[1]);
  const dented = pos.array.slice();
  d.update(.5, [hit(22, [-1, 0])], 0);
  assert.deepEqual(pos.array, dented);
  d.repair();
  assert.deepEqual(pos.array, base);
});
