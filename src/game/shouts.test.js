// Who has to jump out of the way of the cab: many different words, never the same twice in a row, and not from everybody.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIRST, GREEK, SAID_BY, SAID_IN_ENGLISH, Shouts, fitting } from './shouts.js';

const anna = { voice: 'anna', old: false, mode: 'walk' }, london = { cast: { anna: 'sloane' } };

test('there is a lot to shout, each line once', () => {
  const all = SAID_BY.map((l) => l[0]);
  assert.ok(all.length > 40 && SAID_IN_ENGLISH.length >= 8);
  assert.equal(new Set([...all, ...SAID_IN_ENGLISH]).size, all.length + SAID_IN_ENGLISH.length);
  assert.ok(SAID_IN_ENGLISH.every((l) => /^[\x20-\x7e]+$/.test(l)) && all.every((l) => !/[a-z]/i.test(l)));
});
test('it fits who they are and where they stand', () => {
  const has = (who, l) => fitting(who).includes(l);
  assert.ok(has({ mode: 'walk' }, GREEK.walk[0]) && !has({ mode: 'cross' }, GREEK.walk[0]) && !has({}, GREEK.walk[0]) && has({ mode: 'cross' }, GREEK.cross[0]));
  assert.ok(has({ old: true }, GREEK.old[0]) && !has({ old: true }, GREEK.young[0]) && !has({}, GREEK.old[0]));
  assert.ok(has({ again: true }, GREEK.again[0]) && !has({}, GREEK.again[0]));
  assert.ok(fitting({ english: true, mode: 'walk', again: true }).every((l) => SAID_IN_ENGLISH.includes(l)));
});
test('of a group only one shouts, and the next not at once', () => {
  const s = new Shouts(), yes = () => 0.5;
  assert.ok(s.next(anna, 100, undefined, yes));
  for (const t of [100, 100.1, 103, 106.9]) assert.equal(s.next(anna, t, undefined, yes), null);
  assert.ok(s.next(anna, 107.1, undefined, yes));
  assert.equal(s.next(anna, 115, undefined, () => 0.99), null, 'now and then they only jump');
  assert.ok(s.next(anna, 140, undefined, () => 0.99), 'but not for long');
});
test('never the same twice in a row, and not again for many', () => {
  const s = new Shouts(), said = [];
  for (let k = 0; k < 300; k++) {
    const [l, who] = s.next({ ...anna, mode: k % 3 ? 'walk' : 'cross' }, k * 40);
    assert.equal(who, 'anna');
    assert.ok(!said.slice(-15).includes(l), l);
    said.push(l);
  }
  assert.ok(new Set(said).size > 30);
});
test('only what is recorded, and silence rather than the one old line again and again', () => {
  const s = new Shouts(), can = (l) => l === FIRST;
  assert.deepEqual(s.next(anna, 0, can), [FIRST, 'anna']);
  assert.equal(s.next(anna, 60, can), null);
  assert.equal(new Shouts().next(anna, 0, () => false), null);
});
test('where most people speak English they shout in it, with a voice of that city', () => {
  const s = new Shouts(london);
  for (let k = 0; k < 20; k++) { const [l, who] = s.next(anna, k * 40, undefined, () => 0.5); assert.ok(SAID_IN_ENGLISH.includes(l) && who === 'sloane'); }
  assert.equal(new Shouts(london).next(anna, 0, undefined, () => 0.99)[1], 'anna', 'and now and then a Greek');
});
