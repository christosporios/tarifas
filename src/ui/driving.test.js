// How many drive in each city, at the foot of the menu.
import assert from 'node:assert/strict';
import test from 'node:test';
import { driving } from './driving.js';

test('every city in which somebody drives is there with its number, always in the same order', () => {
  assert.equal(driving({ thessaloniki: 139, athens: 1310 }), 'Αθήνα <b>1.310</b> · Θεσσαλονίκη <b>139</b>');
});
test('a city in which nobody drives, or that we know nothing of, is left out', () => {
  assert.equal(driving({ athens: 0, thessaloniki: 12 }), 'Θεσσαλονίκη <b>12</b>');
  assert.equal(driving({ off: true }), '');
  assert.equal(driving(undefined), '');
});
