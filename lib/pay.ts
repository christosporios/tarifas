// A small sum, and somebody is in the city at once and for some hours, and the passengers listen and answer. The money is Stripe's business: here is only who has paid and until when.
// There is a second pass, dearer and finer (src/game/fine.js): the same with a better cab, for as long as its own hours last. And whoever has one of them can buy answers on top, a pack, for when those of the pass run out. What each costs: lib/passes.ts.
import { and, desc, eq, getTableColumns, gt, isNull, or, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { passes, usage } from '../db/schema';
import * as FINE from '../src/game/fine.js';
import { lasts } from '../src/game/lasts.js';
import { make, read } from './codes';
import { db, rows } from './db';
import { seal, today, type Paid } from './guard';
import { BOUGHT, FINER, HOUR, PACK, type Tx, alone, lay, main, own, put, row } from './hours';
import { key } from './keys';
import { post, type Bought } from './mail';
import { DEAL, DRIVEN, OLD, type Pack, type Pass } from './passes';
import { settled } from './settings';
import { NAME, SITE } from './site';

const WHAT = 'tarifas-24h'; // the same account at Stripe may sell other things. The name is from when there was one pass, for a day: for how long it is stands beside it
const PASS = 'excellence'; // stands beside it when it is the finer one. A version from before there were two reads only the first, and gives a plain pass
const TOP = 'answers'; // stands there when it is a pack. A version from before there were any gives a pass for a day, which is better than nothing

/** How Stripe's page looks: without this it says there the name of whoever has the account, whom nobody knows, and shows no picture. The name is only the one at the top, receipts and terms keep the other. */
const LOOKS: Stripe.Checkout.SessionCreateParams.BrandingSettings = {
  display_name: `${NAME} · ${SITE.replace(/^https?:\/\/(www\.)?/, '')}`, icon: { type: 'url', url: `${SITE}/icons/icon-512.png` },
  background_color: '#fffdf4', button_color: '#1b1a17', border_style: 'rectangular', // as on the page they come from, src/ui/sale.js
};
/** On a page of ours there is no place for the picture, and Stripe refuses all of it because of that one. */
const { icon: _, ...INSIDE } = LOOKS;

const stripe = () => new Stripe(key('STRIPE_SECRET_KEY'), { timeout: 10_000, maxNetworkRetries: 1 });
/** Without both keys nothing says that one can pay. The second one checks what Stripe tells us by itself: without it whoever closes the page too soon would have paid for nothing. */
export const sells = () => !!(key('STRIPE_SECRET_KEY') && key('STRIPE_WEBHOOK_SECRET'));
/** With Stripe's test keys nobody pays anything. */
export const testing = () => /^[a-z]+_test_/.test(key('STRIPE_SECRET_KEY'));
/** The key with which the browser shows Stripe's form on a page of ours, or nothing. Every player can read it there: so only what is made for that gets out, whatever somebody has pasted, and only if it goes with the other one. */
export const shown = (k = key('STRIPE_PUBLISHABLE_KEY').trim()) => (/^pk_(test|live)_\w+$/.test(k) && k.startsWith('pk_test_') === testing() ? k : '');

/** How many seconds somebody still has to drive until they get the longer pass for less: 0 from then on, and null once they have had it. Counted here, by what is written down of their shifts, which is never more than the time that has gone by (beat() in lib/play.ts). */
export async function soon(player: string): Promise<number | null> {
  const [{ secs, had }] = await rows<{ secs: number; had: boolean }>(sql`select (select coalesce(sum(seconds), 0)::int from sessions where player_id = ${player}) as secs,
    exists (select from passes where player_id = ${player} and kind = 'paid' and hours = ${DEAL.hours} and cents = ${DEAL.cents} and refunded_at is null) as had`);
  return had ? null : Math.max(0, DRIVEN - secs);
}

/** Where to pay: url is a page at Stripe, id, secret and key are what its form needs on a page of ours (src/ui/till.js). */
export type Till = { url: string } | { id: string; secret: string; key: string };
/** What Stripe says that somebody buys, on its page and on the receipt. The word for the first moment is there because whoever changes their mind gets back what they have not used (app/(text)/oroi). */
function sold(what: Pass | Pack) {
  const terms = `Όροι: ${SITE.replace(/^https?:\/\//, '')}/oroi`;
  if (!('hours' in what)) return { name: `Ταρίφας: ${what.answers} απαντήσεις ακόμη`, description: `Για όποιον έχει πάσο. Οι πελάτες σάς ακούν και σας απαντούν ${what.answers} φορές ακόμη. Δεν λήγουν. Πληρώνοντας ζητάτε να τις έχετε αμέσως. ${terms}` };
  const { hours, answers, fine } = what, long = lasts(hours);
  return {
    name: `${fine ? FINE.NAME : 'Ταρίφας'}: ${answers ? `${long} χωρίς ουρά, με ${answers} απαντήσεις` : `${long} με κουβέντα και χωρίς ουρά`}`,
    description: `Οι πελάτες σάς ακούν και απαντούν${answers ? `, ως ${answers} φορές` : ''}, και μπαίνετε αμέσως στην πόλη, όσοι κι αν περιμένουν.${fine ? ` ${FINE.SOLD}` : ''} Πληρώνοντας ζητάτε να αρχίσουν αμέσως οι ${long}. ${terms}`,
  };
}
/** Makes one for this player. here: on a page of ours, if that can be. Stripe is the seller («Sold through Link», Managed Payments): it charges and pays the VAT of every country,
    sends the receipt and answers for refunds, for 3.5% more. So it refuses custom_text and adaptive_pricing, and wants to know what kind of thing this is. */
export async function checkout(player: string, it: Pass | Pack, here = false, at = stripe()): Promise<Till> {
  const metadata = { what: WHAT, ...('hours' in it ? { hours: String(it.hours), ...(it.fine && { pass: PASS }) } : { pass: TOP }), ...(it.answers && { answers: String(it.answers) }) }, back = `${SITE}/?pay={CHECKOUT_SESSION_ID}`, open = here && shown();
  const what: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    managed_payments: { enabled: true },
    line_items: [{ quantity: 1, price_data: {
      currency: 'eur', unit_amount: it.cents, tax_behavior: 'inclusive', // the price is the price: left out, the VAT comes on top
      product_data: { ...sold(it), tax_code: 'txcd_10201003' }, // a video game, streamed, for a limited time
    } }],
    client_reference_id: player,
    metadata,
    payment_intent_data: { metadata },
    locale: 'el',
    submit_type: 'pay',
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // half an hour is the least Stripe allows
  };
  const away = { ...what, success_url: back, cancel_url: SITE }, ours = { ...what, ui_mode: 'embedded_page' as const, redirect_on_completion: 'if_required' as const, return_url: back }; // most cards need no other page: then ours stays where it is
  // what Stripe does not take is left out, one thing after the other: a page that looks like anybody's is better than none, and one at Stripe better than none of ours
  const make = ([way, ...rest]: Stripe.Checkout.SessionCreateParams[]): Promise<Stripe.Checkout.Session> => at.checkout.sessions.create(way).catch((e) => {
    if (!(e instanceof Stripe.errors.StripeInvalidRequestError) || !rest.length) throw e;
    console.warn('[pay] not like this:', e.message.split('\n')[0]);
    return make(rest);
  });
  const { id, url, client_secret: secret } = await make([...(open ? [{ ...ours, branding_settings: INSIDE }, ours] : []), { ...away, branding_settings: LOOKS }, away]);
  return open && secret ? { id, secret, key: open } : { url: url! };
}

type Session = Pick<Stripe.Checkout.Session, 'id' | 'payment_status' | 'client_reference_id' | 'metadata' | 'amount_total' | 'payment_intent' | 'customer_details'>;
const name = (o: string | { id: string } | null) => (typeof o === 'string' ? o : o?.id || null);

const BACK = 'refund:'; // and the number of a payment, among the counts by day

/** Somebody has paid: writes it down, once, however often and from however many sides we hear of it. Which pass it was, for how long and with how many answers, says the session, as we have made it. They can play that many hours more (lib/hours.ts), or have a pack on top. False if there is nothing to write down (yet).
    The money may have gone back before we heard that it came: then it is only written down. If not, the code goes to them by email as well, and nobody waits for that. */
export async function grant(s: Session) {
  if (s.metadata?.what !== WHAT || s.payment_status === 'unpaid') return false;
  const who = s.client_reference_id, fine = s.metadata.pass === PASS, hours = +(s.metadata.hours || 0) || OLD[fine ? 'fine' : 'plain'], answers = +(s.metadata.answers || 0) || null, payment = name(s.payment_intent), pack = s.metadata.pass === TOP;
  const made = await alone(async (t, now): Promise<Bought | null> => {
    const has = await row(t, who, now), [back] = payment ? await t.select({ n: usage.n }).from(usage).where(eq(usage.key, BACK + payment)) : [];
    const [p] = await t.insert(passes).values({
      id: s.id, playerId: who, cents: s.amount_total ?? 0, payment, answers, refundedAt: back ? new Date(now) : null,
      ...(pack ? { kind: 'pack', hours: 0 } : { code: make(), kind: 'paid', fine, hours, until: new Date(now + (back ? 0 : hours * HOUR)) }),
    }).onConflictDoNothing({ target: passes.id }).returning(); // the same code twice is an error, and Stripe tells us again
    if (!p || back || pack) return null;
    await lay(t, who, put(has, own(p, hours * HOUR)), now, has);
    const [{ until }] = await t.select({ until: passes.until }).from(passes).where(eq(passes.id, p.id)); // behind what they had
    return { id: p.id, code: p.code!, fine, hours, answers, until: until! };
  });
  if (made) void post(s.customer_details?.email, made);
  return true;
}
/** The money went back, or the bank took it back. Also when it was only some of it: who changes their mind gets back what they have not used, and that is over (app/(text)/oroi). */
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

/** Somebody comes back from Stripe, or types in a code: from now on the pass is in this browser and nowhere else. The code that the menu shows brings everything they have there, any other only its own hours and answers. A payment for answers on top is in the browser that has them, and brings everything as well: alone they are good for nothing.
    ok: it is theirs. wait: Stripe does not have the money yet. over: it was good once. answers: the same, and what was bought on top of it is theirs now. taken: a prize, and somebody else was first. */
export async function claim(what: string, player: string): Promise<'ok' | 'wait' | 'over' | 'answers' | 'taken' | 'unknown'> {
  const id = /^cs_[a-z]+_\w{10,250}$/.test(what) ? what : null, code = id ? null : read(what);
  if (!id && !code) return 'unknown';
  const which = id ? eq(passes.id, id) : or(eq(passes.code, code!), eq(passes.mine, code!));
  if (!(await (await db()).select({ id: passes.id }).from(passes).where(which)).length) {
    if (!id || !sells()) return 'unknown'; // before anybody else has to wait for it, below
    const s = await stripe().checkout.sessions.retrieve(id).catch((e) => {
      if (e instanceof Stripe.errors.StripeInvalidRequestError) return null; // there is no such payment
      throw e;
    });
    if (s?.metadata?.what !== WHAT) return 'unknown';
    if (!(await grant(s))) return 'wait';
  }
  const { banned } = await settled();
  return alone(async (t, now) => {
    const [p] = await t.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(which);
    if (!p) return 'unknown';
    const mine = p.playerId === player, gone = !!p.until && +p.until <= now;
    if (p.refundedAt || (gone && mine)) return 'over';
    if (mine) return 'ok';
    if (p.playerId && (banned[p.playerId] || 0) > now) return 'over'; // whoever has it is kept out, and this may well be them in another browser
    const has = await row(t, player, now), theirs = p.playerId ? await row(t, p.playerId, now) : [];
    if (gone) return !theirs.length && p.kind === 'paid' && (await along(t, p.playerId, player)) ? 'answers' : 'over'; // whoever has another pass there has a newer code
    if (p.kind === 'pack') {
      if (now - +p.createdAt > 24 * HOUR) return 'over'; // it is for the way back from Stripe. An app keeps it in the address for good, and would take everything back whenever it is opened again
      await lay(t, player, theirs.reduce(put, has), now, has);
      await along(t, p.playerId, player);
      return 'ok';
    }
    if (p.kind === 'prize' && p.code === code) { // many have seen it: whoever came second would throw the first out of the cab
      if (p.until) return 'taken';
      await t.update(passes).set({ mine: make() }).where(eq(passes.id, p.id)); // and the first can still take it to another device
    }
    const it = theirs.find((o) => o.id === p.id);
    // the hours of a code that was given begin with the first who types it in. One without a player is from somebody who had everything about them deleted, before those stayed together
    const all = !!it && main(theirs) === it, come = !it ? [own(p, p.until ? +p.until - now : p.hours * HOUR)] : all ? theirs : [it];
    await lay(t, p.playerId, theirs.filter((o) => !come.includes(o)), now);
    await lay(t, player, come.reduce(put, has), now, has);
    if (all) await along(t, p.playerId, player);
    return 'ok';
  });
}
/** What somebody has bought on top goes where their last pass goes. Whether there was any. */
const along = async (t: Tx, from: string | null, to: string) => !!from && (await t.update(passes).set({ playerId: to }).where(and(eq(passes.playerId, from), PACK, isNull(passes.refundedAt))).returning({ id: passes.id })).length > 0;

/** Something Stripe tells us by itself. text: exactly as it came, or the signature does not fit. */
export async function hear(text: string, signature: string) {
  const e = stripe().webhooks.constructEvent(text, signature, key('STRIPE_WEBHOOK_SECRET'));
  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') return void (await grant(e.data.object));
  if (e.type !== 'charge.refunded' && e.type !== 'charge.dispute.created') return;
  if (e.type === 'charge.dispute.created' && e.data.object.status.startsWith('warning_')) return; // their bank only asks, and we still have the money
  const payment = name(e.data.object.payment_intent);
  if (payment) await revoke(payment);
}

/** Tells the city who has paid. It sees to it that one pass is not in two cabs. Last, until when the others see a finer cab: a city from before there was one does not read that far. */
export const seat = (player: string, p: Paid) => seal(`${p.until} ${p.id} ${p.fine || 0} ${p.at}`, `paid ${player} `);

/** until: null for answers on top. */
export type Sale = { id: string; fine: boolean; answers: number | null; at: Date; until: Date | null; cents: number; refunded: boolean };
/** For get_city (lib/mcp.ts): the last ones, and how much in the last 30 days, without what went back. */
export async function sales() {
  const d = await db();
  const [[sum], last] = await Promise.all([
    d.select({ n: sql<number>`count(*)::int`, cents: sql<number>`coalesce(sum(cents), 0)::int` }).from(passes).where(and(BOUGHT, isNull(passes.refundedAt), gt(passes.createdAt, sql`now() - interval '30 days'`))),
    d.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(BOUGHT).orderBy(desc(passes.createdAt)).limit(20),
  ]);
  return { ...sum, last: last.map((p): Sale => ({ id: p.id, fine: p.fine, answers: p.answers, at: p.createdAt, until: p.until, cents: p.cents, refunded: !!p.refundedAt })) };
}
