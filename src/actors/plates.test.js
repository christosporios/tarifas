// Number plates: what they say, and that the number survives its journey in the paint.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CABS, KNOWN } from '../game/wire.js';
import { ABOVE, CAB, FORCE, LAMPS, MANY, PLATE_GLSL, POLICE, PRIVATE, RESCUE, mount, plate, read, table } from './plates.js';
import { MAKE_OF, MAKES_GLSL } from './makes.js';

test('each sort of car has plates of its own form', () => {
  for (let i = 0; i < 3000; i++) {
    assert.match(read(plate(i * 37, PRIVATE)), /^[IZYXO][ABEZHIKMNOPTYX]{2}-[1-9]\d{3}$/);
    assert.match(read(plate(i, CAB)), /^TA[ABEZH]-[1-9]\d{3}$/);
    assert.match(read(plate(i, POLICE)), /^EA-[1-4][1-9]\d{3}$/);
  }
});
test('of the first 220 cabs no two have the same plate, of all of them some, and in a street hardly any two cars', () => {
  const plates = (n) => new Set(Array.from({ length: n }, (_, i) => read(plate(i + 1, CAB)))).size;
  assert.equal(plates(KNOWN), KNOWN);
  assert.ok(plates(CABS) > CABS * 0.8); // there are 1024 for them, picked by chance: with a list without doubles the cabs would have other plates on a page from before
  assert.ok(new Set(Array.from({ length: 200 }, (_, i) => read(plate(i + 1)))).size > 170);
});
test('no cab has the number by which the shaders know the police', () => {
  assert.ok(CABS < RESCUE && RESCUE < FORCE, `${CABS} cabs`); // with 127 for the police, taxi 127 would have been one of theirs
  const state = (licence) => 1 + 32 * licence; // as traffic.js writes it, and up to 30 more for lamps and so on
  assert.ok(state(CABS) + 30 < LAMPS && LAMPS < state(FORCE) && CABS < ABOVE); // until 30 Dec 2026 the bar of lamps began at 4000, and that was taxi 125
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
test('a list for a shader gives back every number in it, and no shader of a car has an array to look something up in', () => {
  for (const [bits, n] of [[5, 66], [5, 1], [8, 14], [16, 3]]) {
    const list = Array.from({ length: n }, (_, i) => (i * 7919) % 2 ** bits), glsl = table('at', list, bits);
    const [, words, each, wide, mask] = /w = (.*); return int\(w >> uint\(i % (\d+) \* (\d+)\) & (\d+)u\)/.exec(glsl);
    const at = new Function('i', `return ((${words.replace(/u\b/g, '')}) >>> ((i % ${each}) * ${wide})) & ${mask}`);
    assert.deepEqual(list.map((_, i) => at(i)), list);
  }
  for (const glsl of [PLATE_GLSL, MAKE_OF, MAKES_GLSL(40, 1024)]) assert.doesNotMatch(glsl, /\w\[/);
});
