import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leads, silent } from './doors';
import { least } from '../app/admin/(in)/say';

test('the start page leads back to a city for pass holders only who has a pass, or brings one', async () => {
  const yes = async () => ({ until: 1 }), no = async () => null, silent = async () => { throw new Error('the database is silent'); };
  assert.deepEqual(await Promise.all([leads('pass', {}, yes), leads('pass', {}, no), leads('pass', {}, silent)]), [true, false, false]);
  assert.deepEqual(await Promise.all([leads('pass', { pay: 'cs_1' }, no), leads('pass', { code: 'AB12-CD34' }, no)]), [true, true]);
  assert.deepEqual(await Promise.all([leads('all', {}, no), leads('off', {}, no)]), [true, true]); // off: only the admin gets this far
});
test('a city that is slow to answer is missing from the sum, and the sum says so', () => {
  const list = [{ id: 'athens', doors: 'all' as const, now: null }, { id: 'volos', doors: 'all' as const, now: { free: 163 } }, { id: 'new', doors: 'off' as const, now: null }];
  assert.deepEqual(silent(list).map((t) => t.id), ['athens'], 'one that is closed has nobody to miss');
  assert.deepEqual([least(1706, 0, 8), least(163, 7, 8), least(0, 8, 8)], ['1.706', '163+', '–']);
});
