// The money inside the game: that the notes of before and those that come in say the same of what something cost, and how it is added up.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import type { Note } from '../db/schema';
import { NAMES, PRICES } from '../src/game/bought.js';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'geheim'.repeat(8) });
const { db, rows } = await import('./db'), { events, logs, players, rides, sessions } = await import('../db/schema'), { found, met } = await import('./events'), { EDGES, RANKS, SHELVES, economy } = await import('./economy'), { sql } = await import('drizzle-orm');

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, FIRST = '0045_euros', HOUR = 3600e3, ago = (hours: number) => new Date(Date.now() - hours * HOUR);
const ELSEWHERE = ['brakes', 'tyres', 'engine', 'meter', 'pos', 'fan', 'wheezy', 'limo', 'truck', 'melody', 'gps', 'coffee', 'bougatsa', 'atlas']; // not from the seller at one price, or not sold yet when the notes of before were read once more
const NOTES: Note[] = [
  [10, 'kalanta', { yes: true, coin: 1 }], [11, 'kalanta', { yes: true, coin: 0 }], [12, 'kalanta', { yes: false }], [20, 'washer', { yes: true }], [21, 'washer', { yes: true, left: true }],
  ...Object.keys(PRICES).filter((w) => !ELSEWHERE.includes(w)).map((ware, i): Note => [30.1 + i, 'seller', { ware, yes: true }]), [50, 'seller', { ware: 'dog', yes: false }],
  [51.3, 'seller', { ware: 'coffee', yes: true, euros: 7 }], [52, 'seller', { ware: 'coffee', yes: true }], [53, 'seller', { ware: 'constructor', yes: true }],
  [60, 'mechanic', { part: 'brakes', yes: true }], [61, 'repaired', { part: 'brakes' }], [62, 'repaired', { part: 'tyres' }], [63, 'dealer', { yes: true }], [64, 'dealer', { soon: true }],
  [70.2, 'paid', { fare: 8, tip: 2, story: 4, cut: 0.6, bumps: 1.5, half: 4 }], [71, 'paid', { fare: 6, tip: 0, story: 0, cut: 0, half: 0, swap: 6 }],
  [72, 'paid', { secs: 9, px: 300, cut: 5 }], [73, 'paid', { fare: 5, cut: '9', bumps: 1e9, half: -4 }], [74, 'paid', null], // the till for a pass, and a page that is not ours
];
const told = async (visit: string) => (await (await db()).select().from(events).where(eq(events.visit, visit)).orderBy(events.t, events.what, events.how)).map(({ t, what, how, euros }) => ({ t, what, how, euros }));

before(async () => {
  const d = await fresh({ migrated: false }), { migrate } = await import('drizzle-orm/pglite/migrator'), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
  cpSync('db/migrations', old, { recursive: true });
  const book = join(old, 'meta/_journal.json'), all = JSON.parse(readFileSync(book, 'utf8'));
  writeFileSync(book, JSON.stringify({ ...all, entries: all.entries.slice(0, all.entries.findIndex((e: { tag: string }) => e.tag === FIRST)) }));
  await migrate(d as never, { migrationsFolder: old });
  await d.insert(logs).values([{ visit: id(1), items: NOTES, createdAt: ago(30) }, { visit: id(1), items: NOTES }]);
  for (const { t, what, how } of found(NOTES).filter((e) => e.what !== 'cut')) await d.execute(sql`insert into events (visit, t, what, how) values (${id(1)}, ${t}, ${what}, ${how})`);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
  await d.insert(events).values(found(NOTES).map((e) => ({ visit: id(2), ...e })));
});

test('what something cost is the same out of the notes of before and out of those that come in', async () => {
  const was = await told(id(1)), of = (what: string) => was.filter((e) => e.what === what && e.euros).map((e) => [e.how, e.euros]);
  assert.deepEqual(was, await told(id(2)));
  assert.deepEqual(was.filter((e) => e.what === 'cut').map((e) => [e.how, Math.round(e.euros! * 10) / 10]), [['arrow', 4], ['asked', 0.6], ['crash', 1.5], ['swap', 6], ['crash', 100]]);
  assert.deepEqual([of('kalanta'), of('washer'), of('gps'), of('repair')], [[['coin', 1]], [['paid', 1]], [['yes', 90]], [['brakes', 40], ['tyres', 60]]]);
  assert.deepEqual(Object.fromEntries(of('seller').slice(0, -2)), Object.fromEntries(Object.entries(PRICES).filter(([w]) => !ELSEWHERE.includes(w))));
  assert.deepEqual(of('seller').slice(-2), [['coffee', 7], ['coffee', 5]]);
  assert.equal((await rows<{ at: Date }>(sql`select at from events where visit = ${id(1)} and what = 'cut' order by at limit 1`)).length, 1);
  assert.ok(!(await met(7)).some((m) => (m.what as string) === 'cut')); // nobody meets it on the road
  await (await db()).delete(events);
});
test('the map with every shop is bought on the map, by nobody else', () => {
  assert.deepEqual(found([[5, 'atlas', { yes: true }]]).map(({ t, what, how, euros }) => [t, what, how, euros]), [[5, 'atlas', 'yes', PRICES.atlas]]);
});
test('what is bought in a garage is counted, also a cab that costs more than anything on the road, and looking round is not', () => {
  const of = (...all: Note[]) => found(all).map(({ what, how, euros }) => [what, how, euros]);
  assert.deepEqual(of([1, 'garage', { buy: 'octavia', euros: 300 }], [2, 'garage', { fit: 'sticker:flames', euros: 400 }], [3, 'garage', { part: 'tyres', euros: 60 }], [4, 'garage', { part: 'truck', euros: 25 }], [5, 'garage', { part: 'engine', euros: 500 }]), [['garage', 'car', 300], ['garage', 'looks', 400], ['garage', 'tyres', 60], ['garage', 'truck', 25], ['garage', 'engine', 500]]);
  assert.deepEqual(of([1, 'garage', { away: 900 }], [2, 'garage', { take: 'prius3' }], [3, 'garage', { music: false }]), []);
  assert.deepEqual(of([1, 'garage', { buy: 'octavia', euros: 1e9 }]), [['garage', 'car', 500]]);
});
test('everything there is to buy lies on a shelf, and the ranks are those of the game', () => {
  assert.deepEqual(Object.values(SHELVES).flat().filter((w) => !['car', 'looks', 'kalanta', 'washer', 'check', 'patrol', 'petrol', 'premium', 'can', 'panel', 'salon'].includes(w)).sort(), Object.keys(PRICES).sort());
  assert.deepEqual(Object.keys(NAMES).sort(), Object.keys(PRICES).sort());
  assert.deepEqual([...readFileSync('src/game/fares.js', 'utf8').matchAll(/^ {2}\{ from: (\d+), el: '([^']+)'/gm)].map(([, from, el]) => [+from, el]), RANKS);
  assert.deepEqual(EDGES, [...EDGES].sort((a, b) => a - b));
});
test('what came in, what the passengers kept, what was spent and what is left in the pocket', async () => {
  const d = await db(), none = await economy(7);
  assert.deepEqual([none.now, none.sales, none.losses, none.round, none.pockets.drivers, none.pockets.bins.length, none.days.length, none.ranks.map((r) => r.each)], [{ rides: 0, drivers: 0, brought: 0, fare: 0, tip: 0, story: 0, lost: 0, spent: 0, each: null }, [], [], [], 0, EDGES.length + 1, 7, [null, null, null, null]]);
  await d.insert(players).values([1, 2, 3].map((n) => ({ id: id(n) })));
  // the first drives in both cities, the second made a purchase and nothing else, the third says what no ride brings
  await d.insert(sessions).values([[11, 1, 'athens', 3], [12, 1, 'thessaloniki', 1], [13, 2, 'athens', 2], [14, 3, 'athens', 2], [15, 1, 'athens', 24 * 9]].map(([n, p, city, h]) => ({ id: id(n as number), visit: id(n as number), playerId: id(p as number), city: city as string, seconds: 1800, startedAt: ago(h as number), seenAt: ago((h as number) > 2 ? 1 : 0) })));
  await d.insert(sessions).values({ id: id(16), visit: id(11), playerId: id(1), city: 'athens', seconds: 0, startedAt: ago(3), seenAt: ago(1) }); // the same page once more
  const ride = (n: number, shift: number, who: number, h: number, [fare, tip, story, cut]: number[], more = {}) => ({ id: id(100 + n), sessionId: id(shift), playerId: id(who), outcome: 'paid' as const, startedAt: ago(h), endedAt: ago(h - 0.05), fare, tip, story, cut, stars: 5, ...more });
  await d.insert(rides).values([
    ...[1, 2, 3, 4].map((n) => ride(n, 11, 1, 3 - n / 10, [10, 2, 8, 5])), ride(5, 12, 1, 0.9, [20, 0, 0, 0]), ride(6, 13, 2, 1.9, [6, 0, 0, 0]),
    ride(7, 14, 3, 1.9, [500, 500, 1500, 0]), ride(8, 14, 3, 1.8, [50, 0, 0, 0], { endedAt: ago(1.8) }), ride(9, 15, 1, 24 * 9 - 0.1, [30, 0, 0, 0]), { ...ride(10, 13, 2, 1.5, [9, 9, 9, 0]), outcome: 'left' as const },
  ]);
  await d.insert(events).values([
    { visit: id(11), t: 1, what: 'repair', how: 'brakes', euros: 40, at: ago(2.5) }, { visit: id(12), t: 1, what: 'kalanta', how: 'coin', euros: 1, at: ago(0.5) }, { visit: id(12), t: 2, what: 'kalanta', how: 'free', at: ago(0.5) }, { visit: id(13), t: 1, what: 'washer', how: 'paid', euros: 1, at: ago(1) },
    { visit: id(11), t: 2, what: 'cut', how: 'crash', euros: 6, at: ago(2.8) }, { visit: id(11), t: 3, what: 'cut', how: 'arrow', euros: 4, at: ago(2.8) },
  ]);
  const all = await economy(7), { now } = all;
  assert.deepEqual([now.rides, now.drivers, now.brought, now.fare, now.tip, now.story, now.lost, now.spent, all.before.brought], [6, 2, 106, 66, 8, 32, 20, 42, 30]);
  assert.equal(now.each, 86 / 2); // four shifts of half an hour
  assert.deepEqual(all.losses, [{ why: 'crash', euros: 12 }, { why: 'arrow', euros: 8 }]); // the notes know of ten euros: the rest was lost in the same way
  assert.deepEqual(all.sales.map((s) => [s.ware, s.times, s.euros, s.drivers]), [['brakes', 1, 40, 1], ['kalanta', 1, 1, 1], ['washer', 1, 1, 1]]);
  assert.deepEqual([all.pockets.drivers, all.pockets.median, all.pockets.bins], [2, (69 + 5) / 2, [1, 0, 0, 0, 1, 0, 0]]); // 30 + 60 + 20 − 41 and 6 − 1
  assert.deepEqual(all.round, [{ city: 'thessaloniki', drivers: 1, euros: 69 }, { city: 'athens', drivers: 2, euros: 5 }]); // of those at the wheel right now, each in the city where they are: the first has left Athens, and the third has nothing that counts
  assert.deepEqual(all.ranks.map((r) => [r.name, r.drivers, r.hours, r.each]), [['Πρωτάρης', 3, 1.5, (60 + 6) / 1.5], ['Του κέντρου', 1, 0.5, 40], ['Παλιός', 0, 0, null], ['Ταρίφας', 0, 0, null]]);
  const add = (k: 'brought' | 'lost' | 'spent', of = all) => of.days.reduce((n, x) => n + x[k], 0);
  assert.deepEqual([add('brought'), add('lost'), add('spent')], [106, 20, 42]);
  const north = await economy(7, 'thessaloniki'), hours = await economy(1);
  assert.deepEqual([north.now.brought, north.now.spent, north.losses, north.pockets.drivers, north.pockets.median, north.round], [20, 1, [], 1, 69, all.round.slice(0, 1)]); // one has one pocket for both cities
  assert.deepEqual([hours.days.length, hours.now.brought, add('brought', hours), add('spent', hours)], [25, 106, 106, 42]);
  await d.insert(events).values([['crash', 9], ['crash', 10], ['ran', 3]].map(([how, euros], t) => ({ visit: id(13), t: 10 + t, what: 'check', how: how as string, euros: euros as number, at: ago(1) })));
  assert.deepEqual((await economy(7)).sales.filter((s) => s.ware === 'check' || s.ware === 'patrol').map((s) => [s.ware, s.times, s.euros]), [['patrol', 2, 19], ['check', 1, 3]], 'a fine at an alcohol test, and one for a crash');
});
