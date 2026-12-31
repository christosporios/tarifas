// Which of the two servers of Athens somebody drives on.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, beforeEach, mock, test } from 'node:test';
import { fresh } from './fresh';

const now: Record<string, { licences: number; waiting: number; n: number } | null> = {};
let old = false; // whether the city servers are from before they could say what somebody has
const has: Record<string, { cab: boolean; since: number } | null> = {};
const server = createServer((req, res) => {
  const c = now[req.url!.startsWith('/athens2/') ? 'athens2' : req.url!.startsWith('/city/') ? 'athens' : ''];
  if (!c) return void res.writeHead(502).end();
  if (req.url!.endsWith('/city/holds') && old) return void res.writeHead(404).end();
  if (req.url!.endsWith('/city/holds')) return void res.end(JSON.stringify({ has: has[req.url!.startsWith('/athens2/') ? 'athens2' : 'athens'] ?? null }));
  res.end(JSON.stringify({ licences: c.licences, offered: 0, waiting: c.waiting, drivers: Array.from({ length: c.n }, (_, i) => ({ id: String(i), licence: i, at: null, idle: false, away: false, paid: false, trip: null })) }));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', CITY_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}` });
const { db } = await import('./db'), t = await import('../db/schema'), { choose, place } = await import('./rooms'), { opened, running } = await import('./cities'), { settle } = await import('./settings'), { isFor } = await import('./updates');
const later = Date.now() + 10_000, id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, A = 'athens', B = 'athens2', both = [A, B] as const;
const seat = (free: number, waiting = 0, driving = 100, licences = 135) => ({ free, waiting, driving, licences });

before(async () => void (await fresh()));
beforeEach(() => void Object.assign(now, { athens: { licences: 135, waiting: 0, n: 100 }, athens2: { licences: 200, waiting: 0, n: 10 } }));
after(() => void server.close());

test('where there is room, and with none anywhere where fewer wait', () => {
  assert.equal(choose([...both], { athens: seat(0, 350), athens2: seat(90) }), B);
  assert.equal(choose([...both], { athens: seat(40), athens2: seat(3) }), A);
  assert.equal(choose([...both], { athens: seat(0, 350), athens2: seat(0, 120) }), B);
  assert.equal(choose([...both], { athens: seat(0), athens2: seat(0) }), A, 'the same on both: the first one');
});
test('friends drive together, unless that means a queue and there is room next door', () => {
  assert.equal(choose([...both], { athens: seat(2), athens2: seat(90) }, { friends: { athens: 1 } }), A);
  assert.equal(choose([...both], { athens: seat(0, 200), athens2: seat(90) }, { friends: { athens: 3 } }), B);
  assert.equal(choose([...both], { athens: seat(0, 200), athens2: seat(0, 10) }, { friends: { athens: 1 } }), A, 'a queue on both: then the one with the friend');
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
test('the larger server of a city is filled first, and the other from when it is nearly full', () => {
  const C = 'thessaloniki', D = 'thessaloniki2';
  const to = (c: number, d: number, more: Parameters<typeof choose>[2] = {}, ofC = 100, ofD = 190) => choose([C, D], { [C]: seat(Math.max(0, ofC - c), 0, c, ofC), [D]: seat(Math.max(0, ofD - d), 0, d, ofD) }, more);
  assert.deepEqual([to(16, 105), to(0, 150), to(0, 170)], [D, D, D], 'though there is more room on the first');
  assert.deepEqual([to(0, 171), to(80, 171), to(90, 180)], [C, C, C]);
  assert.equal(to(95, 175), D, 'both nearly full: where there is more room');
  assert.equal(to(99, 190), C, 'no queue while there is room next door');
  assert.deepEqual([to(16, 105, { paid: true }), to(16, 175, { paid: true })], [D, C]);
  assert.deepEqual([to(16, 105, { was: C }), to(16, 105, { friends: { [C]: 1 } })], [C, C], 'whoever drives there stays, and a friend counts for more');
  assert.equal(to(16, 105, {}, 200, 190), C, 'the larger one is the one with more licences');
  const athens = (a: number, b: number, ofA = 250) => choose([...both], { athens: seat(Math.max(0, ofA - a), 0, a, ofA), athens2: seat(175 - b, 0, b, 175) });
  assert.deepEqual([athens(150, 20), athens(224, 0), athens(225, 0), athens(250, 170)], [A, A, B, B], 'the second Athens opens up when the first is nearly full');
  assert.deepEqual([athens(260, 0, 300), athens(270, 0, 300)], [A, B], 'with more licences it holds out for longer');
  assert.equal(athens(60, 100, 70), B, 'an admin who lowers them on a slow server fills the other one');
});
test('whoever is on one stays there, as long as it answers', () => {
  assert.equal(choose([...both], { athens: seat(0, 350), athens2: seat(90) }, { was: A }), A);
  assert.equal(choose([...both], { athens2: seat(90) }, { was: A }), B, 'it is gone');
  assert.equal(choose([...both], {}, { was: B }), B, 'nobody answers: no reason to move');
  assert.equal(choose([...both], {}), A);
  assert.equal(choose([...both], { athens: seat(5), athens2: seat(90) }, { was: 'patra' }), B);
});
test('before it is open nobody is sent there, and then everybody without choosing', async () => {
  const me = { at: A, paid: false, friend: null } as const;
  assert.equal(await place(id(1), me), A);
  assert.deepEqual(await running(), [A]);
  await settle({ open: [B] });
  mock.method(Date, 'now', () => later); // the web looks again every few seconds
  assert.deepEqual([await running(), await opened()], [[A, B], []], 'the page has no other city to show: it is the same one');
  assert.equal(await place(id(1), me), B);
  assert.equal(await place(id(1), { ...me, was: A }), A);
  assert.equal(await place(id(1), { at: 'patra', paid: false, friend: null }), undefined, 'a city with one server');
});
test('a link from a friend leads to where that friend drives', async () => {
  const d = await db();
  await d.insert(t.players).values([1, 2, 3].map((n) => ({ id: id(n) }))).onConflictDoNothing();
  await d.insert(t.sessions).values([{ playerId: id(2), city: A, seenAt: new Date() }]);
  await d.insert(t.mates).values({ from: id(2), to: id(3), state: 'friends', city: A, fromCab: 7, toCab: 9 });
  assert.equal(await place(id(3), { at: A, paid: false, friend: null }), A);
  assert.equal(await place(id(1), { at: A, paid: false, friend: null }), B, 'who has none goes to the larger one');
});
test('whoever still has a cab or a place on one goes back there, also if their page does not know it', async () => {
  const me = { at: A, paid: false, friend: null } as const, set = (a: typeof has[string], b: typeof has[string]) => Object.assign(has, { athens: a, athens2: b });
  assert.equal(await place(id(9), me), B, 'with nothing anywhere: where there is room');
  set({ cab: false, since: 100 }, null);
  assert.equal(await place(id(9), me), A, 'two hours in the queue are not lost');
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
