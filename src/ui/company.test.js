// What stands on the page «Φίλοι» about a channel of their own.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { says, status } from './company.js';

const text = (html) => html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
test('without the wireless there is a word about it, and nothing at all where the city has no such channels', () => {
  assert.deepEqual([says(undefined), says({ on: true, can: false })], [null, null]);
  assert.match(says({ on: false }), /data-room="air"/);
});
test('one opens a channel or gives a code, and then reads the code and where they speak', () => {
  assert.match(says({ on: true, can: true }), /data-room="make"[^]*name="code"/);
  const at = (is) => says({ on: true, can: true, code: '482913', ...is }).match(/<button[^>]*aria-pressed[^]*?<small>/g).map((b) => [text(b), b.includes('aria-pressed="true"'), b.includes('data-room="go"')]);
  assert.match(text(says({ on: true, can: true, code: '482913', inside: true })), /482 913 Αντιγραφή/);
  assert.deepEqual(at({ inside: true, channel: 4 }), [['Στην παρέα', true, false], ['Στο κανάλι 1', false, true]], 'where they are is marked, and only the other one can be pressed');
  assert.deepEqual(at({ inside: false, channel: 3 }), [['Στην παρέα', false, true], ['Στο κανάλι 3', true, false]]);
});
test('below it stands who is there, or what is wrong', () => {
  assert.deepEqual([{}, { code: '482913' }, { inside: true, ears: 0 }, { inside: true, ears: 1 }, { inside: true, ears: 4 }].map(status), ['', 'Όσο είστε εδώ, δεν ακούτε την παρέα.', 'Δεν έχει μπει κανείς άλλος ακόμα.', 'Σας ακούει ένας.', 'Σας ακούν 4.']);
  assert.match(status({ wrong: 'code' }), /Δεν υπάρχει/), assert.match(status({ wrong: 'wait' }), /δέκα λεπτά/);
});
