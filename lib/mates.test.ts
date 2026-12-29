import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { rows } = await import('./db'), M = await import('./mates'), { seen } = await import('./bans'), { settle } = await import('./settings'), { MINOR, EVER } = await import('./terms'), { forget } = await import('./play'), moves = await import('./moves'), S = await import('./saves'), { copy } = await import('./kept');

before(async () => void (await fresh()));
beforeEach(() => settle({ quiet: {}, banned: {}, mates: 'on' }));

/** Somebody in a taxi of their own. new: without a finished ride. */
let taxi = 0;
type Who = { id: string; licence: number };
async function driver(ridden = true): Promise<Who> {
  const id = randomUUID();
  await rows(sql`insert into players (id) values (${id})`);
  if (ridden) await rows(sql`insert into sessions (id, player_id) values (${id}, ${id})`), await rows(sql`insert into rides (id, session_id, player_id, outcome, fare) values (${id}, ${id}, ${id}, 'paid', 9)`);
  return { id, licence: ++taxi };
}
const ask = (a: Who, b: Who, deaf = false) => M.ask(a.id, a.licence, { ...b, deaf }, 'athens');
const has = async (a: Who, where?: Map<string, { city: string; licence: number }>) => { const { asks, friends, blocked } = await M.list(a.id, where); return { asks: asks.map((x) => x.was), friends: friends.map((x) => x.was), blocked: blocked.map((x) => x.was) }; };
const NONE = { asks: [], friends: [], blocked: [] };
const first = async (a: Who, of: 'asks' | 'friends' | 'blocked') => (await M.list(a.id))[of][0].id;
const befriend = async (a: Who, b: Who) => { await ask(a, b); assert.ok(await M.answer(b.id, await first(b, 'asks'), 'yes')); };
const later = async (days: number) => { for (const t of ['mates', 'mate_asks']) await rows(sql`update ${sql.identifier(t)} set at = at - ${days}::int * interval '1 day'`); };

test('nothing happens until the other one says yes, and then both see it', async () => {
  const [a, b, c] = await Promise.all([driver(), driver(), driver()]);
  assert.equal(await ask(a, b), 'sent');
  assert.deepEqual([await has(a), await has(b), await has(c)], [NONE, { ...NONE, asks: [a.licence] }, NONE]);
  const id = await first(b, 'asks');
  assert.deepEqual([await M.answer(a.id, id, 'yes'), await M.answer(c.id, id, 'yes'), await M.answer(randomUUID(), id, 'block')], [false, false, false], 'nobody else answers it');
  assert.deepEqual([await M.answer(b.id, id, 'yes'), await M.answer(b.id, id, 'yes')], [true, false]);
  const where = new Map([[b.id, { city: 'thessaloniki', licence: 77 }]]), { friends } = await M.list(a.id, where);
  assert.deepEqual([friends[0].was, friends[0].now, friends[0].met], [b.licence, { city: 'thessaloniki', licence: 77 }, 'athens']);
  assert.deepEqual((await has(b)).friends, [a.licence]);
  assert.ok(!JSON.stringify([await M.list(a.id, where), await M.list(b.id, where)]).match(new RegExp(`${a.id}|${b.id}`)), 'who they are stays here');
  assert.equal(await ask(a, b), 'friends');
});
test('whoever is refused is not told, and cannot ask again, but can be asked', async () => {
  const [a, b] = [await driver(), await driver()];
  await ask(a, b);
  assert.ok(await M.answer(b.id, await first(b, 'asks'), 'no'));
  assert.deepEqual([await has(a), await has(b), await ask(a, b), await has(b)], [NONE, NONE, 'sent', NONE]);
  await later(400);
  assert.deepEqual([await ask(a, b), await has(b)], ['sent', NONE], 'not a year later either');
  assert.deepEqual([await ask(b, a), await has(a)], ['sent', { ...NONE, asks: [b.licence] }]);
  assert.ok(await M.answer(a.id, await first(a, 'asks'), 'yes'));
  assert.deepEqual([(await has(a)).friends, (await has(b)).friends], [[b.licence], [a.licence]]);
});
test('two who ask each other are friends, also at the same moment', async () => {
  for (const at of ['one after the other', 'together']) {
    const [a, b] = [await driver(), await driver()];
    if (at === 'together') await Promise.all([ask(a, b), ask(b, a)]);
    else assert.deepEqual([await ask(a, b), await ask(b, a)], ['sent', 'friends']);
    if (!(await has(a)).friends.length) await M.answer(a.id, await first(a, 'asks'), 'yes'); // neither saw the other's
    assert.deepEqual([await has(a), await has(b)], [{ ...NONE, friends: [b.licence] }, { ...NONE, friends: [a.licence] }], at);
  }
});
test('a request that nobody answers is a no after two weeks', async () => {
  const [a, b] = [await driver(), await driver()];
  await ask(a, b), await later(M.LAPSE + 1);
  assert.deepEqual([await has(b), await ask(a, b), await has(b), (await M.circle([b.id])).asks], [NONE, 'sent', NONE, []]);
});
test('either of them can end it, and only whoever was let go of cannot ask again', async () => {
  for (const [who, other] of [[0, 1], [1, 0]]) {
    const two = [await driver(), await driver()], [me, them] = [two[who], two[other]];
    await befriend(two[0], two[1]);
    assert.ok(await M.answer(me.id, await first(me, 'friends'), 'drop'));
    assert.deepEqual([await has(me), await has(them), await ask(them, me), await has(me)], [NONE, NONE, 'sent', NONE]);
    assert.deepEqual([await ask(me, them), await has(them)], ['sent', { ...NONE, asks: [me.licence] }]);
  }
});
test('whoever is blocked is not heard and cannot ask, until they are let off, and then still cannot ask', async () => {
  for (const [who, other] of [[0, 1], [1, 0]]) {
    const two = [await driver(), await driver()], [me, them] = [two[who], two[other]];
    await befriend(two[0], two[1]);
    assert.ok(await M.answer(me.id, await first(me, 'friends'), 'block'));
    assert.deepEqual([await has(me), await has(them), await ask(them, me), await has(me)], [{ ...NONE, blocked: [them.licence] }, NONE, 'sent', { ...NONE, blocked: [them.licence] }]);
    assert.deepEqual(await M.circle([me.id, them.id]), { friends: [], asks: [], blocked: [{ by: me.id, whom: them.id }] });
    const id = await first(me, 'blocked');
    assert.deepEqual([await M.answer(them.id, id, 'free'), await M.answer(me.id, id, 'free'), await has(me), await ask(them, me), await has(me)], [false, true, NONE, 'sent', NONE]);
  }
  const [a, b] = [await driver(), await driver()];
  await ask(a, b);
  assert.ok(await M.answer(b.id, await first(b, 'asks'), 'block'), 'a request too');
  assert.deepEqual((await has(b)).blocked, [a.licence]);
  await settle({ mates: 'off' });
  assert.deepEqual((await M.circle([a.id, b.id])).blocked, [{ by: b.id, whom: a.id }], 'also while friends are switched off');
});
test('what somebody calls a friend only they see, and it goes with the friend', async () => {
  const says = async (a: Who, of: 'friends' | 'blocked' = 'friends') => (await M.list(a.id))[of].map((f) => f.says);
  for (const [who, other] of [[0, 1], [1, 0]]) {
    const two = [await driver(), await driver()], [me, them] = [two[who], two[other]], stranger = await driver();
    await ask(two[0], two[1]);
    const id = await first(two[1], 'asks');
    assert.equal(await M.call(me.id, id, 'νωρίς'), false, 'not before they are friends');
    await M.answer(two[1].id, id, 'yes');
    assert.deepEqual([await M.call(me.id, id, '  ο\n Νίκος \u202e από  το λιμάνι του Πειραιά '), await M.call(stranger.id, id, 'x')], [true, false]);
    assert.deepEqual([await says(me), await says(them)], [['ο Νίκος από το λιμάνι το'], [undefined]]);
    assert.deepEqual((await M.circle([me.id, them.id])).friends.map((f) => [f.of === me.id, f.says ?? null]).sort(), [[false, null], [true, 'ο Νίκος από το λιμάνι το']]);
    assert.ok(!JSON.stringify([await M.own(them.id), await M.list(them.id)]).includes('Νίκος') && JSON.stringify(await M.own(me.id)).includes('Νίκος'));
    await M.call(them.id, id, 'Μαρία'), await M.answer(me.id, id, 'block');
    assert.deepEqual([await says(me, 'blocked'), await rows(sql`select from_says, to_says from mates where id = ${id}`)], [['ο Νίκος από το λιμάνι το'], [{ from_says: null, to_says: 'ο Νίκος από το λιμάνι το' }]]);
    await M.answer(me.id, id, 'free');
    assert.deepEqual(await rows(sql`select from_says, to_says from mates where id = ${id}`), [{ from_says: null, to_says: null }]);
  }
  const [a, b] = [await driver(), await driver()];
  await befriend(a, b);
  const id = await first(a, 'friends');
  await M.call(a.id, id, 'Α'), await M.call(a.id, id, '  '), await M.call(b.id, id, 'Β');
  assert.deepEqual([await says(a), await says(b)], [[undefined], ['Β']]);
  await M.answer(a.id, id, 'drop');
  assert.deepEqual(await rows(sql`select from_says, to_says from mates where id = ${id}`), [{ from_says: null, to_says: null }]);
});
test('nobody can ask many in a day, nor before their first ride, nor while they are off the wireless', async () => {
  const a = await driver(), b = await driver(), fresh = await driver(false);
  for (let n = 0; n < M.DAILY; n++) assert.equal(await ask(a, await driver()), 'sent');
  assert.deepEqual([await ask(a, b), await has(b)], ['enough', NONE]);
  await later(1);
  assert.equal(await ask(a, b), 'sent');
  assert.equal(await ask(fresh, b), 'new');
  await settle({ quiet: { [a.id]: Date.now() + 60_000 } });
  assert.equal(await ask(a, await driver()), 'quiet');
  await settle({ quiet: {}, mates: 'off' });
  assert.deepEqual([await ask(a, await driver()), await M.circle([b.id])], ['off', { friends: [], asks: [], blocked: [] }]);
});
test('whoever does not want to be asked, has muted them or is a child hears nothing, and the other one does not learn it', async () => {
  const a = await driver(), [shy, child, deaf] = [await driver(), await driver(), await driver()];
  await M.hide(shy.id, true), await settle({ quiet: { [child.id]: MINOR } });
  assert.deepEqual([await ask(a, shy), await ask(a, child), await ask(a, deaf, true)], ['sent', 'sent', 'sent']);
  for (const who of [shy, child, deaf]) assert.deepEqual(await has(who), NONE);
  assert.equal((await M.list(shy.id)).shy, true);
  await M.hide(shy.id, false);
  assert.deepEqual([await ask(a, shy), await has(shy)], ['sent', { ...NONE, asks: [a.licence] }], 'they had not been asked');
  assert.deepEqual([await ask(a, deaf), await has(deaf)], ['sent', NONE], 'and this one had');
  assert.ok(EVER !== MINOR);
});
test('whoever is blocked does not come back in another browser', async () => {
  const [a, again, b, other] = [await driver(), await driver(), await driver(), await driver()];
  await seen(a.id, '7.7.7.7'), await seen(again.id, '7.7.7.7'), await seen(other.id, '8.8.8.8');
  await ask(a, b), await M.answer(b.id, await first(b, 'asks'), 'block');
  assert.deepEqual([await ask(again, b), await ask(other, b), (await has(b)).asks], ['sent', 'sent', [other.licence]]);
  for (let n = 0; n < 5; n++) await seen((await driver()).id, '7.7.7.7'); // a school, or a mobile network
  const third = await driver();
  await seen(third.id, '7.7.7.7'), await ask(third, b);
  assert.deepEqual((await has(b)).asks, [other.licence, third.licence]);
});
test('the city learns who is there with whom, each from their own side', async () => {
  const [a, b, c, away] = [await driver(), await driver(), await driver(), await driver()];
  await befriend(a, b), await befriend(a, away), await ask(c, a);
  const { friends, asks, blocked } = await M.circle([a.id, b.id, c.id]);
  assert.deepEqual([friends.map((f) => [f.of, f.is, f.was]), asks.map((x) => [x.of, x.was]), blocked], [[[a.id, b.id, b.licence], [b.id, a.id, a.licence]], [[a.id, c.licence]], []]);
  assert.deepEqual(await M.circle([]), { friends: [], asks: [], blocked: [] });
});
test('friends go along to another device, and so do blocks', async () => {
  const [old, now, friend, foe, both] = await Promise.all([driver(), driver(), driver(), driver(), driver()]);
  await S.save(old.id, S.Save.parse({ me: randomUUID(), v: [], all: true, items: { tarifas: JSON.stringify({ money: 90, done: 10, good: 10, stars: [5] }) }, streets: {} }));
  await befriend(old, friend), await befriend(now, both), await befriend(old, now);
  await ask(foe, old), await M.answer(old.id, await first(old, 'asks'), 'block'), await befriend(foe, now);
  await ask(both, old), await M.hide(old.id, true);
  const code = await moves.ask(old.id), is = await moves.take((code as { code: string }).code, now.id);
  assert.equal(is.is, 'ok');
  const me = { id: (is as { to: string }).to, licence: 0 }, mine = await has(me);
  assert.deepEqual([mine.friends.sort(), mine.asks, mine.blocked], [[friend.licence, both.licence].sort(), [], [foe.licence]], 'a block goes before a friend, and nobody is their own');
  assert.deepEqual([(await has(friend)).friends, (await has(both)).friends.length, (await has(foe)).friends, (await M.list(me.id)).shy], [[old.licence], 1, [], true]);
});
test('whoever has everything deleted is nobody’s friend, and their own copy says what there was', async () => {
  const [a, b, c] = [await driver(), await driver(), await driver()];
  await befriend(a, b), await ask(a, c), await M.answer(c.id, await first(c, 'asks'), 'no');
  const text = JSON.stringify(await copy(a.id)), own = await M.own(a.id);
  assert.deepEqual(own.map((o) => [o.taxi, o.is]), [[b.licence, 'you asked'], [c.licence, 'you asked'], [b.licence, 'friends']], 'not that it was refused');
  assert.ok(!text.includes(b.id) && !text.includes(c.id));
  await forget(a.id);
  assert.deepEqual([await has(b), await rows(sql`select 1 from mates where from_id = ${a.id} or to_id = ${a.id}`)], [NONE, []]);
});
test('nobody can find out who has refused them, by asking everybody again', async () => {
  const a = await driver(), [no, blocks, shy, child, plain] = [await driver(), await driver(), await driver(), await driver(), await driver()];
  await ask(a, no), await M.answer(no.id, await first(no, 'asks'), 'no'), await ask(a, blocks), await M.answer(blocks.id, await first(blocks, 'asks'), 'block');
  await M.hide(shy.id, true), await settle({ quiet: { [child.id]: MINOR } }), await later(1);
  const whom = [no, blocks, shy, child, plain], said = [];
  for (const b of whom) said.push(await ask(a, b));
  assert.deepEqual(said, whom.map(() => 'sent'));
  assert.deepEqual((await M.own(a.id)).slice(-5).map((o) => [o.taxi, o.is]), whom.map((b) => [b.licence, 'you asked']), 'nor in their copy');
  for (let n = 5; n < M.DAILY; n++) await ask(a, no);
  for (const b of whom) assert.equal(await ask(a, b), 'enough');
});
test('of whoever has asked it does not say where they drive', async () => {
  const [a, b] = [await driver(), await driver()], where = new Map([[a.id, { city: 'athens', licence: 5 }], [b.id, { city: 'athens', licence: 6 }]]);
  await ask(a, b);
  assert.equal('now' in (await M.list(b.id, where)).asks[0], false);
});
test('of a child nobody sees when they drive, also not a friend from before, and they do not get new ones', async () => {
  const [a, child, c] = [await driver(), await driver(), await driver()], where = new Map([a, child].map((d) => [d.id, { city: 'athens', licence: d.licence }]));
  await befriend(a, child), await ask(c, child), await ask(child, c);
  const [x, y] = [await driver(), await driver()];
  await ask(x, child), await ask(child, y);
  const [fromX, toY] = [(await M.list(child.id)).asks.at(-1)!.id, await first(y, 'asks')];
  await settle({ quiet: { [child.id]: MINOR } });
  assert.deepEqual([(await M.list(a.id, where)).friends.map((f) => f.now), (await M.circle([a.id, child.id, x.id, y.id]))], [[undefined], { friends: [], asks: [], blocked: [] }]);
  assert.deepEqual([await M.answer(child.id, fromX, 'yes'), await M.answer(y.id, toY, 'yes'), await ask(y, child), await has(y)], [false, false, 'sent', NONE]);
});
test('asking somebody whom one has blocked does not take the block back', async () => {
  const [a, b] = [await driver(), await driver()];
  await ask(b, a), await M.answer(a.id, await first(a, 'asks'), 'block');
  assert.deepEqual([await ask(a, b), await has(a), await has(b)], ['sent', { ...NONE, blocked: [b.licence] }, NONE], 'they know them by another number today');
});
/** They go on in another browser. Gives them there. */
async function goes(a: Who, dev: Who): Promise<Who> {
  const item = { tarifas: JSON.stringify({ money: 90, done: 10, good: 10, stars: [5] }) };
  const [{ n }] = await rows<{ n: number }>(sql`select count(*)::int as n from saves where player_id = ${a.id} and not moved`);
  if (!n) await S.save(a.id, S.Save.parse({ me: randomUUID(), v: [], all: true, items: item, streets: {} }));
  await rows(sql`update moves set used_at = used_at - interval '25 hours' where used_at is not null`);
  const is = await moves.take(((await moves.ask(a.id)) as { code: string }).code, dev.id);
  assert.equal(is.is, 'ok');
  return { id: (is as { to: string }).to, licence: ++taxi };
}
const deaf = async (by: Who, ...whom: Who[]) => { const { blocked } = await M.circle([by.id, ...whom.map((w) => w.id)]); return whom.map((w) => blocked.some((b) => b.by === by.id && b.whom === w.id)); };
test('whoever goes to another device is still refused and blocked in the browser they left, whichever came first', async () => {
  { // refused, and asked, before they went
    const [a, dev, no, blocks] = [await driver(), await driver(), await driver(), await driver()];
    await ask(a, no), await M.answer(no.id, await first(no, 'asks'), 'no'), await ask(a, blocks);
    const id = await first(blocks, 'asks');
    await goes(a, dev);
    assert.deepEqual([await ask(a, blocks), (await has(blocks)).asks], ['sent', [a.licence]], 'once');
    await M.answer(blocks.id, id, 'block');
    for (const left of [a, dev]) assert.deepEqual([await ask(left, no), await ask(left, blocks), await has(no)], ['sent', 'sent', NONE]);
    assert.deepEqual([await deaf(blocks, a, dev), await has(blocks)], [[true, true], { ...NONE, blocked: [a.licence] }]);
    await M.answer(blocks.id, id, 'free');
    assert.deepEqual(await deaf(blocks, a, dev), [false, false]);
  }
  { // friends, then they went, then blocked
    const [a, dev, f] = [await driver(), await driver(), await driver()];
    await befriend(a, f);
    const now = await goes(a, dev);
    await M.answer(f.id, await first(f, 'friends'), 'block');
    assert.deepEqual([await deaf(f, a, dev, now), await ask(a, f), (await has(f)).asks], [[true, true, true], 'sent', []]);
  }
  { // went first, and refused before they were friends
    const [a, dev, f] = [await driver(), await driver(), await driver()];
    await ask(a, f), await M.answer(f.id, await first(f, 'asks'), 'no');
    const now = await goes(a, dev);
    await befriend(f, now), await M.answer(f.id, await first(f, 'friends'), 'block');
    assert.deepEqual([await deaf(f, a, now), await ask(a, f), (await has(f)).asks], [[true, true], 'sent', []]);
  }
});
test('there and back again a request still waits, and the browser that somebody left is spared whom they have blocked', async () => {
  const [a, dev, f, foe, dev2] = [await driver(), await driver(), await driver(), await driver(), await driver()];
  await ask(a, f);
  const there = await goes(a, dev), back = await goes(there, a);
  assert.equal((await has(f)).asks.length, 1);
  assert.ok(await M.answer(f.id, await first(f, 'asks'), 'yes'));
  assert.equal((await has(back)).friends.length, 1);
  await ask(foe, back), await M.answer(back.id, await first(back, 'asks'), 'block');
  const third = await goes(back, dev2);
  assert.deepEqual([await deaf(third, foe), await deaf(back, foe), await deaf(a, foe), await deaf(f, foe)], [[true], [true], [true], [false]]);
  assert.deepEqual([await ask(foe, back), (await has(back)).asks], ['sent', []]);
  for (const old of [a, there, back, dev]) assert.equal((await rows(sql`select 1 from players where id = ${old.id} and went_id is not null`)).length, 1);
});
test('no more than ten wait for the same driver', async () => {
  const b = await driver();
  for (let n = 0; n < 12; n++) assert.equal(await ask(await driver(), b), 'sent');
  assert.equal((await has(b)).asks.length, 10);
});
