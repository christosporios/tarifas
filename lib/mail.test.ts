import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import type Stripe from 'stripe';

// a database of its own, in memory, and a Resend that says what it is told to
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none', RESEND_API_KEY: 're_none', SITE_URL: 'https://www.tarifas.cab' });
const { db } = await import('./db'), { grant, revoke } = await import('./pay'), { held } = await import('./hours'), { letter, link, post } = await import('./mail'), { counts } = await import('./log'), { read } = await import('./codes');

type Asked = { url: string; key: string; name: string; body: { from: string; to: string; subject: string; text: string; html: string } };
let asked: Asked[] = [], answers: (() => Response | Promise<Response>)[] = [], said: string[] = [];
const no = (status: number, name: string, message = '') => () => Response.json({ statusCode: status, name, message }, { status }), ok = () => Response.json({ id: 'x' });
globalThis.fetch = (async (url: string, { headers, body }: { headers: Record<string, string>; body: string }) => {
  asked.push({ url, key: headers.authorization, name: headers['idempotency-key'], body: JSON.parse(body) });
  return (answers.shift() || ok)();
}) as typeof fetch;
console.warn = (...a) => void said.push(a.join(' '));

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
beforeEach(() => void ((asked = []), (answers = []), (said = [])));
const A = '00000000-0000-4000-8000-00000000000a', TO = 'driver@example.com', PASS = { id: 'cs_test_1', code: 'AEHK3479', fine: false, hours: 720, answers: 300, until: new Date('2026-12-27T00:50:00Z') };
const paid = (n: number, more = {}) => ({ id: `cs_test_somepayment${n}`, payment_status: 'paid', client_reference_id: A, metadata: { what: 'tarifas-24h', hours: '4' }, amount_total: 120, payment_intent: `pi_${n}`, customer_details: { email: TO }, ...more }) as unknown as Stripe.Checkout.Session;
const count = async (is: string) => (await counts(0)).find((c) => c.key === `mail:${is}`)?.n || 0;
/** Until everything that nobody waits for is done. */
const until = async (is: () => boolean | Promise<boolean>) => { for (let i = 0; i < 200 && !(await is()); i++) await new Promise((go) => setTimeout(go, 5)); };

test('whoever pays gets one letter with their code, however often we are told', async () => {
  await Promise.all([grant(paid(1)), grant(paid(1)), grant(paid(1))]);
  await until(async () => (await count('sent')) > 0);
  const { code } = (await held(A))!, [{ url, key, name, body }] = asked;
  assert.deepEqual([asked.length, url, key, name], [1, 'https://api.resend.com/emails', 'Bearer re_none', 'code/cs_test_somepayment1']);
  assert.deepEqual([body.to, body.from, read(body.subject.split(': ')[1])], [TO, 'Ταρίφας <hello@tarifas.cab>', code]);
  assert.equal(await count('sent'), 1);
});
test('the pass does not wait for the letter, and does not mind if there is none', async () => {
  let go = () => {};
  answers = [() => new Promise((is) => (go = () => is(ok())))];
  assert.equal(await grant(paid(2)), true); // and Resend has not said a word
  await until(() => asked.length > 0);
  go();
  await until(async () => (await count('sent')) === 2);
  answers = [no(403, 'validation_error', `not to ${TO}`)];
  assert.equal(await grant(paid(3)), true);
  assert.equal(await grant(paid(4, { customer_details: null })), true);
  await until(async () => (await count('failed')) + (await count('none')) === 2);
  assert.equal(Math.round(((await held(A))!.until - Date.now()) / 3600e3), 16);
  assert.deepEqual([asked.length, await count('failed'), await count('none')], [2, 1, 1]);
});
test('no letter for money that went back before we heard that it came', async () => {
  await revoke('pi_5');
  assert.equal(await grant(paid(5)), true);
  await new Promise((is) => setTimeout(is, 30));
  assert.equal(asked.length, 0);
});
test('it is tried again when Resend is busy or the line is cut, with the very same words, and not when it says no', async () => {
  answers = [no(500, 'application_error'), () => Promise.reject(new Error('fetch failed')), no(429, 'rate_limit_exceeded')];
  await post(TO, PASS, [0, 1, 1, 1]);
  assert.equal(asked.length, 4);
  assert.equal(new Set(asked.map((a) => JSON.stringify(a))).size, 1);
  for (const never of [no(429, 'daily_quota_exceeded'), no(403, 'validation_error'), no(409, 'invalid_idempotent_request')]) {
    asked = [], answers = [never];
    await post(TO, PASS, [0, 1, 1, 1]);
    assert.equal(asked.length, 1);
  }
  asked = [], answers = Array(9).fill(no(503, 'service_unavailable'));
  await post(TO, PASS, [0, 1, 1, 1]);
  assert.equal(asked.length, 4);
});
test('the log says what went wrong, and not to whom', async () => {
  answers = [no(403, 'validation_error', `You can only send testing emails to your own email address (${TO}).`)];
  await post(TO, PASS);
  assert.match(said.join(), /Resend 403 validation_error: You can only/);
  assert.doesNotMatch(said.join(), /@|driver|AEHK/);
});
test('without the key nothing leaves, and whoever pays has the pass all the same', async () => {
  const was = process.env.RESEND_API_KEY, n = await count('none'), had = (await held(A))!.until;
  delete process.env.RESEND_API_KEY;
  await post(TO, PASS), await post(null, PASS);
  assert.equal(await grant(paid(6)), true);
  await new Promise((is) => setTimeout(is, 30));
  process.env.RESEND_API_KEY = was;
  assert.deepEqual([asked.length, await count('none'), Math.round(((await held(A))!.until - had) / 3600e3)], [0, n, 4]);
});
test('it says until when, by the clock of Athens, and its link does not take the pass by itself', () => {
  const { subject, text, html } = letter(PASS), fine = letter({ ...PASS, fine: true, hours: 168, answers: null });
  assert.equal(link('AEHK3479'), 'https://www.tarifas.cab/#code=AEHK-3479');
  assert.equal(subject, 'Ο κωδικός σας: AEHK-3479');
  for (const t of [text, html]) {
    for (const has of ['AEHK-3479', '30 μέρες χωρίς ουρά και 300 απαντήσεις από τους πελάτες.', '27 Δεκεμβρίου, 02:50', link('AEHK3479')]) assert.ok(t.includes(has), has);
    assert.doesNotMatch(t, /\?code=|undefined|<img/);
  }
  assert.ok(fine.text.includes('Ταρίφας Excellence: 7 μέρες με κουβέντα και χωρίς ουρά, με καλύτερο ταξί.'));
});
