import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { fresh } from './fresh';

// a database of its own, in memory, and a Stripe and a Resend that write down what they are asked
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none', RESEND_API_KEY: 're_none' });
const { db, rows } = await import('./db'), { accounts, passes, refunds } = await import('../db/schema'), { revoke } = await import('./pay'), { held } = await import('./hours'), { settle } = await import('./settings');
const { ban, silence } = await import('./panel'), { quieten } = await import('./moderate'), { part } = await import('./owed'), { keepPass, letter, look, pending } = await import('./refunds'), { EVER, MINOR } = await import('./terms');

const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', HOUR = 3600e3, DAY = 24 * HOUR;
type Asked = { payment_intent: string; amount?: number; key: string };
let paid: Asked[] = [], letters: { to: string; name: string; subject: string; text: string }[] = [], no: Error | null = null, made: { status: string; amount: number }[] = [], email: string | null = 'buyer@example.com', may = true;
const at = {
  checkout: { sessions: { retrieve: async () => ({ customer_details: { email } }) } },
  refunds: { list: async () => ({ data: made }), create: async (p: Asked, { idempotencyKey: key = '' } = {}) => { if (p.payment_intent === 'pi_there_is_no_such_payment') throw may ? new Stripe.errors.StripeInvalidRequestError({ message: 'No such payment_intent', type: 'invalid_request_error', code: 'resource_missing' }) : new Stripe.errors.StripePermissionError({ message: 'no rights', type: 'invalid_request_error' }); if (no) throw no; paid.push({ ...p, key }); return {}; } },
} as unknown as NonNullable<NonNullable<Parameters<typeof look>[0]>['at']>;
const send = async (to: string, name: string, l: { subject: string; text: string }) => (letters.push({ to, name, subject: l.subject, text: l.text }), 'sent' as const);
const after = (ms: number) => look({ at, send, now: Date.now() + ms });
/** A pass for a week, of which so many days are gone. */
const buys = async (player: string, id: string, gone = 0, more = {}) => void (await (await db()).insert(passes).values({ id, playerId: player, cents: 700, hours: 168, payment: `pi_${id}`, createdAt: new Date(Date.now() - gone * DAY), until: new Date(Date.now() + (7 - gone) * DAY), ...more }));
const all = async () => (await (await db()).select().from(refunds)).map((r) => [r.passId, r.why, r.cents, r.state]);

before(async () => {
  await fresh();
  await (await db()).insert(accounts).values({ id: 'boss', email: 'boss@example.com', role: 'admin' });
});
beforeEach(async () => {
  await rows(sql`delete from refunds returning id`), await rows(sql`delete from passes returning id`), await rows(sql`delete from usage returning key`);
  await settle({ quiet: {}, banned: {}, refundDays: 7 });
  paid = [], letters = [], no = null, made = [], email = 'buyer@example.com', may = true;
});

test('only the part for the time that is left goes back, and never more than was paid', () => {
  assert.deepEqual([[168, 700], [48, 200], [0, 0], [999, 700]].map(([left]) => part({ cents: 700, hours: 168, left: left * HOUR })), [700, 200, 0, 700]);
});
test('a letter first, the money a day later, and the pass ends with it', async () => {
  await buys(A, 'a', 5);
  await silence(A, Date.now() + 7 * DAY);
  await after(0);
  assert.deepEqual([letters.length, paid.length], [0, 0], 'whoever pressed the wrong button can still take it back');
  await after(6 * 60e3), await after(7 * 60e3);
  assert.deepEqual([letters.length, letters[0].to, paid.length, !!(await held(A))], [1, 'buyer@example.com', 0, true]);
  assert.match(letters[0].text, /2,00.€ από τα 7,00.€/);
  await after(DAY + 60e3), await after(DAY + 120e3);
  assert.deepEqual([paid.map((p) => [p.payment_intent, p.amount]), await held(A), await all()], [[['pi_a', 200]], null, [['a', 'quiet', 200, 'done']]]);
  assert.equal(letters.length, 1);
});
test('nobody while it is switched off, nobody for a short time, nobody who has not paid, and nobody from before', async () => {
  await buys(A, 'a'), await buys(B, 'gift', 0, { kind: 'friend', cents: 0, payment: null });
  await settle({ refundDays: 0 }), await silence(A, EVER), await settle({ refundDays: 7 });
  await after(2 * DAY);
  await silence(A, Date.now() + DAY), await quieten(A, Date.now() + 12 * HOUR), await silence(B, EVER);
  assert.deepEqual([await all(), letters, paid], [[], [], []]);
});
test('a strike for a week, a child and a ban count as well, and twice is once', async () => {
  await buys(A, 'a'), await buys(B, 'b');
  await quieten(A, Date.now() + 7 * DAY - 5000), await ban(A, EVER), await quieten(B, MINOR);
  assert.deepEqual((await all()).sort(), [['a', 'quiet', 700, 'waits'], ['b', 'quiet', 700, 'waits']]);
  await after(DAY + 60e3), await after(DAY + 10 * 60e3); // it was asleep all that time: the letter still comes first
  assert.deepEqual([letters.length, paid.map((p) => p.amount)], [2, [undefined, undefined]]);
});
test('taken back before the money goes: the pass goes on, and they hear of it if they had heard of the other', async () => {
  await buys(A, 'a'), await buys(B, 'b');
  await silence(A, EVER), await after(6 * 60e3), await ban(B, EVER);
  await silence(A, 0), await ban(B, Date.now() + DAY); // and one that is made shorter
  await after(DAY + 60e3), await after(DAY + 120e3);
  assert.deepEqual([letters.map((l) => l.name.split('/')[1]), paid.length, (await all()).map((r) => r[3]), !!(await held(A))], [['comes', 'stays'], 0, ['kept', 'kept'], true]);
  await silence(A, EVER), await after(DAY + 60e3), await after(DAY + 10 * 60e3);
  assert.deepEqual([paid.length, letters.length], [1, 3], 'and once more is once more');
});
test('whoever wants to keep the pass keeps it, until the money has gone', async () => {
  await buys(A, 'a'), await silence(A, EVER);
  const [{ id }] = await pending();
  assert.deepEqual([await keepPass(id), await keepPass(id), await keepPass('x')], [true, false, false]);
  await after(2 * DAY);
  assert.deepEqual([paid.length, !!(await held(A))], [0, true]);
});
test('it never goes twice: not if somebody did it by hand, nor if Stripe has done it and we did not hear', async () => {
  await buys(A, 'a'), await buys(B, 'b');
  await silence(A, EVER), await silence(B, EVER), await after(6 * 60e3);
  await revoke('pi_a'), (made = [{ status: 'succeeded', amount: 300 }, { status: 'failed', amount: 700 }]);
  await after(DAY + 60e3);
  assert.deepEqual([paid, (await all()).map((r) => r[3]), await held(B)], [[], ['done', 'done'], null]);
  assert.deepEqual((await rows<{ back: number }>(sql`select back from passes order by id`)).map((p) => p.back), [700, 300]); // as much as Stripe says, not what we would have given
});
test('when the line is cut it is the same refund again, and when Stripe says no we stop after five times', async () => {
  await buys(A, 'a'), await silence(A, EVER), await after(6 * 60e3);
  no = new Stripe.errors.StripeConnectionError({ message: 'gone', type: 'api_error' });
  await after(DAY + 60e3);
  assert.deepEqual((await pending()).map((r) => [r.state, r.trouble]), [['waits', null]]);
  no = new Stripe.errors.StripeInvalidRequestError({ message: 'no', type: 'invalid_request_error' });
  for (let h = 0; h < 8; h++) await after(DAY + 60e3 + h * 1.01 * HOUR);
  assert.deepEqual([(await pending()).map((r) => [r.state, r.trouble]), paid.length, !!(await held(A))], [[['failed', 'no']], 0, true]);
  assert.deepEqual(letters.slice(1).map((l) => [l.to, l.name.split('/')[1]]), [['boss@example.com', 'failed']], 'and whoever runs the game hears of it');
});
test('no letter promises money that our key may not send, and once it may everybody gets theirs', async () => {
  may = false;
  await buys(A, 'a'), await silence(A, EVER);
  await after(6 * 60e3), await after(DAY + HOUR);
  assert.deepEqual([paid.length, (await all()).map((r) => r[3]), [...new Set(letters.map((l) => l.to))], !!(await held(A))], [0, ['waits'], ['boss@example.com'], true]);
  may = true, letters = [];
  await after(DAY + 2 * HOUR), await after(DAY + 3 * HOUR);
  assert.deepEqual([letters.map((l) => l.to), paid.length], [['buyer@example.com'], 1]);
});
test('the money goes also if Stripe has no address, and before a pass is over that ends sooner', async () => {
  email = null;
  await buys(A, 'a', 6.5), await silence(A, EVER);
  await after(6 * 60e3), await after(7 * HOUR);
  assert.deepEqual([letters.length, paid.map((p) => p.amount)], [0, [50]]);
});
test('the letters say what is so', () => {
  const row = { due: new Date('2026-12-30T10:00:00Z'), cents: 690 }, out = letter('comes', { ...row, why: 'banned' }, 690).text, quiet = letter('comes', { ...row, why: 'quiet' }, 690).text;
  assert.match(out, /όλο το ποσό[\s\S]*30 Δεκεμβρίου, 12:00/);
  assert.ok(!out.includes('κρατήσετε το πάσο') && quiet.includes('κρατήσετε το πάσο'));
});
