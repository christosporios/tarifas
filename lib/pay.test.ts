import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import type Stripe from 'stripe';
import { fresh } from './fresh';

// a database of its own, in memory, and keys that are none
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { checkout, claim, grant, hear, revoke, sales, shown, typed } = await import('./pay'), { held } = await import('./hours'), { PAYING, closed, limited } = await import('./guard');
const { default: S } = await import('stripe');

before(async () => {
  await fresh();
});
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', HOUR = 3600_000;
const paid = (n: number, who = A, more = {}) => ({ id: `cs_test_somepayment${n}`, payment_status: 'paid', client_reference_id: who, metadata: { what: 'tarifas-24h' }, amount_total: 200, payment_intent: `pi_${n}`, ...more }) as unknown as Stripe.Checkout.Session;
const left = async (who: string) => Math.round((((await held(who))?.until || Date.now()) - Date.now()) / HOUR) + 0; // + 0: a moment later it would be -0, which is not 0 to the test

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
/** A Stripe that takes whatever `not` does not mind, and what it was asked. */
const till = (not: (p: Stripe.Checkout.SessionCreateParams) => Error | false = () => false) => {
  const asked: Stripe.Checkout.SessionCreateParams[] = [], at = { checkout: { sessions: { create: async (p: Stripe.Checkout.SessionCreateParams) => {
    asked.push(p);
    const why = not(p);
    if (why) throw why;
    return p.ui_mode ? { id: 'cs_test_1', client_secret: 'cs_test_1_secret_x', url: null } : { id: 'cs_test_1', client_secret: null, url: 'https://checkout.stripe.com/x' };
  } } } } as unknown as Stripe;
  return { asked, at };
};
const PASS = { hours: 4, cents: 120, fine: false }, URL = { url: 'https://checkout.stripe.com/x' }, no = (message: string) => new S.errors.StripeInvalidRequestError({ message, type: 'invalid_request_error' });
test('the page at Stripe has our name and picture, and there is one all the same if Stripe does not take them', async () => {
  const good = till(), bad = till((p) => !!p.branding_settings && no('no branding here')), cut = till(() => new S.errors.StripeConnectionError({ message: 'gone', type: 'api_error' }));
  assert.deepEqual(await checkout(A, PASS, false, undefined, good.at), URL);
  assert.match(good.asked[0].branding_settings!.display_name!, /^Ταρίφας/);
  assert.deepEqual(await checkout(A, PASS, false, undefined, bad.at), URL);
  const { branding_settings: _, expires_at: __, ...rest } = good.asked[0], { expires_at: ___, ...plain } = bad.asked[1];
  assert.deepEqual([bad.asked.length, plain], [2, rest]);
  await assert.rejects(checkout(A, PASS, false, undefined, cut.at));
  assert.equal(cut.asked.length, 1, 'the line is cut: asking twice does not help');
});
test('whoever pays comes back to the city where they were', async () => {
  const { asked, at } = till();
  await checkout(A, PASS, false, undefined, at), await checkout(A, PASS, false, 'thessaloniki', at);
  const [athens, other] = asked.map((p) => [p.success_url!, p.cancel_url!].map((u) => decodeURI(u).replace(/^https?:\/\/[^/]+/, '')));
  assert.deepEqual([athens, other], [['/?pay={CHECKOUT_SESSION_ID}', '/'], ['/thessaloniki?pay={CHECKOUT_SESSION_ID}', '/thessaloniki']]);
});
test('whoever pays on a page of ours stays there, and without the key for it, or if Stripe says no, there is still the page at Stripe', async () => {
  const good = till(), bad = till((p) => !!p.ui_mode && no('not with Managed Payments'));
  assert.deepEqual(await checkout(A, PASS, true, undefined, good.at), URL, 'there is no key');
  process.env.STRIPE_PUBLISHABLE_KEY = 'pk_test_abc';
  assert.deepEqual(await checkout(A, PASS, false, undefined, good.at), URL, 'an old page, that does not know how');
  assert.deepEqual(await checkout(A, PASS, true, undefined, good.at), { id: 'cs_test_1', secret: 'cs_test_1_secret_x', key: 'pk_test_abc' });
  const { ui_mode, redirect_on_completion, return_url, success_url, cancel_url, branding_settings: { icon, display_name } = {} } = good.asked[2];
  assert.deepEqual([icon, display_name], [undefined, good.asked[1].branding_settings!.display_name], 'our name, and no picture: Stripe refuses it there');
  assert.deepEqual([ui_mode, redirect_on_completion, success_url, cancel_url], ['embedded_page', 'if_required', undefined, undefined]);
  assert.match(return_url!, /\?pay=\{CHECKOUT_SESSION_ID\}$/); // a card whose bank wants a page of its own comes back like before
  assert.deepEqual(await checkout(A, PASS, true, undefined, bad.at), URL);
  assert.deepEqual(bad.asked.map((p) => [!!p.ui_mode, !!p.branding_settings]), [[true, true], [true, false], [false, true]]);
  for (const wrong of ['sk_test_none', 'rk_test_abc', 'pk_live_abc', 'whsec_none', '']) assert.equal(shown(wrong), '', 'nothing else gets out: ' + wrong);
  delete process.env.STRIPE_PUBLISHABLE_KEY;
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
  const asks = say('charge.dispute.created', { payment_intent: 'pi_3', status: 'warning_needs_response' });
  await hear(asks, sign(asks)); // their bank wants to know what this was: the money is still here
  assert.equal(await left(F), 24);
  const some = say('charge.refunded', { payment_intent: 'pi_3', refunded: false }), all = say('charge.refunded', { payment_intent: 'pi_3', refunded: true });
  await hear(some, sign(some)); // the hours that were left: they are over
  assert.equal(await left(F), 0);
  await hear(all, sign(all));
  assert.equal(await left(F), 0);
});
test('the city hears of a code that is good, and not of every guess', async () => {
  let heard = 0;
  const { $client } = (await db()) as unknown as { $client: { listen(on: string, f: () => void): Promise<() => Promise<void>> } }, over = await $client.listen('city', () => void heard++);
  assert.deepEqual([await claim('AAAA-AAAC', A), await claim('nonsense', A), heard], ['unknown', 'unknown', 0]);
  await claim('cs_test_somepayment2', B);
  await new Promise((ok) => setTimeout(ok, 20));
  assert.equal(heard, 1);
  await over();
});
test('one house is one address, however many of the long ones it has', async () => {
  const { home, crowded } = await import('./guard');
  assert.deepEqual(['1.2.3.4', '::ffff:1.2.3.4', '2A02:587:0a::1', '2a02:587:a:0:ffff:1:2:3', '2a02:587:a:1::1', '::1', 'local'].map(home), ['1.2.3.4', '1.2.3.4', '2a02:587:a:0', '2a02:587:a:0', '2a02:587:a:1', '0:0:0:0', 'local']);
  const from = (n: number) => new Headers({ 'x-forwarded-for': `2a02:587:b:1::${n.toString(16)}` });
  for (let i = 0; i < 151; i++) assert.equal(await crowded(from(i), 'code', 0), false), await crowded(from(i), 'code');
  assert.equal(await crowded(from(999), 'code', 0), true);
});
test('the log hears what went wrong, and not about whom', async () => {
  const { why } = await import('./why');
  const e = Object.assign(new Error('Failed query: select 1 where id = $1\nparams: cs_live_secret'), { cause: new Error('connection reset') });
  assert.equal(why(e), 'connection reset (Failed query: select 1 where id = $1)');
  assert.deepEqual([why(new Error('no')), why('no'), why(undefined)], ['no', 'no', 'undefined']);
});
test('whoever has paid is answered as long as the pass has some left', async () => {
  const from = new Headers({ 'x-forwarded-for': '1.2.3.4' }), C = '00000000-0000-4000-8000-00000000000c';
  assert.deepEqual([await limited('turn', C, from, {}), await closed(null)], ['off', 'off']);
  await grant(paid(4, C));
  const pass = await held(C);
  assert.equal(await closed(pass), null);
  for (let i = 0; i < PAYING; i++) assert.equal(await limited('turn', C, from, { paid: pass }), null);
  assert.deepEqual([await limited('turn', C, from, { paid: pass }), await closed(pass)], ['you', 'you']);
});

test('the address at Stripe is for the buyer alone, once they have paid', async () => {
  const at = (more = {}) => ({ checkout: { sessions: { retrieve: async () => paid(51, A, { customer_details: { email: 'a@example.com' }, ...more }) } } }) as unknown as Pick<Stripe, 'checkout'>;
  assert.deepEqual([await typed('x', A, at()), await typed('x', B, at()), await typed('x', A, at({ payment_status: 'unpaid' })), await typed('x', A, at({ customer_details: null }))], ['a@example.com', null, null, null]);
});
