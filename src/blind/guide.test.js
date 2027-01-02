// What is said, and when: one thing after the other, and nothing but the next junction while they speak themselves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Voice } from './guide.js';

const box = () => ({ appendChild: (e) => e, querySelector: () => ({}) });
globalThis.document = { createElement: () => ({ setAttribute() {} }) };
const heard = (t) => { const v = new Voice(box()), all = [], now = performance.now; let ms = 0; performance.now = () => ms; t.after(() => (performance.now = now)); const speak = v.speak.bind(v); v.speak = (text, ...more) => (all.push(text), speak(text, ...more)); return { v, all, go: (s) => ((ms += s * 1000), v.next()) }; };

test('one thing after the other, and a press cuts in', (t) => {
  const { v, all, go } = heard(t);
  v.say('Πελάτης μπροστά.'), v.say('Κόκκινο.');
  assert.deepEqual(all, ['Πελάτης μπροστά.']);
  go(3), assert.deepEqual(all, ['Πελάτης μπροστά.', 'Κόκκινο.']);
  v.say('Φρένο.', true), assert.equal(all.at(-1), 'Φρένο.');
});
test('while they speak only the junction is said, and what has grown old is not said at all', (t) => {
  const { v, all, go } = heard(t);
  let speaks = true;
  v.waits = () => speaks;
  v.say('Πράσινο.'), v.say('Σε 60 μέτρα: αριστερά, δεξιά.', false, true);
  assert.deepEqual(all, ['Σε 60 μέτρα: αριστερά, δεξιά.']);
  go(20), (speaks = false), go(1);
  assert.deepEqual(all, ['Σε 60 μέτρα: αριστερά, δεξιά.']);
});
