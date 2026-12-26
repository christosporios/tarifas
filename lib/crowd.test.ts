import assert from 'node:assert/strict';
import { before, test } from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { crowd } = await import('../db/schema'), { history, most, stretch } = await import('./crowd');
before(async () => (await import('drizzle-orm/pglite/migrator')).migrate((await db()) as never, { migrationsFolder: 'db/migrations' }));

test('the most at any one moment, not all who passed by', () => {
  // two after each other are never two at a time; the third is there with the second
  assert.deepEqual(most([[0, 4], [4, 9], [8, 12]], 0, 10, 2), [2, 1]);
});
test('who was there before, and who is still there, counts all the way', () => {
  assert.deepEqual(most([[-50, 25], [12, 99]], 0, 10, 4), [1, 2, 2, 1]);
  assert.deepEqual(most([[-50, -10]], 0, 10, 2), [0, 0]);
  assert.deepEqual(most([], 0, 10, 3), [0, 0, 0]);
});
test('who drove and who waited in the fullest minute, next to the most of each', async () => {
  const { start, step, n } = stretch(1), at = (minute: number) => new Date(start + (n - 2) * step + minute * 60_000);
  await (await db()).insert(crowd).values([{ at: at(0), free: 50, paid: 12, waiting: 5 }, { at: at(1), free: 48, paid: 10, waiting: 20 }, { at: at(2), free: 45, paid: 10, waiting: 22 }]);
  const { list } = await history(1);
  assert.deepEqual(list.at(-2), { from: +at(0), to: +at(15), online: 62, waiting: 22, full: { online: 58, waiting: 20, paid: 10 } }); // of those 58, ten with a code
  assert.deepEqual(list[0].full, { online: 0, waiting: 0, paid: 0 });
});
