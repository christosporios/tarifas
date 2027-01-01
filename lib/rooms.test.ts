// Which of the two servers of Athens somebody drives on.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, beforeEach, mock, test } from 'node:test';
import { fresh } from './fresh';

const now: Record<string, { licences: number; waiting: number; n: number } | null> = {};
let old = false; // whether the city servers are from before they could say what somebody has
const has: Record<string, { cab: boolean; since: number } | null> = {};
const hers: { thessaloniki: { cab: boolean; since: number } | 'silent' | null } = { thessaloniki: null };
const server = createServer((req, res) => {
  if (req.url!.includes('/thessaloniki/') && req.url!.endsWith('/city/holds')) return void (hers.thessaloniki === 'silent' ? res.writeHead(502).end() : res.end(JSON.stringify({ has: hers.thessaloniki })));
  const c = now[req.url!.startsWith('/athens2/') ? 'athens2' : req.url!.startsWith('/thessaloniki/') ? 'thessaloniki' : req.url!.startsWith('/city/') ? 'athens' : ''];
  if (!c) return void res.writeHead(502).end();
  if (req.url!.endsWith('/city/holds') && old) return void res.writeHead(404).end();
  if (req.url!.endsWith('/city/holds')) return void res.end(JSON.stringify({ has: has[req.url!.startsWith('/athens2/') ? 'athens2' : 'athens'] ?? null }));
  res.end(JSON.stringify({ licences: c.licences, offered: 0, waiting: c.waiting, drivers: Array.from({ length: c.n }, (_, i) => ({ id: String(i), licence: i, at: null, idle: false, away: false, paid: false, trip: null })) }));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', CITY_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}` });
const { db } = await import('./db'), t = await import('../db/schema'), { choose, keeps, place, resting, seats } = await import('./rooms'), { closed, opened, running, stands } = await import('./cities'), { KEEP, settle } = await import('./settings'), { isFor } = await import('./updates');
const later = Date.now() + 10_000, id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, A = 'athens', B = 'athens2', both = [A, B] as const;
const seat = (free: number, waiting = 0, driving = 100, licences = 135) => ({ free, waiting, driving, licences });

/** At home everybody is an admin (isScout in ./cities). Gives what ends it. */
const players = () => { const env = process.env as Record<string, string>, was = env.NODE_ENV; env.NODE_ENV = 'production'; return () => void (was === undefined ? delete env.NODE_ENV : (env.NODE_ENV = was)); };
before(async () => void (await fresh()));
beforeEach(() => void Object.assign(now, { athens: { licences: 135, waiting: 0, n: 100 }, athens2: { licences: 135, waiting: 0, n: 10 } }));
after(() => void server.close());

test('everybody new goes to the larger one, also into its queue, as long as it answers', () => {
  const big = (free: number, waiting = 0) => seat(free, waiting, 350 - free, 350), small = (free: number, waiting = 0) => seat(free, waiting, 175 - free, 175);
  assert.equal(choose([...both], { athens: big(3), athens2: small(170) }), A);
  assert.equal(choose([...both], { athens: big(0, 12), athens2: small(170) }), A, 'nobody gets in before those who wait');
  assert.equal(choose([...both], { athens2: small(170) }), B);
  assert.equal(choose([...both], { athens: seat(0), athens2: seat(0) }), A, 'the same on both: the first one');
});
test('friends drive together, unless that means a queue', () => {
  const friends = { athens2: 1 };
  assert.equal(choose([...both], { athens: seat(40), athens2: seat(2) }, { friends }), B);
  assert.equal(choose([...both], { athens: seat(40), athens2: seat(0, 9) }, { friends }), A);
  assert.equal(choose([...both], { athens: seat(0, 200), athens2: seat(0, 10) }, { friends }), B, 'a queue on both: then the one with the friend');
  assert.equal(choose([...both], { athens: seat(0, 200), athens2: seat(90) }, { paid: true, friends: { athens: 1 } }), A, 'with a pass nobody waits');
});
test('with a pass to where most licences are left, above them too, but not where every cab is out', () => {
  const to = (a: number, ofA: number, b: number, ofB: number, friends = {}) => choose([...both], { athens: seat(0, 99, a, ofA), athens2: seat(0, 99, b, ofB) }, { paid: true, friends });
  assert.equal(to(121, 70, 197, 200), B, 'an admin wants fewer on the first');
  assert.equal(to(121, 70, 219, 200), B);
  assert.equal(to(121, 70, 220, 200), A, 'the second has no cab left');
  assert.equal(to(121, 70, 220, 200, { athens2: 2 }), A, 'not even for a friend');
  assert.equal(to(121, 200, 197, 200), A, 'the same number on both: where fewer drive');
  assert.equal(to(220, 200, 220, 200), A, 'both are full: the first one');
});
test('with a pass too the larger one first, and the other from when it is nearly full', () => {
  const C = 'thessaloniki', D = 'thessaloniki2';
  const to = (c: number, d: number, more: Parameters<typeof choose>[2] = {}, ofC = 100, ofD = 190) => choose([C, D], { [C]: seat(Math.max(0, ofC - c), 0, c, ofC), [D]: seat(Math.max(0, ofD - d), 0, d, ofD) }, more);
  assert.deepEqual([to(16, 105, { paid: true }), to(16, 175, { paid: true }), to(16, 175)], [D, C, D]);
  assert.deepEqual([to(16, 105, { was: C }), to(16, 105, { friends: { [C]: 1 } })], [C, C], 'whoever drives there stays, and a friend counts for more');
  assert.equal(to(16, 105, {}, 200, 190), C, 'the larger one is the one with more licences');
});
test('whoever is on one stays there, as long as it answers', () => {
  assert.equal(choose([...both], { athens: seat(0, 350), athens2: seat(90) }, { was: A }), A);
  assert.equal(choose([...both], { athens2: seat(90) }, { was: A }), B, 'it is gone');
  assert.equal(choose([...both], {}, { was: B }), B, 'nobody answers: no reason to move');
  assert.equal(choose([...both], {}), A);
  assert.equal(choose([...both], { athens: seat(5), athens2: seat(90) }, { was: 'patra' }), A);
});
test('before it is open nobody is sent there, and then everybody without choosing', async () => {
  const me = { at: A, paid: false, friend: null } as const;
  assert.equal(await place(id(1), me), A);
  assert.deepEqual(await running(), [A]);
  await settle({ open: [B] });
  mock.method(Date, 'now', () => later); // the web looks again every few seconds
  assert.deepEqual([await running(), await opened()], [[A, B], []], 'the page has no other city to show: it is the same one');
  assert.equal(await place(id(1), me), A);
  assert.equal(await place(id(1), { ...me, was: A }), A);
  assert.equal(await place(id(1), { at: 'patra', paid: false, friend: null }), undefined, 'a city with one server');
});
test('a link from a friend leads to where that friend drives', async () => {
  const d = await db();
  await d.insert(t.players).values([1, 2, 3].map((n) => ({ id: id(n) }))).onConflictDoNothing();
  await d.insert(t.sessions).values([{ playerId: id(2), city: B, seenAt: new Date() }]);
  await d.insert(t.mates).values({ from: id(2), to: id(3), state: 'friends', city: A, fromCab: 7, toCab: 9 });
  assert.equal(await place(id(3), { at: A, paid: false, friend: null }), B);
  assert.equal(await place(id(1), { at: A, paid: false, friend: null }), A, 'who has none goes to the larger one');
});
test('whoever still has a cab or a place on one goes back there, also if their page does not know it', async () => {
  const me = { at: A, paid: false, friend: null } as const, set = (a: typeof has[string], b: typeof has[string]) => Object.assign(has, { athens: a, athens2: b });
  assert.equal(await place(id(9), me), A, 'with nothing anywhere: the larger one');
  set(null, { cab: false, since: 100 });
  assert.equal(await place(id(9), me), B, 'two hours in the queue are not lost');
  set({ cab: false, since: 100 }, { cab: false, since: 900 });
  assert.equal(await place(id(9), me), A, 'the place that is older');
  set({ cab: false, since: 100 }, { cab: true, since: 900 });
  assert.equal(await place(id(9), me), B, 'a cab before a place');
  assert.equal(await place(id(9), { ...me, was: A }), A, 'unless they say where they want to go');
  set(null, null);
  old = true;
  assert.equal(await place(id(9), me), A, 'a city that cannot tell yet: the first one, where pages from before there was a second are');
  assert.equal(await place(id(9), { ...me, was: B }), B);
  old = false;
});
test('while a server changes to a new version nobody loses their place in its queue, and after five minutes it counts as gone', async () => {
  let t = later + 60_000;
  mock.method(Date, 'now', () => t);
  const me = { at: A, was: A, paid: false, friend: null } as const;
  assert.equal(await place(id(8), me), A);
  now.athens = null, t += 60_000; // and what everybody shares is old by then
  assert.equal(await place(id(8), me), A, 'it does not answer for a moment');
  t += 300_000;
  await place(id(8), me), await new Promise((r) => setTimeout(r, 50));
  assert.equal(await place(id(8), me), B, 'it is gone');
});
test('news for Athens are for both of its servers', () => {
  const n = { city: A, at: Date.now() };
  assert.deepEqual([isFor(n, undefined, A), isFor(n, undefined, B), isFor(n, undefined, 'patra'), isFor({ ...n, city: B }, undefined, A)], [true, true, false, false]);
});
test('the smaller server rests until many wait for the larger one', () => {
  const C = 'thessaloniki', D = 'thessaloniki2', all = (a: number, d: number, b = 0) => ({ [A]: seat(0, a, 350, 350), [B]: seat(170, b, 5, 175), [C]: seat(96, 0, 4, 100), [D]: seat(0, d, 250, 250) });
  const none = { queues: {} }, set = { queues: { [C]: { opens: 10, stays: 5 } } };
  assert.deepEqual(resting([A, B, C, D, 'patra'], all(0, 30), none), [B, C]);
  assert.deepEqual(resting([A, B, C, D], all(30, 31), none), [B], 'Thessaloniki needs both');
  assert.deepEqual(resting([A, B], all(5, 0, 2), none), [], 'somebody waits there');
  assert.deepEqual(resting([A, B], { [B]: seat(170, 0, 5, 175) }, none), [], 'the larger one does not answer');
  assert.deepEqual(keeps([A, B, D, 'patra'], all(40, 0), none), { [A]: KEEP, [D]: KEEP });
  assert.deepEqual([resting([A, B, C, D], all(11, 10), set), resting([A, B, C, D], all(11, 11), set)], [[B, C], [B]], 'an admin has said another number, for Thessaloniki alone');
  assert.deepEqual(keeps([A, B, C, D], all(40, 11), set), { [A]: KEEP, [D]: 5 });
});
test('whoever drives on the smaller server goes on there, and the next time they are with the others', async () => {
  const asPlayer = players();
  let t = later + 3_600_000;
  mock.method(Date, 'now', () => t);
  Object.assign(now, { athens: { licences: 350, waiting: 0, n: 100 }, athens2: { licences: 175, waiting: 0, n: 5 } });
  const me = { at: A, was: B, paid: false, friend: null } as const;
  await place(id(7), me), await new Promise((r) => setTimeout(r, 50));
  Object.assign(has, { athens: null, athens2: { cab: true, since: 1 } });
  assert.equal(await place(id(7), me), B);
  has.athens2 = null;
  assert.equal(await place(id(7), me), A);
  Object.assign(now.athens!, { n: 350, waiting: 16 }), t += 60_000;
  await place(id(7), me), await new Promise((r) => setTimeout(r, 50));
  assert.equal(await place(id(7), me), B, 'they come from the queue of the first one');
  asPlayer();
});
test('the first server of a city can close while the second goes on', async () => {
  const C = 'thessaloniki', D = 'thessaloniki2';
  assert.deepEqual([stands(C, [D]), stands(D, [D]), stands(D, [C]), stands(C, [B]), stands(A, [])], [true, true, false, false, true], 'the page is that of the first');
  await settle({ open: [D] });
  mock.method(Date, 'now', () => later + 7_200_000);
  await running(), await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual([await running(), await opened()], [[A, D], [C]]);
  assert.deepEqual((await closed()).sort(), [B, C]);
});
test('whoever drives on a server that has closed keeps the cab while it changes to a new version, but not a place in its queue', async () => {
  const asPlayer = players();
  const C = 'thessaloniki', me = { at: C, was: C, paid: false, friend: null } as const;
  mock.method(Date, 'now', () => later + 7_300_000);
  now.thessaloniki = { licences: 100, waiting: 0, n: 3 };
  await seats(), await new Promise((r) => setTimeout(r, 50));
  hers.thessaloniki = { cab: true, since: 1 };
  assert.equal(await place(id(6), me), C);
  hers.thessaloniki = 'silent';
  assert.equal(await place(id(6), me), C);
  hers.thessaloniki = { cab: false, since: 1 };
  assert.equal(await place(id(6), me), 'thessaloniki2');
  hers.thessaloniki = null;
  assert.equal(await place(id(6), me), 'thessaloniki2');
  asPlayer();
  assert.equal(await place(id(6), me), C, 'an admin may look at it all the same');
});
