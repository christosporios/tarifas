import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hand } from './here/hand.js';

test('words are turned also where the class that draws them has no name of its own, as in our app', async () => {
  const done = [];
  class Pen {
    measureText = () => ({ width: 40 });
    save() {}
    restore() {}
    translate() {}
    scale(x) { done.push(['scale', x]); }
    fillText(text) { done.push(['fillText', text]); }
    strokeText() {}
  }
  const before = hand.of, had = globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas = class { getContext() { return new Pen(); } };
  hand.of = { left: true };
  try {
    await import('./turned.js');
    new OffscreenCanvas(9, 9).getContext('2d').fillText('OXFORD ST', 10, 10);
  } finally { (hand.of = before), (globalThis.OffscreenCanvas = had); }
  assert.deepEqual(done, [['scale', -1], ['fillText', 'OXFORD ST']]);
});
