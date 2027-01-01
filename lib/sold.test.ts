import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { crowd, passes, players, sessions, towns } = await import('../db/schema'), { hourly } = await import('./sold');
before(async () => void (await fresh()));

test('hour by hour: the queues of all cities together, everybody who played once, and what was sold for every hundred of them', async () => {
  const d = await db(), H = 3600e3, hour = Math.floor(Date.now() / H) * H, at = (h: number, m = 0) => new Date(hour + h * H + m * 60e3), id = (n: number) => `0000000${n}-0000-4000-8000-000000000000`;
  await d.insert(players).values([1, 2].map((n) => ({ id: id(n) })));
  await d.insert(sessions).values([{ playerId: id(1), city: 'athens', startedAt: at(-3, 50), seenAt: at(-2, 10) }, { playerId: id(1), city: 'patra', startedAt: at(-2, 20), seenAt: at(-2, 30) }, { playerId: id(2), city: 'patra', startedAt: at(-2, 5), seenAt: at(-2, 9) }]);
  await d.insert(crowd).values([10, 20].map((waiting, i) => ({ at: at(-2, i), free: 1, paid: 0, waiting })));
  await d.insert(towns).values([4, 6].map((waiting, i) => ({ town: 'patra', at: at(-2, i), free: 1, paid: 0, waiting, far: [] })));
  const paid = (n: number, more = {}) => ({ id: `p${n}`, kind: 'paid', cents: 499, createdAt: at(-2, n), ...more });
  await d.insert(passes).values([paid(1), paid(2, { refundedAt: at(-1) }), paid(3, { kind: 'gift' })]);
  const all = await hourly(1), of = (h: number) => all.find((r) => r.at === +at(h));
  assert.equal(all.length, 24);
  assert.deepEqual(of(-2), { at: +at(-2), queue: 20, players: 2, sold: 1, each: 50 });
  assert.deepEqual(of(-3), { at: +at(-3), queue: null, players: 1, sold: 0, each: 0 });
  assert.deepEqual(of(-5), { at: +at(-5), queue: null, players: 0, sold: 0, each: null });
  assert.equal((await hourly(7)).length, 168);
});
