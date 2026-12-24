import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import type Stripe from 'stripe';

// a database of its own, in memory, and keys that are none
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { claim, grant, hear, revoke, sales } = await import('./pay'), { held } = await import('./hours'), { PAYING, closed, limited } = await import('./guard');
const { default: S } = await import('stripe');

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', HOUR = 3600_000;
const paid = (n: number, who = A, more = {}) => ({ id: `cs_test_somepayment${n}`, payment_status: 'paid', client_reference_id: who, metadata: { what: 'tarifas-24h' }, amount_total: 200, payment_intent: `pi_${n}`, ...more }) as unknown as Stripe.Checkout.Session;
const left = async (who: string) => Math.round((((await held(who))?.until || Date.now()) - Date.now()) / HOUR);

test('one payment is 24 hours, however often we are told, and one more is 24 more', async () => {
  assert.equal(await held(A), null);
  assert.equal(await grant(paid(1, A, { payment_status: 'unpaid' })), false);
  assert.equal(await grant(paid(1, A, { metadata: {} })), false); // something else that was sold
  await Promise.all([grant(paid(1)), grant(paid(1)), grant(paid(1))]);
  assert.deepEqual([await left(A), await left(B)], [24, 0]);
  await grant(paid(2));
  assert.equal(await left(A), 48);
  assert.deepEqual([(await sales()).n, (await sales()).cents], [2, 400]);
});
test('the link takes what one has to another browser, and money that goes back takes it away', async () => {
  assert.equal(await claim('cs_test_somepayment2', B), 'ok');
  assert.deepEqual([await left(A), await left(B)], [0, 48]);
  await revoke('pi_2');
  assert.deepEqual([await claim('cs_test_somepayment2', A), await left(B)], ['over', 24]);
  assert.equal(await claim("cs_test_x' or 1=1", B), 'unknown');
  assert.equal((await sales()).n, 1);
});
test('Stripe is believed when the signature fits, and nobody else', async () => {
  const say = (type: string, object: object) => JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object } });
  const sign = (payload: string, secret = 'whsec_none') => new S('sk_test_none').webhooks.generateTestHeaderString({ payload, secret });
  const F = '00000000-0000-4000-8000-00000000000f', done = say('checkout.session.completed', paid(3, F));
  await assert.rejects(hear(done, sign(done, 'whsec_other')));
  await assert.rejects(hear(done, ''));
  assert.equal(await left(F), 0);
  await hear(done, sign(done));
  assert.equal(await left(F), 24);
  const some = say('charge.refunded', { payment_intent: 'pi_3', refunded: false }), all = say('charge.refunded', { payment_intent: 'pi_3', refunded: true });
  await hear(some, sign(some)); // the hours that were left: they are over
  assert.equal(await left(F), 0);
  await hear(all, sign(all));
  assert.equal(await left(F), 0);
});
test('whoever has paid is answered as long as the pass has some left', async () => {
  const from = new Headers({ 'x-forwarded-for': '1.2.3.4' }), C = '00000000-0000-4000-8000-00000000000c';
  assert.deepEqual([await limited('turn', C, from, {}), await closed(C, null)], ['off', 'off']);
  await grant(paid(4, C));
  const pass = await held(C);
  assert.equal(await closed(C, null, pass), null);
  for (let i = 0; i < PAYING; i++) assert.equal(await limited('turn', C, from, { paid: pass }), null);
  assert.deepEqual([await limited('turn', C, from, { paid: pass }), await closed(C, null, pass)], ['you', 'you']);
});
