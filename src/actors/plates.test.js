// Number plates: what they say, and that the number survives its journey in the paint.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAB, MANY, POLICE, PRIVATE, mount, plate, read } from './plates.js';

test('each sort of car has plates of its own form', () => {
  for (let i = 0; i < 3000; i++) {
    assert.match(read(plate(i * 37, PRIVATE)), /^[IZYXO][ABEZHIKMNOPTYX]{2}-[1-9]\d{3}$/);
    assert.match(read(plate(i, CAB)), /^TA[ABEZH]-[1-9]\d{3}$/);
    assert.match(read(plate(i, POLICE)), /^EA-[1-4][1-9]\d{3}$/);
  }
});
test('no two cabs have the same plate, and in a street hardly any two cars', () => {
  assert.equal(new Set(Array.from({ length: 119 }, (_, i) => read(plate(i + 1, CAB)))).size, 119);
  assert.ok(new Set(Array.from({ length: 200 }, (_, i) => read(plate(i + 1)))).size > 170);
});
test('the paint keeps its colour, and the card finds the number in it', () => {
  for (const red of [0, 0.0047, 0.41, 0.93]) for (const no of [0, 1, MANY - 1, 3 * MANY - 1]) {
    const paint = Float32Array.of(9, red, 0.5, 0.25);
    mount(paint, 1, no);
    const back = Math.floor(paint[1] * 0.5);
    assert.equal(back, no);
    assert.ok(Math.abs(paint[1] - 2 * back - red) < 0.0005);
    assert.deepEqual([...paint].filter((_, i) => i !== 1), [9, 0.5, 0.25]);
  }
});
