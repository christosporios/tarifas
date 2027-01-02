// What the notes tell of the road: the same from the notes of before and from those that come in, and how it is counted.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import type { Note } from '../db/schema';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'geheim'.repeat(8) });
const { db, rows } = await import('./db'), { events, logs, players, sessions } = await import('../db/schema'), { KINDS, found, met, talk } = await import('./events'), { SIGHTS } = await import('../src/street/lines.js'), { keep } = await import('./log'), { forget } = await import('./play');

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, FIRST = '0023_events';
const NOTES: Note[] = [
  [1, 'open', { build: 'x' }], [10.1, 'kalanta', { yes: true, coin: 1 }], [20, 'kalanta', { yes: true, coin: 0 }], [30, 'kalanta', { yes: false }], [40, 'kalanta', { yes: true, left: true }], [50, 'kalanta', { yes: false, late: true }],
  [70, 'check', { secs: 23 }], [80, 'check', { secs: 5, again: true }], [90, 'check', { secs: 9, left: true }], [100, 'check', { ran: true }],
  [110, 'air', { secs: 4 }], [120, 'used', { smoke: 2, 'air heard': 3, KeyH: 1 }], [130, 'used', { cross: 1 }], [140, 'hit', { kind: 'tree' }],
  // from a page that is not ours
  [1e300, 'check', { secs: 'x' }], [-5, 'check', { secs: 1e300 }], [150, 'kalanta', null], [160, 'kalanta', 'yes'], [170, 'kalanta', { yes: true, coin: 'many' }], [180, 'used', [1, 2]], [190, 'air', null],
];
const NEW: Note[] = [[1, 'closed', { kind: 'market' }], [2, 'closed', { kind: 'market', in: true }], [3, 'closed', { kind: 'march' }], [4, 'omen', { theme: 'aliens', level: 0 }], [5, 'omen', { theme: '<b>' }], [6, 'fireworks', null], [6.5, 'used', { freddo: 2, palm: 1 }], [7, 'kalanta', { yes: false, left: true }], [8, 'refuse', { by: 'key', no: 1 }], [9, 'refused', { t: 9 }], [9, 'refused', { stars: 1 }], [10, 'deal', { extra: 5 }], [10.2, 'put out', { stars: 1 }], [10.4, 'put out', { t: 9 }],
  [11, 'seller', { ware: 'tree', yes: true }], [12, 'seller', { ware: 'dog', yes: false, late: true }], [13, 'seller', { ware: 'dog', left: true }], [14, 'mechanic', { part: 'brakes', yes: true }], [15, 'repaired', { part: 'brakes' }], [16, 'mechanic', { part: 'tyres', yes: false }], [17, 'seller', { ware: '<b>', yes: true }], [18, 'washer', { yes: true }], [19, 'washer', { yes: false, late: true }], [20, 'washer', { yes: true, left: true }], [20.5, 'washer', { missed: 'drove', secs: 3 }], [21, 'dealer', { soon: true }], [22, 'dealer', { yes: true }], [23, 'dealer', { yes: false, late: true }],
  [24, 'check', { secs: 12, fine: 10 }], [25, 'check', { ran: true, fine: 4 }], [26, 'check', { secs: 3, left: true }], [27, 'check', { secs: 8, fine: 'all' }], [28, 'check', { crash: true, fine: 6 }]];
const kept = async (visit: string) => (await (await db()).select().from(events).where(eq(events.visit, visit)).orderBy(events.t, events.what, events.how)).map(({ t, what, how, secs }) => ({ t, what, how, secs }));

before(async () => {
  const d = await fresh({ migrated: false }), { migrate } = await import('drizzle-orm/pglite/migrator'), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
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
  assert.deepEqual(old.filter((e) => e.what === 'kalanta').map((e) => e.how).slice(0, 5), ['coin', 'free', 'no', 'left', 'no']);
  assert.deepEqual(found(NEW).map((e) => `${e.what} ${e.how}`), ['market near', 'market in', 'march near', 'omen aliens', 'omen other', 'fireworks saw', 'freddo sipped', 'palm given', 'kalanta gone', 'refuse left', 'refuse left', 'refuse star', 'refuse deal', 'putout star', 'putout out', 'seller tree', 'seller no', 'seller left', 'repair yes', 'repair brakes', 'repair no', 'seller other', 'washer paid', 'washer no', 'washer left', 'gps soon', 'gps yes', 'gps no', 'check fined', 'check ran', 'check left', 'check fined', 'check crash']);
  assert.deepEqual(found(NEW).filter((e) => e.what === 'check').map((e) => e.euros), [10, 4, undefined, undefined, 6]);
});
test('the panel names every odd sight of the street', () => assert.deepEqual(Object.keys(KINDS.omen[2]).sort(), Object.keys(SIGHTS).sort()));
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
test('who speaks on the wireless, and whether somebody answers', async () => {
  const d = await db(), who = (n: number) => id(20 + n), noon = (back: number, minutes: number) => sql`((now() at time zone 'Europe/Athens')::date - ${back}::int + interval '12 hours' + ${minutes}::int * interval '1 minute') at time zone 'Europe/Athens'` as never;
  await d.delete(events);
  const none = await talk(7);
  assert.deepEqual([none.since, none.people, none.heard, none.again, none.days.length, none.hours.length, none.days.every((x) => !x.people && !x.minutes)], [null, 0, 0, 0, 7, 24, true]);
  await d.insert(players).values([1, 2, 3].map((n) => ({ id: who(n) })));
  await d.insert(sessions).values([1, 2, 3].map((n) => ({ visit: who(n), playerId: who(n) })));
  let t = 0;
  const said = (n: number, at: unknown, how = 'spoke') => ({ visit: who(n), t: ++t, what: 'air', how, at: at as never });
  await d.insert(events).values([
    said(1, noon(2, 1)), said(1, noon(2, 2)), said(2, noon(2, 3)), // one stretch of five minutes with an answer
    said(1, noon(2, 11)), said(2, noon(2, 16)), // two stretches, each with one who speaks alone
    said(1, noon(1, 1)), said(3, noon(1, 1), 'heard'), // whoever hears does not speak
    said(2, noon(9, 1)), // before the week
  ]);
  const { since, people, heard, again, days, hours } = await talk(7);
  assert.deepEqual([people, heard, again, days.length, !!since], [2, 1, 1, 7, true]);
  assert.deepEqual(days.slice(-3).map((x) => [x.people, x.times, x.minutes]), [[2, 5, 5], [1, 1, 0], [0, 0, 0]]);
  await d.insert(events).values([said(3, sql`now()`), said(1, sql`now()`)]);
  const now = await talk(7);
  assert.deepEqual([now.hours.length, now.hours.at(-1)!.people, now.hours.at(-1)!.times, now.days.at(-1)!.minutes, now.people, now.again], [24, 2, 2, 5, 3, 1]);
  assert.ok(hours.every((h) => h.people <= h.times));
});
test('beside today stands yesterday until this time of day, and not the whole of it', async () => {
  const d = await db(), day = (back: number, secs: number) => sql`((now() at time zone 'Europe/Athens')::date - ${back}::int + ${secs}::int * interval '1 second') at time zone 'Europe/Athens'` as never, who = (n: number) => id(20 + n), END = 86399;
  await d.delete(events);
  let t = 100;
  const said = (n: number, at: unknown, what = 'air', how = 'spoke') => ({ visit: who(n), t: ++t, what, how, at: at as never });
  await d.insert(events).values([
    ...[1, 7].flatMap((back) => [said(1, day(back, 0)), said(2, day(back, 0)), said(1, day(back, END)), said(2, day(back, END)), said(3, day(back, END))]), // both spoke as the day began, and with a third in its last second
    said(1, day(1, 0), 'market', 'near'), said(2, day(1, END), 'market', 'near'),
  ]);
  const { days, yesterday, week } = await talk(14);
  assert.deepEqual([days.at(-2)!.people, days.at(-2)!.minutes, yesterday, week], [3, 10, { people: 2, back: 2, minutes: 5 }, null]); // a week ago somebody counted, but not since that day began: nothing was noted before it
  await d.insert(events).values(said(1, day(8, 0)));
  assert.deepEqual((await talk(7)).week, { people: 2, back: 1, minutes: 5 });
  assert.deepEqual([(await talk(1)).yesterday, (await talk(1)).week], [null, null]);
  const [market] = (await met(7)).filter((m) => m.what === 'market');
  assert.deepEqual([market.players, market.yesterday], [2, 1]);
});
test('petrol: what it was, what it cost, and what was not sold', () => {
  const row = (more: Record<string, unknown>) => found([[1, 'petrol', more]]).map((e) => [e.what, e.how, e.euros]);
  assert.deepEqual(row({ filled: true, euros: 26.7, litres: 13.2, had: 12 }), [['petrol', 'petrol', 26.7]]);
  assert.deepEqual(row({ filled: true, euros: 8, finer: true }), [['petrol', 'premium', 8]]);
  assert.deepEqual(row({ dry: true, euros: 56.4 }), [['petrol', 'can', 56.4]]);
  assert.deepEqual([row({ dry: true, euros: 0 })[0][1], row({ no: 'full' })[0][1], row({ left: true })[0][1]], ['can', 'no', 'left']);
  assert.deepEqual(row({ low: 1, away: 800 }), [], 'a lamp that comes on is nothing one meets');
  assert.deepEqual(row({ missed: 'drove', secs: 3 }), [], 'nor is somebody who was still on his way');
});
test('the panel beater and what dents cost of the tip are in the books of the game', () => {
  assert.deepEqual(found([[1, 'garage', { panel: 'front', euros: 4 }], [2, 'paid', { fare: 9, tip: 3, dents: 0.3, bumps: 1 }]] as never).map(({ what, how, euros }) => [what, how, euros]), [['garage', 'panel', 4], ['cut', 'crash', 1], ['cut', 'dents', 0.3]]);
});
