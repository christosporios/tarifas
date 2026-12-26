// What is for sale: how long each lasts, and what was sold before one could choose.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import type Stripe from 'stripe';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db, rows } = await import('./db'), { grant, revoke, soon } = await import('./pay'), { held } = await import('./hours'), { DEAL, DEAR, DRIVEN, PLAIN, REDUCED, reduced, wanted } = await import('./passes');
const { PAYING, closed, limited } = await import('./guard'), { lasts } = await import('../src/game/lasts.js');

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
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
  assert.deepEqual([...PLAIN, DEAR].map((p) => [p.hours, p.cents]), [[168, 290], [720, 430], [720, 690]]);
  assert.deepEqual([...PLAIN, DEAR, { hours: 48 }, { hours: 4 }].map((p) => lasts(p.hours)), ['7 μέρες', '30 μέρες', '30 μέρες', '48 ώρες', '4 ώρες']);
  for (const [more, cents, hours] of [[{ hours: '168' }, 290, 168], [{ hours: '720' }, 430, 720], [{ hours: '720', pass: 'excellence' }, 690, 720]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.deepEqual([await left(A), !!(await held(A))!.fine], [hours, cents === 690]);
  }
});
test('a page gets what it showed, and nothing that is not for sale', () => {
  const then = Date.parse('2026-12-25T23:00:00+02:00'), later = Date.parse('2026-12-30T12:00:00+02:00'), gets = (what: Parameters<typeof wanted>[0], now: number) => { const p = wanted(what, now); return p && [p.hours, p.cents]; };
  for (const now of [then, later]) {
    for (const { hours, cents } of PLAIN) assert.deepEqual(gets({ hours, cents }, now), [hours, cents]);
    assert.deepEqual(gets({ fine: true, cents: 690 }, now), [720, 690]);
    assert.deepEqual(gets({ fine: true }, now), [720, now === then ? 550 : 690]); // a page from before it cost more says no price, and showed that one. Also one that shows seven days
    for (const no of [{ hours: 168, cents: 1 }, { hours: 720, cents: 290 }, { hours: 48, cents: 190 }, { hours: 24 }, { hours: 168 }, { hours: 720, cents: 550 }, { hours: 720, cents: 690 }, { fine: true, cents: 550 }, { fine: true, cents: 430 }, { hours: NaN }, { cents: 290 }] as const) assert.equal(gets(no, now), null);
  }
  // opened before the prices went up, while the short one was longer, and before one could choose
  for (const [what, cents, hours] of [[{ hours: 4 }, 120, 4], [{ hours: 48 }, 270, 48], [{ hours: 4, cents: 120 }, 120, 4], [{ hours: 4, cents: 180 }, 180, 4], [{ hours: 48, cents: 350 }, 350, 48], [{ hours: 4, cents: 190 }, 190, 4], [{ hours: 48, cents: 320 }, 320, 48], [{ hours: 8 }, 120, 8], [{}, 270, 48]] as const) assert.deepEqual([gets(what, then), gets(what, later)], [[hours, cents], null]);
});
test('all are good for as many answers, and one that is bought on top goes on at once', async () => {
  for (const [more, cents] of [[{ hours: '168' }, 290], [{ hours: '720' }, 430], [{ hours: '720', pass: 'excellence' }, 690]] as const) {
    const A = player();
    await say(await buy(A, more, cents), PAYING - 1);
    assert.deepEqual([await next(A), await next(A), await closed(await held(A))], [null, 'you', 'you']);
    await buy(A, { hours: '168' }, 290);
    assert.deepEqual([await closed(await held(A)), await next(A)], [null, null]);
  }
});
test('whoever has driven for two hours gets the month for less, once', async () => {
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
  assert.deepEqual([DEAL, reduced(DEAL), reduced(PLAIN[0]), reduced(PLAIN[1]), wanted(DEAL)], [{ hours: 720, cents: 350, was: 430 }, true, false, false, null], 'only by way of soon()');
  assert.deepEqual(REDUCED, [PLAIN[0], DEAL], 'the week costs less still');
  const id = await buy(A, { hours: '720' }, DEAL.cents);
  assert.deepEqual([await left(A), await soon(A)], [720, null]);
  await revoke((await rows<{ payment: string }>(sql`select payment from passes where id = ${id}`))[0].payment);
  assert.equal(await soon(A), 0, 'their money went back, and so they have not had it');
  await buy(A, { hours: '168' }, 290);
  assert.equal(await soon(A), 0, 'the week is something else');
});
test('what was sold before keeps its hours', async () => {
  for (const [more, cents, hours] of [[{}, 270, 24], [{ hours: '8' }, 120, 8], [{ hours: '4' }, 120, 4], [{ hours: '48' }, 270, 48], [{ hours: '4' }, 190, 4], [{ hours: '48' }, 320, 48], [{ pass: 'excellence' }, 550, 48], [{ hours: '168', pass: 'excellence' }, 550, 168]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.equal(await left(A), hours);
  }
});
