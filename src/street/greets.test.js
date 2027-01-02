import test from 'node:test';
import assert from 'node:assert/strict';
import { TALK } from '#talk';
import { Greets } from './greets.js';
import { MOTO, pedals } from '../game/flow.js';

const CYCLES = pedals({ kind: MOTO, look: 0 });

const walker = (x, z, h) => ({ x, z, h, wave: 0 });
function scene(greets) {
  const was = TALK.greets, near = walker(10, 3, Math.PI), away = walker(12, 3, 0), behind = walker(-8, 2, 0), far = walker(60, 0, Math.PI);
  TALK.greets = greets;
  const people = { walkers: [far, away, behind, near] }, g = new Greets({ car: { x: 0, z: 0, h: 0 }, people }, () => 0);
  return { g, near, away, behind, far, people, done: () => (TALK.greets = was) };
}

test('who sees the palm waves back for a moment, and then the arm is down again', () => {
  const s = scene(['Hello!']);
  s.g.given();
  assert.deepEqual(s.g.on.map((o) => o.p), [s.near]);
  assert.equal(s.g.says, null); // it takes a moment
  for (let t = 0; t < 1; t += 0.05) s.g.update(0.05);
  assert.ok(s.near.wave > 0.8);
  assert.equal(s.g.says.says, 'Hello!');
  for (let t = 0; t < 3; t += 0.05) s.g.update(0.05);
  assert.ok(s.near.wave < 0.05), assert.equal(s.g.says, null), assert.equal(s.g.on.length, 0);
  s.done();
});
test('whoever is gone in the meantime is forgotten', () => {
  const s = scene(['Hello!']);
  s.g.given(), (s.people.walkers = []), s.g.update(1);
  assert.equal(s.g.on.length, 0), assert.equal(s.near.wave, 0);
  s.done();
});
test('in a Greek city nobody takes any notice', () => {
  const s = scene(undefined);
  s.g.given();
  assert.equal(s.g.on.length, 0);
  s.done();
});
test('whoever is on a bicycle takes a hand off the bar, also with their back to the driver', { skip: !CYCLES }, () => {
  const s = scene(['Hello!']), bike = { kind: MOTO, look: 0, x: 9, z: 2, h: 0 }, motorbike = { ...bike, look: 99 }, passed = { ...bike, x: -12 };
  (s.g.g.traffic = { cars: [passed, motorbike, bike] }), s.g.given();
  assert.deepEqual(s.g.on.map((o) => o.p), [bike, s.near]);
  for (let t = 0; t < 1; t += 0.05) s.g.update(0.05);
  assert.ok(bike.wave > 0.8);
  (bike.hand = 1), (s.g.g.traffic.cars = []), s.g.update(0.05);
  assert.equal(bike.wave, 0), assert.equal(bike.hand, undefined);
  s.done();
});
