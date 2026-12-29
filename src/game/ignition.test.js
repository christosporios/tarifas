// The key of the engine: off only while the cab stands, on again after the starter, and nothing moves in between.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car } from '../cab/drive.js';
import { Ignition, SAY } from './ignition.js';

const FLAT = { H: () => 0, rocks: null, around: () => [] }, HILL = { ...FLAT, H: (x) => x * 0.1 }, REST = { gas: 0, brake: 0, steer: 0 };
function cab({ manual = false, clutch = null, ground = FLAT } = {}) {
  const car = Object.assign(new Car(ground, null), { manual, clutch }), said = [], heard = [], used = [];
  car.place(0, 0, 0);
  const key = new Ignition({ car, hud: { toast: (t) => said.push(t) }, sound: { stall: () => heard.push('off'), starter: () => heard.push('starter') }, record: { use: (id) => used.push(id) } });
  const go = (secs, input = {}) => { for (let t = 0; t < secs * 60; t++) car.update(1 / 60, { ...REST, ...input }, 0, []), key.update(1 / 60, Math.max(input.gas || 0, input.brake || 0)); };
  return { car, key, said, heard, used, go };
}

test('off with the key and on with the same one, and in between neither pedal does anything', () => {
  for (const manual of [false, true]) {
    const c = cab({ manual });
    c.key.press(), c.go(2);
    assert.deepEqual([c.car.off, c.car.rpm < 0.01, c.said, c.heard, c.used], [true, true, [SAY.off], ['off'], ['engine']]);
    c.go(3, { gas: 1 }), c.go(3, { brake: 1 });
    assert.ok(Math.abs(c.car.x) < 0.01, `${c.car.x}`);
    c.key.press(), c.key.press(), c.go(0.5);
    assert.deepEqual([c.car.off, c.heard], [true, ['off', 'starter']], 'the starter turns once');
    c.go(0.5), assert.equal(c.car.off, false);
    c.go(3, { gas: 1 }), assert.ok(c.car.v > 5 && c.car.rpm > 0.8, `${c.car.v}`);
  }
});
test('nobody switches it off while the cab rolls', () => {
  const c = cab();
  c.go(3, { gas: 1 }), c.key.press();
  assert.deepEqual([c.car.off, c.said, c.used], [false, [SAY.moves], []]);
});
test('on a hill it stays where it is', () => {
  const c = cab({ ground: HILL });
  c.key.press(), c.go(20);
  assert.ok(Math.abs(c.car.x) < 0.05, `${c.car.x}`);
});
test('whoever steps on the gas in vain is told why, but not every second', () => {
  const c = cab();
  c.key.press(), c.go(0.5, { gas: 1 }), assert.equal(c.said.length, 1);
  c.go(6, { gas: 1 }), assert.deepEqual(c.said, [SAY.off, SAY.dead]);
  c.go(10, { gas: 1 }), assert.equal(c.said.length, 3);
});
test('with a clutch it starts out of gear, also after it has died, and another shift finds it running', () => {
  const c = cab({ manual: true, clutch: 0 });
  c.car.stalled = true, c.car.gear = 1;
  c.key.press(), c.go(1);
  assert.deepEqual([c.car.off, c.car.stalled, c.car.gear, c.car.engine > 0.7], [false, false, 0, true]);
  c.key.press(), assert.equal(c.car.off, true);
  c.key.runs(), assert.equal(c.car.off, false);
  for (const t of Object.values(SAY)) assert.ok(t.length < 60 && !t.includes('!'), t);
});
