import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { crowd, players, sessions, towns } = await import('../db/schema'), { byHour } = await import('./byhour');
before(async () => void (await fresh()));

test('whoever plays past the hour counts in both, everybody once, and each city by itself', async () => {
  const d = await db(), H = 3600e3, hour = Math.floor(Date.now() / H) * H, at = (h: number, m = 0) => new Date(hour + h * H + m * 60e3), id = (n: number) => `0000000${n}-0000-4000-8000-000000000000`;
  await d.insert(players).values([1, 2].map((n) => ({ id: id(n) })));
  await d.insert(sessions).values([
    { playerId: id(1), city: 'athens', startedAt: at(-3, 50), seenAt: at(-2, 10) }, { playerId: id(1), city: 'athens', startedAt: at(-2, 20), seenAt: at(-2, 30) },
    { playerId: id(2), city: 'athens', startedAt: at(-2, 5), seenAt: at(-2, 9) }, { playerId: id(2), city: 'patra', startedAt: at(-2, 20), seenAt: at(-2, 30) }, { playerId: id(2), city: 'patra', startedAt: at(-90), seenAt: at(-89) },
  ]);
  await d.insert(crowd).values([[1, 0], [4, 6]].map(([free, waiting], i) => ({ at: at(-2, i), free, paid: 1, waiting })));
  await d.insert(towns).values({ town: 'patra', at: at(-1), free: 0, paid: 0, waiting: 0, far: [] });
  const all = await byHour(1), as = (r: (typeof all)[number]) => [r.city, r.players, r.driving, r.usual, r.waiting, r.queue];
  assert.deepEqual(all.map(as), [['athens', 1, null, null, null, null], ['athens', 2, 5, 3.5, 6, 3], ['patra', 1, null, null, null, null]]);
  assert.ok(/^\d{4}-\d\d-\d\d \d\d:00$/.test(all[0].at) && all[0].at < all[1].at && all[1].at === all[2].at);
  assert.deepEqual((await byHour(1, 'patra')).map(as), [all.map(as)[2]]);
  assert.equal((await byHour(7)).length, 5);
});
