// What is for sale: how long each lasts, and what was sold before one could choose.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import type Stripe from 'stripe';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db, rows } = await import('./db'), { gets, grant, revoke, soon } = await import('./pay'), { held } = await import('./hours'), { DEAL, DEAR, DRIVEN, PLAIN, START, priced, reduced, since, wanted } = await import('./passes'), { kind } = await import('./sold');
const { PAYING, closed, limited } = await import('./guard'), { answers, lasts } = await import('../src/game/lasts.js');

before(async () => {
  await fresh();
});
let who = 0, n = 0;
const player = () => `00000000-0000-4000-8000-${String(++who).padStart(12, '0')}`, from = new Headers({ 'x-forwarded-for': '1.2.3.4' });
const buy = async (by: string, more: object, cents: number) => {
  const id = `cs_test_passnumber${++n}`;
  await grant({ id, payment_status: 'paid', client_reference_id: by, metadata: { what: 'tarifas-24h', ...more }, amount_total: cents, payment_intent: `pi_p${n}` } as unknown as Stripe.Checkout.Session);
  return id;
};
const left = async (by: string) => Math.round(((await held(by))!.until - Date.now()) / 3600e3);
/** So many answers, as if they had been heard, with this pass. */
const say = async (id: string, m: number) => void (await (await db()).execute(sql`insert into usage (day, key, n) select created_at::date, ${`paid:${id}:turn`}, ${m} from passes where id = ${id} on conflict (day, key) do update set n = excluded.n`));
const next = async (by: string) => limited('turn', by, from, { paid: await held(by) });

test('a week or a month of the plain one, and a month of the finer one', async () => {
  assert.deepEqual([...PLAIN, DEAL, DEAR].map((p) => [p.hours, p.cents]), [[168, 690], [720, 1490], [720, 1190], [720, 1690]]);
  assert.deepEqual([...PLAIN, DEAR, { hours: 48 }, { hours: 4 }].map((p) => lasts(p.hours)), ['7 μέρες', '30 μέρες', '30 μέρες', '48 ώρες', '4 ώρες']);
  for (const [more, cents, hours] of [[{ hours: '168' }, PLAIN[0].cents, 168], [{ hours: '720' }, PLAIN[1].cents, 720], [{ hours: '720', pass: 'excellence' }, DEAR.cents, 720]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.deepEqual([await left(A), !!(await held(A))!.fine], [hours, 'pass' in more]);
  }
});
test('a page gets what it showed, and nothing that is not for sale', () => {
  const then = Date.parse('2026-12-25T23:00:00+02:00'), later = Date.parse('2026-12-31T12:00:00+02:00'), gets = (what: Parameters<typeof wanted>[0], now: number) => { const p = wanted(what, now); return p && [p.hours, p.cents]; };
  for (const now of [then, later]) {
    for (const { hours, cents } of PLAIN) assert.deepEqual(gets({ hours, cents }, now), [hours, cents]);
    assert.deepEqual(gets({ fine: true, cents: DEAR.cents }, now), [720, DEAR.cents]);
    assert.deepEqual(gets({ fine: true }, now), [720, now === then ? 550 : DEAR.cents]); // a page from before it cost more says no price, and showed that one. Also one that shows seven days
    for (const no of [{ hours: 168, cents: 1 }, { hours: 720, cents: 290 }, { hours: 48, cents: 190 }, { hours: 24 }, { hours: 168 }, { hours: 720, cents: DEAR.cents }, { hours: 720, cents: 350 }, { hours: 720, cents: 450 }, { fine: true, cents: 550 }, { fine: true, cents: 430 }, { hours: NaN }, { cents: 290 }] as const) assert.equal(gets(no, now), null);
  }
  // opened before the prices of a week and a month went up, each time they did
  for (const p of [{ hours: 168, cents: 490 }, { hours: 720, cents: 890 }, { fine: true, cents: 990 }, { hours: 168, cents: 390 }, { hours: 720, cents: 690 }, { hours: 168, cents: 290 }, { hours: 720, cents: 430 }, { fine: true, cents: 690 }, { hours: 720, cents: 550 }, { fine: true, cents: 790 }]) assert.deepEqual([gets(p, then), gets(p, later)], [[p.hours || 720, p.cents], null]);
  for (const [cents, was] of [[350, 430], [450, 550], [550, 690], [690, 890]]) assert.deepEqual([reduced({ hours: 720, cents }, then), reduced({ hours: 720, cents }, later)], [{ hours: 720, cents, was, sort: 'deal' }, null]);
  assert.equal(reduced({ ...DEAL, fine: true }, then), null);
  for (const now of [then, later]) assert.deepEqual(reduced(DEAL, now), { hours: 720, cents: DEAL.cents, was: DEAL.was, sort: 'deal' });
  // while the short one was hours long, and before one could choose
  for (const [what, cents, hours] of [[{ hours: 4 }, 120, 4], [{ hours: 48 }, 270, 48], [{ hours: 4, cents: 120 }, 120, 4], [{ hours: 4, cents: 180 }, 180, 4], [{ hours: 48, cents: 350 }, 350, 48], [{ hours: 4, cents: 190 }, 190, 4], [{ hours: 48, cents: 320 }, 320, 48], [{ hours: 8 }, 120, 8], [{}, 270, 48]] as const) assert.deepEqual([gets(what, then), gets(what, later)], [[hours, cents], null]);
});
test('a month is good for more answers than a week, and one that is bought on top goes on at once', async () => {
  for (const [more, cents] of [[{ hours: '168' }, PLAIN[0].cents], [{ hours: '720' }, PLAIN[1].cents], [{ hours: '720', pass: 'excellence' }, DEAR.cents]] as const) {
    const A = player();
    await say(await buy(A, more, cents), answers(+more.hours) - 1);
    assert.deepEqual([await next(A), await next(A), await closed(await held(A))], [null, 'you', 'you']);
    await buy(A, { hours: '168' }, 290);
    assert.deepEqual([await closed(await held(A)), await next(A)], [null, null]);
  }
  assert.deepEqual([PAYING, answers(168), answers(720), answers(DEAR.hours)], [3000, 3000, 5000, 5000]);
  // what they say into the microphone and what is read out grow with it, and a pass that was given does not
  const A = player(), from = new Headers({ 'x-forwarded-for': '1.2.3.4' }), at = async (kind: 'ear' | 'speak' | 'judge', hours: number, free: boolean, n: number) => {
    const id = `${kind}-${hours}-${free}`, day = new Date().toISOString().slice(0, 10), pot = { id, day, free, hours, ...(free && { once: true as const }) };
    await (await db()).execute(sql`insert into usage (day, key, n) values (${day}::date, ${`${free ? 'friend' : 'paid'}:${id}:${kind}`}, ${n})`);
    return limited(kind, A, from, { paid: { id, code: null, until: Date.now() + 1e6, free, at: Date.now(), pots: [pot] } });
  };
  assert.deepEqual([await at('ear', 168, false, 5000), await at('ear', 720, false, 5000), await at('speak', 720, false, 4999), await at('judge', 720, false, 3333), await at('ear', 720, true, 2500)], ['you', null, null, 'you', 'you']);
});
test('whoever has driven for two hours gets the month for less, once', async () => {
  const { beat, start } = await import('./play'), A = player(), d = await db(), later = Date.parse('2026-12-31T12:00:00+02:00');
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
  assert.deepEqual([reduced(DEAL), reduced(PLAIN[0]), reduced(PLAIN[1]), wanted(DEAL, later)], [{ ...PLAIN[1], cents: DEAL.cents, was: PLAIN[1].cents, sort: 'deal' }, null, null, null], 'only by way of soon()');
  assert.deepEqual(priced(START).less, [PLAIN[0], DEAL], 'the week costs less still');
  const at = (id: string, ms: number) => d.execute(sql`update passes set created_at = ${new Date(ms).toISOString()}::timestamptz where id = ${id}`);
  const id = await buy(A, { hours: '720' }, DEAL.cents);
  assert.equal(await left(A), 720);
  await at(id, since(DEAL.cents) + 1);
  assert.equal(await soon(A), null);
  await revoke((await rows<{ payment: string }>(sql`select payment from passes where id = ${id}`))[0].payment);
  assert.equal(await soon(A), 0, 'their money went back, and so they have not had it');
  for (const [more, cents] of [[{ hours: '168' }, 290], [{ hours: '720' }, 430], [{ hours: '720' }, 890], [{ hours: '720' }, PLAIN[1].cents], [{ hours: '720', pass: 'excellence' }, DEAL.cents]] as const) await buy(A, more, cents);
  for (const cents of [550, 690]) await at(await buy(A, { hours: '720' }, cents), since(cents) - 1);
  assert.equal(await soon(A), 0, 'the others are something else, whatever they cost, and so is the month from when it cost everybody that');
  await buy(A, { hours: '720' }, 350);
  assert.equal(await soon(A), null, 'they had it when it cost less');
});
test('what the month cost for less it had cost everybody before: whoever still sees that gets it, and it is not taken for the other one', async () => {
  const A = player(), then = since(690) + 1, later = Date.parse('2026-12-31T12:00:00+02:00'), b = { hours: DEAL.hours, cents: 690, fine: false }, before = { ...b, cents: 550 };
  assert.deepEqual([await gets(A, b, then), await gets(A, b, later), await gets(A, { ...b, cents: 450 }, then), await gets(A, PLAIN[1], later)], [{ hours: 720, cents: 690, sort: 'long' }, null, null, { ...PLAIN[1], sort: 'long' }]);
  assert.deepEqual([await gets(A, before, then), await gets(A, before, later)], [{ hours: 720, cents: 550, sort: 'long' }, null], 'and so with the one before');
  await rows(sql`with p as (insert into players (id) values (${A}) returning id) insert into sessions (player_id, seconds) select id, ${DRIVEN} from p`);
  assert.deepEqual([await gets(A, b, then), await gets(A, b, later), await gets(A, before, then), await gets(A, before, later)], [{ ...DEAL, cents: 690, was: 890, sort: 'deal' }, null, { ...DEAL, cents: 550, was: 690, sort: 'deal' }, null]);
  assert.deepEqual([await gets(A, DEAL, then), await gets(A, DEAL, later), await gets(player(), DEAL, then)], [{ ...DEAL, sort: 'deal' }, { ...DEAL, sort: 'deal' }, null], 'what it costs now, nobody else ever paid');
  assert.deepEqual([DEAL.cents, 690, 550].map((cents) => kind({ sort: 'deal', cents }, START)), ['deal', null, null], 'at a price from before they are among the older ones');
  const B = player(), id = await buy(B, { hours: '720' }, 550);
  await rows(sql`update passes set created_at = ${new Date(since(550) + 1).toISOString()}::timestamptz where id = ${id}`);
  assert.equal(await soon(B), null, 'whoever took it for 5.50 has had it');
  const C = player(), last = await buy(C, { hours: '720' }, 690);
  await rows(sql`update passes set created_at = ${new Date(then).toISOString()}::timestamptz where id = ${last}`);
  assert.equal(await soon(C), null, 'and so has whoever took it for 6.90');
});
test('what was sold before keeps its hours', async () => {
  for (const [more, cents, hours] of [[{}, 270, 24], [{ hours: '8' }, 120, 8], [{ hours: '4' }, 120, 4], [{ hours: '48' }, 270, 48], [{ hours: '4' }, 190, 4], [{ hours: '48' }, 320, 48], [{ pass: 'excellence' }, 550, 48], [{ hours: '168', pass: 'excellence' }, 550, 168]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.equal(await left(A), hours);
  }
});
