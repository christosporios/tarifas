import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spent } from './spent';

test('whoever has used up a pass is told how many answers it had', () => {
  const day = '2026-12-31', week = { id: 'a', day, free: false, hours: 168 }, month = { id: 'b', day, free: false, hours: 720 }, given = { id: 'c', day, free: true };
  assert.deepEqual([[week], [month], [week, month]].map((pots) => spent({ pots })), [3000, 5000, 5000]);
  assert.equal(spent({ pots: [given] }), 'today', 'it has more tomorrow');
  assert.equal(spent({ pots: [week, given] }), 'today');
  assert.ok((spent({ pots: [{ ...given, once: true }] }) as number) > 0, 'one that friends have brought is over for good');
});
