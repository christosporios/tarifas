// How many strikes there were, by day and by hour, before and after the strikes themselves are deleted. With a database in memory.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { db, rows } = await import('./db'), { prune } = await import('./moderate'), { given } = await import('./strikes'), { sql } = await import('drizzle-orm');

const [A, B] = 'ab'.split('').map((c) => `00000000-0000-4000-8000-00000000000${c}`);
before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
  await rows(sql`insert into players (id) values (${A}), (${B}) returning id`);
});
beforeEach(async () => { await rows(sql`delete from talks returning id`), await rows(sql`delete from usage returning n`); });
/** At noon in Athens so many days ago, and some minutes. */
const put = (player: string, days: number, mins: number, strike: string | null, counts = true) => rows(sql`
  insert into talks (player_id, licence, at, secs, text, strike, counts) values (${player}, 7, ((now() at time zone 'Europe/Athens')::date - ${days}::int + interval '12 hours' + make_interval(mins => ${mins})) at time zone 'Europe/Athens', 2, 'words', ${strike}, ${counts}) returning id`);
const seen = async (days = 14) => (await given(days)).days.filter((d) => d.n || d.void).map(({ day: _, ...d }) => d);

test('by day: for what, how many drivers, and those that do not count apart', async () => {
  assert.deepEqual([(await given(14)).since, await seen(), (await given(14)).days.length], [null, [], 14]);
  await put(A, 1, 0, 'attack'), await put(A, 1, 1, 'hate'), await put(A, 1, 2, 'hate', false), await put(B, 1, 3, 'filth'), await put(B, 1, 4, null), await put(B, 3, 0, 'attack');
  assert.deepEqual(await seen(), [{ n: 1, drivers: 1, void: 0, of: { attack: 1, hate: 0, filth: 0, contact: 0 } }, { n: 3, drivers: 2, void: 1, of: { attack: 1, hate: 1, filth: 1, contact: 0 } }]);
  const { since, days } = await given(7);
  assert.deepEqual([since, days.length, days.at(-4)!.n, days.at(-2)!.n], [days.at(-4)!.day, 7, 1, 3], 'the days without any are there too');
});
test('the counts stay when the strikes are deleted, also of a day of which only half is', async () => {
  for (const days of [6, 9]) await put(A, days, 0, 'attack'), await put(A, days, 5, 'hate'), await put(B, days, 6, 'filth'), await put(B, days, 7, 'filth', false);
  // one day of which the week ends in the middle: the first strike of A is just over it, the second one is not
  await rows(sql`insert into talks (player_id, licence, at, secs, strike) values (${A}, 7, now() - interval '7 days 1 second', 2, 'hate'), (${A}, 7, now() - interval '7 days' + interval '1 minute', 2, 'hate') returning id`);
  const was = await given(30), left = async () => (await rows<{ n: number }>(sql`select count(*)::int as n from talks`))[0].n;
  await prune();
  assert.deepEqual([await left(), await given(30)], [5, was]);
  await prune();
  assert.deepEqual([await left(), await given(30)], [5, was], 'and are not added a second time');
  assert.deepEqual((await rows<{ key: string }>(sql`select distinct key from usage order by key`)).map((r) => r.key), ['strikes:attack', 'strikes:drivers', 'strikes:filth', 'strikes:hate', 'strikes:void'], 'nothing in them says who');
});
test('by hour, the last 24', async () => {
  await rows(sql`insert into talks (player_id, licence, at, secs, strike, counts) values (${A}, 7, now(), 2, 'hate', true), (${A}, 7, now(), 2, 'attack', true), (${B}, 7, now(), 2, 'attack', false), (${B}, 7, now() - interval '25 hours', 2, 'attack', true) returning id`);
  const { hours } = await given(7);
  assert.deepEqual([hours.length, hours.at(-1)!.n, hours.at(-1)!.drivers, hours.slice(0, -1).some((h) => h.n)], [24, 2, 1, false]);
});
