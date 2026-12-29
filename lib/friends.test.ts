import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { sql } = await import('drizzle-orm'), { db, rows } = await import('./db'), F = await import('./friends'), { claim } = await import('./pay'), { hold } = await import('./hours'), { limited, GIVEN } = await import('./guard'), { settle } = await import('./settings'), { ban, seen } = await import('./bans');
const { copy } = await import('./kept'), { forget } = await import('./play'), { invited, invites, passes, players, rides, sessions } = await import('../db/schema');
let last = 0;
const id = () => `00000000-0000-4000-8000-${String(++last).padStart(12, '0')}`;
/** A browser at an address. */
const at = (ip: string, ua = 'Phone 1') => new Headers({ 'x-forwarded-for': ip, 'user-agent': ua });
let hour = 0;
/** Somebody comes to the city and drives. Each comes an hour after the one before. */
async function drives(player: string, ip: string, { secs = 700, paid = true } = {}) {
  const d = await db();
  await seen(player, ip);
  await rows(sql`update addresses set first_at = now() - interval '20 days' + ${hour++}::int * interval '1 hour' where player_id = ${player}::uuid and ip = ${ip}`);
  await d.insert(players).values({ id: player }).onConflictDoNothing();
  const [s] = await d.insert(sessions).values({ playerId: player, seconds: secs } as never).returning();
  if (paid) await d.insert(rides).values({ id: id(), sessionId: s.id, playerId: player, outcome: 'paid' } as never);
}
/** The same for a friend who has come by that link. */
async function comes(code: string, ip: string, { ua = 'Phone 1', ...how } = {} as { ua?: string; secs?: number; paid?: boolean }) {
  const who = id();
  assert.equal(await F.bind(who, code, 'link', at(ip, ua)), 'ok');
  await drives(who, ip, how);
  await F.check(who, at(ip, ua));
  return who;
}
const sender = async (ip: string, ua?: string) => { const who = id(); return { who, ...(await F.invite(who, at(ip, ua)))! }; };
const seats = async (who: string) => (await F.state({ player: who }))!.friends.map((f) => f.counts);

before(async () => {
  await fresh();
});

test('each has one link, and its code is not taken for that of a pass', async () => {
  const s = await sender('1.0.0.1');
  assert.match(s.code, /^[AEHKMNPTXYZ34679]{5}$/);
  assert.equal((await F.invite(s.who, at('1.0.0.1')))!.code, s.code);
  assert.deepEqual([F.friendly(` ${s.code.toLowerCase()} `), F.friendly('ΑΕΗΚΜ'), F.friendly('AEHK-MNPT'), F.friendly('AEHK')], [s.code, 'AEHKM', null, null]);
  assert.deepEqual(await F.state({ key: s.key }), { code: s.code, link: F.linkOf(s.code), key: s.key, opened: 0, knew: 0, friends: [], pass: null, late: false, fresh: false });
  assert.deepEqual([await F.state({ key: 'no' }), await F.state({ player: id() })], [null, null]);
});
test('a friend is whoever has not finished a ride yet, and stays with the first who sent them', async () => {
  const s = await sender('1.0.1.1'), other = await sender('1.0.1.2'), old = id(), f = id();
  await drives(old, '1.0.1.3');
  assert.deepEqual([await F.bind(old, s.code, 'typed', at('1.0.1.3')), await F.bind(s.who, s.code, 'typed', at('1.0.1.1')), await F.bind(f, 'AAAAA', 'typed', at('1.0.1.4'))], ['old', 'own', 'unknown']);
  await drives(f, '1.0.1.4', { secs: 90, paid: false }); // had a look, before they typed it in
  assert.deepEqual([await F.bind(f, s.code, 'typed', at('1.0.1.4')), await F.bind(f, other.code, 'link', at('1.0.1.4'))], ['ok', 'ok']);
  assert.deepEqual([await seats(s.who), await seats(other.who)], [[null], []]);
});
test('three who drive for more than ten minutes and finish a ride bring a pass for a day, once', async () => {
  const s = await sender('2.0.0.1');
  await comes(s.code, '2.0.0.2'), await comes(s.code, '2.0.0.3', { secs: 7500 });
  const slow = await comes(s.code, '2.0.0.4', { secs: 600 }), idle = await comes(s.code, '2.0.0.5', { secs: 4000, paid: false });
  assert.deepEqual(await F.state({ player: s.who }).then((v) => [v!.friends, v!.pass]), [[{ minutes: 11, counts: true }, { minutes: 120, counts: true }, { minutes: 60, counts: null }, { minutes: 10, counts: null }], null]);
  assert.deepEqual([await F.news(s.who), await F.news(s.who), await F.waiting(s.who)], [{ counted: 2 }, null, false]);
  await rows(sql`update sessions set seconds = 601 where player_id = ${slow}::uuid`);
  await Promise.all([F.check(slow, at('2.0.0.4')), F.check(slow, at('2.0.0.4'))]); // two pages of theirs in the same moment
  const { pass } = (await F.state({ player: s.who }))!;
  assert.equal(pass?.is, 'new');
  assert.deepEqual([await F.news(s.who), await F.news(s.who), await F.waiting(s.who)], [{ counted: 3, pass: true, hours: 24 }, null, true]);
  assert.equal(await claim(pass!.code, s.who), 'ok');
  const has = (await hold([s.who])).get(s.who)!;
  assert.ok(Math.abs(has.until - Date.now() - 24 * 3600e3) < 60e3 && has.free && !has.fine);
  assert.deepEqual([(await F.state({ player: s.who }))!.pass?.is, await F.waiting(s.who)], ['good', false]);
  await drives(idle, '2.0.0.5'), await F.check(idle, at('2.0.0.5'));
  assert.deepEqual([(await seats(s.who)).filter(Boolean).length, (await (await db()).select().from(passes)).filter((p) => p.name === s.code).length], [4, 1]);
  assert.equal(await F.news(s.who), null); // a fourth one is no news to them
});
test('a pass that was earned while it was for three days stays so, and is called that', async () => {
  const s = await sender('2.2.0.1');
  for (const ip of ['2.2.0.2', '2.2.0.3', '2.2.0.4']) await comes(s.code, ip);
  await rows(sql`update passes set hours = 72 where name = ${s.code}`);
  const { pass } = (await F.state({ player: s.who }))!;
  assert.deepEqual([pass?.is, pass?.hours, await F.news(s.who)], ['new', 72, { counted: 3, pass: true, hours: 72 }]);
  assert.equal(await claim(pass!.code, s.who), 'ok');
  assert.ok(Math.abs((await hold([s.who])).get(s.who)!.until - Date.now() - 72 * 3600e3) < 60e3);
});
test('the sender hears of each friend who counts, once, and of nobody else', async () => {
  const s = await sender('2.1.0.1');
  assert.equal(await F.news(s.who), null);
  await comes(s.code, '2.1.0.1'), await comes(s.code, '2.1.0.2', { secs: 300 }); // from their own network, and not long enough
  assert.equal(await F.news(s.who), null);
  await comes(s.code, '2.1.0.3');
  assert.deepEqual(await Promise.all([F.news(s.who), F.news(s.who)]).then((l) => l.filter(Boolean)), [{ counted: 1 }]); // in two pages of theirs
  await comes(s.code, '2.1.0.4');
  assert.deepEqual([await F.news(s.who), await F.news(s.who), await F.news(id())], [{ counted: 2 }, null, null]);
});
test('what it is good for is counted in all, and not anew every day', async () => {
  const who = id();
  await (await db()).insert(passes).values({ id: 'three', kind: 'referral', hours: 72, playerId: who, createdAt: new Date(Date.now() - 2 * 86400e3), until: new Date(Date.now() + 86400e3), cents: 0 });
  const pass = (await hold([who])).get(who)!, day = pass.pots[0].day;
  assert.deepEqual(pass.pots, [{ id: 'three', day, free: true, once: true }]);
  await rows(sql`insert into usage (day, key, n) values (${day}::date, 'friend:three:turn', ${GIVEN - 1})`);
  assert.deepEqual([await limited('turn', who, at('9.9.9.9'), { paid: pass }), await limited('turn', who, at('9.9.9.9'), { paid: pass })], [null, 'you']);
});
const reasons = async (who: string) => (await F.state({ player: who }))!.friends.map((f) => f.why || f.counts);
test('nobody counts who plays where the sender does, and two from any other network, whoever else has played there', async () => {
  const s = await sender('3.0.0.1'), t = await sender('3.0.0.9');
  await comes(s.code, '3.0.0.1', { ua: 'Phone 2' }); // a private window at home, also when the sender has never driven
  await drives(id(), '3.0.0.2'); // a stranger with the same address, as phones have
  for (let i = 0; i < 3; i++) await comes(s.code, '3.0.0.2');
  assert.deepEqual((await reasons(s.who)).sort(), ['home', 'network', true, true]);
  await comes(t.code, '3.0.0.2'), await comes(t.code, '3.0.0.3'); // for another sender there is no room left either
  assert.deepEqual(await reasons(t.who), [true, 'network']);
});
test('in a crowd the sender is known by the kind of browser, and each has room for two', async () => {
  for (let i = 0; i < 5; i++) await drives(id(), '4.0.0.1');
  const s = await sender('4.0.0.1', 'Phone S'), t = await sender('4.0.0.9');
  for (const ua of ['Phone S', 'Phone T', 'Phone T', 'Phone U']) await comes(s.code, '4.0.0.1', { ua });
  assert.deepEqual((await reasons(s.who)).sort(), ['home', 'network', true, true]);
  await comes(t.code, '4.0.0.1');
  assert.deepEqual(await reasons(t.who), [true]);
});
test('a friend goes in front of the queue on the first visit, and no private window at home or after the second', async () => {
  const s = await sender('5.0.0.1'), f = id(), h = at('5.0.0.2'), home = id();
  await drives(id(), '5.0.0.2'); // a stranger with the same address
  await F.bind(home, s.code, 'link', at('5.0.0.1'));
  assert.deepEqual([await F.first(home, at('5.0.0.1')), await F.greeting(null, s.code, at('5.0.0.1'))], [false, { is: 'new' }]);
  assert.deepEqual(await F.greeting(null, s.code, h), { is: 'new', first: true });
  assert.deepEqual([await F.greeting(s.who, s.code, at('5.0.0.1')), await F.greeting(null, 'AAAAA', h), await F.greeting(null, null, h)], [{ is: 'own' }, null, null]);
  assert.equal(await F.first(f, h), false); // nobody has sent them
  await F.bind(f, s.code, 'link', h), await seen(f, '5.0.0.2');
  assert.deepEqual([await F.first(f, h), await F.greeting(f, null, h)], [true, { is: 'new', first: true }]);
  const second = id(), third = id();
  for (const w of [second, third]) await F.bind(w, s.code, 'link', h);
  assert.equal(await F.first(second, h), true);
  await seen(second, '5.0.0.2');
  assert.deepEqual([await F.first(third, h), await F.greeting(third, s.code, h)], [false, { is: 'new' }]);
  await drives(f, '5.0.0.2', { secs: 5, paid: false });
  assert.equal(await F.first(f, h), false); // once
  await drives(f, '5.0.0.2');
  assert.equal(await F.greeting(f, s.code, h), null); // no news to them any more
  const old = id();
  await drives(old, '5.0.0.3');
  assert.deepEqual([await F.greeting(old, s.code, at('5.0.0.3')), await F.greeting(old, null, at('5.0.0.3'))], [{ is: 'old' }, null]); // sent by nobody, because they were here before
});
test('there are so many passes in a day, and whoever comes later gets one the next', async () => {
  const s = await sender('6.0.0.1'), had = (await rows<{ n: number }>(sql`select count(*)::int as n from passes where kind = 'referral' and created_at > now() - interval '1 day'`))[0].n;
  await settle({ rewards: had });
  for (const n of [2, 3, 4]) await comes(s.code, `6.0.0.${n}`);
  assert.deepEqual(await F.state({ player: s.who }).then((v) => [v!.pass, v!.late]), [null, true]);
  assert.equal(await F.news(s.who), null); // it may be on its way
  await rows(sql`update invited set counted_at = counted_at - interval '2 minutes' where code = ${s.code}`);
  assert.deepEqual([await F.news(s.who), await F.news(s.who)], [{ counted: 3 }, null]);
  await rows(sql`update passes set created_at = created_at - interval '1 day' where kind = 'referral'`);
  await F.due(Date.now() + 1e6);
  assert.deepEqual(await F.state({ player: s.who }).then((v) => [v!.pass?.is, v!.late]), ['new', false]);
  assert.deepEqual([await F.news(s.who), await F.news(s.who)], [{ counted: 3, pass: true, hours: 24 }, null]);
  await settle({ rewards: 10 });
});
test('whoever is kept out of the city brings nobody', async () => {
  const s = await sender('6.1.0.1');
  await ban(s.who, Date.now() + 86400e3);
  for (const n of [2, 3, 4]) await comes(s.code, `6.1.0.${n}`);
  assert.equal((await F.state({ player: s.who }))!.pass, null);
});
test('a friend who has everything deleted has counted all the same, and nothing more is known of them', async () => {
  const s = await sender('7.0.0.1'), f = await comes(s.code, '7.0.0.2', { secs: 5000 }), g = await comes(s.code, '7.0.0.3', { secs: 100 });
  assert.deepEqual([(await copy(f)).friends.cameBy?.code, (await copy(s.who)).friends.link?.code], [s.code, s.code]);
  assert.ok(!JSON.stringify(await copy(s.who)).includes(s.key));
  await forget(f), await forget(g);
  assert.deepEqual((await F.state({ player: s.who }))!.friends, [{ minutes: 10, counts: true }]);
  assert.equal((await (await db()).select().from(invited)).filter((i) => [f, g].includes(i.playerId)).length, 0);
  await forget(s.who);
  assert.equal((await (await db()).select().from(invites)).filter((i) => i.playerId === s.who).length + (await (await db()).select().from(invited)).filter((i) => i.code === s.code).length, 0);
});
test('the sender who looks at their own link has not opened it, and whoever plays already is told apart', async () => {
  const s = await sender('8.1.0.1'), old = id(), before = (await F.numbers(7)).at(-1)!;
  await drives(old, '8.1.0.2'), await drives(s.who, '8.1.0.1');
  for (const who of [null, id(), old, s.who]) await F.opened(s.code, who);
  await F.opened('AAAAA', null);
  const now = (await F.numbers(7)).at(-1)!, is = (await F.state({ player: s.who }))!;
  assert.deepEqual([is.opened, is.knew, now.open - before.open, now['open:old'] - before['open:old'], Object.values(now).every((n) => n !== null && !Number.isNaN(n))], [3, 1, 3, 1, true]);
});
test('others learn how long somebody has driven in minutes, and after an hour in half hours', () => {
  assert.deepEqual([0, 59, 60, 659, 3599, 3600, 5399, 5400, 9000].map(F.about), [0, 0, 1, 10, 59, 60, 60, 90, 150]);
});
test('day by day: who came, who counted, and who did not', async () => {
  const [today] = (await F.numbers(7)).slice(-1);
  assert.ok(today.counted >= 10 && today['no:home'] >= 2 && today['no:network'] >= 3 && today.pass === 3 && today.fresh > today.counted && today.link > 5, JSON.stringify(today));
});
test('the page says early who will not count, and whether anybody has ever driven in this browser', async () => {
  const s = await sender('9.0.0.1');
  assert.equal((await F.state({ player: s.who }))!.fresh, true);
  await comes(s.code, '9.0.0.1', { secs: 31, paid: false }), await comes(s.code, '9.0.0.2', { secs: 31, paid: false });
  assert.deepEqual((await F.state({ player: s.who }))!.friends, [{ minutes: 0, counts: null }, { minutes: 0, counts: false, why: 'home' }]);
  assert.equal((await rows(sql`select 1 from invited where code = ${s.code} and refused is not null`)).length, 0); // that is settled only when they have driven for long enough
  await comes(s.code, '9.0.0.2'), await comes(s.code, '9.0.0.2');
  assert.deepEqual((await reasons(s.who)).sort(), ['home', 'network', true, true]);
  assert.equal((await F.state({ key: s.key }))!.fresh, false); // it is not their own browser, and they know
  await drives(s.who, '9.0.0.1', { secs: 0, paid: false }), assert.equal((await F.state({ player: s.who }))!.fresh, true);
  await drives(s.who, '9.0.0.1', { secs: 40, paid: false }), assert.equal((await F.state({ player: s.who }))!.fresh, false);
});
test('whoever sends reports without ever going to the city has played where these come from', async () => {
  const s = await sender('9.1.0.1'), d = await db();
  const reports = async (ip: string) => {
    const who = id();
    await F.bind(who, s.code, 'link', at(ip)), await d.insert(players).values({ id: who });
    const [shift] = await d.insert(sessions).values({ playerId: who, seconds: 700 } as never).returning();
    await d.insert(rides).values({ id: id(), sessionId: shift.id, playerId: who, outcome: 'paid' } as never);
    await F.check(who, at(ip));
  };
  for (const ip of ['9.1.0.1', '9.1.0.2', '9.1.0.2', '9.1.0.2']) await reports(ip);
  assert.deepEqual((await reasons(s.who)).sort(), ['home', 'network', true, true]);
});
test('an admin can stop new links, or all of it', async () => {
  const s = await sender('8.0.0.1'), now = Date.now;
  try {
    await settle({ friends: 'ending' }), (Date.now = () => now() + 10e3);
    assert.deepEqual([await F.invite(id(), at('8.0.0.2')), (await F.invite(s.who, at('8.0.0.1')))?.code, await F.bind(id(), s.code, 'link', at('8.0.0.3'))], [null, s.code, 'ok']);
    await comes(s.code, '8.0.0.5');
    await settle({ friends: 'off' }), (Date.now = () => now() + 20e3);
    assert.deepEqual([await F.bind(id(), s.code, 'link', at('8.0.0.4')), await F.greeting(null, s.code, at('8.0.0.4')), await F.news(s.who)], ['unknown', null, null]);
  } finally {
    Date.now = now;
  }
});
test('what was earned before an admin closed it still comes, and whoever has earned nothing reads that it is over', async () => {
  const now = Date.now;
  try {
    await settle({ friends: 'on', rewards: 0 }), (Date.now = () => now() + 60e3);
    const s = await sender('9.2.0.1'), t = await sender('9.2.0.9');
    for (const n of [2, 3, 4]) await comes(s.code, `9.2.0.${n}`);
    await comes(t.code, '9.2.0.5');
    await settle({ friends: 'off', rewards: 200 }), (Date.now = () => now() + 90e3);
    await F.due(now() + 1e9);
    assert.deepEqual([(await F.state({ player: s.who }))?.pass?.is, await F.state({ player: t.who }), await F.state({ key: t.key })], ['new', null, null]);
  } finally {
    Date.now = now;
  }
});
