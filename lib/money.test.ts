// What a day brings and costs, with numbers that anybody can add up.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { answers, passes, players, rides, sessions, usage } = await import('../db/schema'), { COPIES, EMAILS, MAKING, PLAN, RATE, SERVER, answer, FEES, kept, machine, took, money, purposes, spent, subscribed, total, voiced } = await import('./money'), { everyCode } = await import('./codes'), { revoke } = await import('./pay');
/** Before the company sold them, and noon so many days ago. */
const OLD = new Date('2026-12-30T12:00Z'), noonOf = (back: number) => new Date(Date.parse(`${new Date().toLocaleDateString('sv', { timeZone: 'Europe/Athens' })}T10:00Z`) - back * 864e5);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.005, `${a} is not ${b}`);

before(async () => {
  await fresh();
});

test('without anything written down there is nothing to say, not even what the machine costs', async () => {
  const { list, since } = await money(7);
  assert.deepEqual([list.length, since, list.every((d) => d.profit === 0 && d.server === 0 && d.voice === 0)], [7, null, true]);
  assert.equal(await answer(), null); // and nobody has been answered
});
test('what is left of a price after VAT and Stripe', () => {
  for (const [cents, left] of [[290, 1.94], [430, 3], [690, 4.97]]) near(kept(cents, 0, OLD), left);
  for (const [cents, left] of [[690, 4.67], [1690, 11.84]]) near(kept(cents, 0, new Date(FEES[0].since)), left); // since the company sells them
});
test('of a payment that went back only what Stripe took is left, as a loss, and of one that went back in part the rest', () => {
  near(kept(490, 490, OLD), -(0.25 + 0.245));
  near(kept(1000, 400, OLD), 6 / 1.24 - 0.25 - 0.5);
});
test('dollars from what was used', () => {
  assert.deepEqual(spent({}), { claude: 0, voice: 0 });
  const { claude, voice } = spent({ 'used:claude-in': 1e6, 'used:claude-out': 1e5, 'used:haiku-in': 1e6, 'used:voice-letters': 5e5, 'used:answers': 1e9 });
  near(claude, 4 + 2 + 0.1);
  near(spent({ 'used:claude-write': 1e6, 'used:claude-keep': 1e6, 'used:claude-read': 1e6 }).claude, 5 + 8 + 0.2); // five minutes in the cache, an hour, and out of it again
  near(voice, 20);
  near(spent({ 'said:letters': 14 * 3600 * 10 }).voice, 5.2); // ten hours of listening, twice
  near(spent({ 'used:air-ms': 10 * 3600e3 }).voice, 2.5); // and of the wireless, once
  assert.deepEqual(spent({ 'used:for:line': 1e9, 'used:asked:line': 1e9, 'used:letters:fixed': 1e9 }), { claude: 0, voice: 0 }); // what it was for is no money on top
});
test('purpose costs convert Claude micro-dollars and keep replayed letters free', async () => {
  const d = await db();
  await d.insert(usage).values([
    { day: sql`(now() at time zone 'Europe/Athens')::date` as never, key: 'used:for:line', n: 1_000_000 },
    { day: sql`(now() at time zone 'Europe/Athens')::date` as never, key: 'used:asked:line', n: 3 },
    { day: sql`(now() at time zone 'Europe/Athens')::date` as never, key: 'used:letters:answer', n: 10 },
    { day: sql`(now() at time zone 'Europe/Athens')::date` as never, key: 'used:letters:again', n: 900 },
    { day: sql`(now() at time zone 'Europe/Athens')::date - 2` as never, key: 'used:for:old', n: 1_000_000 },
  ]);
  const result = await purposes(1), p = result.claude.find((r) => r.what === 'line')!, answer = result.voice.find((r) => r.what === 'answer')!, again = result.voice.find((r) => r.what === 'again')!, { rows: [{ since }] } = await d.execute(sql`select to_char((now() at time zone 'Europe/Athens')::date - 2, 'YYYY-MM-DD') as since`) as unknown as { rows: { since: string }[] };
  near(p.cost_euros, 1 / RATE);
  assert.deepEqual([result.since, result.claude.some((r) => r.what === 'old'), p.asked, answer.letters, again.letters], [since, false, 3, 10, 900]);
  await d.execute(sql`delete from usage where key like 'used:%'`);
});
test('the plan at ElevenLabs is the least that a day of voice costs, and is not added to what was used', () => {
  near(voiced(PLAN.since, 0) * 365, (PLAN.month * 12) / RATE);
  near(voiced(PLAN.since, 1), voiced(PLAN.since, 0));
  near(voiced(PLAN.since, 20), 20 / RATE);
  near(voiced('2026-12-24', 1), 1 / RATE); // before it was bought
});
test('our subscription to Claude is a part of every day since it is counted, and no part of what an answer costs', () => {
  near(subscribed(MAKING.since) * 365, (MAKING.month * 12) / RATE);
  assert.equal(subscribed('2026-12-27'), 0);
});
test('a day is what was paid, without VAT, Stripe and what was used', async () => {
  const d = await db(), day = (back: number) => sql`(now() at time zone 'Europe/Athens')::date - ${back}::int` as never, noon = (back: number) => sql`((now() at time zone 'Europe/Athens')::date - ${back}::int + interval '12 hours') at time zone 'Europe/Athens'` as never;
  await d.insert(usage).values([{ day: day(2), key: 'used:voice-letters', n: 250_000 }, { day: day(1), key: 'used:claude-in', n: 1_000_000 }, { day: day(1), key: 'ip:somebody', n: 5 }]);
  await d.insert(passes).values([
    { id: 'a', cents: 550, createdAt: noon(2) }, { id: 'b', cents: 120, createdAt: noon(2) },
    { id: 'c', cents: 550, createdAt: noon(1), refundedAt: noon(1) }, { id: 'd', kind: 'friend', cents: 0, createdAt: noon(1) }, // paid back, and never paid
  ]);
  const id = '00000000-0000-4000-8000-000000000001', said = { rideId: id, playerId: id, createdAt: noon(2) };
  await d.insert(players).values({ id });
  const [{ session }] = await d.insert(sessions).values({ playerId: id }).returning({ session: sessions.id });
  await d.insert(rides).values({ id, sessionId: session, playerId: id, passenger: 'Άννα', destination: 'Θησείο' } as never);
  await d.insert(answers).values([{ ...said, text: 'α'.repeat(14 * 3600 * 10) }, { ...said, text: 'typed, so nobody had to listen', typed: true }]);
  const { list, since } = await money(7), [before, first, second, now] = list.slice(-4);
  assert.deepEqual([since, first.sold, second.sold, before.server, before.profit], [first.day, 2, 0, 0, 0]);
  near(first.paid, 6.7);
  near(first.vat, 1.3); // 6.70 has 24% in it
  near(first.stripe, took(550, noonOf(2)) + took(120, noonOf(2)));
  near(first.voice, (10 + 5.2) / RATE); // more than the plan's part of a day
  assert.equal(first.server, machine(first.day));
  const small = SERVER.at(-1)!.month;
  near(machine('2026-12-24') * 365, (small * 12) / RATE);
  near(machine(COPIES.since) * 365, ((small + COPIES.month) * 12) / RATE);
  for (const { month, since } of SERVER.slice(0, -1)) near(machine(since) * 365, ((month + COPIES.month) * 12) / RATE);
  near(machine(EMAILS.since) * 365, ((SERVER[0].month + COPIES.month + EMAILS.month) * 12) / RATE);
  assert.equal(machine('2027-02-01'), machine(EMAILS.since));
  near(first.profit, first.paid - first.vat - first.stripe - subscribed(first.day) - first.voice - first.server);
  near(second.voice, voiced(second.day, 0));
  assert.deepEqual([second.undone, second.back, second.stripe, second.paid, first.undone, first.refunds], [1, 5.5, 0, 0, 0, 0]);
  near(second.refunds, took(550, noonOf(1))); // Stripe does not return what it took
  near(second.profit, -4 / RATE - subscribed(second.day) - second.voice - second.server - second.refunds);
  assert.ok(now.profit < 0 && now.server > 0); // the machine runs also when nobody plays, and the plan is paid
  const sum = total(list);
  assert.equal(sum.sold, 2);
  near(sum.profit, first.profit + second.profit + now.profit);
});
test('of what went back in part the rest is still ours, on the day of the payment and in the last 24 hours', async () => {
  const d = await db(), payment = 'pi_part', now = async () => { const { list } = await money(7), l = total((await money(1)).list), a = list.at(-1)!; return [a, l].map((x) => [x.sold, x.undone, x.paid, x.back, x.stripe, x.refunds]); }, was = await now(), more = async (by: number[]) => (await now()).forEach((w, i) => w.forEach((v, j) => near(v, was[i][j] + by[j]))), fee = took(1000);
  await d.insert(passes).values({ id: 'part', cents: 1000, payment });
  await more([1, 0, 10, 0, fee, 0]);
  await revoke(payment, 400);
  await more([0, 1, 6, 4, 0, fee]);
  await revoke(payment, 400), await revoke(payment, 300); // heard again, and out of order
  await more([0, 1, 6, 4, 0, fee]);
  await revoke(payment, 700); // Stripe says how much it is by now, not how much more
  await more([0, 1, 3, 7, 0, fee]);
  await revoke(payment); // and the bank took all of it
  await more([0, 1, 0, 10, 0, fee]);
  await d.delete(passes).where(eq(passes.id, 'part'));
});
test('an answer costs what Claude and ElevenLabs took these days, by the answers of these days, and a code what its answers did', async () => {
  const d = await db(), each = (await answer())!, day = (back: number) => sql`(now() at time zone 'Europe/Athens')::date - ${back}::int` as never;
  near(each, (4 + 10 + 5.2) / RATE / 2); // of the day before yesterday and of yesterday, for the two answers above
  await d.insert(usage).values([{ day: day(2), key: 'paid:a:turn', n: 3 }, { day: day(1), key: 'paid:c:turn', n: 1 }, { day: day(1), key: 'friend:d:turn', n: 2 }, { day: day(0), key: 'friend:d:turn', n: 1 }, { day: day(0), key: 'player:somebody:turn', n: 9 }]);
  const all = await everyCode(), of = (id: string) => all.find((c) => c.id === id)!;
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => of(id).said), [3, 0, 1, 3]);
  near(of('a').cost, 3 * each);
  near(of('a').profit, kept(550, 0, noonOf(2)) - 3 * each); // paid for
  assert.deepEqual([of('b').cost, of('b').profit], [0, kept(120, 0, noonOf(2))]); // and never talked
  near(of('c').profit, -each - took(550, noonOf(1))); // the money went back: what its answers cost and what Stripe has kept
  near(of('d').profit, -3 * each); // nobody paid for it: a free one is counted day by day
  await d.delete(answers);
  assert.deepEqual([await answer(), (await everyCode()).find((c) => c.id === 'a')!.profit], [null, kept(550, 0, noonOf(2))]); // nobody knows what an answer costs: it counts as nothing
});
