// Two passes, a plain one and a finer one: what somebody has who buys both, gives one back, or is told twice.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { passes } = await import('../db/schema'), { checkout, claim, grant, hear, revoke, sales, seat } = await import('./pay'), { held } = await import('./hours'), { everyCode, give, link, shown } = await import('./codes'), { signed } = await import('./guard');
const { DEFAULTS, settle, settled } = await import('./settings'), { default: S } = await import('stripe'), { CENTS, NAME } = await import('../src/game/fine.js'), { DEAR, PLAIN: LENGTHS } = await import('./passes'), PLAIN = LENGTHS[1].cents;

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
let who = 0, n = 0;
const player = () => `00000000-0000-4000-8000-${String(++who).padStart(12, '0')}`, HOUR = 3600e3;
/** What Stripe tells us of a payment, from before one could choose for how long: 24 hours, or 48 with the finer cab. The others are in passes.test.ts. more: what the session says besides. */
const session = (id: string, by: string, fine: boolean, more = {}) => ({ id: `cs_test_something${id}`, payment_status: 'paid', client_reference_id: by, metadata: { what: 'tarifas-24h', ...(fine && { pass: 'excellence' }) }, amount_total: fine ? CENTS : PLAIN, payment_intent: `pi_${id}`, ...more }) as unknown as Stripe.Checkout.Session;
const buy = async (by: string, fine: boolean, id = `x${++n}`) => (await grant(session(id, by, fine)), id);
const code = async (id: string) => (await (await db()).select().from(passes).where(eq(passes.id, `cs_test_something${id}`)))[0].code!;
/** Hours until everything is over, and until the extras are. */
const left = async (by: string) => { const p = await held(by); return [p?.until, p?.fine].map((t) => (t ? Math.round((t - Date.now()) / HOUR) : 0)); };
/** That many hours go by for this player. */
const later = async (by: string, hours: number) => void (await (await db()).execute(`update passes set until = until - interval '${hours} hours', created_at = created_at - interval '${hours} hours' where player_id = '${by}'`));

test('it is for sale until an admin says otherwise', async () => {
  assert.equal(DEFAULTS.fine, true);
  await settle({ fine: false });
  assert.equal((await settled()).fine, false);
  await settle({ fine: true });
  assert.equal((await settled()).fine, true);
});
test('each gives its own hours, and is known by its name afterwards', async () => {
  const A = player();
  await buy(A, true);
  assert.deepEqual(await left(A), [48, 48]);
  await later(A, 49);
  assert.equal(await held(A), null);
  const B = player();
  await buy(B, false);
  assert.deepEqual(await left(B), [24, 0]);
  assert.deepEqual((await sales()).last.slice(0, 2).map((s) => [s.fine, s.cents]).sort(), [[false, PLAIN], [true, CENTS]]);
});
test('on top of a plain one: the extras at once, and 48 hours more', async () => {
  const A = player();
  await buy(A, false);
  await later(A, 4);
  await buy(A, true);
  assert.deepEqual(await left(A), [68, 68]);
  await buy(A, true); // and once more
  assert.deepEqual(await left(A), [116, 116]);
});
test('a plain one on top of it: the extras stay until its own hours are over', async () => {
  const A = player();
  await buy(A, true);
  await later(A, 4);
  await buy(A, false);
  assert.deepEqual(await left(A), [68, 44]);
  await buy(A, true); // the plain one waits until this one is over as well
  assert.deepEqual(await left(A), [116, 116]);
  const B = player();
  await buy(B, true);
  await buy(B, false);
  await later(B, 49);
  assert.deepEqual(await left(B), [23, 0]);
});
test('on top of a code that was given: the extras for as long as was paid for, and the code waits meanwhile', async () => {
  const A = player(), [three] = await give({ kind: 'friend', name: 'φίλος', hours: 72 });
  await claim(three, A);
  await later(A, 2);
  const id = await buy(A, true);
  await grant(session(id, A, true));
  assert.deepEqual(await left(A), [118, 48]);
  await later(A, 8);
  await revoke(`pi_${id}`);
  await revoke(`pi_${id}`);
  assert.deepEqual(await left(A), [70, 0]); // all of the code's own hours that were left when it began to wait
  // one that is good for a year, and a plain one bought on top of it: the extras do not last a year
  const B = player(), [year] = await give({ kind: 'press', name: 'κάποιος', hours: 8760 });
  await claim(year, B);
  await buy(B, false);
  assert.deepEqual(await left(B), [8784, 0]);
  await buy(B, true);
  assert.deepEqual(await left(B), [8832, 72]);
  // one of the finer kind lasts that much longer
  const C = player(), [fine] = await give({ kind: 'test', name: 'εγώ', hours: 48, fine: true });
  await claim(fine, C);
  await buy(C, true);
  assert.deepEqual(await left(C), [96, 96]);
  // one that is typed in later has not waited, and a refund takes nothing from it
  const D = player(), paid = await buy(D, true), [late] = await give({ kind: 'gift', name: 'δώρο', hours: 72 });
  await later(D, 5);
  await claim(late, D);
  await revoke(`pi_${paid}`);
  assert.deepEqual(await left(D), [72, 0]);
});
test('Stripe tells us twice, by itself and by way of the page: it is one pass', async () => {
  const A = player(), say = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: session('twice', A, true) } });
  const sign = () => new S('sk_test_none').webhooks.generateTestHeaderString({ payload: say, secret: 'whsec_none' });
  await Promise.all([hear(say, sign()), hear(say, sign()), buy(A, true, 'twice')]);
  await hear(say, sign());
  assert.equal(await claim('cs_test_somethingtwice', A), 'ok');
  assert.deepEqual(await left(A), [48, 48]);
});
test('money that goes back takes with it what it was paid for, and nothing else', async () => {
  // plain and then finer, and the finer one goes back
  const A = player();
  await buy(A, false);
  const fine = await buy(A, true);
  await revoke(`pi_${fine}`);
  await revoke(`pi_${fine}`);
  assert.deepEqual(await left(A), [24, 0]);
  // the plain one goes back after ten hours: the fourteen that were left are gone, and the finer one has all of its own
  const B = player(), plain = await buy(B, false);
  await buy(B, true);
  await later(B, 10);
  await revoke(`pi_${plain}`);
  await revoke(`pi_${plain}`);
  assert.deepEqual(await left(B), [48, 48]);
  // finer and then plain, and the finer one goes back
  const C = player(), first = await buy(C, true);
  await buy(C, false);
  await later(C, 6);
  await revoke(`pi_${first}`);
  assert.deepEqual(await left(C), [24, 0]);
  // the one that comes later goes back: the first is as it was
  const D = player();
  await buy(D, true);
  const second = await buy(D, false);
  await revoke(`pi_${second}`);
  assert.deepEqual(await left(D), [48, 48]);
  // one that is over takes nothing from the next
  const E = player(), old = await buy(E, false);
  await buy(E, true);
  await later(E, 30);
  await revoke(`pi_${old}`);
  assert.deepEqual(await left(E), [42, 42]);
});
test('the code takes the extras to another device, also that of a plain one bought on top', async () => {
  const A = player(), B = player(), C = player(), fine = await buy(A, true);
  assert.equal(await claim(await code(fine), B), 'ok');
  assert.deepEqual([await left(A), await left(B)], [[0, 0], [48, 48]]);
  await buy(B, false);
  assert.equal(await claim((await held(B))!.code!, C), 'ok');
  assert.deepEqual([await left(B), await left(C)], [[0, 0], [72, 48]]);
});
test("an admin's code of this kind works also while it is not for sale", async () => {
  await settle({ fine: false });
  const A = player(), [mine] = await give({ kind: 'test', name: 'εγώ', hours: 24, fine: true }), [year] = await give({ kind: 'friend', name: 'κάποιος', hours: 8760 });
  assert.deepEqual([await claim(mine, A), await left(A)], ['ok', [24, 24]]);
  const B = player();
  assert.deepEqual([await claim(year, B), await left(B)], ['ok', [8760, 0]]);
  const kinds = Object.fromEntries((await everyCode()).map((c) => [c.code, c.fine]));
  assert.deepEqual([kinds[mine], kinds[year]], [true, false]);
  await settle({ fine: true });
});
test('a code from /admin is of the kind that was chosen there, typed in or opened as a link, here and on a second device, and a plain one when nothing was chosen', async () => {
  await settle({ fine: false }); // what is for sale has nothing to do with it
  const [plain] = await give({ kind: 'friend', name: 'φίλος', hours: 72 }), [fine] = await give({ kind: 'friend', name: 'φίλος', hours: 72, fine: true });
  for (const [made, extras] of [[plain, 0], [fine, 72]] as const) {
    const A = player(), B = player(), typed = ` ${shown(made).toLowerCase()} `, opened = new URL(link(made)).searchParams.get('code')!; // the page hands in the first from the form, and the second from its address
    assert.deepEqual([await claim(typed, A), await left(A)], ['ok', [72, extras]]);
    await later(A, 10);
    assert.deepEqual([await claim(opened, B), await left(B), await left(A)], ['ok', [62, extras && 62], [0, 0]]); // its hours go on
    assert.deepEqual([await claim(typed, A), await left(A)], ['ok', [62, extras && 62]]); // and back again, also after a reload
  }
  await settle({ fine: true });
});
test('a code that many see stays with the first who types it in, also after its hours, and the others hear why', async () => {
  const [made] = await give({ kind: 'prize', name: 'βασιλόπιτα', hours: 48, fine: true }), A = player(), B = player();
  assert.deepEqual([await claim(made, A), await left(A)], ['ok', [48, 48]]);
  assert.deepEqual([await claim(made, B), await left(B), await left(A)], ['taken', [0, 0], [48, 48]]);
  assert.equal(await claim(made, A), 'ok'); // the same browser, once more
  // the menu shows A another code, that nobody else has seen, and with it the prize moves like any other pass
  const theirs = (await held(A))!.code!;
  assert.notEqual(theirs, made);
  assert.deepEqual([await claim(theirs, B), await left(B), await left(A)], ['ok', [48, 48], [0, 0]]);
  assert.deepEqual([(await held(B))!.code, await claim(made, B), await claim(made, A)], [theirs, 'ok', 'taken']);
  assert.ok((await everyCode()).some((c) => c.code === made) && !(await everyCode()).some((c) => c.code === theirs), 'the panel shows the one that was given away');
  await later(B, 49);
  assert.deepEqual([await claim(made, A), await claim(made, B), await claim(theirs, A)], ['over', 'over', 'over']);
});
test('a row from before there were two is a plain one', async () => {
  const A = player(), d = await db();
  await d.execute(`insert into passes (id, code, kind, hours, player_id, until, cents) values ('cs_test_before', 'AEHKAEHK', 'paid', 24, '${A}', now() + interval '20 hours', 300), ('c_before', 'AEHKAEHM', 'press', 24, null, null, 0)`);
  assert.deepEqual(await left(A), [20, 0]);
  const B = player();
  assert.deepEqual([await claim('AEHK-AEHM', B), await left(B)], ['ok', [24, 0]]);
});
test('a web from before there were two has written it down: a plain pass there, and here what it was', async () => {
  const A = player(), id = await buy(A, false);
  await (await db()).update(passes).set({ cents: CENTS }).where(eq(passes.id, `cs_test_something${id}`)); // it knows nothing but the price
  assert.deepEqual(await left(A), [24, 24]);
  assert.equal((await sales()).last.find((s) => s.id.endsWith(id))?.fine, true);
});
test('the city is told until when, after what an older one reads', async () => {
  const A = player();
  await buy(A, true);
  await buy(A, false);
  const p = (await held(A))!, [until, which, fine, at, ...rest] = signed(seat(A, p), `paid ${A} `)!.split(' ');
  assert.deepEqual([+until, which, +fine, +at, rest.length], [p.until, p.id, p.fine, p.at, 0]);
  assert.ok(Math.abs(p.at - Date.now()) < 5000);
});
test('what Stripe is asked for: the price, our own name, and which of the two it is', async () => {
  const asked: URLSearchParams[] = [], { createServer } = await import('node:http');
  // the library talks to a stand-in of ours instead
  const till = createServer((q, r) => { let s = ''; q.on('data', (d) => (s += d)).on('end', () => (asked.push(new URLSearchParams(s)), r.setHeader('content-type', 'application/json'), r.end(JSON.stringify({ id: 'cs_test_1', url: 'https://example.invalid/' })))); });
  await new Promise<void>((ok) => till.listen(0, '127.0.0.1', ok));
  const { port } = till.address() as { port: number };
  try {
    const at = new S('sk_test_none', { host: '127.0.0.1', port, protocol: 'http' });
    await checkout(player(), DEAR, false, undefined, at), await checkout(player(), LENGTHS[0], false, undefined, at);
  } finally {
    till.close();
  }
  const [fine, plain] = asked, what = (q: URLSearchParams) => ['line_items[0][price_data][unit_amount]', 'metadata[what]', 'metadata[pass]', 'metadata[hours]', 'payment_intent_data[metadata][pass]'].map((k) => q.get(k));
  assert.deepEqual([what(fine), what(plain)], [['690', 'tarifas-24h', 'excellence', '720', 'excellence'], ['290', 'tarifas-24h', null, '168', null]]);
  const named = (q: URLSearchParams) => q.get('line_items[0][price_data][product_data][name]')!, told = (q: URLSearchParams) => q.get('line_items[0][price_data][product_data][description]')!;
  assert.ok(named(fine).startsWith(`${NAME}: 30 μέρες`) && named(plain).startsWith('Ταρίφας: 7 μέρες'));
  assert.ok(told(fine).includes('οι 30 μέρες') && told(plain).includes('οι 7 μέρες'));
  assert.doesNotMatch(decodeURIComponent(fine.toString()), /kar[ei]lia|καρέλια|τσιγάρ/i);
});
