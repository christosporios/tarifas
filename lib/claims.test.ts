import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { eq, sql } = await import('drizzle-orm'), { db, rows } = await import('./db'), { players, sessions, rides, saves, talks } = await import('../db/schema'), M = await import('./moves'), C = await import('./claims'), { ban, seen } = await import('./bans'), { quieten, strikes } = await import('./moderate'), { settled } = await import('./settings'), { forget } = await import('./play'), { since } = await import('./changes');
before(async () => void (await fresh()));

const HOUR = 3600e3, DAY = 24 * HOUR, day = (ago: number) => new Date(Date.now() - ago).toLocaleDateString('sv', { timeZone: 'Europe/Athens' });
let street = 0;
const ip = () => `10.0.${street >> 8}.${street++ & 255}`;
/** Somebody with 20 rides and 200 €, who drove from ten days ago until `ago`. */
async function lost({ at = ip(), ago = 20 * HOUR } = {}) {
  const id = randomUUID(), d = await db(), [first, last] = [Date.now() - 10 * DAY, Date.now() - ago].map((t) => new Date(t));
  await d.insert(players).values({ id, createdAt: first, seenAt: last } as never);
  for (const t of [first, last]) await d.insert(sessions).values({ playerId: id, startedAt: t, seenAt: t, droveAt: t, seconds: 900, city: 'athens' } as never);
  await d.insert(saves).values({ playerId: id, v: randomUUID(), items: { tarifas: JSON.stringify({ money: 200, done: 20, good: 20, stars: [5] }), 'tarifas-bought': '{"has":["gps","tree","leopard"]}' }, streets: {} } as never);
  await seen(id, at);
  return { id, at, ago };
}
async function newcomer(at: string, ago = HOUR) {
  const id = randomUUID();
  await (await db()).insert(players).values({ id, createdAt: new Date(Date.now() - ago) } as never), await seen(id, at);
  return id;
}
type Old = Awaited<ReturnType<typeof lost>>;
const says = (old: Old, mine: string, o = {}) => C.claim({ old: old.id, mine, city: 'athens', last: day(old.ago), rides: 21, ...o }, 'christos');
const ALL = { first: day(10 * DAY), euros: 190 };
const money = async (id: string) => JSON.parse((await (await db()).select().from(saves).where(eq(saves.playerId, id)))[0]?.items.tarifas || '{}').money ?? null;
const got = async (code: string | undefined, by: string) => { const is = await M.take(code!, by); assert.equal(is.is, 'ok'); return (is as { to: string }).to; };

test('whoever comes from the same address and knows one thing that others do not gets it, for a day', async () => {
  const a = await lost(), b = await newcomer(a.at), is = await says(a, b);
  assert.deepEqual([is.error, is.home, is.fits], [undefined, true, ['rides']]);
  assert.match(is.ok!, /^Ισχύει ως .+«Έχω κωδικό»\.$/);
  const [{ left }] = await rows<{ left: number }>(sql`select (extract(epoch from until - now()) / 3600)::float8 as left from moves where from_id = ${a.id}`);
  assert.ok(Math.abs(left - 24) < 0.1);
  const to = await got(is.code, b);
  assert.deepEqual([await money(to), await money(a.id)], [200, null]);
  assert.deepEqual((await C.claims(to)).map((c) => [c.old, c.mine, c.by, c.ok, c.used]), [[a.id, b, 'christos', true, true]]);
  assert.ok(!(await since(1)).some((c) => c.what === 'progress code'));
});
test('the code is good in that one browser alone, so nobody can pass it on, and once', async () => {
  const a = await lost(), b = await newcomer(a.at), friend = await newcomer(a.at), { code } = await says(a, b);
  assert.deepEqual([(await M.look(code!, friend)).is, (await M.take(code!, friend)).is, (await M.take(code!, randomUUID())).is, await money(a.id)], ['unknown', 'unknown', 'unknown', 200]);
  const to = await got(code, b);
  assert.equal(await got(code, b), to, 'who did not hear the answer has it all the same');
  assert.deepEqual([(await M.take(code!, friend)).is, await money(to)], ['over', 200]);
});
test('what everybody can see or hear is not enough', async () => {
  const a = await lost(), b = await newcomer(a.at), is = await says(a, b, { rides: undefined });
  assert.ok(!is.code && /ξέρει μόνο/.test(is.error!));
  assert.deepEqual((await C.claims(a.id)).map((c) => c.ok), [false], 'and it is written down');
  for (const wrong of [{ last: day(5 * DAY) }, { city: 'volos' as const }]) { const o = await lost(), r = await says(o, await newcomer(o.at), wrong); assert.ok(!r.code && /δεν ταιριάζει/.test(r.error!)); }
  for (const [things, fits] of [[['gps', 'tree'], ['things']], [['gps'], []], [['gps', 'tyres'], []]] as const) { const o = await lost(), r = await says(o, await newcomer(o.at), { rides: undefined, things: [...things] }); assert.deepEqual(r.fits, fits); }
});
test('from another address three things have to fit, and the old one has to be away for two days', async () => {
  const a = await lost({ ago: 3 * DAY }), b = await newcomer(ip());
  assert.match((await says(a, b)).error!, /διεύθυνση/);
  assert.ok((await says(a, b, ALL)).code);
  const now = await lost(), r = await says(now, await newcomer(ip()), ALL);
  assert.ok(!r.code && /48 ώρες/.test(r.error!));
  const both = await lost({ ago: 3 * DAY }), other = await newcomer(both.at, 5 * DAY); // in that browser somebody already played when the old one was still there
  assert.equal((await says(both, other)).home, false);
  const mobile = ip(), d = await db(), c = await lost({ at: mobile });
  for (let i = 0; i < 5; i++) { const id = await newcomer(mobile), [s] = await d.insert(sessions).values({ playerId: id } as never).returning(); await d.insert(rides).values({ id: randomUUID(), sessionId: s.id, playerId: id, outcome: 'paid' } as never); }
  assert.equal((await says(c, await newcomer(mobile))).home, false, 'strangers share that one');
});
test('it ends when somebody plays in the old browser after all', async () => {
  const a = await lost(), b = await newcomer(a.at), { code } = await says(a, b);
  await (await db()).update(players).set({ seenAt: new Date(Date.now() + 1000) }).where(eq(players.id, a.id));
  assert.deepEqual([(await M.look(code!, b)).is, (await M.take(code!, b)).is, await money(a.id)], ['over', 'over', 200]);
});
test('three claims in a week for one player, also from different browsers, and from one browser on different players', async () => {
  const a = await lost();
  for (let i = 0; i < C.TRIES; i++) assert.ok((await says(a, await newcomer(a.at), { rides: 999 })).error);
  assert.match((await says(a, await newcomer(a.at))).error!, /Έγιναν ήδη/);
  const b = await newcomer(ip());
  for (let i = 0; i < C.TRIES; i++) assert.ok((await says(await lost(), b)).error);
  assert.match((await says(await lost({ ago: 3 * DAY }), b, ALL)).error!, /Έγιναν ήδη/);
});
test('nobody gets two in a month, neither the same progress nor the same person, in whichever browser', async () => {
  const a = await lost(), b = await newcomer(a.at), to = await got((await says(a, b)).code, b), d = await db();
  const other = await lost({ ago: 3 * DAY }), more = { ...other, id: to as typeof other.id, ago: 20 * HOUR };
  assert.match((await says(more, await newcomer(ip()), ALL)).error!, /30 μέρες/, 'the same progress');
  assert.match((await says(other, to, ALL)).error!, /30 μέρες/, 'the same player');
  assert.match((await says(other, await newcomer(a.at), ALL)).error!, /30 μέρες/, 'the same address');
  await rows(sql`update moves set used_at = used_at - interval '31 days' where to_id = ${to}`);
  assert.ok((await says(other, await newcomer(a.at), ALL)).code);
  assert.ok(d);
});
test('silences and strikes come along, and a ban stops it, before the code and after', async () => {
  const a = await lost(), b = await newcomer(a.at), until = Date.now() + 5 * HOUR, d = await db();
  await quieten(a.id, until), await d.insert(talks).values({ playerId: a.id, at: new Date(), secs: 2, strike: 'attack' } as never);
  const to = await got((await says(a, b)).code, b);
  assert.deepEqual([(await settled()).quiet[to], (await strikes(to)).length], [until, 1]);
  const c = await lost(), e = await newcomer(c.at), { code } = await says(c, e);
  await ban(c.id, until);
  assert.deepEqual([(await M.take(code!, e)).is, (await says(c, e)).code], ['out', undefined]);
});
test('nor is it a way in for somebody else at the address who is kept out or off the air', async () => {
  const a = await lost({ ago: 3 * DAY }), at = ip(), bad = await newcomer(at), b = await newcomer(at);
  await ban(bad, Date.now() + DAY);
  assert.match((await says(a, b, ALL)).error!, /αποκλειστεί/);
  await ban(bad, 0), await quieten(bad, Date.now() + DAY);
  assert.match((await says(a, b, ALL)).error!, /ασύρματος/);
  await quieten(bad, 0);
  assert.ok((await says(a, b, ALL)).code);
});
test('whoever has everything deleted is no longer named there, and the claim still counts', async () => {
  const a = await lost(), b = await newcomer(a.at);
  await says(a, b, { rides: 999 }), await forget(b);
  assert.deepEqual([(await C.claims(b)).length, (await C.claims(a.id)).length], [0, 1]);
});
test('a pass that the old browser had counts like its address, if the new one began afterwards', async () => {
  const { give } = await import('./codes'), { claim } = await import('./pay'), a = await lost(), b = await newcomer(ip()), [x] = await give({ kind: 'gift', name: 'x', hours: 24 });
  assert.equal((await says(a, b)).code, undefined, 'another address, and one thing');
  assert.deepEqual([await claim(x, a.id), await claim(x, b)], ['ok', 'ok']);
  const is = await says(a, b);
  assert.deepEqual([is.error, is.home, is.fits], [undefined, true, ['rides']]);
});
