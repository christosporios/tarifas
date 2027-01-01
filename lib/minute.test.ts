import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

test('the same question is asked once in a minute, and one that failed is asked again', async () => {
  delete process.env.LOCAL_DB;
  const { kept } = await import('./minute');
  let asked = 0, fails = false;
  const ask = kept(async (days: number) => { asked++; await null; if (fails) throw new Error('no'); return days; });
  assert.deepEqual([await Promise.all([ask(7), ask(7), ask(1)]), await ask(7), asked], [[7, 7, 1], 7, 2]);
  const later = Date.now() + 61_000;
  mock.method(Date, 'now', () => later);
  fails = true;
  await assert.rejects(ask(7));
  fails = false;
  assert.deepEqual([await ask(7), asked], [7, 4]);
  let long = 0;
  const rarely = kept(async () => ++long, 10);
  await rarely();
  mock.method(Date, 'now', () => later + 9 * 60_000);
  assert.equal(await rarely(), 1);
  mock.method(Date, 'now', () => later + 11 * 60_000);
  assert.equal(await rarely(), 2, 'what is very much work, for longer');
});
