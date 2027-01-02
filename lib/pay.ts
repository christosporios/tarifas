// A small sum, and somebody is in the city at once and for some hours, and the passengers listen and answer. The money is Stripe's business: here is only who has paid and until when.
// There is a second pass, dearer and finer (src/game/fine.js): the same for longer, and a better cab for as long as its own hours last. What each costs: lib/passes.ts.
import { and, desc, eq, getTableColumns, gt, inArray, isNull, or, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { passes, rebates, usage } from '../db/schema';
import { FIRST, SIGNS } from '../src/cities/signs.js';
import * as FINE from '../src/game/fine.js';
import { lasts, says } from '../src/game/lasts.js';
import type { Id } from './city';
import { make, read } from './codes';
import { db, rows } from './db';
import { seal, today, type Paid } from './guard';
import { leave } from './left';
import { FINER, HOUR, MOVED, alone, lay, main, own, put, row } from './hours';
import { holds } from './moves';
import { key } from './keys';
import { post, type Bought } from './mail';
import { OURS } from './money';
import { type Asked, DRIVEN, KINDS, OLD, type Pass, reduced, wanted } from './passes';
import { SORT, onSale } from './prices';
import { along } from './saves';
import { GOOD, settled } from './settings';
import { NAME, SITE } from './site';
import { follow } from './strikes';
import { heard, stripe, whose } from './stripes';

const WHAT = 'tarifas-24h'; // the same account at Stripe may sell other things. The name is from when there was one pass, for a day: for how long it is stands beside it
const PASS = 'excellence'; // stands beside it when it is the finer one. A version from before there were two reads only the first, and gives a plain pass

/** How Stripe's page looks: without this it says there the name of whoever has the account, whom nobody knows, and shows no picture. The name is only the one at the top, receipts and terms keep the other. */
const LOOKS: Stripe.Checkout.SessionCreateParams.BrandingSettings = {
  display_name: `${NAME} · ${SITE.replace(/^https?:\/\/(www\.)?/, '')}`, icon: { type: 'url', url: `${SITE}/icons/icon-512.png` },
  background_color: '#fffdf4', button_color: '#1b1a17', border_style: 'rectangular', // as on the page they come from, src/ui/sale.js
};
/** On a page of ours there is no place for the picture, and Stripe refuses all of it because of that one. */
const { icon: _, ...INSIDE } = LOOKS;

/** Without both keys nothing says that one can pay. The second one checks what Stripe tells us by itself: without it whoever closes the page too soon would have paid for nothing. */
export const sells = () => !!(key('STRIPE_SECRET_KEY') && key('STRIPE_WEBHOOK_SECRET'));
/** With Stripe's test keys nobody pays anything. */
export const testing = () => /^[a-z]+_test_/.test(key('STRIPE_SECRET_KEY'));
/** The key with which the browser shows Stripe's form on a page of ours, or nothing. Every player can read it there: so only what is made for that gets out, whatever somebody has pasted, and only if it goes with the other one. */
export const shown = (k = key('STRIPE_PUBLISHABLE_KEY').trim()) => (/^pk_(test|live)_\w+$/.test(k) && k.startsWith('pk_test_') === testing() ? k : '');

let apple = false, asked = 0;
/** Whether Stripe shows Apple Pay in its form on a page of ours, for which our address has to be registered there. Asked once an hour, and nobody waits for it: until then the page does not promise it. */
export function wallet(now = Date.now(), at = stripe) {
  if (shown() && now - asked > HOUR) {
    asked = now;
    void at().paymentMethodDomains.list({ domain_name: new URL(SITE).host, enabled: true }).then(({ data }) => (apple = data.some((d) => d.apple_pay.status === 'active')), (e) => console.warn('[pay] Apple Pay:', (e as Error).message.split('\n')[0]));
  }
  return apple && !!shown();
}

/** How many seconds somebody still has to drive until they get the month for less: 0 from then on, and null once they have had it, or have gone to another device with all that they had (lib/moves.ts): it is once for each. Counted here, by what is written down of their shifts, which is never more than the time that has gone by (beat() in lib/play.ts). */
export async function soon(player: string): Promise<number | null> {
  const [{ secs, had }] = await rows<{ secs: number; had: boolean }>(sql`select (select coalesce(sum(seconds), 0)::int from sessions where player_id = ${player}) as secs,
    exists (select from passes where player_id = ${player} and (${SORT}) = 'deal' and refunded_at is null)
      or exists (select from moves where from_id = ${player} and used_at is not null) as had`);
  return had ? null : Math.max(0, DRIVEN - secs);
}
/** How many players hold a pass that is good now, bought or given, and whether this one does. Each of them gets into a city at once, so they are who its places have to be enough for. */
export async function holding(player?: string): Promise<{ all: number; has: boolean }> {
  const [{ all, has }] = await rows<{ all: number; has: boolean }>(sql`select count(distinct player_id)::int as all, coalesce(bool_or(player_id = ${player ?? null}), false) as has from passes where player_id is not null and ${GOOD}`);
  return { all, has };
}
/** No pass for this player for now: as many hold one as an admin has said there may be (`cap` in lib/settings.ts). Never for somebody who has one and wants more hours: that is nobody new. */
export async function sold(player: string): Promise<boolean> {
  const { cap } = await settled();
  if (!cap) return false;
  const { all, has } = await holding(player);
  return !has && all >= cap;
}
/** What this player gets of what their page asked for, or null. The month for less is for whoever has it coming. What it costs was the price for everybody before, and pages from then ask for that. If a price has gone down since the page was opened, they pay the lower one. */
export async function gets(player: string, asked: Asked, now = Date.now()): Promise<Pass | null> {
  const shop = await onSale(), less = reduced(asked, now, shop);
  return less && (await soon(player)) === 0 ? less : wanted(asked, now, shop);
}

/** Where to pay: url is a page at Stripe, id, secret and key are what its form needs on a page of ours (src/ui/till.js). */
export type Till = { url: string } | { id: string; secret: string; key: string };
/** Makes one for this player. here: on a page of ours, if that can be. city: where they are, and come back to. Stripe is the seller («Sold through Link», Managed Payments): it charges and pays the VAT of every country,
    sends the receipt and answers for refunds, for 3.5% more. So it refuses custom_text and adaptive_pricing, and wants to know what kind of thing this is. */
export async function checkout(player: string, { hours, cents, fine, sort }: Pass, here = false, city: Id = FIRST, at = stripe()): Promise<Till> {
  const metadata = { what: WHAT, hours: String(hours), ...(fine && { pass: PASS }), ...(sort && { sort }) }, long = lasts(hours), page = SITE + SIGNS[city].path, back = `${page}?pay={CHECKOUT_SESSION_ID}`, open = here && shown();
  const what: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    managed_payments: { enabled: true },
    line_items: [{ quantity: 1, price_data: {
      currency: 'eur', unit_amount: cents, tax_behavior: 'inclusive', // the price is the price: left out, the VAT comes on top
      product_data: {
        name: `${fine ? FINE.NAME : 'Ταρίφας'}: ${long} με κουβέντα και χωρίς ουρά`, tax_code: 'txcd_10201003', // a video game, streamed, for a limited time
        description: `Οι πελάτες σάς ακούν και απαντούν, και μπαίνετε αμέσως στην πόλη, όσοι κι αν περιμένουν. Έχει ${says(hours)} πελατών, και μετά οδηγείτε χωρίς κουβέντα.${fine ? ` ${FINE.SOLD}` : ''} Πληρώνετε μία φορά, δεν είναι συνδρομή. Πληρώνοντας ζητάτε να αρχίσουν αμέσως οι ${long}. Όροι: ${SITE.replace(/^https?:\/\//, '')}/oroi`,
      },
    } }],
    client_reference_id: player,
    metadata,
    payment_intent_data: { metadata },
    locale: 'el',
    submit_type: 'pay',
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // half an hour is the least Stripe allows
  };
  const away = { ...what, success_url: back, cancel_url: page }, ours = { ...what, ui_mode: 'embedded_page' as const, redirect_on_completion: 'if_required' as const, return_url: back }; // most cards need no other page: then ours stays where it is
  // what Stripe does not take is left out, one thing after the other: a page that looks like anybody's is better than none, and one at Stripe better than none of ours
  const make = ([way, ...rest]: Stripe.Checkout.SessionCreateParams[]): Promise<Stripe.Checkout.Session> => at.checkout.sessions.create(way).catch((e) => {
    if (!(e instanceof Stripe.errors.StripeInvalidRequestError) || !rest.length) throw e;
    console.warn('[pay] not like this:', e.message.split('\n')[0]);
    return make(rest);
  });
  const { id, url, client_secret: secret } = await make([...(open ? [{ ...ours, branding_settings: INSIDE }, ours] : []), { ...away, branding_settings: LOOKS }, away]);
  return open && secret ? { id, secret, key: open } : { url: url! };
}

/** The address that a buyer has typed into Stripe's form, or nothing if they have not paid there. player: only they may ask. */
export async function typed(id: string, player: string, at?: Pick<Stripe, 'checkout'>) {
  const s = (await whose(id, at && [at as Stripe])).session;
  return s.metadata?.what === WHAT && s.client_reference_id === player && s.payment_status !== 'unpaid' ? s.customer_details?.email || null : null;
}

type Session = Pick<Stripe.Checkout.Session, 'id' | 'payment_status' | 'client_reference_id' | 'metadata' | 'amount_total' | 'payment_intent' | 'customer_details'>;
const name = (o: string | { id: string } | null) => (typeof o === 'string' ? o : o?.id || null);

const BACK = 'refund:'; // and the number of a payment, among the counts by day

/** Somebody has paid: writes it down, once, however often and from however many sides we hear of it. Which pass it was, and for how long, says the session, as we have made it. They can play that many hours more (lib/hours.ts). False if there is nothing to write down (yet).
    The money may have gone back before we heard that it came: then it is only written down. If not, the code goes to them by email as well, and nobody waits for that. */
export async function grant(s: Session) {
  if (s.metadata?.what !== WHAT || s.payment_status === 'unpaid') return false;
  const who = s.client_reference_id, fine = s.metadata.pass === PASS, hours = +(s.metadata.hours || 0) || OLD[fine ? 'fine' : 'plain'], payment = name(s.payment_intent), sort = KINDS.find((k) => k === s.metadata!.sort) ?? null;
  const made = await alone(async (t, now): Promise<Bought | null> => {
    const has = await row(t, who, now), [back] = payment ? await t.select({ n: usage.n }).from(usage).where(eq(usage.key, BACK + payment)) : [];
    const [p] = await t.insert(passes).values({
      id: s.id, code: make(), kind: 'paid', fine, sort, hours, playerId: who, cents: s.amount_total ?? 0, payment, until: new Date(now + (back ? 0 : hours * HOUR)), refundedAt: back ? new Date(now) : null,
    }).onConflictDoNothing({ target: passes.id }).returning(); // the same code twice is an error, and Stripe tells us again
    if (!p || back) return null;
    await lay(t, who, put(has, own(p, hours * HOUR)), now, has);
    const [{ until }] = await t.select({ until: passes.until }).from(passes).where(eq(passes.id, p.id)); // behind what they had
    return { id: p.id, code: p.code!, fine, hours, until: until! };
  });
  if (made) void post(s.customer_details?.email, made);
  return true;
}
/** The money went back, or the bank took it back. Also when it was only some of it: who changes their mind gets the hours that are left, and those are over (app/(text)/oroi). cents: how much of it so far, for the money pages (lib/money.ts). Left out: all.
    Not when it was only the difference to a lower price that we have sent ourselves (lib/rebates.ts): then the pass goes on. */
export async function revoke(payment: string, cents?: number) {
  await alone(async (t, now) => {
    const [p] = await t.select().from(passes).where(eq(passes.payment, payment));
    if (!p) return void (await t.insert(usage).values({ day: today as never, key: BACK + payment, n: 1 }).onConflictDoNothing()); // it may still come, or it was for something else
    if (cents !== undefined && !p.refundedAt) {
      const [{ ours }] = await t.select({ ours: sql<number>`coalesce(sum(${rebates.cents}), 0)::int` }).from(rebates).where(and(eq(rebates.passId, p.id), inArray(rebates.state, ['going', 'done'])));
      if (cents <= ours) return;
    }
    const back = Math.min(p.cents, Math.max(p.back ?? 0, cents ?? p.cents)); // more may go back later
    if (p.refundedAt) return void (back !== p.back && (await t.update(passes).set({ back }).where(eq(passes.id, p.id))));
    const has = await row(t, p.playerId, now);
    await t.update(passes).set({ refundedAt: new Date(now), back }).where(eq(passes.id, p.id));
    await lay(t, p.playerId, has.filter((o) => o.id !== p.id), now);
  });
}

export const OFTEN = 3; // times a day that one pass goes to another browser by its code: enough for a phone and a computer, and too few for a pass that is shared (the coordinator's number of 27 Dec 2026, after the owner had asked whether one could buy a code and give it to others)
/** Somebody comes back from Stripe, or types in a code: from now on the pass is in this browser and nowhere else. The code that the menu shows brings everything they have there, any other only its own hours. What was bought for the cab comes along with either (along() in lib/saves.ts).
    ok: it is theirs. wait: Stripe does not have the money yet. over: it was good once. taken: a prize, and somebody else was first. often: it has been in too many browsers today. */
export async function claim(what: string, player: string): Promise<'ok' | 'wait' | 'over' | 'taken' | 'often' | 'unknown'> {
  const id = /^cs_[a-z]+_\w{10,250}$/.test(what) ? what : null, code = id ? null : read(what);
  if (!id && !code) return 'unknown';
  const which = id ? eq(passes.id, id) : or(eq(passes.code, code!), eq(passes.mine, code!));
  if (!(await (await db()).select({ id: passes.id }).from(passes).where(which)).length) {
    if (!id || !sells()) return 'unknown'; // before anybody else has to wait for it, below
    const s = await whose(id).then((o) => o.session, (e) => {
      if (e instanceof Stripe.errors.StripeInvalidRequestError) return null; // there is no such payment
      throw e;
    });
    if (s?.metadata?.what !== WHAT) return 'unknown';
    if (!(await grant(s))) return 'wait';
  }
  const { banned, quiet } = await settled();
  return alone(async (t, now) => {
    const [p] = await t.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(which);
    if (!p) return 'unknown';
    if (p.refundedAt || (p.until && +p.until <= now)) return 'over';
    if (p.until && p.playerId === player) return 'ok';
    if (p.until && (banned[p.playerId!] || 0) > now) return 'over'; // whoever has it is kept out, and this may well be them in another browser
    if (p.kind === 'prize' && p.code === code) { // many have seen it: whoever came second would throw the first out of the cab
      if (p.until) return 'taken';
      await t.update(passes).set({ mine: make() }).where(eq(passes.id, p.id)); // and the first can still take it to another device
    }
    // the first who types it in is not counted, nor whoever comes back from Stripe in another browser than they went there with
    if (p.until && p.playerId && (code || now - +p.createdAt > HOUR) && !(await rows(sql`insert into usage (day, key, n) values (${today}, ${MOVED + p.id}, 1) on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${OFTEN}::int returning n`, t)).length) return 'often';
    const has = await row(t, player, now), theirs = p.until ? await row(t, p.playerId, now) : [], it = theirs.find((o) => o.id === p.id);
    // the hours of a code that was given begin with the first who types it in. One without a player is from somebody who had everything about them deleted, before those stayed together
    const come = !it ? [own(p, p.until ? +p.until - now : p.hours * HOUR)] : main(theirs) === it ? theirs : [it];
    if (p.until && p.playerId) await follow(come.map((o) => o.id), p.playerId, quiet[p.playerId] || 0, t); // who was off the air there is so here
    if (p.until && p.playerId && p.playerId !== player && (await holds(p.playerId, t))) await leave(come.map((o) => o.id), p.playerId, t);
    await lay(t, p.playerId, theirs.filter((o) => !come.includes(o)), now);
    await lay(t, player, come.reduce(put, has), now, has);
    if (p.until && p.playerId) await along(t, p, p.playerId);
    return 'ok';
  });
}

/** What a code has brought, for the page that says so. fine: the finer one, by its name and what comes with it. skip: only past the queue. hours: how long it is good for, if none of that is over. from: when it begins, if something else comes before it. things: what it brings for the cab. */
export type Got = { until: number; hours?: number; from?: number; things?: string[]; skip?: true; fine?: { name: string; brief: string } };
/** The same, right after claim() has said that it is theirs. had: they had something before. If not, all that came with the code is told as one. */
export async function brought(what: string, player: string, had: boolean, now = Date.now()): Promise<Got | null> {
  const code = read(what), all = code ? await alone((t, at) => row(t, player, at)) : [];
  if (!code || !all.length) return null;
  const [p] = await (await db()).select({ id: passes.id, hours: passes.hours, things: passes.things }).from(passes).where(or(eq(passes.code, code), eq(passes.mine, code)));
  const it = (had || all.length === 1) && all.find((o) => o.id === p?.id), best = it || all.findLast((o) => o.fine) || all.findLast((o) => !o.skip) || all.at(-1)!, from = best.until - best.left;
  return {
    until: best.until, ...(it && Math.abs(it.left - p.hours * HOUR) < 60e3 && { hours: p.hours }), ...(it && from > now + 60e3 && { from }),
    ...(p?.things && { things: p.things }), ...(best.skip && { skip: true as const }), ...(best.fine && { fine: { name: FINE.NAME, brief: FINE.BRIEF } }),
  };
}

/** Something Stripe tells us by itself. text: exactly as it came, or the signature does not fit. */
export async function hear(text: string, signature: string) {
  const e = heard(text, signature);
  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') return void (await grant(e.data.object));
  if (e.type !== 'charge.refunded' && e.type !== 'charge.dispute.created') return;
  if (e.type === 'charge.dispute.created' && e.data.object.status.startsWith('warning_')) return; // their bank only asks, and we still have the money
  const payment = name(e.data.object.payment_intent);
  if (payment) await revoke(payment, e.type === 'charge.refunded' ? e.data.object.amount_refunded : undefined);
}

/** Tells the city who has paid. It sees to it that one pass is not in two cabs. Then until when the others see a finer cab, and last whether money was paid for any of it, or it was all given to them: a city from before does not read that far. */
export const seat = (player: string, p: Paid) => seal(`${p.until} ${p.id} ${p.fine || 0} ${p.at} ${p.free ? 0 : 1}`, `paid ${player} `);

/** And who goes in front of those who wait, as the friend of somebody (lib/friends.ts). Good for a day: from their first shift on they get no other one. */
export const place = (player: string, now = Date.now()) => seal(String(now + 24 * HOUR), `first ${player} `);

export type Sale = { id: string; fine: boolean; at: Date; until: Date; cents: number; refunded: boolean };
const BOUGHT = eq(passes.kind, 'paid');
/** For get_city (lib/mcp.ts): the last ones, and how much in the last 30 days, without what went back. */
export async function sales() {
  const d = await db();
  const [[sum], last] = await Promise.all([
    d.select({ n: sql<number>`count(*) filter (where refunded_at is null)::int`, cents: sql<number>`coalesce(sum(${OURS}), 0)::int` }).from(passes).where(and(BOUGHT, gt(passes.createdAt, sql`now() - interval '30 days'`))),
    d.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(BOUGHT).orderBy(desc(passes.createdAt)).limit(20),
  ]);
  return { ...sum, last: last.map((p): Sale => ({ id: p.id, fine: p.fine, at: p.createdAt, until: p.until!, cents: p.cents, refunded: !!p.refundedAt })) };
}
