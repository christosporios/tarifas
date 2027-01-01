// The last 24 hours, by the hour, beside the days: what is in them, that the hours add up to them, and that today is still today.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { db, rows } = await import('./db'), { answers, events, passes, players, rides, sessions, usage } = await import('../db/schema'), { byCity, stats } = await import('./stats'), { came, reach } = await import('./back'), { count, sweep } = await import('./guard'), { TODAY } = await import('./period');
const { machine, money, subscribed, total, voiced } = await import('./money'), { bought, buyers } = await import('./sold'), { met, talk } = await import('./events'), { given } = await import('./strikes'), { numbers } = await import('./friends'), { counts } = await import('./log'), { economy } = await import('./economy');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [A, B, C] = [1, 2, 3].map(id), HOUR = 3600e3, now = Date.now(), ago = (hours: number) => new Date(now - hours * HOUR);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.005, `${a} is not ${b}`), sum = <T,>(list: T[], of: (d: T) => number) => list.reduce((n, d) => n + of(d), 0);
const hour = (t: Date) => t.toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 13); // 2026-12-26 19

before(async () => {
  const d = await fresh();
  // A has played for days, B came five hours ago and again two hours ago, C was here just before the 24 hours began
  await d.insert(players).values(([[A, 100], [B, 5], [C, 24.2]] as const).map(([p, h]) => ({ id: p, createdAt: ago(h) })));
  const shifts = [[10, A, 100], [11, A, 30], [12, A, 23.8], [13, B, 5], [14, B, 2], [15, C, 24.2]] as const;
  await d.insert(sessions).values(shifts.map(([n, p, h]) => ({ id: id(n), playerId: p, visit: id(500 + n), seconds: 600, startedAt: ago(h), seenAt: ago(h - 0.1) })));
  await d.insert(rides).values(shifts.map(([n, p, h]) => ({ id: id(100 + n), sessionId: id(n), playerId: p, outcome: 'paid' as const, startedAt: ago(h) })));
  await d.insert(answers).values(shifts.map(([n, p, h]) => ({ rideId: id(100 + n), playerId: p, text: 'ναι', typed: true, createdAt: ago(h) })));
  await d.insert(passes).values([[1, A, 23.8], [2, B, 2], [3, C, 24.2]].map(([n, p, h]) => ({ id: `p${n}`, playerId: p as string, cents: 390, createdAt: ago(h as number) })));
  await d.insert(events).values(([[12, 23.8, 'spoke'], [13, 5, 'spoke'], [14, 2, 'heard'], [15, 24.2, 'spoke'], [10, 100, 'spoke']] as const).map(([n, h, how]) => ({ visit: id(500 + n), t: n, what: 'air', how, at: ago(h) })));
});

test('what is in the last 24 hours, and the 24 before them', async () => {
  const { now: is, before: was, days } = await came(1);
  assert.deepEqual([is.players, is.fresh, was.players, was.fresh], [2, 1, 2, 1]); // A and B, and before that A and C
  assert.deepEqual([days.length, days.at(-1)!.day.slice(0, 13), days[0].day], [25, hour(new Date()), days[0].day]);
  assert.ok(Math.abs(Date.parse(`${days[0].day.replace(' ', 'T')}Z`) - Date.parse(`${ago(24).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16).replace(' ', 'T')}Z`)) <= 60e3, 'the first one begins in this minute, yesterday');
  assert.ok(sum(days, (d) => d.fresh) === 1 && sum(days, (d) => d.players) >= 3); // B in two of the hours, and new only in the first. A shift that goes on into the next hour is in both
  const at = (h: number) => days.find((d) => d.day.startsWith(hour(ago(h))) && d.players)!;
  assert.deepEqual([at(5).fresh, at(2).fresh, at(2).players], [1, 0, 1]);
});
test('the hours add up to the whole', async () => {
  const s = await stats(1);
  assert.deepEqual([s.now.players, s.now.shifts, s.now.paid, s.now.answers, s.before.shifts, s.daily.length], [2, 3, 3, 3, 2, 25]);
  assert.deepEqual([sum(s.daily, (d) => d.rides), sum(s.daily, (d) => d.minutes)], [3, 30]);
  assert.deepEqual((await byCity(1)).list.map((c) => [c.players, c.rides]), [[2, 3]]);
});
test('today is since midnight all the same', async () => {
  const [{ n }] = await rows<{ n: number }>(sql`select count(*)::int as n from sessions where (started_at at time zone 'Europe/Athens')::date = (now() at time zone 'Europe/Athens')::date`);
  assert.equal(sum((await byCity(TODAY)).list, (c) => c.rides), n);
});
test('the wireless, what they met and the strikes', async () => {
  const t = await talk(1), [air] = await met(1);
  assert.deepEqual([t.people, t.again, t.heard, t.days.length, sum(t.days, (d) => d.times), air.times, air.players], [2, 1, 1, 25, 2, 3, 2]); // A had spoken days ago
  await rows(sql`insert into talks (player_id, licence, at, secs, strike, counts) values (${A}, 7, ${ago(23.8).toISOString()}::timestamptz, 2, 'hate', true), (${A}, 7, ${ago(1).toISOString()}::timestamptz, 2, 'attack', true), (${B}, 7, ${ago(1).toISOString()}::timestamptz, 2, 'filth', false), (${B}, 7, ${ago(24.2).toISOString()}::timestamptz, 2, 'attack', true) returning id`);
  const { days } = await given(1);
  assert.deepEqual([days.length, sum(days, (d) => d.n), sum(days, (d) => d.void), sum(days, (d) => d.drivers), days.at(-1)!.day.slice(0, 13)], [25, 2, 1, 2, hour(new Date())]);
});
test('what came in, and a part of what each of the two days has cost', async () => {
  const d = await db(), day = (back: number) => sql`(now() at time zone 'Europe/Athens')::date - ${back}::int` as never;
  await d.insert(usage).values([{ day: day(0), key: 'used:claude-in', n: 1_000_000 }, { day: day(1), key: 'used:voice-letters', n: 1_000_000 }]);
  const { list } = await money(1), all = total(list), today = hour(new Date()).slice(0, 10), mine = list.filter((h) => h.day.startsWith(today));
  assert.deepEqual([list.length, all.sold, (await bought(1)).length, (await buyers(1)).players], [25, 2, 2, 2]);
  near(all.paid, 7.8);
  const ours = (h: { day: string; server: number }) => (subscribed(h.day.slice(0, 10)) * h.server) / machine(h.day.slice(0, 10)); // of the subscription as much as of the machine
  near(sum(mine, (h) => h.claude), 4 / 1.07 + sum(mine, ours)); // all of today is in it
  near(all.claude, 4 / 1.07 + sum(list, ours));
  assert.ok(all.voice >= voiced(today, 0) - 0.005 && all.voice <= 40 / 1.07 + 0.005, `${all.voice}`); // of yesterday only a part, and at least the plan for a day
  assert.ok(all.server > 0 && all.server <= machine(today) + 0.005);
  near(all.profit, all.paid - all.vat - all.stripe - all.claude - all.voice - all.server);
});
test('what is only counted is counted by the hour too, for two days, and is not told as a count of its own', async () => {
  const at = (hours: number) => ({ day: sql`((now() - ${hours}::int * interval '1 hour') at time zone 'Europe/Athens')::date` as never, hh: hour(ago(hours)).slice(11) }), d = await db();
  await count({ open: 3, 'friends:began': 2, 'from:x': 1 });
  assert.deepEqual([(await reach(1)).opened, (await stats(1)).steps.opened, (await reach(7)).opened], [null, null, 3]); // nobody has counted for long enough
  const hours = await numbers(1);
  assert.deepEqual([hours.length, hours.at(-1)!.began, sum(hours, (h) => h.fresh)], [25, 2, 1]);
  await d.insert(usage).values([[30, 7], [10, 5]].map(([h, n]) => ({ day: at(h).day, key: `hour:${at(h).hh}:open`, n })));
  assert.equal((await reach(1)).opened, 8);
  assert.ok((await counts(7)).every((c) => !c.key.startsWith('hour:')) && (await counts(7)).some((c) => c.key === 'open'));
  await d.insert(usage).values({ day: at(96).day, key: 'hour:12:open', n: 1 });
  await sweep();
  assert.equal((await rows(sql`select 1 from usage where key like 'hour:%'`)).length, 4); // of now two, and those of 10 and 30 hours ago
});
test('the days before these end at this time of day too, and so do the shifts in them', async () => {
  const d = await db(), day = (secs: number) => sql`((now() at time zone 'Europe/Athens')::date - 7 + ${secs}::int * interval '1 second') at time zone 'Europe/Athens'` as never, [D, E] = [4, 5].map(id);
  // a week ago D began at midnight and drove for longer than a day, and E in the last second of that day
  await d.insert(players).values([[D, 0], [E, 86399]].map(([p, s]) => ({ id: p as string, createdAt: day(s as number) })));
  await d.insert(sessions).values([[20, D, 0], [21, E, 86399]].map(([n, p, s]) => ({ id: id(n as number), playerId: p as string, visit: id(500 + (n as number)), seconds: 100_000, startedAt: day(s as number) })));
  await d.insert(rides).values([[20, D, 0], [21, E, 86399]].map(([n, p, s]) => ({ id: id(100 + (n as number)), sessionId: id(n as number), playerId: p as string, outcome: 'paid' as const, fare: 5, tip: 0, story: 0, startedAt: day(s as number) })));
  const [{ h }] = await rows<{ h: number }>(sql`select (extract(epoch from now() at time zone 'Europe/Athens') % 86400)::float8 / 3600 as h`), { before } = await stats(7), was = (await came(7)).before, purse = (await economy(7)).before;
  assert.deepEqual([before.players, before.fresh, before.shifts, before.paid, was.players, was.fresh, purse.rides], [1, 1, 1, 1, 1, 1, 1]);
  for (const hours of [before.hours, was.hours]) assert.ok(Math.abs(hours - h) < 0.02, `${hours} is not ${h}`);
});
