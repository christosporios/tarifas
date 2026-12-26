import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Clock, dayAt, hourAt, minutesOf, momentOf, nightAt } from './clock.js';

const TURN = Date.UTC(2026, 11, 27, 4, 11, 40), before = (ms) => ms / 50_000 + 17, passed = (ms) => dayAt(ms) * 24 + hourAt(ms), near = (a, b, d = 1e-6) => Math.abs(a - b) < d;

test('a day took twenty minutes, and takes forty since the morning of 27 December', () => {
  for (const ms of [Date.UTC(2026, 11, 23, 9, 31), TURN - 1]) assert.ok(minutesOf(ms) === 20 && near(passed(ms), before(ms)));
  for (const ms of [TURN, Date.UTC(2027, 5, 3, 9, 31)]) assert.ok(minutesOf(ms) === 40 && near(hourAt(ms), hourAt(ms + 40 * 60_000)) && dayAt(ms + 40 * 60_000) === dayAt(ms) + 1);
});
test('when it changed it was seven in the morning, and nobody\'s clock jumped', () => {
  assert.equal(hourAt(TURN), 7);
  assert.equal(dayAt(TURN), dayAt(TURN - 1000));
  let was = passed(TURN - 60_000);
  for (let ms = TURN - 59_900; ms < TURN + 60_000; ms += 100) { const is = passed(ms), step = (is - was) * 3600; assert.ok(step > 3.59 && step < 7.21, `${step} seconds of the city in a tenth of one`); was = is; }
});
test('midnight whenever an even hour begins, the turn of the year included', () => {
  for (const h of [6, 8, 22, 24 * 9]) assert.equal(hourAt(Date.UTC(2026, 11, 27, h)), 0);
});
test('the moment of an hour is the moment at which it is that hour', () => {
  for (const ms of [Date.UTC(2026, 11, 20), TURN, Date.UTC(2027, 2, 1)]) for (let day = dayAt(ms) - 2; day < dayAt(ms) + 3; day++) for (const h of [0, 7.3, 12, 19.99, 20, 20.01, 23.9]) {
    assert.ok(near(passed(momentOf(day, h)), day * 24 + h));
    assert.ok(near(momentOf(day, h + 24), momentOf(day + 1, h), 0.01));
  }
});
test('a night goes on until midday', () => {
  for (const day of [300, dayAt(TURN), dayAt(TURN) + 9]) {
    for (const h of [12.1, 20, 23.9, 24.1, 35.9]) assert.equal(nightAt(momentOf(day, h)), day, `${h}`);
    assert.equal(nightAt(momentOf(day, 36.1)), day + 1);
  }
});
test('a test can set the hour, also across the change', () => {
  const c = new Clock(() => 0, TURN - 30_000);
  assert.equal(c.moment, TURN - 30_000);
  for (const h of [3, 12, 22]) (c.hour = h), assert.ok(near(c.hour, h) && near(hourAt(c.moment), h), `${c.hour}, ${hourAt(c.moment)}`);
});
