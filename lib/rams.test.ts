import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' });
const { rows } = await import('./db'), { forget, park, rammings, secs, tidy, times, unpark } = await import('./rams'), { settle, settled } = await import('./settings'), { seen, shut } = await import('./bans');

before(async () => void (await fresh()));
beforeEach(async () => (await settle({ parked: {}, banned: {} }), void (await rows(sql`delete from rammings returning id`)), void (await rows(sql`delete from addresses returning ip`))));
const [A, B] = ['a', 'b'].map((x) => `00000000-0000-4000-8000-00000000000${x}`), MIN = 60e3;
const did = (id: string, mild = false) => park({ id, licence: 7, kind: 'same', hits: [{ at: Date.now(), licence: 9, why: 'behind', force: 7 }], mild }, 'patra');
const mins = async (id: string) => Math.round((((await settled()).parked[id] || 0) - Date.now()) / MIN);
const older = (days: number) => rows(sql`update rammings set at = at - ${days}::int * interval '1 day' returning id`);

test('ten minutes, then an hour, then a day, and after a week from the start', async () => {
  const got: number[][] = [];
  for (let i = 0; i < 4; i++) got.push([await did(A), await mins(A)]);
  assert.deepEqual(got, [[1, 10], [2, 60], [3, 1440], [4, 1440]]);
  assert.deepEqual([(await times()).get(A), (await times()).get(B), secs(1), secs(2), secs(99)], [4, undefined, 600, 3600, 86400]);
  await older(8);
  assert.deepEqual([await did(A), await mins(A), await did(B)], [1, 10, 1]);
});
test('what is only watched is written down and nothing else, and does not count later', async () => {
  assert.equal(await did(A, true), 0);
  const [r] = await rammings();
  assert.deepEqual([r.player, r.city, r.licence, r.until, r.counts, r.hits[0].licence, (await settled()).parked, (await times()).size], [A, 'patra', 7, null, false, 9, {}, 0]);
  assert.equal(await did(A), 1);
});
test('an admin takes one back: they drive at once, and it is as if it had not been', async () => {
  await did(A);
  const [r] = await rammings(A);
  assert.deepEqual([await unpark(r.id), (await settled()).parked, await unpark(r.id), (await rammings(A))[0].counts], [true, {}, false, false]);
  assert.equal(await did(A), 1);
});
test('no new player comes from the same address until it is over', async () => {
  await seen(A, '1.1.1.1'), await seen(B, '2.2.2.2'), await did(A);
  const now = Date.now();
  assert.deepEqual([...(await shut())].map(([ip, until]) => [ip, Math.round((until - now) / MIN)]), [['1.1.1.1', 10]]);
});
test('it goes by itself, and with everything else of a player, but not while they are out', async () => {
  await did(A), await did(B);
  await forget(A);
  assert.equal((await rammings(A)).length, 1);
  await forget(A, Date.now() + 11 * MIN);
  assert.deepEqual([(await rammings(A)).length, (await rammings(B)).length], [0, 1]);
  await older(31), await tidy();
  assert.equal((await rammings()).length, 0);
});
