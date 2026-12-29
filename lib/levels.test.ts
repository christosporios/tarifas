// How long was played on each level of detail: as a page reports it, as the notes of before tell it, and how it is added up.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import type { Note } from '../db/schema';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
Object.assign(globalThis, { matchMedia: () => ({ matches: false }), location: { search: '?q=low' } });
const { db } = await import('./db'), { logs, players, sessions } = await import('../db/schema'), { LEVELS } = await import('./levels'), { Beat, beat } = await import('./play'), { drawn, shares } = await import('./stats'), GAME = (await import('../src/level.js')).LEVELS;
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, FIRST = '0029_levels', A = id(1);
/** The seconds of play that a page wrote down, from one moment to another. */
const trail = (from: number, to: number): Note => [to, 'trail', Array.from({ length: (to - from) / 5 }, (_, i) => [from + i * 5, 0, 0, 30])];
const thinned = async (n: number) => (await (await db()).select({ t: sessions.thinned }).from(sessions).where(eq(sessions.id, id(n))))[0].t;
const table = async () => (await drawn(7)).map((d) => [d.touch ? 'phone' : 'computer', d.level, Math.round(d.hours * 3600), Math.round(d.fell * 3600)]);

before(async () => {
  const d = await fresh({ migrated: false }), { migrate } = await import('drizzle-orm/pglite/migrator'), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
  cpSync('db/migrations', old, { recursive: true });
  const book = join(old, 'meta/_journal.json'), all = JSON.parse(readFileSync(book, 'utf8'));
  writeFileSync(book, JSON.stringify({ ...all, entries: all.entries.slice(0, all.entries.findIndex((e: { tag: string }) => e.tag === FIRST)) }));
  await migrate(d as never, { migrationsFolder: old });
  // by hand: the tables do not have the new columns yet
  await d.execute(sql`insert into players (id) values (${A})`);
  for (const [n, touch, quality, seconds] of [[11, true, 'phone', 200], [12, false, 'high', 300], [13, true, 'phone', 60], [14, false, 'huge', 60]] as const)
    await d.execute(sql`insert into sessions (id, player_id, visit, touch, quality, seconds, started_at) values (${id(n)}, ${A}, ${id(n)}, ${touch}, ${quality}, ${seconds}, now() - interval '1 hour')`);
  await d.insert(logs).values([
    { visit: id(11), items: [[20, 'start', null], trail(20, 60)] }, { visit: id(11), items: [[70, 'thin', { to: 'light', scale: 0.67 }], trail(60, 120)] }, { visit: id(11), items: [trail(120, 170), [170, 'thin', { to: 'least' }], trail(170, 220)] },
    { visit: id(12), items: [trail(20, 320)] },
    { visit: id(13), items: [[30, 'thin', null], [31, 'thin', { to: 'huge' }], [32, 'thin', { to: 'light' }], [33, 'trail', 'x'], [34, 'trail', [['x'], 7, null, [40, 0, 0, 0], [45]]]] }, // from a page that is not ours
    { visit: id(19), items: [[30, 'thin', { to: 'light' }], trail(30, 60)] }, // no shift
  ]);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
});

test('the panel knows every level of the game', () => assert.deepEqual([...LEVELS].sort(), Object.keys(GAME).sort()));
test('the notes of before say how long there was less in the picture', async () => {
  assert.deepEqual([await thinned(11), await thinned(12), await thinned(13)], [{ light: 100, least: 50 }, null, { light: 10 }]);
});
test('what is left was played on the level that the shift began with', async () => {
  assert.deepEqual(await table(), [['computer', 'high', 300, 0], ['phone', 'phone', 100, 0], ['phone', 'light', 110, 110], ['phone', 'least', 50, 50]]);
});
test('as parts of the time: together, on computers and on phones', async () => {
  const s = shares(await drawn(7)), of = (level: string) => s.levels.find((l) => l.level === level)!.of.map((v) => v && Math.round(v * 1000));
  assert.deepEqual([of('high'), of('medium'), of('phone'), of('light'), of('least')], [[536, 1000, 0], [0, 0, 0], [179, 0, 385], [196, 0, 423], [89, 0, 192]]);
  assert.deepEqual([s.fell.map((v) => Math.round(v! * 1000)), s.hours.map((h) => Math.round(h * 3600))], [[286, 0, 615], [560, 300, 260]]);
  assert.deepEqual([shares([]).fell, shares([]).hours], [[null, null, null], [0, 0, 0]]);
});
test('a page that goes down a level says so with each report, and one from before says nothing', async () => {
  const say = async (more: object) => beat(A, Beat.parse({ session: id(12), seconds: 0, km: 0, frameMs: 20, ...more }));
  await say({});
  assert.equal(await thinned(12), null);
  await say({ thinned: { medium: 20.4 } }), await say({ thinned: { medium: 9.7, low: 3 } }), await say({ thinned: {} }), await say({ thinned: { huge: 30 } }), await say({ thinned: 'x' });
  assert.deepEqual(await thinned(12), { medium: 30, low: 3 });
  assert.deepEqual((await table()).slice(0, 3), [['computer', 'high', 267, 0], ['computer', 'medium', 30, 30], ['computer', 'low', 3, 3]]);
});
test('nobody has played longer on the levels below than in all', async () => {
  for (let i = 0; i < 9; i++) await beat(A, Beat.parse({ session: id(13), seconds: 0, km: 0, frameMs: 20, thinned: { light: 120 } }));
  assert.deepEqual((await table()).filter(([where]) => where === 'phone'), [['phone', 'phone', 50, 0], ['phone', 'light', 160, 160], ['phone', 'least', 50, 50]]);
});
