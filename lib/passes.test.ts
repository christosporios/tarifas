// What is for sale: how long each lasts, and what was sold before one could choose.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import type Stripe from 'stripe';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { grant } = await import('./pay'), { held } = await import('./hours'), { DEAR, PLAIN, wanted } = await import('./passes');
const { PAYING, closed, limited } = await import('./guard'), { either, lasts } = await import('../src/game/lasts.js');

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

test('4 or 48 hours of the plain one, and a week of the finer one', async () => {
  assert.deepEqual([...PLAIN, DEAR].map((p) => [p.hours, p.cents]), [[4, 120], [48, 270], [168, 550]]);
  assert.deepEqual([either(PLAIN), lasts(DEAR.hours), lasts(24)], ['4 ή 48 ώρες', '7 μέρες', '24 ώρες']);
  for (const [more, cents, hours] of [[{ hours: '4' }, 120, 4], [{ hours: '48' }, 270, 48], [{ hours: '168', pass: 'excellence' }, 550, 168]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.deepEqual([await left(A), !!(await held(A))!.fine], [hours, hours === 168]);
  }
});
test('a page gets what it showed, and nothing that is not for sale', () => {
  assert.deepEqual([wanted(false, 4)?.cents, wanted(false, 48)?.cents, wanted(true)?.cents], [120, 270, 550]);
  assert.equal(wanted(false)?.cents, 270); // it was opened before one could choose
  assert.deepEqual(wanted(false, 8), { hours: 8, cents: 120 }); // or while the short one was longer
  assert.deepEqual([wanted(false, 24), wanted(false, 168), wanted(false, NaN)], [null, null, null]);
});
test('all are good for as many answers, and one that is bought on top goes on at once', async () => {
  for (const [more, cents] of [[{ hours: '4' }, 120], [{ hours: '48' }, 270], [{ hours: '168', pass: 'excellence' }, 550]] as const) {
    const A = player();
    await say(await buy(A, more, cents), PAYING - 1);
    assert.deepEqual([await next(A), await next(A), await closed(A, null, await held(A))], [null, 'you', 'you']);
    await buy(A, { hours: '4' }, 120);
    assert.deepEqual([await closed(A, null, await held(A)), await next(A)], [null, null]);
  }
});
test('what was sold before keeps its hours', async () => {
  for (const [more, cents, hours] of [[{}, 270, 24], [{ hours: '8' }, 120, 8], [{ pass: 'excellence' }, 550, 48]] as const) {
    const A = player();
    await buy(A, more, cents);
    assert.equal(await left(A), hours);
  }
});
