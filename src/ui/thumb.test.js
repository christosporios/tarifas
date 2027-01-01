import test from 'node:test';
import assert from 'node:assert/strict';
import { Feet, ahead, gentle, onto, stalk, turned } from './thumb.js';

test('a thumb on the knob, or above the wheel, starts straight ahead', () => {
  for (const x of [90, 119, 149]) assert.equal(turned(x, ahead(x, 119)), 0);
  for (const x of [20, 119, 250]) assert.equal(turned(x, ahead(x)), 0);
});
test('a press on an end of the wheel turns that way, and harder further out', () => {
  const at = (x) => turned(x, ahead(x, 119));
  assert.ok(at(200) > at(170) && at(170) > 0);
  assert.ok(at(38) < at(68) && at(68) < 0);
  assert.ok(Math.abs(at(151)) < 0.05, 'no jump at the rim of the knob');
});
test('from the knob, full lock is 90 pixels away on both sides', () => {
  assert.equal(turned(209, 119), 1);
  assert.equal(turned(29, 119), -1);
  assert.ok(turned(164, 119) === 0.5);
});
test('a thumb close to the left edge can still turn all the way', () => {
  assert.equal(turned(6, 60), -1);
  assert.ok(turned(0, 20) >= -0.5, 'but not at the slightest move');
});
test('gentle around the middle, all of it at the end', () => {
  assert.equal(gentle(1), 1);
  assert.equal(gentle(-1), -1);
  assert.ok(gentle(0.2) < 0.2 && gentle(-0.2) > -0.2);
});

test('a thumb that slides from the gas onto the brake brakes, and beside both it stays on the last one', () => {
  const boxes = { gas: { left: 744, right: 826, top: 248, bottom: 372 }, brake: { left: 634, right: 730, top: 280, bottom: 372 } };
  assert.equal(onto(780, 300, boxes, 'gas'), 'gas');
  assert.equal(onto(737, 300, boxes, 'gas'), 'gas', 'between the two');
  assert.equal(onto(700, 300, boxes, 'gas'), 'brake');
  assert.equal(onto(700, 180, boxes, 'brake'), 'brake', 'above it');
  assert.equal(onto(780, 260, boxes, 'brake'), 'gas');
});

test('a tap on one of the three buttons above the wheel is for that one, and beside them for none', () => {
  const box = (left) => ({ left, right: left + 44, top: 100, bottom: 136 }), boxes = [box(24), box(97), box(170)];
  assert.deepEqual([46, 119, 192].map((x) => stalk(x, 118, boxes)), [-1, 0, 1]);
  assert.equal(stalk(82, 118, boxes), null);
  assert.equal(stalk(46, 150, boxes), null, 'the wheel is below them');
});

test('with two fingers on a pedal it is down until both have gone, and one that slides away leaves it to the other', () => {
  const feet = new Feet();
  feet.put(1, 'gas'), feet.put(2, 'gas'), feet.lift(2);
  assert.ok(feet.on('gas'), 'the first one is still there');
  feet.put(3, 'gas'), feet.put(3, 'brake');
  assert.ok(feet.on('gas') && feet.on('brake'));
  feet.lift(1), feet.lift(3);
  assert.ok(!feet.on('gas') && !feet.on('brake'));
});
