// A page within a page: what leads out of it, and how far.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const hears = {}, history = { state: null, pushState: (s) => (history.state = s), back: () => ((history.state = null), hears.popstate()) };
Object.assign(globalThis, { history, addEventListener: (n, f) => (hears[n] = f), matchMedia: () => ({ matches: false }), document: { createElement: () => ({ remove() {} }) } });
const { Sheets } = await import('./sheet.js');

/** One is open, and in it a page further on. */
function open() {
  const done = [], s = new Sheets({}, {}, () => done.push('shut'));
  Object.assign(s, { e: { animate: () => ({}) }, from: { isConnected: false, focus() {} }, mark: 1, up: () => done.push('up') });
  history.state = { sheet: 1 };
  return { s, done };
}
const later = () => new Promise((ok) => setTimeout(ok, 5));
test('the way back leads to the page before it, and only then out', async () => {
  const { s, done } = open(), esc = { key: 'Escape', preventDefault() {} };
  hears.keydown(esc), s.back(); // Esc is heard twice
  assert.deepEqual(done, ['up']);
  await later();
  hears.keydown(esc);
  assert.deepEqual(done, ['up', 'shut']);
});
test("the browser's own way back does the same, and the page stays in its history", async () => {
  const { done } = open();
  history.back();
  assert.deepEqual([done, history.state], [['up'], { sheet: 1 }]);
  await later();
  history.back();
  assert.deepEqual(done, ['up', 'shut']);
});
test('the picture beside it closes all of it at once', () => {
  const { s, done } = open();
  s.veil.onclick();
  assert.deepEqual(done, ['shut']);
});
