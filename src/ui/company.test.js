// What stands on the page «Φίλοι» about a channel of their own.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { says, status } from './company.js';

const text = (html) => html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
test('without the wireless there is a word about it, and nothing at all where the city has no such channels', () => {
  assert.deepEqual([says(undefined), says({ on: true, can: false })], [null, null]);
  assert.match(text(says({ on: false })), /ανοίξτε πρώτα τον ασύρματο/);
});
test('one opens a channel or gives a code, and then reads the code and the way out', () => {
  assert.match(says({ on: true, can: true }), /data-room="make"[^]*name="code"/);
  assert.match(text(says({ on: true, can: true, code: '482913', inside: true })), /482 913 Στο κανάλι 1 Έξοδος$/);
  assert.match(text(says({ on: true, can: true, code: '482913' })), /482 913 Στην παρέα Έξοδος$/);
});
test('below it stands who is there, or what is wrong', () => {
  assert.deepEqual([{}, { inside: true, ears: 0 }, { inside: true, ears: 1 }, { inside: true, ears: 4 }].map(status), ['', 'Δεν έχει μπει κανείς άλλος ακόμα.', 'Σας ακούει ένας.', 'Σας ακούν 4.']);
  assert.match(status({ wrong: 'code' }), /Δεν υπάρχει/), assert.match(status({ wrong: 'wait' }), /δέκα λεπτά/);
});
