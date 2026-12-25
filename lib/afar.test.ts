// How far from Syntagma people drove: as the city notes it, as the notes of before tell it, and how it is added up.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { asc } from 'drizzle-orm';
import type { Note } from '../db/schema';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { afar: table, logs, players, rides, sessions } = await import('../db/schema'), { afar, RINGS } = await import('./afar'), { minute } = await import('../server/past'), spread = (metres: number[]) => minute({ free: metres.length, paid: 0, waiting: 0 }, metres, null);
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, FIRST = '0032_afar', NOW = Math.floor(Date.now() / 60_000) * 60_000, ago = (minutes: number, secs = 0) => new Date(NOW - minutes * 60_000 + secs * 1000);
/** So many metres east of Syntagma from one second of the page to another. */
const trail = (from: number, to: number, x: number): Note => [to + 0.4, 'trail', Array.from({ length: (to - from) / 5 }, (_, i) => [from + i * 5, x, 0, 30])];
const noted = async () => (await (await db()).select().from(table).orderBy(asc(table.at))).map((r) => [Math.round((NOW - r.at.getTime()) / 60_000), [...r.far].sort((a, b) => a - b)]);

before(async () => {
  const d = await db(), { migrate } = await import('drizzle-orm/pglite/migrator'), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
  cpSync('db/migrations', old, { recursive: true });
  const book = join(old, 'meta/_journal.json'), all = JSON.parse(readFileSync(book, 'utf8'));
  writeFileSync(book, JSON.stringify({ ...all, entries: all.entries.slice(0, all.entries.findIndex((e: { tag: string }) => e.tag === FIRST)) }));
  await migrate(d as never, { migrationsFolder: old });
  await d.insert(logs).values([
    { visit: id(1), createdAt: ago(100, 59), items: [[1, 'open', null], trail(60, 180, 1500)] }, // the page has been open for three minutes, and this one ends with its third
    { visit: id(2), createdAt: ago(100, 30), items: [trail(10, 35, -400), [36, 'gone', null]] },
    { visit: id(3), createdAt: ago(100, 40), items: [[33, 'trail', 'x'], [34, 'trail', [['x'], 7, null, [33, 'a', 0, 0], [31], [9e9, 1, 1, 1], [32, 1e300, 0, 0]]]] }, // from a page that is not ours
  ]);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
});

test('the notes of before say who was how far away, minute by minute', async () => {
  assert.deepEqual(await noted(), [[102, [15]], [101, [15]], [100, [4, 15, 999]]]);
});
test('the city notes the same, and the last word of a minute counts', async () => {
  await spread([]);
  assert.equal((await noted()).length, 3);
  await spread([10, 20]), await spread([49, 2951, 8200]);
  assert.deepEqual((await noted()).slice(3).map((r) => r[1]), [[0, 30, 82]]);
});
test('as columns: how long, how far for half of that time, and how much of it in each ring', async () => {
  const d = await db();
  await d.delete(table);
  assert.deepEqual((await afar(1)).all, { hours: 0, far: null, rings: [], rides: 0, km: null, long: null });
  await d.insert(table).values([{ at: ago(30), far: [5, 10, 25] }, { at: ago(31), far: [80] }, { at: ago(300), far: [31, 31] }, { at: ago(3000), far: [1] }]);
  await d.insert(players).values({ id: id(1) }), await d.insert(sessions).values({ id: id(1), playerId: id(1) });
  await d.insert(rides).values([['paid', 1.2, 30], ['paid', 3.6, 31], ['left', 9, 30], ['paid', 2, 300], ['paid', 7, 3000]].map(([outcome, km, at], i) => ({ id: id(i), sessionId: id(1), playerId: id(1), outcome: outcome as 'paid', km: km as number, startedAt: ago(at as number) })));
  const { list, all } = await afar(1), some = list.filter((c) => c.hours), sum = (what: 'hours' | 'rides') => Math.round(list.reduce((n, c) => n + c[what] * 60, 0));
  assert.deepEqual([list.length, sum('hours'), sum('rides') / 60, all.rides, Math.round(all.hours * 60)], [24, 6, 3, 3, 6]);
  assert.deepEqual([some[0].far, some[0].rings, some[0].km, some[0].long], [3.1, [0, 0, 0, 1, 0], 2, 0]);
  assert.deepEqual([all.rings.map((r) => Math.round(r * 6)), all.rings.length, Math.round(all.far! * 100), all.km, Math.round(all.long! * 3)], [[1, 1, 1, 2, 1], RINGS.length + 1, 280, 2, 1]);
  assert.deepEqual([(await afar(7)).all.rides, (await afar(7)).list.length, (await afar(30)).list.length], [4, 84, 30]);
});
