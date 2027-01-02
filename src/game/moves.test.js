import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Moves } from './moves.js';

test('a button to another browser has its code before it is pressed, and says so when that is over', async (c) => {
  let now = 0, asked = 0;
  c.mock.timers.enable({ apis: ['setTimeout'] });
  c.mock.method(performance, 'now', () => now);
  const m = new Moves({ safe: async () => true }, async () => (asked++, { is: 'ok', code: 'K7M-2PX', left: 600e3 })), told = [];
  assert.equal(m.code, '');
  await Promise.all([m.early((on) => told.push(on)), m.early((on) => told.push(on))]);
  assert.deepEqual([m.code, told, asked], ['K7M2PX', [true, true], 1]);
  now = 540e3, c.mock.timers.tick(540e3);
  assert.deepEqual([m.code, told], ['', [true, true, false, false]]);
});
test('whoever has nothing to take along, or cannot, keeps the way with the pass alone', async () => {
  for (const is of ['none', 'wait', 'failed']) {
    const m = new Moves({ safe: async () => is !== 'failed' }, async () => ({ is }));
    await m.early(() => assert.fail('there is no code'));
    assert.equal(m.code, '');
  }
});
test('the code of a pass asks for more wherever our server has all that is here', async () => {
  const sent = [], send = async (data) => (sent.push(data), { is: 'ok', code: 'K7M-2PX' });
  const says = async (empty, safe) => (await new Moves({ empty: () => empty, safe: async () => safe }, send).behind('AEHK-3479')).is;
  assert.deepEqual([await says(false, false), sent.length], ['none', 0], 'it could not say what would go');
  assert.deepEqual([await says(false, true), await says(true, false), sent], ['ok', 'ok', [{ pass: 'AEHK-3479' }, { pass: 'AEHK-3479' }]]);
});
