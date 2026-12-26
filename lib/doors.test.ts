import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leads } from './doors';

test('the start page leads back to a city for pass holders only who has a pass, or brings one', async () => {
  const yes = async () => ({ until: 1 }), no = async () => null, silent = async () => { throw new Error('the database is silent'); };
  assert.deepEqual(await Promise.all([leads('pass', {}, yes), leads('pass', {}, no), leads('pass', {}, silent)]), [true, false, false]);
  assert.deepEqual(await Promise.all([leads('pass', { pay: 'cs_1' }, no), leads('pass', { code: 'AB12-CD34' }, no)]), [true, true]);
  assert.deepEqual(await Promise.all([leads('all', {}, no), leads('off', {}, no)]), [true, true]); // off: only the admin gets this far
});
