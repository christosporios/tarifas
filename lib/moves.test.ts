import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { eq, sql } = await import('drizzle-orm'), { db, rows } = await import('./db'), T = await import('../db/schema'), M = await import('./moves'), S = await import('./saves'), F = await import('./friends'), { arm, enrol } = await import('./trials');
const { claim, soon, OFTEN } = await import('./pay'), { give, everyCode } = await import('./codes'), { counts } = await import('./log'), { hold, MOVED } = await import('./hours'), { settled, hold: keepOut } = await import('./settings'), { ban, played, seen } = await import('./bans'), { quieten, strikes } = await import('./moderate'), { forget } = await import('./play'), { copy } = await import('./kept');
const { players, sessions, rides, saves, moves, passes, talks, invited, invites, usage } = T;

before(async () => {
  await fresh();
});
const at = (ip: string) => new Headers({ 'x-forwarded-for': ip, 'user-agent': 'Phone' });
const state = (money: number, done = 10) => ({ tarifas: JSON.stringify({ money, done, good: done, stars: [4, 5] }) });
/** Somebody who has driven, with what their page has brought. */
async function driver(money: number, { secs = 700, ride = true } = {}) {
  const id = randomUUID(), me = randomUUID(), d = await db();
  await d.insert(players).values({ id });
  const [s] = await d.insert(sessions).values({ playerId: id, seconds: secs } as never).returning();
  if (ride) await d.insert(rides).values({ id: randomUUID(), sessionId: s.id, playerId: id, outcome: 'paid', fare: 9, tip: 1, story: 0 } as never);
  if (money) await S.save(id, S.Save.parse({ me, v: [], all: true, items: { ...state(money), 'tarifas-bought': '{"has":["gps"]}' }, streets: { 'tarifas-streets': '{"on":"AAAAA"}' } }));
  return { id, me };
}
const code = async (id: string) => { const a = await M.ask(id); assert.equal(a.is, 'ok'); return (a as { code: string }).code; };
const money = async (id: string) => JSON.parse((await (await db()).select().from(saves).where(eq(saves.playerId, id)))[0]?.items.tarifas || '{}').money ?? null;
/** The whole way. Gives the number that has it all now. */
async function moves_(from: string, to: string) { const is = await M.take(await code(from), to); assert.equal(is.is, 'ok'); return (is as { to: string }).to; }
/** A day has gone by. */
const later = () => rows(sql`update moves set used_at = used_at - interval '25 hours' where used_at is not null`);
const many = async (t: typeof sessions | typeof rides | typeof talks, id: string) => (await (await db()).select().from(t).where(eq(t.playerId, id))).length;

test('it goes there whole, and nothing of it stays', async () => {
  const a = await driver(120), b = randomUUID(), c = await code(a.id), half = await enrol('tutorial', a.id, 100);
  assert.match(c, /^[AEHKMNPTXYZ34679]{3}-[AEHKMNPTXYZ34679]{3}$/);
  assert.deepEqual(await M.look(` ${c.toLowerCase()}`, b), { is: 'ok', has: { money: 120, done: 10, good: 10, stars: 4.5, pass: false }, mine: null });
  assert.equal(await money(a.id), 120, 'looking at it changes nothing');
  const is = await M.take(c, b);
  assert.ok(is.is === 'ok' && is.to !== a.id && is.to !== b);
  assert.deepEqual([Object.keys(is.take).sort(), await money(is.to), await money(a.id), await money(b)], [['tarifas', 'tarifas-bought', 'tarifas-streets'], 120, null, null]);
  assert.deepEqual([await many(sessions, is.to), await many(rides, is.to), await many(sessions, a.id), await many(rides, a.id)], [1, 1, 0, 0]);
  assert.deepEqual([await arm('tutorial', is.to), await arm('tutorial', a.id)], [half, null], 'nobody changes sides by it');
  // the page that is still open on the old device
  const old = (o = {}) => S.save(a.id, S.Save.parse({ me: a.me, v: [a.me], items: state(500), ...o }));
  assert.deepEqual([await old(), await old({ open: true }).then(({ v: _, ...r }) => r), await old({ items: {} }), await money(a.id), await money(is.to)], [{ old: true, moved: true }, { take: {}, moved: true }, { old: true, moved: true }, null, 120]);
  // and the new one goes on
  const me = randomUUID();
  assert.deepEqual([await S.save(is.to, S.Save.parse({ me, v: [is.v, me], items: state(125, 11) })), await money(is.to)], [{ v: me }, 125]);
});
test('nor does a page that stayed open, or a copy put aside, bring it back there', async () => {
  const a = await driver(120), d = await db(), to = await moves_(a.id, randomUUID()), [{ v }] = await d.select().from(saves).where(eq(saves.playerId, a.id));
  const says = (money: number, done: number, o = {}) => S.save(a.id, S.Save.parse({ me: a.me, v: [v, a.me], items: state(money, done), ...o })); // it knows what the new page of the old device knows
  assert.deepEqual([await says(125, 11), await says(20, 11), await says(125, 1)], [{ old: true, moved: true }, { old: true, moved: true }, { old: true, moved: true }]);
  assert.deepEqual([await says(125, 11, { open: true }), await money(a.id)], [{ v, take: {}, moved: true }, null]);
  assert.deepEqual([await says(8, 1), await money(a.id), await money(to)], [{ v: a.me }, 8, 120], 'and whoever begins anew does');
  const [s] = await d.insert(sessions).values({ playerId: a.id } as never).returning();
  await d.insert(rides).values(Array.from({ length: 12 }, () => ({ id: randomUUID(), sessionId: s.id, playerId: a.id, outcome: 'paid', fare: 9, tip: 0, story: 0 })) as never);
  assert.deepEqual([await says(118, 13), await money(a.id)], [{ v: a.me }, 118]);
});
test('a code is good once, for ten minutes, for somebody else, and only the last one', async () => {
  const a = await driver(50), b = await driver(20), first = await code(a.id), c = await code(a.id);
  assert.deepEqual([(await M.take(first, b.id)).is, (await M.take('AAA-AAA', b.id)).is, (await M.take('?', b.id)).is, (await M.take(c, a.id)).is, (await M.look(c, a.id)).is], ['unknown', 'unknown', 'unknown', 'own', 'own']);
  await rows(sql`update moves set until = now() - interval '1 second' where from_id = ${a.id}`);
  assert.deepEqual([(await M.take(c, b.id)).is, (await M.look(c, b.id)).is, await money(a.id), await money(b.id)], ['over', 'over', 50, 20]);
  assert.deepEqual([await M.ask(randomUUID()), await M.ask((await driver(0)).id)], [{ is: 'none' }, { is: 'none' }]);
});
test('of two who type it in at the same moment one gets it', async () => {
  const a = await driver(70), who = await Promise.all([1, 2, 3, 4].map(() => driver(0))), c = await code(a.id);
  const got = await Promise.all(who.map((w) => M.take(c, w.id)));
  assert.deepEqual(got.map((g) => g.is).sort(), ['ok', 'over', 'over', 'over']);
  const all = await (await db()).select().from(saves), sum = all.filter((s) => JSON.parse(s.items.tarifas || '{}').money === 70);
  assert.equal(sum.length, 1);
});
test('whoever did not hear the answer has it all the same', async () => {
  const a = await driver(90), b = await driver(15), c = await code(a.id), one = await M.take(c, b.id), two = await M.take(c, b.id);
  assert.deepEqual(two, one), assert.equal(one.is, 'ok');
  // or they closed the page, and open it again with the number from before
  const back = await S.save(b.id, S.Save.parse({ me: randomUUID(), v: [b.me], open: true }));
  assert.ok(one.is === 'ok' && back.who === one.to && JSON.parse(back.take!.tarifas).money === 90);
  assert.deepEqual([(await M.take(c, randomUUID())).is, (await M.look(c, b.id)).is], ['over', 'ok']);
});
test('nor does it matter if a page that was still open has told them their new number meanwhile', async () => {
  const a = await driver(90), b = await driver(15), c = await code(a.id), one = await M.take(c, b.id); // the answer is lost
  assert.ok(one.is === 'ok');
  const { who } = await S.save(b.id, S.Save.parse({ me: b.me, v: [b.me], items: state(16) }));
  assert.equal(who, one.to);
  const seen = await M.look(c, who!);
  assert.deepEqual([seen.is === 'ok' && [seen.has.money, seen.mine], await M.take(c, who!), await money(who!)], [[90, null], one, 90]);
  await rows(sql`update moves set used_at = used_at - interval '11 minutes' where to_id = ${who!}`);
  assert.deepEqual([(await M.take(c, who!)).is, (await M.look(c, who!)).is], ['own', 'own'], 'later it is only the code from then');
});
test('and with nothing heard of the first they cannot take a second', async () => {
  const a = await driver(90), other = await driver(60), b = await driver(15), one = await M.take(await code(a.id), b.id), c = await code(other.id);
  assert.ok(one.is === 'ok');
  assert.deepEqual([(await M.look(c, b.id)).is, (await M.take(c, b.id)).is, await money(one.to), await money(other.id)], ['wait', 'wait', 90, 60]);
});
test('what was there before is gone, and nothing is added up', async () => {
  const a = await driver(100), b = await driver(30), c = await code(a.id), seen = await M.look(c, b.id);
  assert.deepEqual(seen.is === 'ok' && [seen.has.money, seen.mine?.money], [100, 30]);
  const to = await moves_(a.id, b.id);
  assert.deepEqual([await money(to), await money(b.id), await many(rides, to), await many(rides, b.id)], [100, null, 1, 1]); // so the leaderboard does not add them up either
});
/** A page of this number that knows what we have, as after any answer of ours. */
const plays = async (id: string, items: Record<string, string>) => { const [{ v }] = await (await db()).select().from(saves).where(eq(saves.playerId, id)); return S.save(id, S.Save.parse({ me: randomUUID(), v: [v], items })); };
test('from the phone to the computer and back on the same day, with all that was earned there', async () => {
  const phone = await driver(40), pc = await driver(10), [x] = await give({ kind: 'gift', name: 'x', hours: 24 });
  await claim(x, phone.id);
  const there = await moves_(phone.id, pc.id);
  await plays(there, state(55, 11));
  const c = await code(there), seen = await M.look(c, phone.id);
  assert.deepEqual(seen.is === 'ok' && [seen.has.money, seen.has.pass, seen.mine], [55, true, null]);
  const back = await moves_(there, phone.id);
  assert.deepEqual([await money(back), await money(there), await money(phone.id), await many(rides, back), [...(await hold([phone.id, there, back])).keys()]], [55, null, null, 1, [back]]);
  await plays(back, state(60, 12));
  assert.equal(await money(back), 60, 'and it goes on');
  const again = await moves_(back, there); // the computer still has the number from before
  assert.deepEqual([await money(again), await money(back), await money(there), await many(rides, again)], [60, null, null, 1]);
});
test('three times in 24 hours, for both of them', async () => {
  const a = await driver(40), b = await driver(10), one = await moves_(a.id, b.id), two = await moves_(one, a.id);
  await rows(sql`update moves set used_at = used_at - interval '5 hours' where to_id = ${one}`);
  const three = await moves_(two, one), wait = await M.ask(three);
  assert.ok(wait.is === 'wait' && Math.abs(wait.at - Date.now() - 19 * 3600e3) < 60e3, 'until the first of them is a day old');
  await plays(two, state(5, 1)); // the device that gave it begins anew
  assert.equal((await M.ask(two)).is, 'wait');
  const other = await driver(60), c = await code(other.id);
  assert.deepEqual([(await M.take(c, three)).is, (await M.look(c, two)).is, await money(three), await money(other.id)], ['wait', 'wait', 40, 60]);
  await rows(sql`update moves set used_at = used_at - interval '20 hours' where to_id = ${one}`);
  const four = await moves_(three, two);
  assert.deepEqual([await money(four), (await M.ask(four)).is], [40, 'wait']);
});
test('nor does it help to begin anew each time and give that away', async () => {
  const a = await driver(40);
  for (const n of [1, 2, 3]) await moves_(a.id, randomUUID()), await plays(a.id, state(n, 1));
  assert.equal((await M.ask(a.id)).is, 'wait');
});
test('an answer that is lost on the way back is found as well, and an old code brings nothing', async () => {
  const a = await driver(40), b = await driver(10), first = await code(a.id), one = await M.take(first, b.id);
  assert.ok(one.is === 'ok');
  const c = await code(one.to), two = await M.take(c, a.id); // the phone does not hear it
  assert.ok(two.is === 'ok');
  assert.deepEqual([await M.take(c, a.id), (await M.take(first, one.to)).is, (await M.look(first, one.to)).is], [two, 'over', 'over']);
  const open = await S.save(a.id, S.Save.parse({ me: randomUUID(), v: [a.me], open: true }));
  assert.ok(open.who === two.to && JSON.parse(open.take!.tarifas).money === 40);
});
test('a ban or a strike right after two moves finds them where they are by now', async () => {
  const a = await driver(30), one = await moves_(a.id, randomUUID()), two = await moves_(one, a.id), hour = Date.now() + 3600e3;
  await ban(a.id, hour), await quieten(a.id, hour);
  const { banned, quiet } = await settled();
  assert.deepEqual([banned[one], banned[two], quiet[one], quiet[two]], [hour, hour, hour, hour]);
});
test('there and back does not make anybody new', async () => {
  const a = await driver(40, { secs: 8000 }), s = await F.invite(randomUUID(), at('9.0.0.1'));
  assert.equal(await soon(a.id), 0); // they can have the month for less, once
  const to = await moves_(a.id, randomUUID());
  assert.deepEqual([await soon(to), await soon(a.id)], [0, null]);
  assert.deepEqual([await played(a.id), await F.bind(a.id, s!.code, 'typed', at('9.0.0.2')), await F.bind(to, s!.code, 'typed', at('9.0.0.2')), await F.greeting(a.id, s!.code, at('9.0.0.2')), await F.invite(a.id)], [true, 'old', 'old', { is: 'old' }, null]);
});
test('a friend who has not counted yet goes on counting, and once', async () => {
  const s = (await F.invite(randomUUID(), at('8.0.0.1')))!, f = randomUUID();
  await F.bind(f, s.code, 'link', at('8.0.0.2'));
  const d = await db(), me = randomUUID();
  await d.insert(players).values({ id: f }), await seen(f, '8.0.0.2');
  await d.insert(sessions).values({ playerId: f, seconds: 500 } as never), await S.save(f, S.Save.parse({ me, v: [], all: true, items: state(9, 1) }));
  const to = await moves_(f, randomUUID()), [x] = await d.insert(sessions).values({ playerId: to, seconds: 200 } as never).returning();
  await d.insert(rides).values({ id: randomUUID(), sessionId: x.id, playerId: to, outcome: 'paid' } as never);
  await F.check(to, at('8.0.0.3')), await F.check(f, at('8.0.0.2'));
  assert.deepEqual((await d.select().from(invited).where(eq(invited.code, s.code))).map((i) => [i.playerId, !!i.countedAt]), [[to, true]]);
});
test('the friends of both devices stand under one link', async () => {
  const d = await db(), a = await driver(30), b = await driver(20), [one, two] = [(await F.invite(a.id))!, (await F.invite(b.id))!];
  await d.insert(invited).values([one.code, two.code, two.code].map((code) => ({ playerId: randomUUID(), code, how: 'link', countedAt: new Date() }) as never));
  const to = await moves_(a.id, b.id), left = await d.select().from(invites).where(sql`code in (${one.code}, ${two.code})`);
  assert.deepEqual([left.map((l) => [l.code, l.playerId]), (await d.select().from(invited).where(eq(invited.code, two.code))).length], [[[two.code, to]], 3]);
});
test('passes of both are there, and none is lost or good twice', async () => {
  const a = await driver(30), b = await driver(20), [x] = await give({ kind: 'gift', name: 'x', hours: 24 }), [y] = await give({ kind: 'gift', name: 'y', hours: 48 });
  await claim(x, a.id), await claim(y, b.id);
  const c = await code(a.id), s = await M.look(c, b.id);
  assert.ok(s.is === 'ok' && s.has.pass && s.mine?.pass);
  const to = await moves_(a.id, b.id), has = await hold([a.id, b.id, to]);
  assert.deepEqual([...has.keys()], [to]);
  assert.ok(Math.abs(has.get(to)!.until - Date.now() - 72 * 3600e3) < 60e3);
  assert.equal((await (await db()).select().from(usage).where(sql`key like ${MOVED + '%'}`)).length, 0, 'this is not a pass that goes round');
});
test('whoever is off the air is so on the new device, and on the old one, and the new one says so before', async () => {
  const a = await driver(30), b = await driver(20), until = Date.now() + 5 * 3600e3, d = await db(), c = await code(a.id), quiet = async () => { const s = await M.look(c, b.id); return s.is === 'ok' && [s.has.quiet, s.mine?.quiet]; };
  assert.deepEqual(await quiet(), [undefined, undefined]);
  await keepOut('quiet', a.id, until), await keepOut('quiet', b.id, until - 3600e3);
  assert.deepEqual(await quiet(), [true, true]);
  await d.insert(talks).values([a.id, b.id].map((playerId) => ({ playerId, at: new Date(), secs: 2, strike: 'attack' }) as never));
  const is = await M.take(c, b.id), to = (is as { to: string }).to, now = (await settled()).quiet;
  assert.deepEqual([now[to], now[a.id], (await strikes(to)).length], [until, until, 2]);
});
test('nothing goes from or to whoever is kept out of the city, until that is over', async () => {
  const a = await driver(30), b = await driver(20), c = await code(a.id), hour = Date.now() + 3600e3;
  await ban(a.id, hour);
  assert.deepEqual([(await M.ask(a.id)).is, (await M.look(c, b.id)).is, (await M.take(c, b.id)).is, await money(a.id), await money(b.id), (await settled()).banned[b.id]], ['out', 'out', 'out', 30, 20, undefined]);
  await ban(a.id, 0), await ban(b.id, hour);
  assert.deepEqual([(await M.look(c, b.id)).is, (await M.take(c, b.id)).is], ['out', 'out']);
  await ban(b.id, 0);
  assert.equal((await M.take(c, b.id)).is, 'ok');
});
test('whoever has no cab for a while because they drove into others has none on the new device either, and it goes on counting there', async () => {
  const { park, times } = await import('./rams'), a = await driver(50), b = await driver(0, { ride: false }), c = await code(a.id);
  await park({ id: a.id, licence: 3, kind: 'same', hits: [], mild: false }, 'athens');
  const is = await M.take(c, b.id);
  if (is.is !== 'ok') return void assert.ok((await settled()).parked[a.id] > Date.now()); // it does not go at all
  assert.ok((await settled()).parked[(is as { to: string }).to] > Date.now());
  assert.equal((await times()).get((is as { to: string }).to), 1);
});
test('what is decided right after they have gone is meant for them on the new device as well, and later it is not', async () => {
  const a = await driver(30), to = await moves_(a.id, randomUUID()), hour = Date.now() + 3600e3, is = async () => { const { banned, quiet } = await settled(); return [banned[to], quiet[to]].map((t) => t || 0); };
  await ban(a.id, hour), await quieten(a.id, hour);
  assert.deepEqual(await is(), [hour, hour]);
  await ban(a.id, 0), await quieten(a.id, 0);
  assert.deepEqual(await is(), [0, 0]);
  await rows(sql`update moves set used_at = used_at - interval '2 hours' where to_id = ${to}`);
  await ban(a.id, hour), await quieten(a.id, hour);
  assert.deepEqual(await is(), [0, 0]);
});
test('nor is anybody rid of it by deleting only their cookie', async () => {
  const a = await driver(30), b = await driver(20), to = await moves_(a.id, b.id), hour = Date.now() + 3600e3, d = await db(), [{ v }] = await d.select().from(saves).where(eq(saves.playerId, to));
  await ban(to, hour), await quieten(to, hour), await d.insert(talks).values({ playerId: to, at: new Date(), secs: 2, strike: 'attack' } as never);
  const anew = randomUUID(), me = randomUUID(); // as app/play/[what]/route.ts makes one
  await S.save(anew, S.Save.parse({ me, v: [v], open: true }));
  const { banned, quiet } = await settled();
  assert.deepEqual([await money(anew), banned[anew], quiet[anew], (await strikes(anew)).length], [30, hour, hour, 1]);
  await ban(anew, 0);
  const one = await moves_(anew, randomUUID()), two = await moves_(one, randomUUID());
  assert.equal((await M.ask(two)).is, 'wait', 'nor of how often they have moved today');
});
test('and what came with a pass from elsewhere stays with whoever has it', async () => {
  const a = await driver(30), bad = randomUUID(), [x] = await give({ kind: 'gift', name: 'x', hours: 24 }), until = Date.now() + 3600e3;
  await claim(x, bad), await keepOut('quiet', bad, until), await claim(x, a.id);
  assert.equal((await settled()).quiet[a.id], until);
  const to = await moves_(a.id, randomUUID());
  assert.equal((await settled()).quiet[to], until);
});
test('deleting everything takes this along, and a year later it goes by itself', async () => {
  const a = await driver(30), to = await moves_(a.id, randomUUID()), d = await db();
  assert.equal((await copy(to)).moved.length, 1), assert.equal((await copy(to)).progress!.items['tarifas-bought'], '{"has":["gps"]}');
  await forget(to);
  assert.deepEqual([await d.select().from(moves).where(eq(moves.to, to)), await money(to), await M.trail(a.id)], [[], null, []]);
});
test('and so does what the new device had before, which no browser can reach any more', async () => {
  const a = await driver(30), b = await driver(20), c = await driver(40), one = await moves_(a.id, b.id), d = await db();
  await later();
  const to = await moves_(c.id, one), all = await copy(to); // b had something, then what a had, and now what c had
  assert.deepEqual([all.rides.length, all.shifts.length, all.moved.length, await many(rides, b.id), await many(rides, one)], [3, 3, 1, 1, 1]);
  await d.insert(rides).values({ id: randomUUID(), sessionId: (await d.insert(sessions).values({ playerId: a.id } as never).returning())[0].id, playerId: a.id, outcome: 'paid' } as never); // the old device begins anew
  await forget(to);
  assert.deepEqual([await many(rides, to), await many(rides, one), await many(rides, b.id), await many(sessions, b.id), await many(rides, a.id)], [0, 0, 0, 0, 1]);
  assert.deepEqual((await d.select({ id: players.id }).from(players).where(sql`id in (${to}, ${one}, ${b.id})`)), []);
});

test('a pass goes to another browser by its code three times a day, and then it stays where it is', async () => {
  const [x] = await give({ kind: 'gift', name: 'x', hours: 24 * 30 }), who = Array.from({ length: 6 }, () => randomUUID()), d = await db();
  assert.equal(OFTEN, 3);
  const got: string[] = [];
  for (const w of who.slice(0, 5)) got.push(await claim(x, w));
  assert.deepEqual(got, ['ok', 'ok', 'ok', 'ok', 'often']); // the first is not counted
  assert.deepEqual([await claim(x, who[3]), (await hold(who)).size, (await hold(who)).has(who[3])], ['ok', 1, true], 'whoever has it still does');
  const [p] = await d.select().from(passes).where(eq(passes.code, x)), n = await d.select().from(usage).where(eq(usage.key, MOVED + p.id));
  assert.deepEqual(n.map((u) => u.n), [3]);
  const [c] = (await everyCode()).filter((c) => c.code === x), all = await counts(1);
  assert.deepEqual([c.moved, c.most, all.filter((a) => /^(pass:mov|moved)/.test(a.key)).map((a) => [a.key, a.n])], [3, 3, [['pass:moved', 4], ['pass:moving', 2]]]); // one more came with a pass above
  await rows(sql`update usage set day = day - 1 where key = ${MOVED + p.id}`);
  assert.equal(await claim(x, who[5]), 'ok', 'and the next day it goes again');
});

test('the code of a pass offers all that goes with it to a browser that has nothing, and not to one that was there already', async () => {
  const d = await db(), a = await driver(84), [x] = await give({ kind: 'gift', name: 'x', hours: 24 }), empty = randomUUID();
  assert.deepEqual([await M.behind(x, empty), await M.behind('AAAAAAAA', empty), await M.behind('AEHKM', empty)], [{ is: 'none' }, { is: 'unknown' }, { is: 'none' }], 'nobody has used it yet');
  assert.equal(await claim(x, a.id), 'ok');
  assert.deepEqual([(await M.behind(x, (await driver(5)).id)).is, (await M.behind(x, a.id)).is], ['none', 'none'], 'whoever has something keeps it');
  const is = await M.behind(x, empty);
  assert.ok(is.is === 'ok' && is.has.pass);
  assert.deepEqual([is.has.money, await money(a.id), (await hold([a.id])).size], [84, 84, 1], 'nothing has happened yet');
  const got = await M.take(is.code, empty);
  assert.ok(got.is === 'ok');
  assert.deepEqual([await money(got.to), await money(a.id), (await hold([got.to])).size, (await hold([a.id])).size], [84, null, 1, 0]);
  const [moved] = await d.select({ n: usage.n }).from(usage).innerJoin(passes, eq(usage.key, sql`${MOVED} || ${passes.id}`)).where(eq(passes.code, x));
  assert.equal(moved, undefined, 'it is no move of the pass by itself');
});
test('whoever wants only the pass gets only that, and nothing is offered of somebody who has nothing or is kept out', async () => {
  const a = await driver(60), b = await driver(0), c = await driver(70), [x, y, z] = await give({ kind: 'gift', name: 'x', hours: 24, n: 3 }), other = randomUUID();
  assert.deepEqual([await claim(x, a.id), await claim(y, b.id), await claim(z, c.id)], ['ok', 'ok', 'ok']);
  assert.equal((await M.behind(x, other)).is, 'ok');
  assert.deepEqual([await claim(x, other), await money(a.id), await money(other)], ['ok', 60, null]);
  assert.equal((await M.behind(y, randomUUID())).is, 'none');
  await keepOut('banned', c.id, Date.now() + 3600e3);
  assert.equal((await M.behind(z, randomUUID())).is, 'none');
});
test('the code of a prize, which many have seen, never offers what its winner has', async () => {
  const a = await driver(90), [x] = await give({ kind: 'prize', name: 'x', hours: 24 });
  assert.equal(await claim(x, a.id), 'ok');
  const [p] = await (await db()).select().from(passes).where(eq(passes.code, x));
  assert.deepEqual([(await M.behind(x, randomUUID())).is, (await M.behind(p.mine!, randomUUID())).is], ['none', 'ok']);
});

/** They were last there so many hours ago, and had begun a day before. */
const gone = async (id: string, hours: number) => { await rows(sql`update players set seen_at = now() - ${hours}::int * interval '1 hour', created_at = now() - ${hours + 24}::int * interval '1 hour' where id = ${id}`), await rows(sql`update sessions set seen_at = now() - ${hours}::int * interval '1 hour' where player_id = ${id}`); };
const rode = (id: string, done: number) => rows(sql`update saves set items = items || jsonb_build_object('tarifas', ${JSON.stringify({ money: done, done, good: done, stars: [5] })}::text) where player_id = ${id}`);
const clear = () => rows(sql`delete from left_behind`), lefts = async () => (await (await db()).select().from(T.left)).length;
test('whoever has lost a browser and has driven a little since gets it offered too, and sees what goes for it', async () => {
  await clear();
  const a = await driver(200), [x] = await give({ kind: 'gift', name: 'x', hours: 24 });
  assert.equal(await claim(x, a.id), 'ok'), await gone(a.id, 5);
  const b = await driver(8);
  assert.equal((await M.behind(x, b.id)).is, 'none', 'as many rides here as there'), await rode(b.id, 2);
  const is = await M.behind(x, b.id);
  assert.ok(is.is === 'ok' && is.mine && !is.here);
  assert.deepEqual([is.has.money, is.mine.done, await money(b.id)], [200, 2, 2]);
  assert.equal((await M.take(is.code, randomUUID())).is, 'unknown', 'and nobody else can use that code');
  const got = await M.take(is.code, b.id);
  assert.ok(got.is === 'ok');
  assert.deepEqual([await money(got.to), (await S.before(got.to))?.done, await lefts()], [200, 2, 0], 'what went for it stays for a while');
  assert.ok(await S.restore(got.to)), assert.deepEqual([await money(got.to), (await S.before(got.to))?.money], [2, 200]);
});
test('whoever took only the pass can still come back for the rest, until it has come or is deleted', async () => {
  await clear();
  const [x, y] = await give({ kind: 'gift', name: 'x', hours: 24, n: 2 }), a = await driver(150), c = await driver(90);
  assert.deepEqual([await claim(x, a.id), await claim(y, c.id)], ['ok', 'ok']), await gone(a.id, 5), await gone(c.id, 5);
  const b = await driver(3), e = await driver(3);
  await rode(b.id, 1), await rode(e.id, 1);
  assert.deepEqual([await claim(x, b.id), await claim(y, e.id), await lefts()], ['ok', 'ok', 2]);
  const { handed } = await import('./left');
  assert.deepEqual([(await handed(b.id)).map((h) => [h.from, h.to]), (await handed(a.id)).length], [[[a.id, b.id]], 1]);
  const is = await M.behind(x, b.id);
  assert.ok(is.is === 'ok' && is.here);
  const got = await M.take(is.code, b.id);
  assert.ok(got.is === 'ok');
  assert.deepEqual([await money(got.to), (await hold([got.to])).size, (await M.behind(x, got.to)).is, await lefts()], [150, 1, 'none', 1]);
  await (await import('./play')).forget(c.id);
  assert.deepEqual([await lefts(), (await M.behind(y, e.id)).is], [0, 'none']);
});
test('two who share a pass are never offered what the other has, and after 30 days nobody knows who had it', async () => {
  const [x] = await give({ kind: 'gift', name: 'x', hours: 24 * 60 }), a = await driver(150), b = await driver(3);
  await clear(), await rode(b.id, 1), assert.equal(await claim(x, a.id), 'ok');
  await rows(sql`update players set seen_at = now() where id = ${a.id}`);
  assert.equal((await M.behind(x, b.id)).is, 'none', 'the other one was there after this one had begun');
  assert.deepEqual([await claim(x, b.id), (await M.behind(x, b.id)).is, (await M.behind(x, a.id)).is], ['ok', 'none', 'none']);
  const none = await driver(0), [y] = await give({ kind: 'gift', name: 'x', hours: 24 }), n = await lefts();
  assert.deepEqual([await claim(y, none.id), await claim(y, b.id), (await lefts()) - n], ['ok', 'ok', 0], 'nobody is kept who has left nothing');
  await rows(sql`update left_behind set at = now() - interval '31 days'`);
  const { last, tidyLeft } = await import('./left'), [p] = await (await db()).select().from(passes).where(eq(passes.code, x));
  assert.equal(await last(p.id), null), await tidyLeft(), assert.equal(await lefts(), 0);
});
