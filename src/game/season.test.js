// What is on in Athens follows from the city's clock: the right day, whatever the visitor's computer thinks.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hourAt } from './clock.js';
import { nextTalk } from './chat.js';
import { aloft, bare, carol, christmas, dayAt, decked, hot, LIFE, midnight, shells, SHOW, until } from './season.js';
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
  span((t) => carol(t) === 'birth', '2026-12-24T00:00:00', '2026-12-31T00:00:00');
  span((t) => carol(t) === 'year', '2026-12-31T00:00:00', '2027-01-02T00:00:00');
  span((t) => carol(t) === 'light', '2027-01-05T00:00:00', '2027-01-07T00:00:00');
  for (const d of ['2027-01-02', '2027-01-04', '2026-12-23', '2027-07-31']) assert.equal(carol(at(d + 'T12:00:00')), null, d);
});
test('nobody complains about the heat at Christmas', () => {
  const says = (day) => Array.from({ length: 400 }, () => nextTalk({ hour: 13, rain: 0, speed: 0, stopped: 0, hot: hot(at(day + 'T12:00:00')), near: () => 1e9 }, []).id);
  assert.ok(!says('2026-12-25').includes('heat') && says('2027-07-25').includes('heat'));
});
test('the year turns when a real hour begins, and by then it is afternoon in the city', () => {
  const m = at('2027-01-01T00:00:00');
  assert.equal(midnight(at('2026-12-24T10:00:00')), m), assert.equal(midnight(m + 5e3), m), assert.equal(midnight(at('2027-01-06T23:00:00')), m);
  assert.equal(until(m - 10e3), 10);
  assert.equal(hourAt(m), 17);
});
test('a first salvo at midnight, and the show in the first night of the city after it', () => {
  const m = at('2027-01-01T00:00:00'), [[a0, a1], [b0, b1]] = SHOW, burst = (s) => s.at + s.up;
  assert.equal(a0, 0);
  assert.ok(hourAt(m + b0 * 1000) > 20 && hourAt(m + b1 * 1000 - 1) > 23.9 && b1 < 1200, 'dark, and the same night');
  assert.equal(SHELLS.filter((s) => Math.abs(burst(s)) < 1e-6).length, 6, 'six burst on the stroke');
  for (const s of SHELLS) assert.ok((burst(s) >= -1e-6 && burst(s) + LIFE < a1 + 4) || (s.at >= b0 && burst(s) < b1), 'at ' + s.at);
  for (const k of [0, 1]) assert.ok(SHELLS.filter((s) => s.hill === k).length > 60, 'both hills');
});
test('never more in the air than can be drawn, and nothing at any other time', () => {
  let most = 0;
  for (let t = -20; t < 400; t += 0.1) most = Math.max(most, aloft(SHELLS, t).length);
  assert.ok(most > 12 && most <= 32, most + ' at once');
  for (const t of [-60, 80, 400, 5000, -5000]) assert.equal(aloft(SHELLS, t).length, 0);
});
