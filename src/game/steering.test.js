import assert from 'node:assert/strict';
import test from 'node:test';

const kept = {}, at = async (n) => (await import(`./steering.js?${n}`)).steering;
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)) };

test('how softly it steers is kept, and nobody starts with anything but the usual', async () => {
  const first = await at(1);
  assert.equal(first.soft, 0);
  first.soft = 2;
  assert.deepEqual([kept['tarifas-steering'], (await at(2)).soft], ['2', 2]);
  for (const [n, [text, is]] of [['7', 2], ['-1', 0], ['x', 0]].entries()) (kept['tarifas-steering'] = text), assert.equal((await at(3 + n)).soft, is, text);
});
