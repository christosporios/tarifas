import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brings, choices } from './pick.js';

const week = { hours: 168, cents: 490 }, month = { hours: 720, cents: 890 }, fine = { hours: 720, cents: 990, name: 'Ταρίφας Excellence' };
test('the dearest stands first and is chosen, unless there is a price that is only for them', () => {
  const { list, first } = choices({ passes: [week, month], fine });
  assert.deepEqual([list.map((p) => p.cents), first.fine], [[990, 890, 490], true]);
  assert.equal(choices({ passes: [week, month] }).first, month, 'the finer one is not for sale');
  const deal = { ...month, cents: 690, was: 890 };
  assert.equal(choices({ passes: [week, deal], fine }).first, deal);
  assert.deepEqual(choices({}).list, []);
});
test('who talks to the passengers already is not told that a pass brings it', () => {
  const list = [{ hours: 720, fine: true }, { hours: 720 }, { hours: 168 }];
  assert.equal(brings(true, list).length, 4);
  assert.deepEqual(brings(false, list), brings(true, list).slice(0, 1));
  assert.equal(brings(true, list)[2], 'Ως 3.000 απαντήσεις στις 7 μέρες, 5.000 στις 30 μέρες');
  assert.deepEqual([brings(true, list.slice(0, 2))[2], brings(true, list.slice(2))[2]], ['Ως 5.000 απαντήσεις', 'Ως 3.000 απαντήσεις']);
});
