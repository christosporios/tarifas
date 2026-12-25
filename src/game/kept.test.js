import test from 'node:test';
import assert from 'node:assert/strict';
import { kept } from './kept.js';

test('whoever has played in the first city finds what the browser kept, and the next cities have names of their own', () => {
  assert.equal(kept('tarifas-last'), 'tarifas-last');
  assert.equal(kept('tarifas-last', 'thessaloniki'), 'tarifas-last-thessaloniki');
});
