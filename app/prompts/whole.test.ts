import assert from 'node:assert/strict';
import { test } from 'node:test';
import { whole } from './whole';

const nap = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

test('a first answer that takes longer than three seconds is still given whole, to everybody, and is asked for once', async () => {
  let asked = 0;
  const words = whole('test', async () => (asked++, await nap(3300), ['all']), 60_000);
  assert.deepEqual(await Promise.all([words(), words(), nap(500).then(words)]), [['all'], ['all'], ['all']]);
  assert.deepEqual([await words(), asked], [['all'], 1]);
});

test('when the database is silent nobody waits for ever', async () => {
  const from = Date.now(), words = whole('test', () => new Promise<string[]>(() => {}), 60_000, 100);
  assert.equal(await words(), null);
  assert.ok(Date.now() - from < 2000);
});

test('what failed is asked again at once, and an old answer is better than none', async () => {
  let n = 0;
  const words = whole('test', async () => { if (++n % 2) throw new Error('gone'); return n; }, 0);
  assert.equal(await words(), null);
  assert.equal(await words(), 2);
  await nap(5);
  assert.equal(await words(), 2);
});
