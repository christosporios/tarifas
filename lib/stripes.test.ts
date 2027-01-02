import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import Stripe from 'stripe';
import { fresh } from './fresh';

// a database of its own, in memory, and two accounts at Stripe: passes are sold in the new one, and what was sold before is in the old one
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_new', STRIPE_WEBHOOK_SECRET: 'whsec_new', STRIPE_OLD_SECRET_KEY: 'sk_test_old', STRIPE_OLD_WEBHOOK_SECRET: 'whsec_old', RESEND_API_KEY: 're_none' });
const { db } = await import('./db'), { passes } = await import('../db/schema'), { claim, hear } = await import('./pay'), { held } = await import('./hours'), { settle } = await import('./settings'), { silence } = await import('./panel');
const { allowed, look } = await import('./refunds'), { BY, stripes, whose } = await import('./stripes');

const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', DAY = 86400e3;
const missing = () => new Stripe.errors.StripeInvalidRequestError({ message: 'No such thing', type: 'invalid_request_error', code: 'resource_missing' });
const account = (has: string[], down = false) => ({ checkout: { sessions: { retrieve: async (id: string) => { if (down) throw new Stripe.errors.StripeConnectionError({ message: 'gone', type: 'api_error' }); if (!has.includes(id)) throw missing(); return { id } as unknown as Stripe.Checkout.Session; } } } }) as unknown as Stripe;

/** What the network would say: each key opens its own account, and every request is written down with the key it came with. */
const asked: { key: string; what: string; body: string }[] = [], SOLD: Record<string, string[]> = { sk_test_new: ['cs_test_freshpayment'], sk_test_old: ['cs_test_earlierpayment', 'cs_test_paidinbetween'] };
let refused = '';
const over = Stripe.createFetchHttpClient(async (to: Parameters<typeof fetch>[0], init?: RequestInit) => {
  const { pathname } = new URL(String(to)), key = new Headers(init?.headers).get('authorization')!.replace('Bearer ', ''), what = `${init?.method} ${pathname.replace('/v1/', '')}`, body = String(init?.body || '');
  asked.push({ key, what, body });
  const say = (v: object, status = 200) => Response.json(v, { status }), no = (code: string, status: number) => say({ error: { type: 'invalid_request_error', code, message: code } }, status), id = pathname.split('/').at(-1)!;
  if (key === refused) return no('no_rights', 403);
  if (pathname.includes('/checkout/sessions/')) return SOLD[key].includes(id) ? say({ id, payment_status: 'paid', client_reference_id: B, metadata: { what: 'tarifas-24h', hours: '168' }, amount_total: 690, payment_intent: `pi_${id}`, customer_details: { email: null } }) : no('resource_missing', 404);
  if (what === 'GET refunds') return say({ object: 'list', data: [] });
  const payment = new URLSearchParams(body).get('payment_intent')!;
  return SOLD[key].some((s) => payment === `pi_${s}`) ? say({ id: 're_1', status: 'succeeded', amount: 1 }) : no('resource_missing', 404);
});
Object.assign(BY, { httpClient: over, maxNetworkRetries: 0 });

before(async () => { await fresh(), await settle({ quiet: {}, banned: {}, refundDays: 7 }); });

test('a payment is found in the account that it was made in, and an account that does not answer is no «there is none»', async () => {
  const now = account(['a']), then = account(['b']), all = [now, then];
  assert.equal((await whose('a', all)).at, now);
  assert.equal((await whose('b', all)).at, then);
  await assert.rejects(whose('c', all), (e: Stripe.errors.StripeError) => e.code === 'resource_missing');
  await assert.rejects(whose('b', [account([], true), then]), Stripe.errors.StripeConnectionError);
});
test('without the older key there is one account, as always', () => {
  const was = process.env.STRIPE_OLD_SECRET_KEY;
  process.env.STRIPE_OLD_SECRET_KEY = '';
  assert.equal(stripes().length, 1);
  process.env.STRIPE_OLD_SECRET_KEY = was;
  assert.equal(stripes().length, 2);
});
test('money goes back from the account where the pass was paid, and only from there', async () => {
  for (const id of ['cs_test_earlierpayment', 'cs_test_freshpayment']) await (await db()).insert(passes).values({ id, playerId: id === 'cs_test_freshpayment' ? B : A, cents: 690, hours: 168, payment: `pi_${id}`, until: new Date(Date.now() + 7 * DAY) });
  await silence(A, Date.now() + 8 * DAY), await silence(B, Date.now() + 8 * DAY);
  const send = async () => 'sent' as const;
  await look({ send, now: Date.now() + 6 * 60e3 });
  asked.length = 0;
  await look({ send, now: Date.now() + DAY + 60e3 });
  const gone = asked.filter((a) => a.what === 'POST refunds').map((a) => [a.key, new URLSearchParams(a.body).get('payment_intent')]).sort();
  assert.deepEqual(gone, [['sk_test_new', 'pi_cs_test_freshpayment'], ['sk_test_old', 'pi_cs_test_earlierpayment']]);
  assert.deepEqual([await held(A), await held(B)], [null, null]);
});
test('no letter promises money while one of the two keys may not give it back', async () => {
  const both = () => Promise.all(stripes().map((s) => allowed(s)));
  assert.deepEqual(await both(), [true, true]);
  refused = 'sk_test_old';
  assert.deepEqual(await both(), [true, false]);
  refused = '';
});
test('whoever was at the older till while the accounts changed still gets the pass', async () => {
  assert.equal(await claim('cs_test_paidinbetween', B), 'ok');
  assert.equal(await claim('cs_test_nobodyhasthis', B), 'unknown');
});
test('both accounts are heard, each with its own secret, and nobody else', async () => {
  const text = JSON.stringify({ id: 'evt_1', object: 'event', type: 'charge.refunded', data: { object: { payment_intent: 'pi_cs_test_paidinbetween', amount_refunded: 690 } } });
  const sign = (secret: string) => Stripe.webhooks.generateTestHeaderString({ payload: text, secret });
  await assert.rejects(hear(text, sign('whsec_other'))), await assert.rejects(hear(text, ''));
  assert.ok(await held(B));
  await hear(text, sign('whsec_old'));
  assert.equal(await held(B), null);
  await hear(text, sign('whsec_new'));
});
