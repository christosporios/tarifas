import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { sql } = await import('drizzle-orm'), { db, rows } = await import('./db'), { gift, hand, riders, told, untold } = await import('./gift'), { held } = await import('./hours'), { settle } = await import('./settings'), { owned } = await import('./codes');
const { addresses, moves, passes, players, rides, sessions } = await import('../db/schema');
let last = 0;
const id = () => `00000000-0000-4000-8000-${String(++last).padStart(12, '0')}`;
type How = { voice?: string; city?: string; secs?: number; km?: number; outcome?: string; ago?: number };
/** A ride that has just ended, as the page has told of it. */
async function ride(player: string, { voice = 'dimotis', city = 'athens', secs = 240, km = 2, outcome = 'paid', ago = 0 }: How = {}) {
  const d = await db(), r = id();
  const [s] = await d.insert(sessions).values({ playerId: player, seconds: 400, city } as never).returning();
  await d.insert(rides).values({ id: r, sessionId: s.id, playerId: player, voice, outcome, km } as never);
  await rows(sql`update rides set started_at = now() - ${ago + secs}::int * interval '1 second', ended_at = now() - ${ago}::int * interval '1 second' where id = ${r}::uuid`);
  return r;
}
/** Somebody who has driven before. */
async function driver(ip = `9.0.0.${last}`) {
  const who = id(), d = await db();
  await d.insert(players).values({ id: who });
  await d.insert(addresses).values({ playerId: who, ip } as never);
  await ride(who, { voice: 'airbnb', ago: 3600 });
  return who;
}
const of = (who: string) => rows<{ id: string; kind: string; cents: number; hours: number }>(sql`select id, kind, cents, hours from passes where player_id = ${who}::uuid`);

before(async () => {
  await fresh();
});

test('whoever has driven that one gets a pass for two hours, of a kind of its own, once and never again', async () => {
  const who = await driver(), r = await ride(who);
  assert.equal(await gift(who, r), 'made');
  assert.deepEqual((await of(who)).map(({ kind, cents, hours }) => [kind, cents, hours]), [['rider', 0, 2]]);
  assert.ok(await held(who));
  assert.deepEqual([await gift(who, r), await gift(who, await ride(who))], ['had', 'had']);
  await rows(sql`update passes set until = now() - interval '1 hour' where player_id = ${who}::uuid`);
  assert.equal(await gift(who, await ride(who)), 'had');
  assert.equal((await of(who)).length, 1);
});
test('two calls at once make one pass', async () => {
  const who = await driver(), r = await ride(who);
  assert.deepEqual((await Promise.all([gift(who, r), gift(who, r)])).sort(), ['had', 'made']);
  assert.equal((await of(who)).length, 1);
});
test('whoever has a pass gets nothing added, and can still get this one when theirs is over', async () => {
  const who = await driver(), until = new Date(Date.now() + 3600e3);
  await (await db()).insert(passes).values({ id: 'theirs', kind: 'friend', hours: 24, playerId: who, until, cents: 0 });
  assert.equal(await gift(who, await ride(who)), 'has');
  assert.deepEqual((await rows<{ until: string }>(sql`select until from passes where player_id = ${who}::uuid`)).map((p) => +new Date(p.until)), [+until]);
  await rows(sql`update passes set until = now() - interval '1 minute' where id = 'theirs'`);
  assert.equal(await gift(who, await ride(who)), 'made');
});
test('a ride that cannot have been one brings none', async () => {
  const who = await driver(), other = await driver();
  assert.equal(await gift(who, await ride(who, { voice: 'airbnb' })), null);
  assert.equal(await gift(who, await ride(who, { outcome: 'left' })), null);
  assert.equal(await gift(who, await ride(other)), null, 'of somebody else');
  assert.equal(await gift(who, id()), null);
  for (const how of [{ secs: 20 }, { km: 0.1 }, { km: 40 }, { city: 'thessaloniki' }, { ago: 900 }]) assert.equal(await gift(who, await ride(who, how)), 'no', JSON.stringify(how));
  const first = id();
  await (await db()).insert(players).values({ id: first });
  assert.equal(await gift(first, await ride(first)), 'no', 'the first ride of all');
  assert.equal((await of(who)).length, 0);
});
test('there are so many in a day, two from one network, and none when it is switched off', async () => {
  const [a, b, c] = [await driver('8.0.0.1'), await driver('8.0.0.1'), await driver('8.0.0.1')];
  assert.deepEqual([await gift(a, await ride(a)), await gift(b, await ride(b)), await gift(c, await ride(c))], ['made', 'made', 'late']);
  const [{ n }] = await rows<{ n: number }>(sql`select count(*)::int as n from passes where kind = 'rider'`), d = await driver('8.0.0.2'), e = await driver('8.0.0.3');
  await settle({ gifts: n + 1 });
  assert.deepEqual([await gift(d, await ride(d)), await gift(e, await ride(e))], ['made', 'late']);
  await settle({ gifts: 0 });
  assert.equal(await gift(e, await ride(e)), 'off');
  await settle({ gifts: n + 2 });
  await rows(sql`update passes set created_at = created_at - interval '1 day'`);
  assert.equal(await gift(e, await ride(e)), 'made', 'on the next day');
});
test('the panel says how many there were, apart from all other passes', async () => {
  const was = await riders(7), who = await driver('7.0.0.1');
  await (await db()).insert(passes).values({ id: 'by hand', kind: 'gift', hours: 24, cents: 0 });
  assert.equal(await gift(who, await ride(who)), 'made');
  const [{ id: pass }] = await of(who), is = await riders(7);
  assert.deepEqual([is.today - was.today, is.these - was.these, is.all - was.all], [1, 1, 1]);
  await rows(sql`insert into usage (day, key, n) values ((now() at time zone 'Europe/Athens')::date, ${`friend:${pass}:turn`}, 12)`);
  assert.equal((await owned(who))[0].said, 12);
  const buys = async (name: string, days: number) => (await db()).insert(passes).values({ id: name, kind: 'paid', hours: 24, playerId: who, cents: 300, createdAt: new Date(Date.now() + days * 86400e3) });
  await buys('before', -1);
  assert.equal((await riders(7)).bought, was.bought, 'they had bought that one before');
  await buys('after', 1), await buys('again', 2);
  const then = await riders(7);
  assert.deepEqual([then.bought - was.bought, then.cents - was.cents], [1, 600]);
  await rows(sql`update passes set refunded_at = now() where id in ('after', 'again')`);
  assert.equal((await riders(7)).bought, was.bought, 'it went back');
});
test('an admin gives one player a pass, which is good at once and is no sale, and they are told once', async () => {
  const who = await driver(), other = await driver(), until = await hand(who, 168);
  assert.ok(typeof until === 'number' && Math.abs(until - Date.now() - 168 * 3600e3) < 60e3);
  assert.deepEqual((await of(who)).map(({ kind, cents, hours }) => [kind, cents, hours]), [['gift', 0, 168]]);
  const has = await held(who);
  assert.deepEqual([has?.until, has?.free, has?.pots.length], [until, true, 1]);
  assert.deepEqual([await untold(who), await untold(other)], [true, false]);
  assert.equal((await owned(who))[0].untold, true);
  await told(other), assert.equal(await untold(who), true, 'not by somebody else');
  await told(who), assert.deepEqual([await untold(who), (await owned(who))[0].untold], [false, false]);
});
test('it touches nothing that somebody has, and two at once make one', async () => {
  const who = await driver(), until = new Date(Date.now() + 3600e3);
  await (await db()).insert(passes).values({ id: 'bought', kind: 'paid', hours: 24, playerId: who, until, cents: 300 });
  assert.equal(await hand(who, 168), 'has');
  assert.deepEqual((await rows<{ id: string; until: string }>(sql`select id, until from passes where player_id = ${who}::uuid`)).map((p) => [p.id, +new Date(p.until)]), [['bought', +until]]);
  const two = await driver(), is = await Promise.all([hand(two, 24), hand(two, 24)]);
  assert.deepEqual([is.filter((i) => i === 'has').length, (await of(two)).length], [1, 1]);
});
test('nobody is told of one that was taken back or is over, nor given one while they are kept out or have gone to another device', async () => {
  const who = await driver();
  await hand(who, 24);
  await rows(sql`update passes set refunded_at = now() where player_id = ${who}::uuid`);
  assert.equal(await untold(who), false);
  await rows(sql`update passes set refunded_at = null, until = now() - interval '1 minute' where player_id = ${who}::uuid`);
  assert.equal(await untold(who), false);
  const out = await driver(), moved = await driver();
  await settle({ banned: { [out]: Date.now() + 3600e3 } });
  await (await db()).insert(moves).values({ hash: 'x', from: moved, to: id(), usedAt: new Date(), until: new Date() } as never);
  assert.deepEqual([await hand(out, 24), await hand(moved, 24), (await of(out)).length], ['banned', 'gone', 0]);
});
