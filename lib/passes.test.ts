// What is for sale: how long each lasts, and what was sold before one could choose.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import type Stripe from 'stripe';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db, rows } = await import('./db'), { claim, grant, revoke, soon } = await import('./pay'), { held } = await import('./hours'), { give } = await import('./codes'), { ban } = await import('./bans'), { DEAL, DEAR, DRIVEN, PACKS, PLAIN, offer, packed, reduced, wanted } = await import('./passes'), WAS = offer(false, false, 0);
const { PAYING, closed, left: remaining, limited, undo } = await import('./guard'), { chat, either, lasts } = await import('../src/game/lasts.js');

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
let who = 0, n = 0;
const player = () => `00000000-0000-4000-8000-${String(++who).padStart(12, '0')}`, from = new Headers({ 'x-forwarded-for': '1.2.3.4' });
const session = (by: string, more: object, cents: number) => ({ id: `cs_test_passnumber${++n}`, payment_status: 'paid', client_reference_id: by, metadata: { what: 'tarifas-24h', ...more }, amount_total: cents, payment_intent: `pi_p${n}` }) as unknown as Stripe.Checkout.Session;
const buy = async (by: string, more: object, cents: number) => {
  const s = session(by, more, cents);
  await grant(s);
  return s.id;
};
const left = async (by: string) => Math.round(((await held(by))!.until - Date.now()) / 3600e3);
const answersOf = async (p: Awaited<ReturnType<typeof held>>) => remaining(p!);
/** The hours of everything they have have gone by. */
const over = async (by: string) => void (await (await db()).execute(sql`update passes set until = now() - interval '1 minute' where player_id = ${by} and until is not null`));
/** So many answers, as if they had been heard, with this pass. */
const say = async (id: string, m: number) => void (await (await db()).execute(sql`insert into usage (day, key, n) select created_at::date, ${`paid:${id}:turn`}, ${m} from passes where id = ${id} on conflict (day, key) do update set n = excluded.n`));
const next = async (by: string) => limited('turn', by, from, { paid: await held(by) });

const WEEK = { hours: '168', answers: '100' }, MONTH = { hours: '720', answers: '300' }, FINE = { ...MONTH, pass: 'excellence' };

test('7 or 30 days of the plain one, and 30 of the finer one, each with its answers', async () => {
  assert.deepEqual([...PLAIN, DEAR].map((p) => [p.hours, p.cents, p.answers]), [[168, 220, 100], [720, 430, 300], [720, 550, 300]]);
  assert.deepEqual([either(PLAIN), either([{ hours: 4 }, ...PLAIN]), either(WAS.passes), lasts(DEAR.hours), lasts(24)], ['7 ή 30 μέρες', '4 ώρες ή 7 ή 30 μέρες', '4 ή 48 ώρες', '30 μέρες', '24 ώρες']);
  for (const [more, cents, hours, answers] of [[WEEK, 220, 168, 100], [MONTH, 430, 720, 300], [FINE, 550, 720, 300]] as const) {
    const A = player();
    await buy(A, more, cents);
    const has = (await held(A))!;
    assert.deepEqual([await left(A), !!has.fine, await answersOf(has)], [hours, more === FINE, answers]);
  }
});
test('for about how long the answers last, in words and on a button', () => {
  assert.deepEqual([...PLAIN, ...PACKS].map((p) => [chat(p.answers!), chat(p.answers!, true)]), [['μισή ώρα', '½ ώρα'], ['μιάμιση ώρα', '1½ ώρα'], ['μιάμιση ώρα', '1½ ώρα'], ['2½ ώρες', '2½ ώρες']]);
  assert.deepEqual([chat(20), chat(200), chat(400, true)], ['μισή ώρα', '1 ώρα', '2 ώρες']);
});
test('a page gets what it showed, and nothing that is not for sale', () => {
  const then = Date.parse('2026-12-25T13:00:00+02:00'), later = Date.parse('2027-01-02T12:00:00+02:00'), gets = (what: Parameters<typeof wanted>[0], now: number) => { const p = wanted(what, now); return p && [p.hours, p.cents, p.answers]; };
  for (const now of [then, later]) {
    for (const { hours, cents, answers } of PLAIN) assert.deepEqual(gets({ hours, cents }, now), [hours, cents, answers]);
    assert.deepEqual(gets({ fine: true, hours: 720, cents: 550 }, now), [720, 550, 300]);
    for (const no of [{ hours: 168, cents: 1 }, { hours: 720, cents: 220 }, { hours: 720, cents: 550 }, { fine: true, hours: 720, cents: 430 }, { hours: 24 }, { hours: 168 }, { hours: 720 }, { hours: NaN }, { cents: 220 }, {}].slice(0, now === then ? -1 : undefined)) assert.equal(gets(no, now), null, JSON.stringify(no));
  }
  // opened before 26 December, before the prices went up, while the short one was longer, and before one could choose
  for (const [what, cents, hours] of [[{ hours: 4, cents: 190 }, 190, 4], [{ hours: 48, cents: 320 }, 320, 48], [{ hours: 4, cents: 180 }, 180, 4], [{ hours: 48, cents: 350 }, 350, 48], [{ hours: 4 }, 120, 4], [{ hours: 48 }, 270, 48], [{ hours: 4, cents: 120 }, 120, 4], [{ hours: 8 }, 120, 8], [{}, 270, 48]] as const) assert.deepEqual([gets(what, then), gets(what, later)], [[hours, cents, undefined], null]);
});
test('a page that knows nothing of answers goes on showing what it can sell, for a few days', () => {
  const now = Date.parse('2026-12-27T12:00:00+02:00'), later = Date.parse('2027-01-02T12:00:00+02:00'), old = offer(false, false, now);
  assert.deepEqual([old.passes.map((p) => p.cents), old.packs], [[190, 320], undefined]);
  for (const { hours, cents } of old.passes) assert.equal(wanted({ hours, cents }, now)?.answers, undefined);
  assert.deepEqual([wanted({ fine: true }, now)?.hours, wanted({ fine: true }, later)], [old.fine.hours, DEAR], 'it says no price, and gets what it has been told');
  assert.deepEqual([offer(true, false, now), offer(false, false, later)], Array(2).fill({ passes: PLAIN, fine: DEAR, packs: PACKS }));
});
test('each is good for as many answers as it was sold with, and one that is bought on top goes on at once', async () => {
  for (const [more, cents, most] of [[WEEK, 220, 100], [MONTH, 430, 300], [FINE, 550, 300], [{ hours: '4' }, 180, PAYING], [{ hours: '168', pass: 'excellence' }, 550, PAYING]] as const) {
    const A = player();
    await say(await buy(A, more, cents), most - 1);
    assert.deepEqual([await answersOf(await held(A)), await next(A), await next(A), await closed(await held(A)), await answersOf(await held(A))], [1, null, 'you', 'you', 0]);
    await buy(A, WEEK, 220);
    assert.deepEqual([await closed(await held(A)), await next(A), await answersOf(await held(A))], [null, null, 99]);
  }
});
test('what else a talk needs does not run out before the answers', async () => {
  const A = player(), id = await buy(A, WEEK, 220), d = await db();
  for (const [kind, n] of [['ear', 460], ['speak', 390], ['judge', 360]] as const) {
    await d.execute(sql`insert into usage (day, key, n) select created_at::date, ${`paid:${id}:${kind}`}, ${n} from passes where id = ${id}`);
    assert.equal(await limited(kind, A, from, { paid: await held(A) }), null, kind);
  }
});
test('an answer that never came does not count, whichever pass it was taken from', async () => {
  const A = player(), id = await buy(A, WEEK, 220);
  await undo((await held(A))!); // nothing to give back
  assert.equal(await answersOf(await held(A)), 100);
  await say(id, 99);
  const has = (await held(A))!;
  assert.equal(await limited('turn', A, from, { paid: has }), null);
  await undo(has);
  assert.deepEqual([await answersOf(await held(A)), await next(A), await next(A)], [1, null, 'you']);
  // a code that was given has been talked with, and then the finer one goes before it
  const B = player(), [gift] = await give({ kind: 'gift', name: 'δώρο', hours: 48 });
  await claim(gift, B), await next(B);
  const fine = await buy(B, FINE, 550), both = (await held(B))!;
  await limited('turn', B, from, { paid: both }), await undo(both);
  assert.deepEqual(await rows(sql`select n from usage where key = ${`paid:${fine}:turn`}`), [{ n: 0 }]);
});

const pack = (by: string, answers = 350) => buy(by, { pass: 'answers', answers: String(answers) }, answers);
test('a pack comes after the answers of the pass, and is not over with it', async () => {
  const A = player(), week = await buy(A, WEEK, 220), more = await pack(A), had = await left(A);
  assert.deepEqual([had, await answersOf(await held(A)), !!(await held(A))!.fine], [168, 450, false], 'no hours, and no finer cab, whatever it cost');
  await next(A);
  const used = async () => Object.fromEntries((await rows<{ key: string; n: number }>(sql`select key, n from usage where key in (${`paid:${week}:turn`}, ${`paid:${more}:turn`})`)).map((u) => [u.key === `paid:${more}:turn` ? 'pack' : 'week', u.n]));
  assert.deepEqual(await used(), { week: 1 });
  await say(week, 100);
  assert.deepEqual([await next(A), await used(), await answersOf(await held(A))], [null, { week: 100, pack: 1 }, 349]);
  // the pass is over: they are good for nothing until there is another one, and then all of them are there
  await over(A);
  assert.equal(await held(A), null);
  await buy(A, MONTH, 430);
  assert.deepEqual([await left(A), await answersOf(await held(A))], [720, 300 + 349]);
  // a second pack comes behind the first
  await pack(A, 575);
  assert.deepEqual([await answersOf(await held(A)), (await held(A))!.pots.map((p) => p.answers)], [300 + 349 + 575, [300, 350, 575]]);
});
test('a pack is written down once, and goes when its money goes back', async () => {
  const A = player(), week = await buy(A, WEEK, 220), s = session(A, { pass: 'answers', answers: '350' }, 350);
  assert.deepEqual([await grant(s), await grant(s), await answersOf(await held(A))], [true, true, 450]);
  await revoke(s.payment_intent as string);
  await revoke(s.payment_intent as string);
  assert.deepEqual([await answersOf(await held(A)), await left(A)], [100, 168]);
  // the money of another went back before we heard that it came
  const early = session(A, { pass: 'answers', answers: '350' }, 350);
  await revoke(early.payment_intent as string);
  await grant(early);
  assert.equal(await answersOf(await held(A)), 100);
  assert.deepEqual([await claim(s.id, A), await claim(early.id, A), await claim(week, A)], ['over', 'over', 'ok']);
});
test('a pack goes where the pass goes', async () => {
  const A = player(), B = player(), C = player(), week = await buy(A, WEEK, 220), more = await pack(A);
  await say(week, 40);
  assert.deepEqual([await claim((await held(A))!.code!, B), await held(A), await answersOf(await held(B)), await left(B)], ['ok', null, 410, 168]);
  // the way back from Stripe has opened another browser
  assert.deepEqual([await claim(more, C), await held(B), await answersOf(await held(C)), await left(C)], ['ok', null, 410, 168]);
  assert.deepEqual([await claim(more, C), await answersOf(await held(C))], ['ok', 410], 'and once more');
  // an app that still has it in its address, days later, takes nothing back
  await (await db()).execute(sql`update passes set created_at = created_at - interval '2 days' where id = ${more}`);
  assert.deepEqual([await claim(more, A), await held(A), await answersOf(await held(C)), await claim(more, C)], ['over', null, 410, 'ok']);
});
test('answers that were bought on top are not lost with the browser: the code of the pass brings them, also when it is over', async () => {
  const A = player(), B = player(), C = player();
  await buy(A, WEEK, 220), await pack(A);
  const { code } = (await held(A))!;
  await over(A);
  assert.deepEqual([await claim(code!, B), await held(B), await claim(code!, C)], ['answers', null, 'over'], 'once, and they are good for nothing without a pass');
  await buy(B, WEEK, 220);
  assert.equal(await answersOf(await held(B)), 450);
  // whoever has gone on with another pass keeps them: the older code is not the one that stands for everything
  const D = player();
  await buy(D, WEEK, 220), await pack(D);
  const old = (await held(D))!.code!;
  await over(D), await buy(D, MONTH, 430);
  assert.deepEqual([await claim(old, C), await answersOf(await held(D))], ['over', 650]);
});
test('whoever is kept out of the city does not come back in another browser with what they have bought on top', async () => {
  const A = player(), B = player();
  await buy(A, WEEK, 220);
  const more = await pack(A), { code } = (await held(A))!;
  await ban(A, Date.now() + 3600e3);
  assert.deepEqual([await claim(more, B), await claim(code!, B), await held(B)], ['over', 'over', null]);
  await over(A);
  assert.equal(await claim(code!, B), 'over');
});
test('a code that was given brings only its own, and a pack stays where the paid pass is', async () => {
  const A = player(), B = player(), [gift] = await give({ kind: 'gift', name: 'δώρο', hours: 48 });
  await buy(A, WEEK, 220), await pack(A), await claim(gift, A);
  await claim(gift, B);
  assert.deepEqual([(await held(A))!.pots.length, (await held(B))!.pots.length, (await held(B))!.free], [2, 1, true]);
});
test('whoever has driven for two hours gets the longer one for less, once', async () => {
  const { beat, start } = await import('./play'), A = player(), d = await db();
  assert.equal(await soon(A), DRIVEN, 'nobody has heard of them yet');
  const shift = async (ago: number, seconds: number) => {
    const { session } = await start(A, { touch: false, quality: 'high', loadMs: 1, hour: 1, weather: 'dry' } as never);
    await d.execute(sql`update sessions set started_at = now() - ${ago}::int * interval '1 second' where id = ${session}`);
    for (; seconds > 0; seconds -= 120) await beat(A, { session, seconds: Math.min(seconds, 120), km: 1, frameMs: 10, x: 0, z: 0 } as never);
  };
  await shift(9000, 3600);
  assert.equal(await soon(A), DRIVEN - 3600);
  await shift(60, 7200); // a page that says more than can be true
  assert.ok((await soon(A))! >= DRIVEN - 3600 - 66);
  await shift(9000, 3600);
  assert.equal(await soon(A), 0);
  assert.deepEqual([offer(true, true).passes, offer(true, true).fine, offer(false, true, Date.parse('2026-12-27T12:00:00+02:00'))], [[DEAL], DEAR, WAS], 'and a page that knows nothing of answers shows nothing new');
  assert.deepEqual([DEAL.hours, DEAL.cents, DEAL.was, DEAL.answers, reduced(DEAL), reduced(PLAIN[0]), reduced(PLAIN[1]), wanted(DEAL)], [720, 220, 430, 300, true, false, false, null], 'only by way of soon()');
  const id = await buy(A, MONTH, 220);
  assert.deepEqual([await left(A), await answersOf(await held(A)), await soon(A)], [720, 300, null]);
  await revoke((await rows<{ payment: string }>(sql`select payment from passes where id = ${id}`))[0].payment);
  assert.equal(await soon(A), 0, 'their money went back, and so they have not had it');
  await buy(A, WEEK, 220);
  assert.equal(await soon(A), 0, 'the week for the same money is something else');
});
test('packs are what the page showed, or nothing', () => {
  for (const p of PACKS) assert.equal(packed(p), p);
  for (const no of [{}, { answers: 350 }, { answers: 350, cents: 1 }, { answers: 575, cents: 350 }, { answers: 1e6, cents: 350 }]) assert.equal(packed(no), null);
  const kept = (cents: number) => cents / 1.24 - 25 - cents * 0.05; // of what somebody pays, as in lib/money.ts
  for (const p of PACKS) assert.ok(kept(p.cents) / p.answers > 0.62, `${p.answers}: not below what an answer costs, in cents`);
});
test('what was sold before keeps its hours', async () => {
  for (const [more, cents, hours] of [[{}, 270, 24], [{ hours: '8' }, 120, 8], [{ hours: '4' }, 120, 4], [{ hours: '48' }, 270, 48], [{ pass: 'excellence' }, 550, 48]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.equal(await left(A), hours);
  }
});
