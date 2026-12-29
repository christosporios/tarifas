// Which of the two servers of Athens somebody drives on.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, beforeEach, mock, test } from 'node:test';
import { fresh } from './fresh';

const now: Record<string, { licences: number; waiting: number; n: number } | null> = {};
const server = createServer((req, res) => {
  const c = now[req.url!.startsWith('/athens2/') ? 'athens2' : req.url!.startsWith('/city/') ? 'athens' : ''];
  if (!c) return void res.writeHead(502).end();
  res.end(JSON.stringify({ licences: c.licences, offered: 0, waiting: c.waiting, drivers: Array.from({ length: c.n }, (_, i) => ({ id: String(i), licence: i, at: null, idle: false, away: false, paid: false, trip: null })) }));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', CITY_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}` });
const { db } = await import('./db'), t = await import('../db/schema'), { choose, place } = await import('./rooms'), { opened, running } = await import('./cities'), { settle } = await import('./settings'), { isFor } = await import('./updates');
const later = Date.now() + 10_000, id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, A = 'athens', B = 'athens2', both = [A, B] as const;
const seat = (free: number, waiting = 0, driving = 100) => ({ free, waiting, driving });

before(async () => void (await fresh()));
beforeEach(() => void Object.assign(now, { athens: { licences: 135, waiting: 0, n: 100 }, athens2: { licences: 135, waiting: 0, n: 10 } }));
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
  assert.equal(await place(id(1), { at: A, paid: false, friend: null }), B, 'who has none goes where there is more room');
});
test('news for Athens are for both of its servers', () => {
  const n = { city: A, at: Date.now() };
  assert.deepEqual([isFor(n, undefined, A), isFor(n, undefined, B), isFor(n, undefined, 'patra'), isFor({ ...n, city: B }, undefined, A)], [true, true, false, false]);
});
