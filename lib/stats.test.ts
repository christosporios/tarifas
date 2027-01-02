// The rides that count as brought to their end, by day and by player.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db, rows } = await import('./db'), { PAUSE, parts, shifts } = await import('./shifts'), { byCity, daily, done, hourly, stats } = await import('./stats'), { players, rides, sessions } = await import('../db/schema');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [A, B, C] = [1, 2, 3].map(id), DAY = 86400e3;

before(async () => {
  const d = await fresh(), now = Date.now();
  await d.insert(players).values([A, B, C].map((p) => ({ id: p })));
  // A was here yesterday, and today in two shifts: the day has more than one shift, and that must not count a ride twice
  await d.insert(sessions).values([[10, A, 1], [11, A, 0], [12, A, 0], [13, B, 0], [14, C, 9]].map(([n, p, ago]) => ({ id: id(n as number), playerId: p as string, seconds: 60, startedAt: new Date(now - (ago as number) * DAY), seenAt: new Date(now - (ago as number) * DAY) })));
  const list: [shift: number, player: string, ago: number, outcome: 'paid' | 'left' | 'riding'][] = [[10, A, 1, 'paid'], [10, A, 1, 'left'], [11, A, 0, 'paid'], [12, A, 0, 'paid'], [12, A, 0, 'riding'], [13, B, 0, 'left'], [14, C, 9, 'paid']];
  await d.insert(rides).values(list.map(([s, p, ago, outcome], i) => ({ id: id(100 + i), sessionId: id(s), playerId: p, outcome, startedAt: new Date(now - ago * DAY) })));
});

test('only a ride that was paid is one, and it counts once however many shifts there were that day', async () => {
  assert.deepEqual((await daily(3)).map((d) => [d.players, d.rides]), [[0, 0], [1, 1], [2, 2]]);
});
test('the days together are the number for all of them', async () => {
  const { now, daily: list } = await stats(30);
  assert.deepEqual([now.paid, list.reduce((n, d) => n + d.rides, 0)], [4, 4]);
});
test('how many each player has, ever and today', async () => {
  const all = await done([A, B, C]);
  assert.deepEqual([all.get(A), all.get(B), all.get(C)], [{ all: 3, today: 2 }, undefined, { all: 1, today: 0 }]);
  assert.equal((await done([])).size, 0);
});
test('city by city, and who drove in more than one', async () => {
  assert.deepEqual(await byCity(3), { list: [{ city: 'athens', players: 2, minutes: 4, rides: 3 }], players: 2, both: 0 });
  const d = await db(), there = { city: 'thessaloniki', seconds: 600 };
  await d.insert(sessions).values([{ id: id(20), playerId: A, ...there }, { id: id(21), playerId: A, ...there }, { id: id(22), playerId: C, ...there }]); // C was in Athens too, but nine days ago
  await d.insert(rides).values([[20, A, 'paid'], [21, A, 'paid'], [22, C, 'left']].map(([s, p, outcome], i) => ({ id: id(200 + i), sessionId: id(s as number), playerId: p as string, outcome: outcome as 'paid' | 'left' })));
  assert.deepEqual(await byCity(3), { list: [{ city: 'athens', players: 2, minutes: 4, rides: 3 }, { city: 'thessaloniki', players: 2, minutes: 30, rides: 2 }], players: 3, both: 1 });
  assert.equal((await byCity(30)).both, 2);
});
test('whoever loads the page again and drives on is still on the same shift', async () => {
  const d = await db(), P = id(4), MIN = 60e3, now = Date.now(), { sql } = await import('drizzle-orm');
  await d.insert(players).values({ id: P });
  // begun so many minutes ago, driven for so many, on a phone or not: three loads of one shift, the second with another tab beside it, then a pause that is a little too long
  const list: [n: number, ago: number, long: number, touch: boolean][] = [[30, 100, 20, false], [31, 79, 30, true], [32, 78, 2, true], [33, 49 - PAUSE + 1, 5, true], [34, 37 - 2 * PAUSE, 6, true]];
  await d.insert(sessions).values(list.map(([n, ago, long, touch]) => ({ id: id(n), playerId: P, seconds: long * 60, touch, loadMs: 1000 * (n - 29), startedAt: new Date(now - ago * MIN), seenAt: new Date(now - (ago - long) * MIN) })));
  await d.insert(rides).values([31, 33].map((n) => ({ id: id(300 + n), sessionId: id(n), playerId: P, outcome: 'paid' as const, startedAt: new Date(now - 60 * MIN) })));
  const mine = sql`player_id = ${P}`;
  assert.deepEqual((await rows<{ id: string; shift: string }>(sql`${parts(mine)} order by started_at`)).map((r) => [r.id, r.shift]), [[30, 30], [31, 30], [32, 30], [33, 30], [34, 34]].map((r) => r.map(id)));
  assert.deepEqual((await rows<{ id: string; seconds: number; touch: boolean }>(sql`${shifts(mine)} order by started_at`)).map((r) => [r.id, r.seconds / 60, r.touch]), [[id(30), 57, false], [id(34), 6, true]]);
  const all = await stats(30), sum = (list: { shifts: number }[]) => list.reduce((n, r) => n + r.shifts, 0); // with those of A, B and C above: seven shifts in thirteen loads
  assert.deepEqual([all.now.shifts, all.steps.started, sum(all.machines), sum(all.hours)], [7, 7, 7, 7]);
  assert.equal(sum(await hourly()), 5);
});
test('on what they play: whoever plays on two is in both, and who does not say is in none', async () => {
  const { systems } = await import('./stats'), { start } = await import('./play'), from = (await systems(3)).of;
  assert.deepEqual(await systems(3), { list: [], days: [], known: 0, of: from });
  const on = async (player: string, system: string | undefined, touch: boolean, ago = 0) => {
    const { session } = await start(player, { touch, system, quality: null, hour: 1, weather: '', loadMs: null, city: 'athens' });
    await rows(sql`update sessions set seconds = 1800, started_at = now() - ${ago * DAY} * interval '1 millisecond' where id = ${session} returning id`);
  };
  const { sql } = await import('drizzle-orm'), [P, Q, R] = [5, 6, 7].map(id);
  await on(P, 'Windows', false, 1), await on(P, 'Windows', false), await on(P, 'iPhone', true), await on(Q, 'Macintosh', false), await on(Q, 'Macintosh', true), await on(R, undefined, false), await on(R, 'Windows', false), await on(R, 'BeOS', false);
  const s = await systems(3);
  assert.deepEqual(s.list, [{ system: 'Windows', players: 2, hours: 1.5 }, ...['Mac', 'iPad', 'iPhone', 'other'].map((system) => ({ system, players: 1, hours: 0.5 }))]);
  assert.deepEqual([s.known, s.of, s.days.map((l) => l.players)], [3, from + 3, [{ Windows: 1 }, { Windows: 2, Mac: 1, iPad: 1, iPhone: 1, other: 1 }]]);
});
