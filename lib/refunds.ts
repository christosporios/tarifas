// The letter and the money for whoever has paid and is off the wireless or kept out for long (lib/owed.ts writes down who). The web server looks once a minute.
// First they get a letter, some minutes after they were cut off, with how much comes back and when. A day after they were cut off the money goes, and the pass ends with it. If an admin takes back what they were cut off for before that, the pass goes on, and a second letter says so.
import { and, desc, eq, isNull, lte, sql } from 'drizzle-orm';
import Stripe from 'stripe';
import { passes, refunds } from '../db/schema';
import { db, maybeDb, rows } from './db';
import { count, enough } from './guard';
import { HOUR } from './hours';
import { type Letter, button, carry, mails, para, sheet } from './letters';
import { revoke, sells } from './pay';
import { settled } from './settings';
import { SITE } from './site';
import { stripes, whose } from './stripes';
import { sheltered } from './terms';
import { why } from './why';

const CALM = 5 * 60_000; // before the first letter: whoever has pressed the wrong button takes it back by then, and nobody is frightened
const AGAIN = HOUR, TRIES = 5; // when Stripe refuses
type Row = typeof refunds.$inferSelect;
type Its = { row: Row; cents: number; had: number; payment: string | null; player: string | null; back: Date | null };

const greek = (o: Intl.DateTimeFormatOptions, t: Date) => t.toLocaleString('el', { timeZone: 'Europe/Athens', ...o });
const euros = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
/** What we write to them: at first, and if it is taken back after that. price: what they had paid, without what they have back already because the price went down. */
export function letter(what: 'comes' | 'stays', { why, due, cents }: Pick<Row, 'why' | 'due' | 'cents'>, price: number): Letter {
  const out = why === 'banned', all = cents >= price, when = `${greek({ day: 'numeric', month: 'long' }, due)}, ${greek({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, due)}`;
  const [subject, ...lines] = what === 'stays' ? [
    'Το πάσο σας συνεχίζει κανονικά',
    out ? 'Μπαίνετε ξανά στην πόλη.' : 'Μιλάτε ξανά στον ασύρματο.', 'Το πάσο σας ισχύει όπως πριν, γι’ αυτό δεν γίνεται η επιστροφή χρημάτων που σας είχαμε γράψει.',
  ] : [
    `Σας επιστρέφουμε ${euros(cents)}`,
    out ? 'Αποκλειστήκατε από την πόλη, επειδή παραβιάστηκαν οι κανόνες του παιχνιδιού.' : 'Ο ασύρματος έκλεισε για εσάς για αρκετό καιρό, με βάση τους κανόνες του.',
    `Επειδή έχετε πληρώσει πάσο, σας επιστρέφουμε ${euros(cents)}${all ? ', όλο το ποσό' : ` από τα ${euros(price)}, για τον χρόνο που απομένει`}. Δεν χρειάζεται να κάνετε τίποτα.`,
    `Η επιστροφή γίνεται στις ${when} (ώρα Ελλάδας), στην κάρτα ή στον τρόπο που πληρώσατε, και τότε τελειώνει το πάσο. Στον λογαριασμό σας φαίνεται συνήθως σε 5 με 10 εργάσιμες μέρες.`,
    `Αν νομίζετε ότι έγινε λάθος${out ? '' : ', ή αν θέλετε να κρατήσετε το πάσο αντί για τα χρήματα'}, απαντήστε σε αυτό το email πριν από τότε.`,
  ];
  return { subject, text: ['Ταρίφας', ...lines].join('\n\n') + '\n', html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${subject}</strong>`, lines.map((l) => para(l)).join('\n')) };
}

type At = { checkout: { sessions: Pick<Stripe['checkout']['sessions'], 'retrieve'> }; refunds: Pick<Stripe['refunds'], 'create' | 'list'> };
export type With = { at?: At; send?: typeof carry; now?: number };

const NONE = 'pi_there_is_no_such_payment', TOLD = 3; // letters in a day to whoever runs the game
/** The account that this pass was paid in: money goes back only from there. */
export const home = async (passId: string, at?: At): Promise<At> => at ?? (await whose(passId)).at;
let known = { is: null as boolean | null, till: 0 };
/** Whether our keys may give money back, each in its own account: a key at Stripe can have fewer rights than all. No money moves: it asks for the refund of a payment that does not exist, and Stripe says that it cannot find it, or that we may not ask. null: nobody knows, because Stripe does not answer or nothing is sold. */
export async function allowed(at?: At): Promise<boolean | null> {
  if (!at && (!sells() || Date.now() < known.till)) return sells() ? known.is : null;
  const each = await Promise.all((at ? [at] : stripes()).map(may)), is = each.includes(false) ? false : each.includes(null) ? null : true;
  if (!at) known = { is, till: Date.now() + (is ? HOUR : 60_000) };
  return is;
}
const may = (S: At) => S.refunds.list({ limit: 1 }).then(() => S.refunds.create({ payment_intent: NONE })).then(() => null, (e) =>
    e instanceof Stripe.errors.StripePermissionError || e instanceof Stripe.errors.StripeAuthenticationError ? false : e instanceof Stripe.errors.StripeInvalidRequestError && e.code === 'resource_missing' ? true : (console.warn('[refunds] may we:', why(e)), null));
/** Writes to whoever was the first to have an account, who runs the game, when somebody has to do something at Stripe. as: what it counts as. What is not about these refunds has a count of its own, one letter in a day, so that it leaves theirs alone. */
export async function call(name: string, is: string, say: string, { send = carry }: With, page = '/admin/money/sales', as = 'refund-alarm') {
  const [to] = mails() ? await rows<{ email: string }>(sql`select email from accounts where role = 'admin' order by created_at limit 1`) : [], see = `${SITE}${page}`;
  if (!to || (await enough(`mail:${as}`, as === 'refund-alarm' ? TOLD : 1))) return;
  await send(to.email, `refund/${name}`, { subject: is, text: `${is}\n\n${say}\n\n${see}\n`, html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${is}</strong>`, `${para(say)}\n${button(see, 'Δείτε τις επιστροφές')}`) });
}

/** The address is the one that they gave to Stripe, whatever address they write to us from. It is asked for each time and written down nowhere. */
async function write(what: 'comes' | 'stays', { row, cents }: Its, { at, send = carry }: With) {
  if (!mails()) return;
  const to = await whose(row.passId, at && [at]).then(({ session: s }) => s.customer_details?.email, async (e) => {
    if (what === 'comes') await set(row, { told: null }); // nothing has gone out: once more in a minute
    throw e;
  });
  await count({ [`mail:refund-${to ? await send(to, `refund/${what}/${row.id}/${+row.at}`, letter(what, row, cents)) : 'none'}`]: 1 });
}
const set = async (row: Row, to: Partial<Row>, only = eq(refunds.state, 'waits')) => (await (await db()).update(refunds).set(to).where(and(eq(refunds.id, row.id), only)).returning({ id: refunds.id })).length > 0;

/** The money itself. Twice it cannot go: the same key is the same refund for Stripe, and before that we look whether there is one. */
async function pay({ row, cents, had, payment }: Its, o: With) {
  const { now = Date.now() } = o;
  let back = row.cents;
  try {
    const at = await home(row.passId, o.at);
    const { data } = await at.refunds.list({ payment_intent: payment!, limit: 100 });
    if (!(await (await db()).select({ id: refunds.id }).from(refunds).where(and(eq(refunds.id, row.id), eq(refunds.state, 'waits')))).length) return; // an admin has just said that they keep the pass
    const gone = data.filter((r) => r.status !== 'failed' && r.status !== 'canceled' && r.metadata?.rebate === undefined); // the difference to a lower price is something else (lib/rebates.ts)
    if (gone.length) back = gone.reduce((sum, r) => sum + r.amount, 0);
    else {
      const r = await at.refunds.create({ payment_intent: payment!, ...(row.cents < cents && { amount: row.cents }), metadata: { why: row.why, automatic: 'yes' } }, { idempotencyKey: `refund/${row.id}/${+row.at}/${row.tries}` });
      if (r.status === 'failed' || r.status === 'canceled') throw new Stripe.errors.StripeInvalidRequestError({ message: r.failure_reason || r.status, type: 'invalid_request_error' });
    }
  } catch (e) {
    if (!(e instanceof Stripe.errors.StripeInvalidRequestError || e instanceof Stripe.errors.StripePermissionError || e instanceof Stripe.errors.StripeAuthenticationError)) throw e; // nobody knows whether it went through: once more in a minute, as the same one
    const tries = row.tries + 1, failed = tries >= TRIES;
    console.warn('[refunds] Stripe:', why(e));
    await set(row, { tries, trouble: why(e), due: new Date(now + AGAIN), ...(failed && { state: 'failed' as const }) });
    if (failed) await count({ 'refund:failed': 1 }), await call(`failed/${row.id}/${+row.at}`, 'Μια αυτόματη επιστροφή απέτυχε', `Η Stripe αρνήθηκε ${TRIES} φορές να επιστρέψει ${euros(row.cents)}, και ο παίκτης έχει ήδη email ότι έρχονται. Κάντε την επιστροφή στη σελίδα της Stripe.`, o);
    return;
  }
  await revoke(payment!, had + back); // Stripe tells us as well, and whoever comes second finds that it is done
  if (await set(row, { state: 'done', trouble: null })) await count({ 'refund:done': 1 });
}

/** Everybody who waits for a letter or for money. */
export async function look(o: With = {}) {
  const now = o.now ?? Date.now(), d = await db();
  const all = await d.select({ row: refunds, cents: sql<number>`${passes.cents} - coalesce(${passes.back}, 0)`, had: sql<number>`coalesce(${passes.back}, 0)`, payment: passes.payment, player: passes.playerId, back: passes.refundedAt }).from(refunds).innerJoin(passes, eq(passes.id, refunds.passId)).where(and(eq(refunds.state, 'waits'), lte(refunds.at, new Date(now - CALM))));
  if (!all.length) return;
  const { quiet, banned } = await settled(), may = all.some((a) => !a.row.told && !a.back) ? await allowed(o.at) : null; // no letter promises money that we cannot send
  if (may === false) await call(`rights/${new Date(now).toISOString().slice(0, 10)}`, 'Οι αυτόματες επιστροφές δεν μπορούν να γίνουν', 'Το κλειδί της Stripe δεν έχει δικαίωμα για επιστροφές. Δώστε του δικαίωμα εγγραφής στα Refunds, στη σελίδα API keys της Stripe. Ως τότε κανένας παίκτης δεν παίρνει email, και τίποτα δεν χάνεται.', o);
  for (const it of all) try {
    const { row, player, back } = it, off = (player && quiet[player]) || 0, until = Math.max(sheltered(off) ? 0 : off, (player && banned[player]) || 0);
    if (back) await set(row, { state: 'done' }); // somebody has given it back by hand meanwhile
    else if (until < +row.least) (await set(row, { state: 'kept' })) && row.told && (await write('stays', it, o)); // taken back, or made shorter
    else if (!row.told) {
      const due = new Date(Math.max(+row.due, now + CALM)); // it may have had to wait for this: they read a time that is still to come
      if (may && (await set(row, { told: new Date(now), due }, and(eq(refunds.state, 'waits'), isNull(refunds.told))!))) await write('comes', { ...it, row: { ...row, due } }, o); // with two web servers only one gets here
    }
    else if (+row.due <= now) await pay(it, o);
  } catch (e) {
    console.warn('[refunds]', why(e));
  }
}

/** For the panel: those that wait first, then the last ones. No id of a pass, which opens it. */
export async function pending() {
  return (await db()).select({ id: refunds.id, why: refunds.why, at: refunds.at, due: refunds.due, cents: refunds.cents, price: passes.cents, state: refunds.state, told: refunds.told, trouble: refunds.trouble, player: passes.playerId })
    .from(refunds).innerJoin(passes, eq(passes.id, refunds.passId)).orderBy(desc(sql`${refunds.state} in ('waits', 'failed')`), desc(refunds.at)).limit(100);
}
/** They keep the pass and get no money. False: it is too late, or there is none. */
export const keepPass = async (id: string) => /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id) && (await (await db()).update(refunds).set({ state: 'kept' }).where(and(eq(refunds.id, id), sql`${refunds.state} in ('waits', 'failed')`)).returning({ id: refunds.id })).length > 0;

/** For as long as the web server runs. */
export function keepUp() {
  let busy = false;
  setInterval(async () => {
    if (busy || !sells()) return;
    busy = true;
    try { if (await maybeDb()) await look(); } catch (e) { console.warn('[refunds]', why(e)); } finally { busy = false; }
  }, 60_000).unref();
}
