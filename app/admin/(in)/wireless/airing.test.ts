// Which cities the pages of the wireless call.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Id } from '@/lib/city';
import { airing } from './airing';

test('a city that is not open yet and has no server is not called, or the panel would be connecting for ever', async () => {
  const asked: Id[] = [], heard = (open: Id[], run: Id[]) => airing(['athens', 'patra', 'larissa'], async (id) => open.includes(id), async (id) => (asked.push(id), run.includes(id)));
  assert.deepEqual(await heard(['athens', 'patra'], ['athens', 'patra']), ['athens', 'patra']);
  assert.deepEqual(asked, ['larissa'], 'only one that is not open is asked');
  assert.deepEqual(await heard(['athens', 'patra'], ['athens', 'patra', 'larissa']), ['athens', 'patra', 'larissa'], 'an admin tries it before it opens');
  assert.deepEqual(await heard(['athens', 'patra'], ['athens']), ['athens', 'patra'], 'an open one that is silent stays, and says so');
});
