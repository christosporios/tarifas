import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULTS, LAST, MOST, Settings } from './settings';

test('everybody who drives may speak on the wireless until an admin says otherwise, in each city by itself', () => {
  assert.deepEqual([DEFAULTS.speak, ...['open', 'paid', 'closed', 'x', null].map((speak) => Settings.parse({ speak }).speak)], ['open', 'open', 'paid', 'closed', 'open', 'open']);
});
test('there are 20 licences until an admin says otherwise, and never more than 1000, so that there are numbers left for those with a pass', () => {
  assert.deepEqual([DEFAULTS.licences, MOST, LAST], [20, 1000, 1100]);
  assert.deepEqual([12, 20, 1000, 1001, 0, 'x'].map((licences) => Settings.parse({ licences }).licences), [12, 20, 1000, 20, 20, 20]);
});
