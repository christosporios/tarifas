// Whose hours are whose: several passes of one player, and what is left of them when one goes back, moves to another browser, or is taken back and given again.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import type Stripe from 'stripe';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { passes, usage } = await import('../db/schema'), { claim, grant, revoke, sales } = await import('./pay'), { allow, everyCode, give } = await import('./codes'), { held } = await import('./hours');
const { GIVEN, PAYING, closed, limited } = await import('./guard'), { forget } = await import('./play'), { everything } = await import('./log'), { books } = await import('../server/past'), { CENTS } = await import('../src/game/fine.js'), PLAIN = 270;

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
let who = 0, n = 0;
const player = () => `00000000-0000-4000-8000-${String(++who).padStart(12, '0')}`, HOUR = 3600e3, YEAR = 8760;
const session = (id: string, by: string, fine: boolean) => ({ id: `cs_test_something${id}`, payment_status: 'paid', client_reference_id: by, metadata: { what: 'tarifas-24h', ...(fine && { pass: 'excellence' }) }, amount_total: fine ? CENTS : PLAIN, payment_intent: `pi_${id}` }) as unknown as Stripe.Checkout.Session;
/** Buys one, and has its code and the number of the payment. */
const buy = async (by: string, fine = false, id = `h${++n}`) => {
  await grant(session(id, by, fine));
  return { code: (await (await db()).select().from(passes).where(eq(passes.id, `cs_test_something${id}`)))[0].code!, payment: `pi_${id}` };
};
const given = async (by: string, hours: number, fine = false) => { const [code] = await give({ kind: 'friend', name: 'φίλος', hours, fine }); assert.equal(await claim(code, by), 'ok'); return code; };
/** Hours until everything is over, and until the extras are. */
const left = async (by: string) => { const p = await held(by); return [p?.until, p?.fine].map((t) => (t ? Math.round((t - Date.now()) / HOUR) : 0)); };
const later = async (by: string, hours: number) => void (await (await db()).execute(`update passes set until = until - interval '${hours} hours' where player_id = '${by}'`));
const idOf = async (code: string) => (await (await db()).select().from(passes).where(eq(passes.code, code)))[0].id;
const from = new Headers({ 'x-forwarded-for': '1.2.3.4' });
/** So many answers, as if they had been heard, in the pot of this code. */
const say = async (code: string, m: number) => {
  const [p] = await (await db()).select().from(passes).where(eq(passes.code, code)), free = p.kind !== 'paid';
  await (await db()).execute(sql`insert into usage (day, key, n) values (${free ? sql`(now() at time zone 'Europe/Athens')::date` : sql`${p.createdAt.toISOString().slice(0, 10)}::date`}, ${`${free ? 'friend' : 'paid'}:${p.id}:turn`}, ${m}) on conflict (day, key) do update set n = excluded.n`);
};

test('a day that was bought on top of a year is a day in another browser, and the year stays where it is', async () => {
  const A = player(), B = player(), C = player(), year = await given(A, YEAR), { code } = await buy(A);
  assert.deepEqual(await left(A), [YEAR + 24, 0]);
  assert.equal(await claim(year, B), 'ok'); // the friend's code goes to somebody else, and nothing that was paid for goes with it
  assert.deepEqual([await left(A), await left(B)], [[24, 0], [YEAR, 0]]);
  assert.equal(await claim(year, A), 'ok');
  assert.deepEqual([await left(A), await left(B)], [[YEAR + 24, 0], [0, 0]]);
  assert.equal((await held(A))!.code, code); // the one that the menu shows, for another device: it brings everything
  assert.equal(await claim(code, C), 'ok');
  assert.deepEqual([await left(A), await left(C)], [[0, 0], [YEAR + 24, 0]]);
});
test('ten that were bought at once can go to ten people, whoever comes first, and are a day for each', async () => {
  const A = player(), codes: string[] = [], people = Array.from({ length: 10 }, player);
  for (let i = 0; i < 10; i++) codes.push((await buy(A)).code);
  assert.deepEqual(await left(A), [240, 0]);
  for (const i of [3, 9, 0, 5, 1, 8, 2, 7, 6, 4]) {
    assert.equal(await claim(codes[i], people[i]), 'ok');
    const all = await Promise.all([A, ...people].map(left));
    assert.equal(all.reduce((sum, [h]) => sum + h, 0), 240, 'there are never more hours than were paid for, nor fewer');
  }
  assert.deepEqual([await left(A), ...(await Promise.all(people.map(left)))], [[0, 0], ...people.map(() => [24, 0])]);
});
test('a code that is taken back takes its own hours, and one that is given again has them again', async () => {
  const A = player(), year = await given(A, YEAR), { code } = await buy(A);
  await allow(await idOf(year), false);
  assert.deepEqual([await left(A), (await held(A))!.code], [[24, 0], code]);
  await later(A, 4);
  await allow(await idOf(year), true);
  await allow(await idOf(year), true);
  assert.deepEqual(await left(A), [YEAR + 20 - 4, 0]); // its own went on meanwhile, like those of the other
  // one that waits for the extras to be over has all of its hours when it comes back, and no more than those
  const B = player(), three = await given(B, 72), fine = await buy(B, true);
  assert.deepEqual(await left(B), [120, 48]);
  await allow(await idOf(three), false), await allow(await idOf(three), false);
  assert.deepEqual(await left(B), [48, 48]);
  await allow(await idOf(three), true);
  assert.deepEqual(await left(B), [120, 48]);
  await revoke(fine.payment);
  assert.deepEqual(await left(B), [72, 0]);
});
test('a refund takes what was paid for with that payment, in whatever order they stand', async () => {
  // ten hours of a code, a plain one behind it, and then the finer one, which goes back
  const A = player();
  await given(A, 10), await buy(A);
  assert.deepEqual(await left(A), [34, 0]);
  const fine = await buy(A, true);
  assert.deepEqual(await left(A), [82, 72]);
  await revoke(fine.payment);
  assert.deepEqual(await left(A), [34, 0]);
  // a year, a plain one and the finer one, and the plain one goes back: the extras for as long as was paid for them
  const B = player();
  await given(B, YEAR);
  const plain = await buy(B);
  await buy(B, true);
  assert.deepEqual(await left(B), [YEAR + 72, 72]);
  await revoke(plain.payment);
  assert.deepEqual(await left(B), [YEAR + 48, 48]);
});
test('money that went back before we heard that it had come buys nothing', async () => {
  const A = player();
  await revoke('pi_early'), await revoke('pi_early');
  await buy(A, true, 'early'), await buy(A, true, 'early');
  assert.deepEqual([await left(A), await claim('cs_test_somethingearly', A), await held(A)], [[0, 0], 'over', null]);
  assert.equal((await sales()).last.find((s) => s.id.endsWith('early'))?.refunded, true); // it is in the books all the same
  for await (const l of everything(0)) assert.ok(!l.includes('pi_early'), 'the log that one can download has no numbers of payments');
  await buy(A);
  assert.deepEqual(await left(A), [24, 0]);
});
test('two payments in the same moment are both good', async () => {
  const A = player();
  await Promise.all([buy(A), buy(A), buy(A, true)]);
  assert.equal((await left(A))[0], 96);
});
test('whoever has everything deleted and types the code in again has everything again', async () => {
  const A = player(), B = player();
  await buy(A, true), await buy(A), await given(A, 72);
  const { code } = (await held(A))!;
  await forget(A);
  assert.equal(await held(A), null);
  const row = await (await db()).select().from(passes).where(eq(passes.code, code!));
  assert.ok(row[0].playerId && row[0].playerId !== A, 'nothing says that it was theirs');
  assert.equal(await claim(code!, B), 'ok');
  assert.deepEqual(await left(B), [144, 48]);
});
test('each pass has answers of its own, and they are used up one after the other', async () => {
  // a year, with new ones every day, and a plain one on top: when those of the year are used up for today there are still those that were paid for, and tomorrow there are new ones
  const A = player(), year = await given(A, YEAR), { code } = await buy(A), can = async () => { const paid = await held(A); return [await limited('turn', A, from, { paid }), await closed(paid)]; };
  assert.deepEqual((await held(A))!.pots.map((p) => p.free), [true, false]);
  await say(year, GIVEN);
  assert.deepEqual(await can(), [null, null]);
  assert.ok(GIVEN < PAYING);
  await say(code, GIVEN); // there are more in one that was paid for
  assert.deepEqual(await can(), [null, null]);
  await say(code, PAYING);
  assert.deepEqual(await can(), ['you', 'you']);
  await say(year, 0); // tomorrow
  assert.deepEqual(await can(), [null, null]);
  // two that were paid for are twice as many
  const B = player(), one = await buy(B), two = await buy(B), more = async () => limited('turn', B, from, { paid: await held(B) });
  await say(one.code, PAYING - 1);
  assert.deepEqual([await more(), await more()], [null, null]);
  const { rows } = (await (await db()).execute(sql`select sum(n)::int as n from usage where key = ${`paid:${await idOf(two.code)}:turn`}`)) as unknown as { rows: { n: number }[] };
  assert.equal(rows[0].n, 1);
  await say(two.code, PAYING);
  assert.equal(await more(), 'you');
  // two questions in the same moment, when the first pass has one left
  const three = await buy(B);
  await say(two.code, PAYING - 1);
  assert.deepEqual(await Promise.all([more(), more(), more()]), [null, null, null]);
  await say(three.code, PAYING - 1);
  assert.deepEqual((await Promise.all([more(), more()])).sort(), [null, 'you']);
});
test('the city hears what has become of the pass that somebody came in with', async () => {
  const A = player(), B = player(), C = player(), D = player(), year = await given(A, YEAR), { code } = await buy(B), over = await given(C, 24), which = { year: await idOf(year), day: await idOf(code), over: await idOf(over) };
  const was = (w: string) => ({ until: Date.now() + YEAR * HOUR, which: w }), all = new Map([[A, was(which.year)], [B, was(which.day)], [C, was(which.over)], [D, was('cs_of_another_database')]]);
  await later(C, 30);
  assert.equal(await claim(year, B), 'ok');
  const of = await books(all), b = of.get(B)!;
  assert.deepEqual([of.get(A)?.now, of.get(C)?.now, of.has(D)], ['elsewhere', 'over', false]);
  assert.ok(b.was === all.get(B) && typeof b.now === 'object' && b.now.which === which.day && !b.now.fine);
  assert.equal(Math.round((b.now.until - Date.now()) / HOUR), YEAR + 24);
  assert.equal((await books(new Map())).size, 0);
});
test('a pass from an older version that seems to have the hours of another one has only its own', async () => {
  // a day on top of a year, and then the year's code went away: only the hours of the day were left, but it said a year and a day
  const A = player(), B = player(), year = await given(A, YEAR), { code } = await buy(A);
  await (await db()).execute(sql`update passes set player_id = ${B} where code = ${year}`);
  assert.deepEqual(await left(A), [YEAR + 24, 0]);
  assert.equal(await claim(year, A), 'ok');
  assert.deepEqual([await left(A), await left(B)], [[YEAR + 24, 0], [0, 0]]); // not two years
  // whoever buys another one on top of that sees nothing end sooner because of it
  const C = player(), day = await buy(C), was = (await held(C))!.until;
  await (await db()).execute(sql`update passes set until = until + interval '8760 hours' where code = ${day.code}`);
  await buy(C);
  assert.deepEqual(await left(C), [YEAR + 24, 0]);
  assert.ok(was < (await held(C))!.until);
  // and of one that nobody has any more
  await (await db()).execute(sql`update passes set player_id = null, until = until + interval '30 days' where code = ${code}`);
  assert.equal(await claim(code, B), 'ok');
  assert.deepEqual(await left(B), [24, 0]);
});
test('whoever has used up all the answers of a pass and buys another one goes on at once', async () => {
  const A = player(), { payment } = await buy(A), more = async () => limited('turn', A, from, { paid: await held(A) });
  for (let i = 0; i < PAYING; i++) assert.equal(await more(), null);
  assert.equal(await more(), 'you');
  await buy(A);
  assert.equal(await more(), null);
  await revoke(payment);
  assert.equal(await more(), null);
});
test('a code that is still good is on the page however many came after it', async () => {
  const [old] = await give({ kind: 'press', name: 'εφημερίδα', hours: YEAR }), A = player(), [used] = await give({ kind: 'press', name: 'εφημερίδα', hours: YEAR }), [over] = await give({ kind: 'press', name: 'εφημερίδα', hours: 24 }), B = player();
  await claim(used, A), await claim(over, B), await later(B, 30);
  await (await db()).execute(sql`insert into passes (id, code, kind, hours, until, cents, created_at) select 'cs_many' || i, 'many' || i, 'paid', 24, now() - interval '1 hour', 270, now() + i * interval '1 second' from generate_series(1, 600) i`);
  const list = await everyCode(), codes = new Map(list.map((c) => [c.code, c.is]));
  assert.deepEqual([codes.get(old), codes.get(used), codes.get(over)], ['new', 'good', undefined]);
  assert.ok(list.length < 600 && list[0].code === 'many600' && list.every((c, i) => !i || +c.at <= +list[i - 1].at), 'the newest first, and not all that are over');
  await (await db()).delete(passes).where(sql`id like 'cs_many%'`);
});
test('whatever happens, in whatever order: hours are neither made nor lost', async () => {
  let seed = 11;
  const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = <T>(l: T[]) => l[Math.floor(chance() * l.length)];
  const people = Array.from({ length: 5 }, player), codes: { code: string; payment?: string; back?: boolean }[] = [];
  const all = async () => (await Promise.all(people.map(left))).reduce((sum, [h]) => sum + h, 0), done: string[] = [];
  /** Its own hours, by the books: when it ends, without what ends sooner in the same hands. */
  const own = async (code: string) => {
    const { rows } = (await (await db()).execute(sql`select extract(epoch from p.until - greatest(now(), (select max(o.until) from passes o where o.player_id = p.player_id and o.refunded_at is null and o.until < p.until)))::float8 as s from passes p where code = ${code} and refunded_at is null and until > now()`)) as unknown as { rows: { s: number }[] };
    return Math.round((rows[0]?.s || 0) / 3600);
  };
  for (let i = 0; i < 160; i++) {
    const was = await all(), by = pick(people), what = pick(['buy', 'fine', 'give', 'move', 'move', 'back', 'take', 'again', 'time']), c = codes.length ? pick(codes) : null;
    let more = 0;
    if (what === 'buy' || what === 'fine') codes.push(await buy(by, what === 'fine')), (more = what === 'fine' ? 48 : 24);
    else if (what === 'give') codes.push({ code: await given(by, 72, chance() < 0.3) }), (more = 72);
    else if (what === 'time') { const h = 1 + Math.floor(chance() * 9), had = (await Promise.all(people.map(left))).map(([t]) => t); await Promise.all(people.map((p) => later(p, h))); more = -had.reduce((sum, t) => sum + Math.min(h, t), 0); }
    else if (c && what === 'move') await claim(c.code, by);
    else if (c?.payment && what === 'back') (more = -(await own(c.code))), await revoke(c.payment);
    else if (c && !c.payment && what === 'take' && !c.back) (more = -(await own(c.code))), (c.back = true), await allow(await idOf(c.code), false);
    else continue;
    done.push(what);
    assert.equal(await all(), was + more, `${i}: ${done.slice(-6)}`);
    for (const p of people) { const [end, fine] = await left(p); assert.ok(fine <= end && end >= 0); }
  }
  assert.ok(done.length > 100 && new Set(done).size === 7, String(new Set(done).size));
});
