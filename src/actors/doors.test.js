// The ten places for what stands on cabs that are somebody's own: each text has one, a crowd does not repaint them all the time, and the garage takes only one.
import assert from 'node:assert/strict';
import { test } from 'node:test';

let painted = 0;
const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 30 }) : k === 'fillText' ? () => painted++ : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen }) };
const { own, OWN, placeOf, PLACES } = await import('./doors.js'), { MANY } = await import('./plates.js');
const deed = (i, text = 'Μαρία') => ({ plate: `TAE-${1000 + i}`, text });

test('its number is none of an ordinary plate', () => assert.equal(own(4), OWN * MANY + 4));
test('the garage has one place, whatever is typed', () => {
  const at = placeOf(deed(0, 'α'), Infinity);
  for (let i = 0; i < 30; i++) assert.equal(placeOf(deed(0, 'α'.repeat(i % 9)), Infinity), at);
});
test('the same cab keeps its place, and is painted once', () => {
  const at = placeOf(deed(1), 1), was = painted;
  for (let now = 2; now < 9; now++) assert.equal(placeOf(deed(1), now), at);
  assert.equal(painted, was);
});
test('where all are taken nobody loses theirs, until they have been out of sight for a while', () => {
  const all = Array.from({ length: PLACES - 1 }, (_, i) => placeOf(deed(100 + i), 1000)); // one is the garage's
  assert.equal(new Set(all).size, PLACES - 1);
  assert.equal(placeOf(deed(200), 1000), -1), assert.equal(placeOf(deed(200), 1010), -1);
  assert.equal(placeOf(deed(100), 1040), all[0]);
  assert.ok(all.slice(1).includes(placeOf(deed(200), 1040)));
});
