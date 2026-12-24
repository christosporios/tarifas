// A small sum, and somebody is in the city at once and for some hours, and the passengers listen and answer. The money is Stripe's business: here is only who has paid and until when.
// There is a second pass, dearer and finer (src/game/fine.js): the same for longer, and a better cab for as long as its own hours last. What each costs: lib/passes.ts.
import { and, desc, eq, getTableColumns, gt, isNull, or, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { passes, usage } from '../db/schema';
import * as FINE from '../src/game/fine.js';
import { lasts } from '../src/game/lasts.js';
import { make, read } from './codes';
import { db } from './db';
import { seal, today, type Paid } from './guard';
import { FINER, HOUR, alone, lay, main, own, put, row } from './hours';
import { key } from './keys';
import { OLD, type Pass } from './passes';
import { SITE } from './site';

const WHAT = 'tarifas-24h'; // the same account at Stripe may sell other things. The name is from when there was one pass, for a day: for how long it is stands beside it
const PASS = 'excellence'; // stands beside it when it is the finer one. A version from before there were two reads only the first, and gives a plain pass

const stripe = () => new Stripe(key('STRIPE_SECRET_KEY'), { timeout: 10_000, maxNetworkRetries: 1 });
/** Without both keys nothing says that one can pay. The second one checks what Stripe tells us by itself: without it whoever closes the page too soon would have paid for nothing. */
export const sells = () => !!(key('STRIPE_SECRET_KEY') && key('STRIPE_WEBHOOK_SECRET'));
/** With Stripe's test keys nobody pays anything. */
export const testing = () => /^[a-z]+_test_/.test(key('STRIPE_SECRET_KEY'));

/** A page at Stripe where this player can pay. Stripe is the seller («Sold through Link», Managed Payments): it charges and pays the VAT of every country,
    sends the receipt and answers for refunds, for 3.5% more. So it refuses custom_text and adaptive_pricing, and wants to know what kind of thing this is. */
export async function checkout(player: string, { hours, cents, fine }: Pass, at = stripe()) {
  const metadata = { what: WHAT, hours: String(hours), ...(fine && { pass: PASS }) }, long = lasts(hours);
  const s = await at.checkout.sessions.create({
    mode: 'payment',
    managed_payments: { enabled: true },
    line_items: [{ quantity: 1, price_data: {
      currency: 'eur', unit_amount: cents, tax_behavior: 'inclusive', // the price is the price: left out, the VAT comes on top
      product_data: {
        name: `${fine ? FINE.NAME : 'Ταρίφας'}: ${long} με κουβέντα και χωρίς ουρά`, tax_code: 'txcd_10201003', // a video game, streamed, for a limited time
        description: `Οι πελάτες σάς ακούν και απαντούν, και μπαίνετε αμέσως στην πόλη, όσοι κι αν περιμένουν.${fine ? ` ${FINE.SOLD}` : ''} Πληρώνοντας ζητάτε να αρχίσουν αμέσως οι ${long}. Όροι: ${SITE.replace(/^https?:\/\//, '')}/oroi`,
      },
    } }],
    client_reference_id: player,
    metadata,
    payment_intent_data: { metadata },
    success_url: `${SITE}/?pay={CHECKOUT_SESSION_ID}`,
    cancel_url: SITE,
    locale: 'el',
    submit_type: 'pay',
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // half an hour is the least Stripe allows
  });
  return s.url!;
}

type Session = Pick<Stripe.Checkout.Session, 'id' | 'payment_status' | 'client_reference_id' | 'metadata' | 'amount_total' | 'payment_intent'>;
const name = (o: string | { id: string } | null) => (typeof o === 'string' ? o : o?.id || null);

const BACK = 'refund:'; // and the number of a payment, among the counts by day

/** Somebody has paid: writes it down, once, however often and from however many sides we hear of it. Which pass it was, and for how long, says the session, as we have made it. They can play that many hours more (lib/hours.ts). False if there is nothing to write down (yet).
    The money may have gone back before we heard that it came: then it is only written down. */
export async function grant(s: Session) {
  if (s.metadata?.what !== WHAT || s.payment_status === 'unpaid') return false;
  const who = s.client_reference_id, fine = s.metadata.pass === PASS, hours = +(s.metadata.hours || 0) || OLD[fine ? 'fine' : 'plain'], payment = name(s.payment_intent);
  await alone(async (t, now) => {
    const has = await row(t, who, now), [back] = payment ? await t.select({ n: usage.n }).from(usage).where(eq(usage.key, BACK + payment)) : [];
    const [p] = await t.insert(passes).values({
      id: s.id, code: make(), kind: 'paid', fine, hours, playerId: who, cents: s.amount_total ?? 0, payment, until: new Date(now + (back ? 0 : hours * HOUR)), refundedAt: back ? new Date(now) : null,
    }).onConflictDoNothing({ target: passes.id }).returning(); // the same code twice is an error, and Stripe tells us again
    if (p && !back) await lay(t, who, put(has, own(p, hours * HOUR)), now, has);
  });
  return true;
}
/** The money went back, or the bank took it back. Also when it was only some of it: who changes their mind gets the hours that are left, and those are over (app/(text)/oroi). */
export async function revoke(payment: string) {
  await alone(async (t, now) => {
    const [p] = await t.select().from(passes).where(eq(passes.payment, payment));
    if (!p) return void (await t.insert(usage).values({ day: today as never, key: BACK + payment, n: 1 }).onConflictDoNothing()); // it may still come, or it was for something else
    if (p.refundedAt) return;
    const has = await row(t, p.playerId, now);
    await t.update(passes).set({ refundedAt: new Date(now) }).where(eq(passes.id, p.id));
    await lay(t, p.playerId, has.filter((o) => o.id !== p.id), now);
  });
}

/** Somebody comes back from Stripe, or types in a code: from now on the pass is in this browser and nowhere else. The code that the menu shows brings everything they have there, any other only its own hours.
    ok: it is theirs. wait: Stripe does not have the money yet. over: it was good once. taken: a prize, and somebody else was first. */
export async function claim(what: string, player: string): Promise<'ok' | 'wait' | 'over' | 'taken' | 'unknown'> {
  const id = /^cs_[a-z]+_\w{10,250}$/.test(what) ? what : null, code = id ? null : read(what);
  if (!id && !code) return 'unknown';
  const which = id ? eq(passes.id, id) : or(eq(passes.code, code!), eq(passes.mine, code!));
  if (id && !(await (await db()).select({ id: passes.id }).from(passes).where(which)).length) {
    if (!sells()) return 'unknown';
    const s = await stripe().checkout.sessions.retrieve(id).catch((e) => {
      if (e instanceof Stripe.errors.StripeInvalidRequestError) return null; // there is no such payment
      throw e;
    });
    if (s?.metadata?.what !== WHAT) return 'unknown';
    if (!(await grant(s))) return 'wait';
  }
  return alone(async (t, now) => {
    const [p] = await t.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(which);
    if (!p) return 'unknown';
    if (p.refundedAt || (p.until && +p.until <= now)) return 'over';
    if (p.until && p.playerId === player) return 'ok';
    if (p.kind === 'prize' && p.code === code) { // many have seen it: whoever came second would throw the first out of the cab
      if (p.until) return 'taken';
      await t.update(passes).set({ mine: make() }).where(eq(passes.id, p.id)); // and the first can still take it to another device
    }
    const has = await row(t, player, now), theirs = p.until ? await row(t, p.playerId, now) : [], it = theirs.find((o) => o.id === p.id);
    // the hours of a code that was given begin with the first who types it in. One without a player is from somebody who had everything about them deleted, before those stayed together
    const come = !it ? [own(p, p.until ? +p.until - now : p.hours * HOUR)] : main(theirs) === it ? theirs : [it];
    await lay(t, p.playerId, theirs.filter((o) => !come.includes(o)), now);
    await lay(t, player, come.reduce(put, has), now, has);
    return 'ok';
  });
}

/** Something Stripe tells us by itself. text: exactly as it came, or the signature does not fit. */
export async function hear(text: string, signature: string) {
  const e = stripe().webhooks.constructEvent(text, signature, key('STRIPE_WEBHOOK_SECRET'));
  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') return void (await grant(e.data.object));
  if (e.type !== 'charge.refunded' && e.type !== 'charge.dispute.created') return;
  const payment = name(e.data.object.payment_intent);
  if (payment) await revoke(payment);
}

/** Tells the city who has paid. It sees to it that one pass is not in two cabs. Last, until when the others see a finer cab: a city from before there was one does not read that far. */
export const seat = (player: string, p: Paid) => seal(`${p.until} ${p.id} ${p.fine || 0} ${p.at}`, `paid ${player} `);

export type Sale = { id: string; fine: boolean; at: Date; until: Date; cents: number; refunded: boolean };
const BOUGHT = eq(passes.kind, 'paid');
/** For /admin: the last ones, and how much in the last 30 days, without what went back. */
export async function sales() {
  const d = await db();
  const [[sum], last] = await Promise.all([
    d.select({ n: sql<number>`count(*)::int`, cents: sql<number>`coalesce(sum(cents), 0)::int` }).from(passes).where(and(BOUGHT, isNull(passes.refundedAt), gt(passes.createdAt, sql`now() - interval '30 days'`))),
    d.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(BOUGHT).orderBy(desc(passes.createdAt)).limit(20),
  ]);
  return { ...sum, last: last.map((p): Sale => ({ id: p.id, fine: p.fine, at: p.createdAt, until: p.until!, cents: p.cents, refunded: !!p.refundedAt })) };
}
