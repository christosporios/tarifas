// What the notes tell of the road: the same from the notes of before and from those that come in, and how it is counted.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import type { Note } from '../db/schema';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'geheim'.repeat(8) });
const { db, rows } = await import('./db'), { events, logs, players, sessions } = await import('../db/schema'), { found, met } = await import('./events'), { keep } = await import('./log'), { forget } = await import('./play');

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, FIRST = '0023_events';
const NOTES: Note[] = [
  [1, 'open', { build: 'x' }], [10.1, 'kalanta', { yes: true, coin: 1 }], [20, 'kalanta', { yes: true, coin: 0 }], [30, 'kalanta', { yes: false }], [40, 'kalanta', { yes: true, left: true }], [50, 'kalanta', { yes: false, late: true }], [60, 'kalanta', { yes: false, left: true }],
  [70, 'check', { secs: 23 }], [80, 'check', { secs: 5, again: true }], [90, 'check', { secs: 9, left: true }], [100, 'check', { ran: true }],
  [110, 'air', { secs: 4 }], [120, 'used', { smoke: 2, 'air heard': 3, KeyH: 1 }], [130, 'used', { cross: 1 }], [140, 'hit', { kind: 'tree' }],
  // from a page that is not ours
  [1e300, 'check', { secs: 'x' }], [-5, 'check', { secs: 1e300 }], [150, 'kalanta', null], [160, 'kalanta', 'yes'], [170, 'kalanta', { yes: true, coin: 'many' }], [180, 'used', [1, 2]], [190, 'air', null],
];
const NEW: Note[] = [[1, 'closed', { kind: 'market' }], [2, 'closed', { kind: 'market', in: true }], [3, 'closed', { kind: 'march' }], [4, 'omen', { theme: 'aliens', level: 0 }], [5, 'omen', { theme: '<b>' }], [6, 'fireworks', null]];
const kept = async (visit: string) => (await (await db()).select().from(events).where(eq(events.visit, visit)).orderBy(events.t, events.what, events.how)).map(({ t, what, how, secs }) => ({ t, what, how, secs }));

before(async () => {
  const d = await db(), { migrate } = await import('drizzle-orm/pglite/migrator'), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
  cpSync('db/migrations', old, { recursive: true });
  const book = join(old, 'meta/_journal.json'), all = JSON.parse(readFileSync(book, 'utf8'));
  writeFileSync(book, JSON.stringify({ ...all, entries: all.entries.slice(0, all.entries.findIndex((e: { tag: string }) => e.tag === FIRST)) }));
  await migrate(d as never, { migrationsFolder: old });
  await d.insert(logs).values([{ visit: id(1), items: NOTES, createdAt: new Date(Date.now() - 86400e3) }, { visit: id(1), items: NOTES }]);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
});

test('the notes of before say the same as those that come in', async () => {
  await keep({ visit: id(2), items: NOTES }, new Headers());
  const old = await kept(id(1));
  assert.deepEqual(old, await kept(id(2)));
  assert.equal(old.length, found(NOTES).length);
  assert.deepEqual(old.filter((e) => e.what === 'check').map((e) => [e.how, e.secs]), [['blew', 3600], ['blew', 23], ['again', 5], ['left', 9], ['ran', null], ['blew', null]]);
  assert.deepEqual(old.filter((e) => e.what === 'kalanta').map((e) => e.how).slice(0, 6), ['coin', 'free', 'no', 'left', 'no', 'left']);
  assert.deepEqual(found(NEW).map((e) => `${e.what} ${e.how}`), ['market near', 'market in', 'march near', 'omen aliens', 'omen other', 'fireworks saw']);
});
test('one report is a few rows at the most, and twice the same is once', async () => {
  const many = Array.from({ length: 600 }, (_, i): Note => [i, 'check', {}]);
  for (let k = 0; k < 2; k++) await keep({ visit: id(3), items: many }, new Headers());
  assert.equal((await kept(id(3))).length, 40);
  await (await db()).delete(events);
});
test('players are counted once, by day and by what they did', async () => {
  const d = await db(), visit = (n: number) => id(10 + n);
  assert.deepEqual(await met(7), []);
  await d.insert(players).values([1, 2].map((n) => ({ id: id(n) })));
  await d.insert(sessions).values([[1, 1], [2, 1], [3, 2]].map(([v, p]) => ({ visit: visit(v), playerId: id(p) })));
  const yesterday = sql`now() - interval '1 day'` as never;
  await d.insert(events).values([
    { visit: visit(1), t: 1, what: 'check', how: 'blew', secs: 10, at: yesterday }, { visit: visit(2), t: 1, what: 'check', how: 'blew', secs: 20 }, { visit: visit(2), t: 2, what: 'check', how: 'ran' }, { visit: visit(3), t: 1, what: 'check', how: 'blew', secs: 60 },
    { visit: visit(3), t: 5, what: 'market', how: 'near' }, { visit: visit(9), t: 5, what: 'market', how: 'near' }, // the last one is nobody's
  ]);
  const [check, market, ...more] = await met(7);
  assert.deepEqual([check.what, check.players, check.times, check.wait, more.length], ['check', 2, 4, 20, 0]);
  assert.deepEqual(check.how, [{ how: 'blew', players: 2, times: 3 }, { how: 'ran', players: 1, times: 1 }]);
  assert.deepEqual(check.days.map((x) => [x.players, x.times]), [[2, 3], [1, 1]]);
  assert.deepEqual([market.players, market.wait], [1, null]);
  assert.equal((await met(1))[0].times, 3);
});
test('whoever has everything deleted is gone from here too', async () => {
  await forget(id(1));
  assert.deepEqual((await rows<{ n: number }>(sql`select count(*)::int as n from events where what = 'check'`))[0].n, 1);
});
