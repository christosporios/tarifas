// The taxi ranks for /admin: which one it was, how long somebody waited, and how many got in there and how many in the street.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import type { Note } from '../db/schema';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'geheim'.repeat(8) });
const { events, players, rides, sessions } = await import('../db/schema'), { keep } = await import('./log'), { named, ranks } = await import('./ranks');
const { NAMES } = await import('../src/cities/athens/stands-names.js'), [[x, z, first], [x2, z2, second]] = NAMES as [number, number, string][];

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, here = `${x} ${z}`, moved = `${x + 9} ${z - 9}`, there = `${x2} ${z2}`;
const say = (n: number, ...items: Note[]) => keep({ visit: id(n), items }, new Headers());

before(async () => {
  const d = await fresh();
  await d.insert(players).values([1, 2].map((n) => ({ id: id(n) })));
  await d.insert(sessions).values([[11, 1, 'athens'], [12, 2, 'athens'], [13, 2, 'thessaloniki']].map(([v, p, city]) => ({ id: id(+v), visit: id(+v), playerId: id(+p), city: String(city) })));
  await d.insert(rides).values([[21, 11], [22, 11], [23, 12], [24, 13]].map(([r, s]) => ({ id: id(r), sessionId: id(s), playerId: id(1) })));
});

test('nobody yet', async () => {
  const { since, days, places } = await ranks('athens', 7);
  assert.deepEqual([since, days.map((d) => [d.all, d.got, d.wait]), places], [null, [[3, 0, null]], []]);
});
test('a day has those who came, who got somebody and who left, and its ranks the busiest first, also after one was moved', async () => {
  await say(11, [1, 'stand', { at: here, place: 1, there: 1 }], [5, 'board', { queue: 4, at: here }], [90, 'board', { alone: 30 }], [200, 'stand', { at: moved, place: 2, there: 0 }], [230, 'board', { queue: 30, at: moved }]);
  await say(12, [1, 'stand', { at: there, place: 1, there: 0 }], [60, 'rank', { at: there, secs: 59, place: 1 }], [70, 'stand', { at: '<b>', there: 1 }], [71, 'rank', { secs: 3 }]);
  await say(13, [1, 'stand', { at: here, place: 1, there: 0 }]);
  const { days, places } = await ranks('athens', 7);
  assert.deepEqual(days.map(({ day: _, ...d }) => d), [{ came: 3, found: 1, got: 2, left: 1, wait: 17, bare: 30, all: 3 }]);
  assert.deepEqual(places, [{ name: first, came: 2, found: 1, got: 2, left: 0, wait: 17, bare: 30 }, { name: second, came: 1, found: 0, got: 0, left: 1, wait: null, bare: null }]);
  assert.equal((await ranks('thessaloniki', 1)).days[0].came, 1);
});
test('a rank has a name, one that is gone only its place', () => assert.deepEqual([named('athens', moved), named('athens', '19000 19000')], [first, '19000 19000']));
test('each rank of the game has one', async () => {
  const { STANDS } = await import('../src/game/stands.js');
  for (const s of STANDS) assert.notEqual(named('athens', s.key), s.key);
});
test('the panel knows the ranks of every city: without them its page does not open', async () => {
  const { built } = await import('./city');
  for (const id of built()) assert.ok(Array.isArray((await ranks(id, 7)).places), id);
});
