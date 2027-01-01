// What is on in Athens follows from the city's clock: the right day, whatever the visitor's computer thinks.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hourAt } from './clock.js';
import { nextTalk } from './chat.js';
import { aloft, bare, carol, christmas, dayAt, decked, hot, LIFE, midnight, shells, SHOW, until, watched } from './season.js';
import { LOOK } from '#look';

const SHELLS = shells(LOOK.life.rockets);
const at = (s) => Date.parse(s + '+02:00'); // an hour in Athens, in winter

test('the date is the one in Athens', () => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens' });
  for (let t = at('2026-11-20T00:00:00'); t < at('2027-02-01T00:00:00'); t += 3 * 3600e3 + 60e3) {
    const { y, m, d } = dayAt(t);
    assert.equal([y, String(m).padStart(2, '0'), String(d).padStart(2, '0')].join('-'), f.format(t));
  }
});
test('each thing begins and ends at midnight', () => {
  const span = (f, from, to) => {
    assert.ok(!f(at(from) - 1), 'before ' + from), assert.ok(f(at(from)), 'from ' + from);
    assert.ok(f(at(to) - 1), 'until ' + to), assert.ok(!f(at(to)), 'after ' + to);
  };
  span(decked, '2026-12-01T00:00:00', '2027-01-08T00:00:00');
  span(bare, '2026-11-20T00:00:00', '2027-03-16T00:00:00');
  span(christmas, '2026-12-24T00:00:00', '2027-01-07T00:00:00');
});
test('children sing on the three eves, each time its own carol, and on no other day of the year', () => {
  const eves = { '2026-12-24': 'birth', '2026-12-31': 'year', '2027-01-05': 'light', '2027-12-24': 'birth', '2027-12-31': 'year', '2028-01-05': 'light' }, seen = {};
  for (let t = at('2026-12-01T00:00:00'); t < at('2028-02-01T00:00:00'); t += 24 * 3600e3) {
    const all = [t, t + 12 * 3600e3, t + 24 * 3600e3 - 1].map(carol), { y, m, d } = dayAt(t); // from its first moment to its last
    assert.ok(all.every((c) => c === all[0]), new Date(t).toISOString());
    if (all[0]) seen[[y, String(m).padStart(2, '0'), String(d).padStart(2, '0')].join('-')] = all[0];
  }
  assert.deepEqual(seen, eves);
});
test('nobody complains about the heat at Christmas', () => {
  const says = (day) => Array.from({ length: 400 }, () => nextTalk({ hour: 13, rain: 0, speed: 0, stopped: 0, hot: hot(at(day + 'T12:00:00')), near: () => 1e9 }, []).id);
  assert.ok(!says('2026-12-25').includes('heat') && says('2027-07-25').includes('heat'));
});
test('the year turns when a real hour begins, and then it is midnight in the city too', () => {
  const m = at('2027-01-01T00:00:00');
  assert.equal(midnight(at('2026-12-24T10:00:00')), m), assert.equal(midnight(m + 5e3), m), assert.equal(midnight(at('2027-01-06T23:00:00')), m);
  assert.equal(until(m - 10e3), 10);
  assert.equal(hourAt(m), 0);
});
test('for ten minutes on both sides of the turn of the year nobody has to touch anything, and the show ends before that does', () => {
  const m = at('2027-01-01T00:00:00'), end = m + 600e3;
  for (const t of [at('2026-12-27T12:00:00'), m - 600e3 - 1]) assert.equal(watched(t), -Infinity);
  for (const t of [m - 600e3, m, end]) assert.equal(watched(t), t);
  assert.equal(watched(end + 5e3), end);
  assert.ok(end > m + SHOW[1][1] * 1000);
});
test('a first salvo at midnight, and the show in the same night of the city', () => {
  const m = at('2027-01-01T00:00:00'), [[a0, a1], [b0, b1]] = SHOW, burst = (s) => s.at + s.up;
  assert.equal(a0, 0);
  assert.ok(b0 > a1 && hourAt(m + b1 * 1000) < 4, 'over before the first light');
  assert.equal(SHELLS.filter((s) => Math.abs(burst(s)) < 1e-6).length, 6, 'six burst on the stroke');
  for (const s of SHELLS) assert.ok((burst(s) >= -1e-6 && burst(s) + LIFE < a1 + 4) || (s.at >= b0 && burst(s) < b1), 'at ' + s.at);
  for (const k of [0, 1]) assert.ok(SHELLS.filter((s) => s.hill === k).length > 60, 'both hills');
});
test('a city without fireworks has no shells', () => {
  assert.deepEqual(shells([]), []);
});
test('never more in the air than can be drawn, and nothing at any other time', () => {
  let most = 0;
  for (let t = -20; t < 400; t += 0.1) most = Math.max(most, aloft(SHELLS, t).length);
  assert.ok(most > 12 && most <= 32, most + ' at once');
  for (const t of [-60, 80, 400, 5000, -5000]) assert.equal(aloft(SHELLS, t).length, 0);
});
