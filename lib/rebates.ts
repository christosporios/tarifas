// The money for whoever had paid more for a pass than it costs now. lib/prices.ts writes down who gets how much, and the web server looks here once a minute.
// The pass goes on as it was. So unlike other money that goes back, this must not end it: Stripe tells us of every refund, and revoke() in lib/pay.ts knows these by what stands here. That is why it is written down before Stripe is asked, and never the other way round.
import { and, eq, inArray, isNull, lte, notInArray, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { passes, prices, rebates } from '../db/schema';
import { db, maybeDb, rows } from './db';
import { count } from './guard';
import { HOUR, alone } from './hours';
import { type Letter, carry, mails, para, sheet } from './letters';
import { sells } from './pay';
import { late } from './prices';
import { type With, allowed, call, home } from './refunds';
import { whose } from './stripes';
import { why } from './why';

const AGAIN = HOUR, TRIES = 5; // when Stripe refuses. `tries` only ever grows, also when an admin has them tried again: under a key that it knows Stripe repeats its answer for a day, a no as well
type Row = typeof rebates.$inferSelect;

const euros = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
/** What we write to them once the money has gone. price: what the pass costs now. */
export function letter(cents: number, price: number): Letter {
  const subject = `Σας επιστρέψαμε ${euros(cents)}`, lines = [
    `Το πάσο που έχετε αγοράσει κοστίζει πλέον ${euros(price)}. Επειδή το είχατε πληρώσει ακριβότερα, σας επιστρέψαμε τη διαφορά, ${euros(cents)}.`,
    'Το πάσο σας συνεχίζει κανονικά, όσο θα ίσχυε και πριν. Δεν χρειάζεται να κάνετε τίποτα.',
    'Τα χρήματα πάνε στην κάρτα ή στον τρόπο που πληρώσατε. Στον λογαριασμό σας φαίνονται συνήθως σε 5 με 10 εργάσιμες μέρες.',
    'Για ό,τι άλλο, απαντήστε σε αυτό το email.',
  ];
  return { subject, text: ['Ταρίφας', ...lines].join('\n\n') + '\n', html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${subject}</strong>`, lines.map((l) => para(l)).join('\n')) };
}

/** Takes the next one whose time has come, so that nobody else does. Not while they may lose the pass and get the rest of their money anyway (lib/refunds.ts): what happens there is decided first. */
const take = (now: number, but: string[]) => alone(async (t) => {
  await t.execute(sql`update rebates set state = 'void' where state = 'waits' and pass_id in (select id from passes where refunded_at is not null)`);
  const [r] = await t.select({ row: rebates, payment: passes.payment }).from(rebates).innerJoin(passes, eq(passes.id, rebates.passId))
    .where(and(inArray(rebates.state, ['waits', 'going']), lte(rebates.due, new Date(now)), but.length ? notInArray(rebates.id, but) : undefined, sql`(${rebates.state} = 'going' or not exists (select from refunds f where f.pass_id = ${rebates.passId} and f.state in ('waits', 'failed')))`)).orderBy(rebates.due, rebates.id).limit(1);
  if (r) await t.update(rebates).set({ state: 'going' }).where(eq(rebates.id, r.row.id));
  return r;
});
/** It has gone. What went back of the payment in all is what stands here, unless it has ended meanwhile: then Stripe has said how much. */
const done = (row: Row) => alone(async (t) => {
  await t.update(rebates).set({ state: 'done', trouble: null }).where(eq(rebates.id, row.id));
  await t.execute(sql`update passes set back = least(cents, (select sum(cents)::int from rebates where pass_id = ${row.passId} and state = 'done')) where id = ${row.passId} and refunded_at is null`);
});

/** Twice it cannot go: before we ask we look whether Stripe has it, by its own name, and the same key is the same refund for Stripe. */
async function pay(row: Row, payment: string, { at: only, now = Date.now(), ...o }: With) {
  try {
    const at = await home(row.passId, only);
    const { data } = await at.refunds.list({ payment_intent: payment, limit: 100 });
    if (!data.some((r) => r.metadata?.rebate === row.id && r.status !== 'failed' && r.status !== 'canceled')) {
      const r = await at.refunds.create({ payment_intent: payment, amount: row.cents, metadata: { why: 'price', rebate: row.id, automatic: 'yes' } }, { idempotencyKey: `rebate/${row.id}/${row.tries}` });
      if (r.status === 'failed' || r.status === 'canceled') throw new Stripe.errors.StripeInvalidRequestError({ message: r.failure_reason || r.status, type: 'invalid_request_error' });
    }
  } catch (e) {
    if (!(e instanceof Stripe.errors.StripeInvalidRequestError || e instanceof Stripe.errors.StripePermissionError || e instanceof Stripe.errors.StripeAuthenticationError)) throw e; // nobody knows whether it went through: once more in a minute, as the same one
    const tries = row.tries + 1, failed = tries % TRIES === 0;
    console.warn('[rebates] Stripe:', why(e));
    await (await db()).update(rebates).set({ tries, trouble: why(e), due: new Date(now + AGAIN), state: failed ? 'failed' : 'waits' }).where(eq(rebates.id, row.id));
    if (failed) await count({ 'rebate:failed': 1 }), await call(`rebates/${new Date(now).toISOString().slice(0, 10)}`, 'Επιστροφές διαφοράς απέτυχαν', `Η Stripe αρνήθηκε ${TRIES} φορές να επιστρέψει τη διαφορά της τιμής σε έναν ή περισσότερους παίκτες. Οι παίκτες δεν έχουν πάρει email. Στις τιμές του παιχνιδιού φαίνεται γιατί, και μπορείτε να ξαναδοκιμάσετε.`, { at: only, ...o }, '/admin/money/prices', 'rebate-alarm');
    return;
  }
  await done(row);
  await count({ 'rebate:done': 1 });
}

/** To the address that they gave to Stripe, which is asked for each time and written down nowhere. Only while the pass goes on, for that is what the letter says. */
async function write({ at, send = carry }: With) {
  if (!mails()) return;
  const d = await db(), list = await d.select({ row: rebates, price: prices.cents, back: passes.refundedAt }).from(rebates).innerJoin(prices, eq(prices.id, rebates.priceId)).innerJoin(passes, eq(passes.id, rebates.passId)).where(and(eq(rebates.state, 'done'), isNull(rebates.told)));
  for (const { row, price, back } of list) {
    if (!(await d.update(rebates).set({ told: new Date() }).where(and(eq(rebates.id, row.id), isNull(rebates.told))).returning({ id: rebates.id })).length || back) continue; // with two web servers only one gets here
    try {
      const to = await whose(row.passId, at && [at]).then(({ session: s }) => s.customer_details?.email);
      await count({ [`mail:rebate-${to ? await send(to, `rebate/${row.id}`, letter(row.cents, price)) : 'none'}`]: 1 });
    } catch (e) {
      console.warn('[rebates] letter:', why(e));
      await d.update(rebates).set({ told: null }).where(eq(rebates.id, row.id)); // nothing has gone out: once more in a minute
    }
  }
}

/** Everybody whose time has come: first the money of all of them, then the letters. */
export async function look(o: With = {}) {
  const now = o.now ?? Date.now();
  await late();
  if ((await rows(sql`select 1 from rebates where state in ('waits', 'going') and due <= ${new Date(now).toISOString()}::timestamptz limit 1`)).length) {
    if ((await allowed(o.at)) === false) await call(`rights/${new Date(now).toISOString().slice(0, 10)}`, 'Οι αυτόματες επιστροφές δεν μπορούν να γίνουν', 'Το κλειδί της Stripe δεν έχει δικαίωμα για επιστροφές. Δώστε του δικαίωμα εγγραφής στα Refunds, στη σελίδα API keys της Stripe. Ως τότε κανένας παίκτης δεν παίρνει χρήματα ή email, και τίποτα δεν χάνεται.', o, '/admin/money/prices', 'rebate-rights');
    else for (const seen: string[] = []; ; ) {
      const next = await take(now, seen);
      if (!next) break;
      seen.push(next.row.id);
      await pay(next.row, next.payment!, o).catch((e) => console.warn('[rebates]', why(e)));
    }
  }
  await write(o);
}

/** For as long as the web server runs. */
export function keepUp() {
  let busy = false;
  setInterval(async () => {
    if (busy || !sells()) return;
    busy = true;
    try { if (await maybeDb()) await look(); } catch (e) { console.warn('[rebates]', why(e)); } finally { busy = false; }
  }, 60_000).unref();
}
