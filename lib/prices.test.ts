// Prices that an admin changes, and the difference for whoever had paid more. The money is the point: nobody gets it twice, nobody more than the difference, and the pass goes on.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none', RESEND_API_KEY: 're_none' });
const { db, rows } = await import('./db'), { accounts, passes, rebates, refunds } = await import('../db/schema'), { gets, grant, hear, revoke, sales, soon } = await import('./pay'), { held } = await import('./hours'), { settle } = await import('./settings');
const { CALM, again, changes, onSale, setPrices } = await import('./prices'), { letter, look } = await import('./rebates'), { look: lookOwed } = await import('./refunds'), { silence } = await import('./panel'), { EVER } = await import('./terms'), { everyCode, holders } = await import('./codes');
const { FEE, money, took, total } = await import('./money'), { START, wanted, reduced } = await import('./passes'), { bought, kind, sorts } = await import('./sold'), { till, enrol } = await import('./trials');

const HOUR = 3600e3, DAY = 24 * HOUR, who = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [A, B, C, D] = [1, 2, 3, 4].map(who);
/** A Stripe that keeps books: what was asked of it, by key, and what has gone of each payment. */
type Refund = { id: string; payment_intent: string; amount: number; status: string; metadata: Record<string, string> };
let books: Refund[] = [], keys = new Map<string, Refund | Error>(), asked = 0, may = true, cut: 'before' | 'after' | null = null, no: Error | null = null, worth: Record<string, number> = {}, letters: { to: string; name: string; text: string }[] = [];
const bad = (message: string, code?: string) => new Stripe.errors.StripeInvalidRequestError({ message, type: 'invalid_request_error', code }), gone = () => new Stripe.errors.StripeConnectionError({ message: 'gone', type: 'api_error' });
const at = {
  checkout: { sessions: { retrieve: async (id: string) => ({ customer_details: { email: `${id}@example.com` } }) } },
  refunds: {
    list: async ({ payment_intent: p }: { payment_intent?: string }) => ({ data: books.filter((r) => r.payment_intent === p) }),
    create: async (p: { payment_intent: string; amount?: number; metadata: Record<string, string> }, { idempotencyKey = '' } = {}) => {
      if (p.payment_intent === 'pi_there_is_no_such_payment') throw may ? bad('none', 'resource_missing') : new Stripe.errors.StripePermissionError({ message: 'no rights', type: 'invalid_request_error' });
      asked++;
      if (cut === 'before') throw gone();
      const had = keys.get(idempotencyKey);
      if (had instanceof Error) throw had;
      if (had) return had;
      if (no) throw keys.set(idempotencyKey, no), no;
      const left = worth[p.payment_intent] - books.filter((r) => r.payment_intent === p.payment_intent && r.status !== 'failed').reduce((n, r) => n + r.amount, 0), amount = p.amount ?? left;
      if (amount > left || amount <= 0) throw bad('more than there is');
      const r = { id: `re_${books.length}`, payment_intent: p.payment_intent, amount, status: 'succeeded', metadata: p.metadata };
      books.push(r), keys.set(idempotencyKey, r);
      if (cut === 'after') throw gone(); // it has done it, and we do not hear of it
      return r;
    },
  },
} as unknown as NonNullable<NonNullable<Parameters<typeof look>[0]>['at']>;
const send = async (to: string, name: string, l: { text: string }) => (letters.push({ to, name, text: l.text }), 'sent' as const);
const after = (ms: number) => look({ at, send, now: Date.now() + ms }), soonest = () => after(CALM + 1000);
let n = 0;
/** They pay, as Stripe tells us. sort: what a page of now says, or nothing, as until now. */
async function buys(player: string, sort: 'short' | 'long' | 'deal' | 'fine', cents: number, { says = true, ago = 0 } = {}) {
  const id = `cs_test_number${String(++n).padStart(8, '0')}`;
  worth[`pi_${n}`] = cents;
  await grant({ id, payment_status: 'paid', client_reference_id: player, metadata: { what: 'tarifas-24h', hours: sort === 'short' ? '168' : '720', ...(sort === 'fine' && { pass: 'excellence' }), ...(says && { sort }) }, amount_total: cents, payment_intent: `pi_${n}` } as unknown as Stripe.Checkout.Session);
  if (ago) await rows(sql`update passes set created_at = created_at - ${ago}::float8 * interval '1 ms', until = until - ${ago}::float8 * interval '1 ms' where id = ${id} returning id`);
  return id;
}
const hook = async (type: string, object: object) => { const text = JSON.stringify({ id: 'evt', object: 'event', type, data: { object } }); await hear(text, new Stripe('sk_test_none').webhooks.generateTestHeaderString({ payload: text, secret: 'whsec_none' })); };
const pass = async (id: string) => (await (await db()).select().from(passes).where(eq(passes.id, id)))[0];
const all = async () => (await (await db()).select().from(rebates).orderBy(rebates.at, rebates.cents)).map((r) => [r.cents, r.state]);
const back = (id: string) => books.filter((r) => r.payment_intent === `pi_${+id.slice(-8)}` && r.status !== 'failed').reduce((s, r) => s + r.amount, 0);
const set = async (to: Parameters<typeof setPrices>[0], more = {}) => { const p = await setPrices(to, more); assert.ok(!('error' in p), JSON.stringify(p)); const r = await setPrices(to, { ...more, seen: p.plan.seal }); assert.ok(!('error' in r) && r.set, JSON.stringify(r)); return r.plan; };
/** As if all that was done until now had been so long ago. */
const later = (ms: number) => rows(sql`with p as (update prices set at = at - ${ms}::float8 * interval '1 ms' returning id), r as (update rebates set due = due - ${ms}::float8 * interval '1 ms' returning id) update passes set created_at = created_at - ${ms}::float8 * interval '1 ms' returning id`);
const NEW = { short: 590, long: 1190, deal: 990, fine: 1390 };

before(async () => {
  await fresh();
  await (await db()).insert(accounts).values({ id: 'boss', email: 'boss@example.com', role: 'admin' });
});
beforeEach(async () => {
  for (const t of ['rebates', 'refunds', 'passes', 'prices', 'usage', 'trials']) await rows(sql.raw(`delete from ${t} returning 1`));
  await settle({ quiet: {}, banned: {}, refundDays: 7 });
  books = [], keys = new Map(), asked = 0, may = true, cut = null, no = null, worth = {}, letters = [];
});

test('to look changes nothing, and says who gets how much', async () => {
  await buys(A, 'short', 690), await buys(A, 'long', 1490), await buys(B, 'fine', 1690, { says: false }), await buys(C, 'deal', 1190, { says: false }), await buys(D, 'long', 890, { says: false });
  const r = await setPrices(NEW);
  assert.ok(!('error' in r) && !r.set);
  assert.deepEqual(r.plan.changes.map((c) => [c.sort, c.was, c.to, c.passes, c.cents]), [['short', 690, 590, 1, 100], ['long', 1490, 1190, 1, 300], ['deal', 1190, 990, 1, 200], ['fine', 1690, 1390, 1, 300]]);
  assert.deepEqual([r.plan.all.passes, r.plan.all.people, r.plan.all.cents, r.plan.all.fees, r.plan.all.lost, r.plan.all.vat], [4, 3, 900, Math.round([690, 1490, 1690, 1190].reduce((sum, c) => sum + 100 * took(c), 0)), Math.round(900 * FEE.part), 174]);
  assert.deepEqual([(await onSale()).now, await all(), await changes()], [START, [], []]);
  await soonest();
  assert.deepEqual([books, letters], [[], []]);
});
test('everybody gets the difference once, hears of it afterwards, and the pass goes on', async () => {
  const a = await buys(A, 'short', 690), b = await buys(B, 'fine', 1690, { says: false }), old = await buys(C, 'long', 890, { says: false }), over = await buys(D, 'long', 1490, { ago: 31 * DAY }), until = (await held(A))!.until;
  assert.equal((await set(NEW)).all.cents, 400);
  await after(0);
  assert.equal(asked, 0, 'not before the mistake could be taken back');
  await Promise.all([soonest(), soonest()]), await soonest();
  assert.deepEqual([back(a), back(b), back(old), back(over), books.length, await all()], [100, 300, 0, 0, 2, [[100, 'done'], [300, 'done']]]);
  for (const [id, sum] of [[a, 100], [b, 300]] as const) await hook('charge.refunded', { payment_intent: `pi_${+id.slice(-8)}`, amount_refunded: sum });
  assert.deepEqual([(await held(A))!.until, !!(await held(B))!.fine, (await pass(a)).refundedAt, (await pass(a)).back], [until, true, null, 100]);
  assert.deepEqual(letters.map((l) => l.to).sort(), [a, b].map((id) => `${id}@example.com`).sort());
  assert.match(letters.find((l) => l.to.startsWith(a))!.text, /πλέον 5,90.€[\s\S]*1,00.€[\s\S]*συνεχίζει κανονικά/);
});
test('Stripe tells us before we have written down that it went', async () => {
  const a = await buys(A, 'long', 1490);
  await set(NEW), (cut = 'after'), await soonest();
  assert.deepEqual([await all(), back(a)], [[[300, 'going']], 300]);
  await hook('charge.refunded', { payment_intent: `pi_${n}`, amount_refunded: 300 });
  assert.ok(await held(A));
  keys = new Map(), cut = null; // and Stripe has forgotten the key, as it does after a day
  await soonest(), await soonest();
  assert.deepEqual([await all(), back(a), books.length, letters.length], [[[300, 'done']], 300, 1, 1]);
});
test('when the line is cut before that, it goes later, once', async () => {
  const a = await buys(A, 'long', 1490);
  await set(NEW), (cut = 'before'), await soonest(), (cut = null), await soonest(), await soonest();
  assert.deepEqual([back(a), books.length], [300, 1]);
});
test('more than the difference by hand still ends the pass, and so does a bank that takes it all back', async () => {
  const a = await buys(A, 'long', 1490), b = await buys(B, 'long', 1490);
  await set(NEW), await soonest();
  await hook('charge.refunded', { payment_intent: `pi_${+a.slice(-8)}`, amount_refunded: 900 }), await hook('charge.dispute.created', { payment_intent: `pi_${+b.slice(-8)}`, status: 'needs_response' });
  assert.deepEqual([await held(A), await held(B), (await pass(a)).back, (await pass(b)).back], [null, null, 900, 1490]);
});
test('a price that goes down again: only the rest', async () => {
  const a = await buys(A, 'long', 1490);
  await set(NEW), await soonest(), await later(DAY);
  const b = await buys(B, 'long', 1190);
  assert.equal((await set({ long: 1050 })).all.cents, 280);
  await soonest();
  assert.deepEqual([back(a), back(b), (await pass(a)).back], [440, 140, 440]);
});
test('a slip is undone by the next price, and no money goes because of it, nor does a page sell at it', async () => {
  const a = await buys(A, 'long', 1490);
  assert.equal((await set({ short: 100, long: 200, deal: 150 })).all.cents, 1290);
  assert.equal((await set({ short: 590, long: 1190, deal: 990 })).all.cents, 300);
  await soonest(), await soonest();
  assert.equal(back(a), 300);
  const shop = await onSale();
  assert.deepEqual([wanted({ hours: 720, cents: 200 }, Date.now(), shop), (await changes()).filter((c) => c.undone).length, (await changes())[0].was > 200], [null, 3, true]);
  await set({ short: 690, long: 1490, deal: 1190 }); // too late to be a slip? no: still within the minutes
  assert.deepEqual([back(a), (await all()).filter(([, s]) => s === 'done').length], [300, 1]);
});
test('back to what it was at once, and nobody gets anything', async () => {
  const a = await buys(A, 'long', 1490);
  await set(NEW), await set(START), await soonest();
  assert.deepEqual([back(a), await all()], [0, []]);
});
test('no refunds for an offer, and none when it ends or a price goes up', async () => {
  const a = await buys(A, 'long', 1490);
  assert.equal((await set({ long: 1250 }, { refund: false })).all.cents, 0);
  await later(DAY), await set({ long: 1450 }), await soonest();
  assert.equal(back(a), 0);
});
test('whoever pays the old price on a form that was open gets the difference too, once the price is there, and only them', async () => {
  await set(NEW);
  const a = await buys(A, 'long', 1490), b = await buys(B, 'long', 1190), c = await buys(C, 'short', 490);
  await after(0), await soonest(), await soonest();
  assert.deepEqual([back(a), back(b), back(c)], [300, 0, 0]);
  await later(DAY), await set({ long: 1290 }), await buys(D, 'long', 1290), await after(0), await soonest();
  assert.equal(books.length, 1, 'a price after that one is not measured by it');
});
test('off the wireless for long: the rest of what they had really paid goes back, and never more than all', async () => {
  const a = await buys(A, 'long', 1490), b = await buys(B, 'long', 1490), end = (ms: number) => lookOwed({ at, send, now: Date.now() + ms });
  await set(NEW), await silence(B, EVER), await soonest();
  assert.deepEqual([back(a), back(b)], [300, 0], 'first it is decided whether they lose it');
  await silence(A, EVER), await end(6 * 60e3), await end(DAY + 60e3);
  assert.deepEqual([back(a), back(b), (await pass(a)).back, await held(A)], [1490, 1490, 1490, null]);
  await after(2 * DAY);
  assert.deepEqual([back(a), back(b), (await all()).map(([, s]) => s).sort()], [1490, 1490, ['done', 'void']]);
});
test('and who is forgiven gets the difference after that', async () => {
  const a = await buys(A, 'long', 1490);
  await silence(A, EVER), await set(NEW), await soonest(), await silence(A, 0), await lookOwed({ at, send, now: Date.now() + 6 * 60e3 }), await soonest();
  assert.deepEqual([back(a), !!(await held(A)), (await (await db()).select().from(refunds))[0].state], [300, true, 'kept']);
});
test('when Stripe says no we stop after five times, say so once, and can try again', async () => {
  const a = await buys(A, 'long', 1490);
  await buys(B, 'long', 1490), await set(NEW), (no = bad('no'));
  for (let h = 0; h < 8; h++) await after(CALM + 1000 + h * 1.01 * HOUR);
  assert.deepEqual([asked, (await all()).map(([, s]) => s), (await changes()).find((c) => c.sort === 'long')!.failed, letters.map((l) => l.to), !!(await held(A))], [10, ['failed', 'failed'], 2, ['boss@example.com'], true]);
  assert.equal((await setPrices({ long: 1180 }) as { plan: { all: { cents: number } } }).plan.all.cents, 20, 'what failed is not promised a second time');
  no = null;
  assert.equal(await again(), 2);
  await after(9 * HOUR);
  assert.equal(back(a), 300);
});
test('without the right to give money back nothing is lost', async () => {
  const a = await buys(A, 'long', 1490);
  await set(NEW), (may = false), await soonest();
  assert.deepEqual([asked, (await all())[0][1], letters.map((l) => l.to)], [0, 'waits', ['boss@example.com']]);
  may = true, await soonest();
  assert.equal(back(a), 300);
});
test('prices that cannot be, and an amount that has grown', async () => {
  for (const [to, why] of [[{ long: 1100 }, /προσφορά/], [{ short: 1490 }, /7 μέρες/], [{ long: 1700 }, /Excellence/], [{ short: 59 }, /από 1,00/], [{ short: NaN }, /από 1,00/], [{}, /ήδη/], [START, /ήδη/]] as const) {
    const r = await setPrices(to, { seen: '' });
    assert.ok('error' in r && why.test(r.error), JSON.stringify([to, r]));
  }
  const seal = async (to: Parameters<typeof setPrices>[0], refund = true) => { const r = await setPrices(to, { refund }); assert.ok(!('error' in r)); return r.plan.seal; }, no = async (to: Parameters<typeof setPrices>[0], seen: string, why: RegExp, refund = true) => { const r = await setPrices(to, { refund, seen }); assert.ok('error' in r && why.test(r.error), JSON.stringify(r)); };
  await buys(who(9), 'long', 1490);
  const [first, kept] = [await seal(NEW), await seal(NEW, false)];
  await no(NEW, kept, /που είδατε/), await no({ ...NEW, short: 580 }, first, /που είδατε/), await no(NEW, '', /που είδατε/), await no(NEW, first, /που είδατε/, false);
  for (let i = 10; i < 20; i++) await buys(who(i), 'long', 1490);
  await no(NEW, first, /ποσό/);
  assert.deepEqual([(await onSale()).now, await all()], [START, []]);
  const mine = { ...START, long: 1190, deal: 990 }, saw = await seal(mine); // a form sends all four
  await set({ short: 590 }), await no(mine, saw, /που είδατε/);
  assert.equal((await onSale()).now.short, 590, 'what somebody else has set meanwhile stays');
});
test('a page from before: the higher price for two more days, and never more than now', async () => {
  const now = Date.parse('2027-01-10T12:00:00+02:00'), step = (sort: 'long' | 'deal', cents: number, h: number) => ({ sort, cents, at: now - h * HOUR, undone: false });
  const down = { now: { ...START, long: 1190, deal: 990 }, steps: [step('long', 1190, 100), step('deal', 990, 100)] }, up = (h: number) => ({ now: { ...START, long: 1490 }, steps: [step('long', 1190, 100), step('long', 1490, h)] });
  assert.deepEqual([wanted({ hours: 720, cents: 1490 }, now, down)?.cents, reduced({ hours: 720, cents: 1190 }, now, down)?.cents, wanted({ hours: 720, cents: 1190 }, now, up(47))?.cents, wanted({ hours: 720, cents: 1190 }, now, up(49)), wanted({ hours: 720, cents: 1300 }, now, down)], [1190, 990, 1190, null, null]);
  await set(NEW);
  assert.deepEqual([(await gets(A, { hours: 168, cents: 490 }, Date.parse('2026-12-30T12:00:00+02:00')))?.cents, (await gets(A, { hours: 720, cents: 890 }, Date.parse('2026-12-30T12:00:00+02:00')))?.cents, (await gets(A, { fine: true, cents: 1690 }))?.cents], [490, 890, 1390], 'and who still sees the prices from before the rise gets those');
});
test('whoever has had the month for less has had it, whatever it cost', async () => {
  await rows(sql`with p as (insert into players (id) values (${A}), (${B}) returning id) insert into sessions (player_id, seconds) select id, 7200 from p returning id`);
  await set(NEW);
  assert.deepEqual([(await gets(A, { hours: 720, cents: 990 }))?.sort, await soon(A)], ['deal', 0]);
  await buys(A, 'deal', 990), await buys(B, 'long', 690);
  assert.deepEqual([await soon(A), await soon(B)], [null, 0]);
});
test('all the money is counted without the difference, and the sale is still a sale', async () => {
  await enrol('tutorial', A, 100);
  const a = await buys(A, 'long', 1490);
  await buys(B, 'long', 1190), await buys(C, 'long', 1490);
  await set(NEW), await soonest(), await revoke(`pi_${n}`, 1000);
  const day = total((await money(2)).list), halves = await till('tutorial'), sum = halves.on.people ? halves.on : halves.off, list = await bought(2), { now } = await onSale();
  assert.deepEqual([day.sold, Math.round(day.paid * 100) / 100, day.undone, day.back, day.less], [2, 28.7, 1, 13, 3]);
  assert.ok(Math.abs(day.stripe - took(1190) - took(1490)) < 1e-9, 'Stripe keeps what it took of the whole price');
  assert.deepEqual([sum.buyers, sum.passes, sum.cents], [1, 1, 1190]);
  assert.deepEqual([(await sales()).n, (await sales()).cents, (await holders([A])).get(A)!.bought], [2, 2870, 1190]);
  assert.deepEqual([sorts(list, now).map((s) => [s.kind, s.n, s.paid]), list.map((b) => kind(b, now)).sort()], [[['long', 1, 11.9], [null, 1, 11.9]], ['long', null]]);
  const c = (await everyCode()).find((p) => p.id === a)!;
  assert.deepEqual([c.is, c.back, c.sort], ['good', 300, 'long']);
});
test('the letter', () => assert.match(letter(300, 1190).subject, /^Σας επιστρέψαμε 3,00.€$/));
