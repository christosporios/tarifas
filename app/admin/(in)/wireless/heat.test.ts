// The colour of a channel on the board of the wireless: how it goes from yellow to red and back, and which strikes give it one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { heat, recent, redness } from './heat';

const NOW = 1e12, min = (m: number) => NOW - m * 60e3, ago = (...mins: number[]) => redness(heat(mins.map(min), NOW));

test('yellow without a strike, red with three, and it goes back within five minutes', () => {
  assert.deepEqual([ago(), ago(0, 0, 0), ago(0, 0, 0, 0, 0), ago(5), ago(60)], [0, 1, 1, 0, 0]);
  assert.ok(ago() < ago(0) && ago(0) < ago(0, 0) && ago(0, 0) < 1, 'more are redder');
  assert.ok(ago(0, 1) > ago(1, 2), 'newer ones count for more');
  assert.equal(ago(-1), ago(0), 'a clock that is a little behind makes nothing redder');
});

test('those of the last minutes that count, each on its own channel', () => {
  const s = (city: string, channel: number, m: number, counts = true) => ({ city, channel, at: min(m), counts });
  assert.deepEqual(recent([s('athens', 1, 1), s('athens', 1, 4), s('patra', 2, 2), s('athens', 1, 6), s('athens', 2, 1, false)], NOW), { 'athens 1': [min(1), min(4)], 'patra 2': [min(2)] });
});
