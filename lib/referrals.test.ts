import assert from 'node:assert/strict';
import { before, test } from 'node:test';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { db, rows } = await import('./db'), { sql } = await import('drizzle-orm'), F = await import('./friends'), { ORDERS, broughtBy, circle, referrals, worth } = await import('./referrals');
const { invited, passes, players, rides, sessions } = await import('../db/schema'), { forget } = await import('./play');
let last = 0;
const id = () => `00000000-0000-4000-8000-${String(++last).padStart(12, '0')}`, H = 3600e3, ago = (hours: number) => new Date(Date.now() - hours * H);
const sender = async () => { const who = id(); return { who, code: (await F.invite(who, new Headers({ 'user-agent': 'x' })))!.code }; };
/** A friend who came so many hours ago. secs: of each shift, the first one then and the others a day later each. paid: cents for a pass, after an hour. */
async function came(code: string, hours: number, { secs = [700], rode = 1, paid = 0, before = 0, city = 'athens', ...how }: { secs?: number[]; rode?: number; paid?: number; before?: number; city?: string; counted?: boolean; refused?: 'home' | 'network'; how?: 'typed' } = {}) {
  const d = await db(), who = id();
  await d.insert(players).values({ id: who });
  await d.insert(invited).values({ playerId: who, code, how: how.how || 'link', at: ago(hours), countedAt: how.counted ? ago(hours) : null, refused: how.refused });
  for (const [i, seconds] of secs.entries()) {
    const [s] = await d.insert(sessions).values({ playerId: who, city, touch: true, seconds, startedAt: ago(hours - 24 * i), seenAt: ago(hours - 24 * i) } as never).returning();
    if (!i) for (let k = 0; k < rode; k++) await d.insert(rides).values({ id: id(), sessionId: s.id, playerId: who, outcome: k < 2 ? 'paid' : 'left' } as never);
  }
  for (const [cents, at] of [[paid, hours - 1], [before, hours + 1]]) if (cents) await d.insert(passes).values({ id: id(), playerId: who, cents, hours: 168, createdAt: ago(at) } as never);
  return who;
}
before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});

test('a code says how many came by it and what they did, and each friend has a line', async () => {
  assert.deepEqual(await referrals(), { list: [], of: 0 });
  const s = await sender(), quiet = await sender();
  for (let i = 0; i < 5; i++) await F.opened(s.code, null);
  await F.opened(quiet.code, null); // nobody came by that one, so it is not there
  const a = await came(s.code, 60, { secs: [700, 1000], rode: 3, paid: 390, counted: true }), b = await came(s.code, 50, { secs: [4000], refused: 'home', before: 550, how: 'typed', city: 'thessaloniki' }), c = await came(s.code, 40, { secs: [90], rode: 0 });
  await came(s.code, 30, { secs: [] }); // came by it, and never drove
  const { list, of } = await referrals(), [r] = list;
  assert.equal(of, 1);
  assert.deepEqual({ ...r, last: Math.round((Date.now() - r.last) / H) }, { code: s.code, player: s.who, opened: 5, came: 3, counted: 1, home: 1, network: 0, back: 1, bought: 1, seconds: 5790, rides: 3, cents: 390, last: 40, pass: null, cost: 0 });
  const friends = await broughtBy(s.code);
  assert.deepEqual(friends.map((f) => [f.player, f.how, f.city, f.touch, f.seconds, f.rides, f.days, f.cents, f.counted, f.why]), [
    [c, 'link', 'athens', true, 90, 0, 1, 0, false, null],
    [b, 'typed', 'thessaloniki', true, 4000, 1, 1, 0, false, 'home'], // paid before anybody had sent them
    [a, 'link', 'athens', true, 1700, 2, 2, 390, true, null],
  ]);
  assert.deepEqual([await circle(s.who), await circle(a), await circle(quiet.who)], [{ brought: { code: s.code, came: 3, counted: 1 }, by: null }, { brought: null, by: { player: s.who, code: s.code } }, { brought: null, by: null }]);
  await forget(a); // has counted all the same, and nobody knows who it was
  const [gone] = (await broughtBy(s.code)).slice(-1);
  assert.deepEqual([gone.player, gone.counted, gone.seconds, (await referrals()).list[0].counted], [null, true, 0, 1]);
});
test('they stand in the order that one asks for, a page at a time, and one can be asked for alone', async () => {
  const x = await sender(), y = await sender();
  await came(x.code, 5, { secs: [100] }), await came(x.code, 4, { secs: [100] }), await came(y.code, 90, { secs: [9000], paid: 550, counted: true });
  const order = async (by: (typeof ORDERS)[number]) => (await referrals({ by })).list.map((r) => r.code).filter((c) => c !== x.code || c !== y.code).filter((c) => [x.code, y.code].includes(c));
  assert.deepEqual(await Promise.all((['came', 'last', 'hours', 'paid', 'counted'] as const).map(order)), [[x.code, y.code], [x.code, y.code], [y.code, x.code], [y.code, x.code], [y.code, x.code]]);
  for (const by of ORDERS) assert.equal((await referrals({ by })).list.length, 3, by);
  const pages = await Promise.all([0, 1, 2].map((page) => referrals({ page, most: 1 })));
  assert.deepEqual([new Set(pages.flatMap((p) => p.list.map((r) => r.code))).size, pages.map((p) => p.of)], [3, [3, 3, 3]]);
  assert.deepEqual([(await referrals({ code: x.code })).list.map((r) => r.code), (await referrals({ code: 'AAAAA' })).of], [[x.code], 0]);
});
test('what an earned pass costs, and what friends have paid, in so many days', async () => {
  const s = await sender();
  for (const h of [30, 29, 28]) await came(s.code, h, { counted: true });
  await F.reward(s.code);
  const [{ id: pass }] = await rows<{ id: string }>(sql`select id from passes where name = ${s.code}`), one = async () => (await referrals({ code: s.code })).list[0];
  assert.deepEqual([(await one()).pass, (await worth(7)).cost], ['new', 0]);
  // what an answer costs these days: a million tokens for two answers
  await rows(sql`insert into usage (day, key, n) values ((now() at time zone 'Europe/Athens')::date, 'used:claude-in', 1000000), ((now() at time zone 'Europe/Athens')::date, ${`friend:${pass}:turn`}, 10)`);
  await rows(sql`insert into answers (ride_id, player_id, text, typed) select id, player_id, 'ναι', true from rides limit 2`);
  await rows(sql`update passes set until = now() + interval '1 day', player_id = ${s.who}::uuid where id = ${pass}`);
  const { answer } = await import('./money'), each = (await answer())!, r = await one();
  assert.ok(each > 0);
  assert.deepEqual([r.pass, r.cost], ['good', 10 * each]);
  assert.deepEqual(await worth(7), { cost: 10 * each, bought: 1, cents: 550 }); // the other who paid has had everything deleted
  assert.deepEqual(await worth(1), { cost: 10 * each, bought: 0, cents: 0 });
});
