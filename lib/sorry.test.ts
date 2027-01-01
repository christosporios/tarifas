// Hours on top after a fault of ours, for whoever had paid, and the letter about it. Stripe and Resend are played by functions.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: 'sk_test_none', RESEND_API_KEY: 're_none' });
const { db, rows } = await import('./db'), { passes } = await import('../db/schema'), { extend, letter, letters, write } = await import('./sorry'), { settle } = await import('./settings'), { EVER, MINOR } = await import('./terms'), { counts } = await import('./log');

const HOUR = 3600e3, now = Date.now(), who = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, time = { name: 'voices', from: now - 2 * HOUR, to: now - HOUR, hours: 3 };
const has = async (id: string, player: number, left: number, more = {}) => void (await (await db()).insert(passes).values({ id, playerId: who(player), cents: 690, hours: 168, createdAt: new Date(now - 50 * HOUR), until: new Date(now + left * HOUR), ...more }));
/** Hours from now until it is over. */
const left = async (id: string) => Math.round((+(await (await db()).select().from(passes).where(eq(passes.id, id)))[0].until! - now) / HOUR * 100) / 100;
let went: string[][] = [], silent = false;
const at = [{ checkout: { sessions: { retrieve: async (id: string) => { if (silent) throw new Error('no answer'); return { customer_details: { email: id === 'two' ? 'One@example.com' : id === 'nobody' ? null : `${id}@example.com` } }; } } } }] as never;
const send = async (to: string, name: string, l: { subject: string }) => (went.push([to, name, l.subject]), to.startsWith('bad') ? 'failed' as const : 'sent' as const), post = () => write('voices', letter('Συγγνώμη', ['Γεια σας,', 'α < β']), { at, send });

before(async () => void (await fresh()));
beforeEach(async () => {
  await rows(sql`delete from passes returning id`), await rows(sql`delete from usage returning n`), await rows(sql`delete from refunds returning id`), await settle({ quiet: {}, banned: {} });
  went = [], silent = false;
});

test('whoever had paid gets the hours once, and nobody else', async () => {
  await has('paid', 1, 10), await has('behind', 1, 30, { kind: 'gift', cents: 0 });
  await has('gift', 2, 10, { kind: 'gift', cents: 0 });
  await has('back', 3, 10, { refundedAt: new Date() });
  await has('later', 4, 10, { createdAt: new Date(now - HOUR / 2) });
  await has('during', 5, 10, { createdAt: new Date(now - 1.5 * HOUR) });
  await has('ended', 6, -0.5), await has('long-over', 7, -5);
  const all = async () => Promise.all(['paid', 'behind', 'gift', 'back', 'later', 'during', 'ended', 'long-over'].map(left)), was = await all();
  assert.deepEqual([await extend(time, true), await all()], [{ players: 3, ended: 1, had: 0 }, was], 'asking changes nothing');
  await Promise.all([extend(time, false), extend(time, false)]);
  const is = await all();
  assert.deepEqual(is, [13, 33, 10, 10, 10, 13, is[6], -5]);
  assert.ok(is[6] >= 3 && is[6] < 3.1, 'from now on');
  assert.deepEqual([await extend(time, false), await all()], [{ players: 0, ended: 0, had: 3 }, is]);
  assert.equal((await extend({ ...time, name: 'another' }, true)).players, 3);
});
test('one letter for each address, and none to a child, to who is kept out or to who gets the money back', async () => {
  for (const [i, id] of ['one', 'two', 'child', 'maybe', 'mute', 'hour', 'banned', 'money', 'nobody', 'bad'].entries()) await has(id, i + 1, 10);
  await settle({ quiet: { [who(3)]: MINOR, [who(4)]: now + 9 * HOUR - ((now + 9 * HOUR) % 1) + 0.5, [who(5)]: EVER, [who(6)]: now + HOUR }, banned: { [who(7)]: now + HOUR } });
  await rows(sql`insert into refunds (pass_id, why, least, due, cents) values ('money', 'quiet', now(), now(), 1) returning id`);
  await extend(time, false);
  silent = true, await post();
  assert.deepEqual([went, (await letters('voices')).waiting], [[], 4 + 1], 'Stripe does not answer: they wait for the next call');
  silent = false, await Promise.all([post(), post()]);
  assert.deepEqual(went.map(([to]) => to).sort(), ['bad@example.com', 'hour@example.com', 'one@example.com', 'one@example.com']);
  const [a, b] = went.filter(([to]) => to === 'one@example.com');
  assert.equal(a[1], b[1], 'the same key, by which Resend sends it once');
  assert.doesNotMatch(a[1], /example/);
  assert.deepEqual(await letters('voices'), { waiting: 0, on_the_way: 0, sent: 3, failed: 1, left_out: 6 });
  await post();
  assert.equal(went.length, 4);
  assert.ok(!(await counts(0)).some((c) => c.key.startsWith('sorry:')), 'the id of a payment opens its pass');
});
test('what an admin writes is text', () => {
  const l = letter('Α & Β', ['α < β']);
  assert.ok(l.html.includes('α &lt; β') && l.html.includes('Α &amp; Β') && l.text === 'α < β\n\nΤαρίφας\n');
});
