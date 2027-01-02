// How a trial draws, and when it says something.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import type Stripe from 'stripe';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', STRIPE_WEBHOOK_SECRET: 'whsec_none' });
const { db } = await import('./db'), { players } = await import('../db/schema'), { TRIALS, apart, arm, drawn, enrol, says, till } = await import('./trials'), { grant, revoke } = await import('./pay');

before(async () => void (await fresh()));
const some = Array.from({ length: 20_000 }, () => randomUUID()), near = (n: number, to: number, by: number) => assert.ok(Math.abs(n - to) < by, `${n}, not ${to}`);

test('one half and the other, for as many as are in it, and a larger share moves nobody', () => {
  const few = some.map((id) => drawn('tutorial', id, 20)), all = some.map((id) => drawn('tutorial', id, 100));
  near(few.filter(Boolean).length / some.length, 0.2, 0.015), near(few.filter((a) => a === 'on').length / few.filter(Boolean).length, 0.5, 0.04);
  assert.ok(all.every(Boolean)), near(all.filter((a) => a === 'on').length / some.length, 0.5, 0.015);
  assert.ok(few.every((a, i) => !a || a === all[i]));
});
test('what was drawn is written down, and stays', async () => {
  const id = some[0];
  await (await db()).insert(players).values({ id });
  assert.equal(await arm('tutorial', id), null);
  const a = await enrol('tutorial', id, 100);
  assert.deepEqual([await enrol('tutorial', id, 100), await arm('tutorial', id)], [a, a]);
});
test('what each half has bought since it was drawn is counted, and not what went back', async () => {
  let n = 0;
  const buys = (who: string, cents: number) => grant({ id: `cs_test_half${++n}`, payment_status: 'paid', client_reference_id: who, metadata: { what: 'tarifas-24h', hours: '168' }, amount_total: cents, payment_intent: `pi_h${n}` } as unknown as Stripe.Checkout.Session);
  const all = await Promise.all(some.slice(1, 41).map(async (id) => ({ id, arm: await enrol('sonnet55', id, 100) }))), [on, off] = ['on', 'off'].map((h) => all.filter((p) => p.arm === h).map((p) => p.id));
  assert.ok(on.length > 2 && off.length > 2 && on.length + off.length === 40);
  await buys(on[0], 990), await buys(on[0], 490), await buys(on[1], 490), await buys(off[0], 890), await buys(randomUUID(), 990);
  await revoke('pi_h3');
  assert.deepEqual(await till('sonnet55'), { on: { people: on.length, buyers: 1, passes: 2, cents: 1480 }, off: { people: off.length, buyers: 1, passes: 1, cents: 890 } });
});
test('how far apart two halves are, and how sure that is', () => {
  const d = apart({ n: 56, of: 70 }, { n: 48, of: 80 })!; // the example of Newcombe (1998), method 10
  assert.deepEqual([d.by, d.from, d.to].map((n) => +n.toFixed(4)), [0.2, 0.0524, 0.3339]);
  assert.equal(apart({ n: 0, of: 0 }, { n: 1, of: 2 }), null);
  const none = apart({ n: 0, of: 10 }, { n: 0, of: 10 })!;
  assert.ok(none.from < 0 && none.to > 0);
});
test('nothing is said too early, nor of halves that are not halves', () => {
  const { per } = TRIALS.tutorial, of = (on: number, off: number, n = per, m = n) => says('tutorial', { n: Math.round(on * n), of: n }, { n: Math.round(off * m), of: m });
  assert.deepEqual([of(0.9, 0.1, per - 1), of(0.65, 0.58), of(0.58, 0.65), of(0.6, 0.59), of(0.65, 0.58, per * 1.2, per)], ['early', 'better', 'worse', 'same', 'uneven']);
  assert.equal(of(0.6, 0.6, 30, 10), 'early', 'with so few that is chance');
});
test('nine in ten is fair when it is nine in ten', () => {
  const of = (on: number, off: number) => says('storyMost', { n: on / 2, of: on }, { n: off / 2, of: off });
  assert.deepEqual([of(900, 100), of(500, 500), of(5400, 600)], ['early', 'uneven', 'same']);
  const ids = Array.from({ length: 2000 }, (_, i) => String(i)), on = ids.filter((i) => drawn('storyMost', i, 100) === 'on').length;
  assert.ok(Math.abs(on - 1800) < 60, String(on));
});
