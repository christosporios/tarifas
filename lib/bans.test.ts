import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' });
const { db, rows } = await import('./db'), { DAYS, around, ban, banned, forget, played, seen, sharing, shut, tidy } = await import('./bans');
const { claim } = await import('./pay'), { give } = await import('./codes'), { held } = await import('./hours'), { settle } = await import('./settings'), { EVER } = await import('./terms');

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
beforeEach(async () => (await settle({ banned: {} }), void (await rows(sql`delete from addresses returning ip`))));
const [A, B, C, D] = ['a', 'b', 'c', 'd'].map((x) => `00000000-0000-4000-8000-00000000000${x}`), DAY = 86400e3;
const ago = (id: string, days: number) => rows(sql`update addresses set last_at = now() - ${days}::int * interval '1 day' where player_id = ${id} returning ip`);
const known = async () => (await rows<{ id: string; ip: string }>(sql`select player_id as id, ip from addresses order by player_id, ip`)).map((r) => `${r.id.at(-1)} ${r.ip}`);

test('a ban ends by itself, or when an admin says so', async () => {
  await ban(A, Date.now() + DAY), await ban(B, EVER);
  assert.deepEqual([(await banned(A)) > 0, await banned(A, Date.now() + 2 * DAY), await banned(B, Date.now() + 9999 * DAY), await banned(C), await banned(null)], [true, 0, EVER, 0, 0]);
  await ban(B, 0);
  assert.equal(await banned(B), 0);
});
test('an address is written down once for each player, of the long ones the half that belongs to a household, and at home there is none', async () => {
  for (const from of ['1.2.3.4', '1.2.3.4', '::ffff:1.2.3.4', '2a02:587:1:2:aaaa::1', '2a02:587:1:2:bbbb::9', '', undefined]) await seen(A, from);
  assert.deepEqual(await known(), ['a 1.2.3.4', 'a 2a02:587:1:2']);
});
test('who else came from there is known, and whether they are kept out', async () => {
  await seen(A, '1.2.3.4'), await seen(A, '5.6.7.8'), await seen(B, '1.2.3.4'), await seen(C, '5.6.7.8'), await seen(D, '9.9.9.9');
  await ago(B, 2), await ban(B, EVER);
  const { addresses, near, of } = await around(A);
  assert.deepEqual([addresses.map((a) => a.ip).sort(), near.map((o) => [o.id, o.banned]), of], [['1.2.3.4', '5.6.7.8'], [[C, false], [B, true]], 2]);
  assert.deepEqual(await around(D), { addresses: [{ ip: '9.9.9.9', last: (await around(D)).addresses[0].last }], near: [], of: 0 });
});
test('how many players stand behind one address', async () => {
  for (let n = 0; n < 5; n++) await seen(A.slice(0, -1) + n, '1.1.1.1');
  await seen(A, '2.2.2.2'), await seen(B, '2.2.2.2'), await seen(C, '3.3.3.3'), await seen(D, '4.4.4.4');
  assert.deepEqual(await sharing(), { addresses: 4, one: 2, few: 1, many: 1, turned: 0 });
});
test('an address is shut to newcomers for 30 days after somebody who is kept out was there, but never one that strangers share', async () => {
  const E = [0, 1, 2, 3, 4].map((n) => A.slice(0, -1) + n), now = Date.now(), days = async () => [...(await shut())].map(([ip, until]) => [ip, Math.round((until - now) / DAY)]).sort();
  await seen(A, '1.1.1.1'), await seen(B, '2.2.2.2'), await seen(C, '3.3.3.3');
  assert.deepEqual(await days(), []); // nobody is kept out
  await ago(A, 10), await ban(A, EVER), await ban(B, now + 2 * DAY);
  assert.deepEqual(await days(), [['1.1.1.1', 20], ['2.2.2.2', 2]]); // and never longer than the ban
  for (const id of E) await rows(sql`insert into players (id) values (${id}) on conflict do nothing returning id`), await seen(id, '2.2.2.2');
  assert.deepEqual([(await days()).length, await played(E[0])], [2, false]); // whoever has only looked in says nothing about the address
  for (const id of E) {
    await rows(sql`insert into sessions (id, player_id) values (${id}, ${id}) returning id`), await rows(sql`insert into rides (id, session_id, player_id, outcome) values (${id}, ${id}, ${id}, 'paid') returning id`);
    assert.equal((await days()).length, id === E[4] ? 1 : 2);
  }
  assert.equal(await played(E[0]), true);
  await ago(A, DAYS + 1), await ban(B, 0);
  assert.deepEqual(await days(), []);
});
test('it is gone after 30 days, but of whoever is kept out only when that ends', async () => {
  for (const id of [A, B, C]) await seen(id, '1.2.3.4');
  await ago(A, DAYS + 1), await ago(B, DAYS + 1), await ago(C, DAYS - 1), await ban(B, Date.now() + DAY);
  await tidy();
  assert.deepEqual(await known(), ['b 1.2.3.4', 'c 1.2.3.4']);
  await tidy(Date.now() + 2 * DAY);
  assert.deepEqual(await known(), ['c 1.2.3.4']);
});
test('whoever has everything about them deleted takes the address along, but not a ban', async () => {
  await seen(A, '1.2.3.4'), await seen(B, '1.2.3.4'), await ban(B, EVER);
  await forget(A), await forget(B);
  assert.deepEqual(await known(), ['b 1.2.3.4']);
});
test('the pass of somebody who is kept out is good for nobody, until they may come in again', async () => {
  const [code] = await give({ kind: 'friend', name: 'x', hours: 24 });
  assert.deepEqual([await claim(code, A), await claim(code, B)], ['ok', 'ok']);
  await ban(B, EVER);
  assert.deepEqual([await claim(code, C), !!(await held(C)), !!(await held(B)), await claim(code, B)], ['over', false, true, 'ok']);
  await ban(B, 0);
  assert.deepEqual([await claim(code, C), !!(await held(C))], ['ok', true]);
});
