// The wishes of the first days of a year: when, by whom, and not twice the same.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BYES, HELLOS, KNOWS, WISHES, newYear, wish } from './wishes.js';

test('from the turn of the year to the end of 6 January in Athens, and then no more', () => {
  const at = (s) => newYear(Date.parse(s + '+02:00'));
  assert.deepEqual(['2026-12-31T23:59:59', '2027-01-01T00:00:00', '2027-01-06T23:59:59', '2027-01-07T00:00:00'].map(at), [false, true, true, false]);
  assert.equal(newYear(undefined), false);
});
test('most of them wish, only what can be heard, and as they leave not what they said as they got in', () => {
  const n = Array.from({ length: 4000 }, () => wish(HELLOS, () => true)).filter(Boolean).length;
  assert.ok(n > 3200 && n < 3600, `${n}`);
  assert.equal(wish(HELLOS, () => false, '', () => 0), null);
  for (const [hello] of HELLOS) for (const set of Object.values(BYES)) for (const r of [/χρόνια πολλά/i, /καλή χρονιά/i]) if (r.test(hello)) for (let i = 0; i < 20; i++) assert.ok(!r.test(wish(set, () => true, hello, () => (i % 2 ? 0.8 : 0))[0]), hello);
});
test('a driver who wishes them a good year is understood', () => {
  for (const s of ['Καλή χρονιά!', 'Χρόνια πολλά κι από μένα', 'Happy new year, my friend']) assert.ok(WISHES.test(s), s);
  assert.ok(!WISHES.test('Χρόνια τώρα το λέω.'));
  assert.ok(KNOWS.length < 300);
});
