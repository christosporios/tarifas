import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULTS, MOST, Settings } from './settings';

test('there are 20 free licences until an admin says otherwise, and never more than 50', () => {
  assert.deepEqual([DEFAULTS.licences, MOST], [20, 50]);
  assert.deepEqual([12, 20, 50, 51, 0, 'x'].map((licences) => Settings.parse({ licences }).licences), [12, 20, 50, 20, 20, 20]);
});
