// A shift that goes on past midnight: its driver has played on both days, and its time and rides stay with the day it began.
import '../tools/clock.mjs';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { players, rides, sessions } = await import('../db/schema'), { sofar } = await import('./sofar'), { byCity, daily, stats } = await import('./stats'), { came, reach } = await import('./back'), { day } = await import('./towns'), { beat } = await import('./play'), { TODAY } = await import('./period');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [OVER, GONE, LEFT] = [1, 2, 3].map(id), MIN = 60e3, now = Date.now();
const midnight = now - new Date(new Date(now).toLocaleString('sv', { timeZone: 'Europe/Athens' }).replace(' ', 'T') + 'Z').getTime() % 86400e3;

before(async () => {
  const d = await fresh(), began = new Date(midnight - 10 * MIN);
  await d.insert(players).values([OVER, GONE, LEFT].map((p) => ({ id: p, createdAt: began })));
  await d.insert(sessions).values([[10, OVER, now], [11, GONE, midnight - 5 * MIN], [12, LEFT, midnight - 5 * MIN]].map(([n, p, at]) => ({ id: id(n as number), playerId: p as string, seconds: 300, startedAt: began, seenAt: new Date(at as number), droveAt: n === 12 ? null : new Date(at as number) })));
  await beat(LEFT, { session: id(12), seconds: 0, km: 0, frameMs: 16 }); // they close the tab now, which they have left open
  await d.insert(rides).values({ id: id(100), sessionId: id(10), playerId: OVER, outcome: 'paid', startedAt: began });
});

test('today has whoever drove on past midnight, from its first hour, and not who stopped before it, also if they close the page only today', async () => {
  const t = await sofar(), one = await day();
  assert.deepEqual([t.now.players, t.now.fresh, t.now.rides, t.now.hours], [1, 0, 0, 0]);
  assert.deepEqual([t.came[0][0], t.came[1][23]], [1, 3]);
  assert.deepEqual([one.players, one.fresh, one.rides], [1, 0, 0]);
  assert.deepEqual(await byCity(TODAY), { list: [{ city: 'athens', players: 1, minutes: 0, rides: 0 }], players: 1, both: 0 });
});
test('day by day they are in both, and only once in the days together', async () => {
  assert.deepEqual((await daily(2)).map((d) => [d.players, d.minutes, d.rides]), [[3, 15, 1], [1, 0, 0]]);
  const { now: all, days } = await came(2);
  assert.deepEqual([days.map((d) => [d.players, d.fresh]), all.players, all.fresh], [[[3, 3], [1, 0]], 3, 3]);
  assert.deepEqual([(await stats(2)).now.players, (await stats(TODAY)).now.players, (await reach(TODAY)).players, (await reach(TODAY)).started], [3, 1, 1, 0]);
  await beat(LEFT, { session: id(12), seconds: 30, km: 1, frameMs: 16 });
  assert.deepEqual([(await day()).players, (await stats(TODAY)).now.players], [2, 2], 'and when they drive on they have played today');
});
