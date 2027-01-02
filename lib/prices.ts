// What the passes cost: the prices in lib/passes.ts, until an admin sets others in /admin/money/prices or has Claude do it (set_prices in lib/mcp.ts). They count at once, for everybody.
// When one goes down, whoever has paid more for a pass that is still running gets the difference back, by itself (the owner, 29 December 2026): here it is written down who and how much, in the same step as the price, and lib/rebates.ts sends it. Whoever sets a price sees first what that costs, and an offer for a few days can do without.
import { and, asc, desc, eq, gt, inArray, sql } from 'drizzle-orm';
import { prices, rebates } from '../db/schema';
import { db, rows } from './db';
import { handy } from './handy';
import { type Tx, alone } from './hours';
import { PART, TOOK, VAT, kept } from './money';
import { DEALS, FIRST, KINDS, type Kind, type Prices, type Shop, since } from './passes';

export const CALM = 10 * 60_000; // so long after a price was set the money goes. Another price before that, and the first was a mistake: nobody gets anything because of it, and no page sells at it any more
export const LEAST = 100, MOST = 9900; // cents, so that no slip of a finger gives passes away
export const REACH = 48 * 3600e3; // who pays late, on a form that was open as the price went down, is looked for so long
/** Whether it was the month at the price for whoever has driven enough. Of payments from before that was written down (`sort`) the price says it, and when it was. */
const LESS = sql.join(DEALS.map((p) => sql`(cents = ${p.cents} and created_at >= ${new Date(since(p.cents)).toISOString()}::timestamptz)`), sql` or `);
/** Which of the passes on sale one in \`passes\` was. Null: one that is not sold any more, or that nobody paid for. */
export const SORT = sql<Kind | null>`case when kind <> 'paid' then null when sort is not null then sort when fine then case when hours = 720 then 'fine' end when hours = 168 then 'short' when hours = 720 then case when ${LESS} then 'deal' else 'long' end end`;

/** What they cost now, straight from the database: for whoever is about to pay, and before anything is changed. */
export async function onSale(on?: Tx): Promise<Shop> {
  const list = await (on ?? (await db())).select().from(prices).orderBy(asc(prices.at), asc(prices.id));
  return { now: { ...FIRST.now, ...Object.fromEntries(list.map((p) => [p.sort, p.cents])) }, steps: list.map((p) => ({ sort: p.sort, cents: p.cents, at: +p.at, undone: p.undone })) };
}
/** The same for the pages that everybody opens. */
export const shop = handy('prices', () => onSale(), FIRST);

/** Writes down who gets a difference because of these prices. What they have back already, or will have, is not given again. For each price: who had bought before the next one was set, and whose pass was still running, or was bought only then, on a form from before. */
async function enlist(t: Tx, ids: number[]) {
  for (const id of ids) await t.execute(sql`
    insert into rebates (price_id, pass_id, cents, due)
    select c.id, p.id, p.left - c.cents, clock_timestamp() + ${CALM}::int * interval '1 millisecond'
    from prices c, lateral (
      select id, created_at, until, (${SORT}) as sort, cents - coalesce(back, 0) - (select coalesce(sum(r.cents), 0)::int from rebates r where r.pass_id = passes.id and r.state in ('waits', 'going', 'failed')) as left
      from passes where kind = 'paid' and refunded_at is null and payment is not null) p
    where c.id = ${id} and c.refund and not c.undone and p.sort = c.sort and p.left > c.cents and p.until > c.at
      and p.created_at < coalesce((select min(n.at) from prices n where n.sort = c.sort and n.at > c.at), 'infinity')
    on conflict (price_id, pass_id) do nothing`);
}
/** Whoever has paid the old price after the new one was there: their form had been open. Once a minute (lib/rebates.ts). */
export async function late() {
  const ids = (await rows<{ id: number }>(sql`select id from prices where refund and not undone and at > now() - ${REACH}::float8 * interval '1 millisecond' order by at, id`)).map((r) => r.id);
  if (ids.length) await alone((t) => enlist(t, ids));
}

/** What new prices do. For each that changes: what it costs now and then, what is left to us of one payment, and by how much more of them there have to be for us to have as much as now, in shares of 1 (null: there is nothing left of one). And how many passes get money back, of how many people, how many cents, and what Stripe has kept of those payments and does not give back, for all of it and for the part that goes back. vat: what comes back to us of the cents, because the VAT in them is not due. */
export type Cost = { passes: number; people: number; cents: number; vat: number; fees: number; lost: number };
export type Plan = { changes: ({ sort: Kind; was: number; to: number; left: [now: number, then: number]; more: number | null } & Cost)[]; all: Cost; refund: boolean; seal: string };
/** What whoever confirms has seen, in one word: which prices change, from what and to what, whether the difference goes back, and how many cents that is. They hand it back as they got it. If anything in it has become something else, nobody has said yes to that; only of the cents there may be a few more, because somebody has bought since. */
const sealed = (changes: { sort: Kind; was: number; to: number }[], refund: boolean, cents: number) => [...changes.map((c) => `${c.sort}.${c.was}.${c.to}`), refund ? 'refund' : 'keep', cents].join('_');
const same = (is: string, seen: string) => { const cut = (s: string) => [s.slice(0, s.lastIndexOf('_')), Number(s.slice(s.lastIndexOf('_') + 1) || NaN)] as const, [a, n] = cut(is), [b, m] = cut(seen); return a !== b ? 'what' : n <= m * 1.1 + 2000 ? null : 'cents'; };
class Undo extends Error {}

const euros = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
/** Why these cannot be the prices, in the words of the panel. */
export function unfit(p: Prices): string | null {
  if (KINDS.some((k) => !Number.isInteger(p[k]) || p[k] < LEAST || p[k] > MOST)) return `Κάθε τιμή είναι από ${euros(LEAST)} ως ${euros(MOST)}.`;
  if (p.short >= p.long) return 'Οι 7 μέρες πρέπει να κοστίζουν λιγότερο από τις 30.';
  if (p.deal >= p.long) return 'Η προσφορά πρέπει να κοστίζει λιγότερο από τις 30 μέρες. Αλλάξτε και τις δύο μαζί.';
  if (p.fine <= p.long) return 'Το Excellence πρέπει να κοστίζει περισσότερο από τις 30 μέρες. Αλλάξτε και τα δύο μαζί.';
  return null;
}

/** Sets prices; those that are left out stay. Without seen nothing happens, and it only says what would. seen: the seal of the plan that whoever confirms has read; if it would be another one by now, or much more money, nothing happens either. refund: whether whoever had paid more gets the difference. */
export async function setPrices(to: Partial<Prices>, { refund = true, seen }: { refund?: boolean; seen?: string } = {}): Promise<{ error: string; plan?: Plan } | { plan: Plan; set: boolean }> {
  let plan: Plan | undefined, error = '';
  try {
    await alone(async (t, ms) => {
      const { now, steps } = await onSale(t), next = { ...now, ...to }, sorts = KINDS.filter((k) => next[k] !== now[k]);
      error = unfit(next) || (sorts.length ? '' : 'Αυτές είναι ήδη οι τιμές.');
      if (error) throw new Undo();
      // the last one was a mistake, if it was set just now
      const undone = (await t.update(prices).set({ undone: true }).where(and(eq(prices.undone, false), gt(prices.at, new Date(ms - CALM)), inArray(prices.sort, sorts))).returning({ id: prices.id })).map((r) => r.id);
      if (undone.length) await t.delete(rebates).where(and(eq(rebates.state, 'waits'), inArray(rebates.priceId, undone)));
      const before = (k: Kind) => steps.findLast((s) => s.sort === k && !s.undone && s.at <= ms - CALM)?.cents ?? FIRST.now[k]; // what it really cost until then
      const made = await t.insert(prices).values(sorts.map((k) => ({ sort: k, cents: next[k], was: before(k), at: new Date(ms), refund: refund && next[k] < Math.max(now[k], before(k)) }))).returning({ id: prices.id, sort: prices.sort });
      await enlist(t, made.map((m) => m.id));
      const owed = await rows<{ sort: Kind; passes: number; cents: number; fees: number; lost: number; people: number }>(sql`
        select c.sort, count(*)::int as passes, sum(r.cents)::int as cents, sum(${TOOK}) as fees, sum(r.cents * ${PART}) as lost, count(distinct coalesce(passes.player_id::text, passes.id))::int as people
        from rebates r join prices c on c.id = r.price_id join passes on passes.id = r.pass_id where ${inArray(sql`c.id`, made.map((m) => m.id))} group by 1`, t);
      const [{ people }] = await rows<{ people: number }>(sql`select count(distinct coalesce(p.player_id::text, p.id))::int as people from rebates r join passes p on p.id = r.pass_id where ${inArray(sql`r.price_id`, made.map((m) => m.id))}`, t);
      const cost = (o?: { passes: number; cents: number; fees: number; lost: number; people: number }): Cost => (o ? { passes: o.passes, people: o.people, cents: o.cents, vat: Math.round(o.cents - o.cents / (1 + VAT)), fees: Math.round(o.fees), lost: Math.round(o.lost) } : { passes: 0, people: 0, cents: 0, vat: 0, fees: 0, lost: 0 });
      const sum = (f: (o: (typeof owed)[number]) => number) => owed.reduce((n, o) => n + f(o), 0);
      const all = cost(owed.length ? { passes: sum((o) => o.passes), cents: sum((o) => o.cents), fees: sum((o) => o.fees), lost: sum((o) => o.lost), people } : undefined);
      plan = {
        refund, all, seal: sealed(sorts.map((k) => ({ sort: k, was: now[k], to: next[k] })), refund, all.cents),
        changes: sorts.map((k) => { const left: [number, number] = [kept(now[k]), kept(next[k])]; return { sort: k, was: now[k], to: next[k], left, more: left[1] > 0 ? left[0] / left[1] - 1 : null, ...cost(owed.find((o) => o.sort === k)) }; }),
      };
      const other = seen === undefined ? null : same(plan.seal, seen);
      if (other) error = other === 'cents' ? `Στο μεταξύ άλλαξε το ποσό: τώρα είναι ${euros(all.cents)}. Δείτε το ξανά πριν αλλάξετε τις τιμές.` : 'Δεν είναι η αλλαγή που είδατε: άλλαξαν στο μεταξύ οι τιμές, ή δώσατε άλλες. Δείτε το ξανά πριν τις αλλάξετε.';
      if (seen === undefined || error) throw new Undo(); // all of it was only to see
    });
  } catch (e) {
    if (!(e instanceof Undo)) throw e;
  }
  return error ? { error, plan } : { plan: plan!, set: seen !== undefined };
}

/** One time that a price was set, and what became of the money: how many got it, how many wait or were refused, and cents of each. */
export type Past = { id: number; sort: Kind; was: number; cents: number; at: Date; refund: boolean; undone: boolean; done: number; doneCents: number; waits: number; waitsCents: number; failed: number; failedCents: number; trouble: string | null };
/** The last ones, the newest first. */
export async function changes(most = 40): Promise<Past[]> {
  const of = (state: string, name: string) => sql.raw(`count(*) filter (where ${state})::int as ${name}, coalesce(sum(r.cents) filter (where ${state}), 0)::int as "${name}Cents"`);
  const list = await (await db()).select().from(prices).orderBy(desc(prices.at), desc(prices.id)).limit(most);
  const sums = list.length ? await rows<Pick<Past, 'id' | 'done' | 'doneCents' | 'waits' | 'waitsCents' | 'failed' | 'failedCents' | 'trouble'>>(sql`
    select price_id as id, ${of("state = 'done'", 'done')}, ${of("state in ('waits', 'going')", 'waits')}, ${of("state = 'failed'", 'failed')}, max(trouble) filter (where state <> 'void') as trouble from rebates r where ${inArray(sql`price_id`, list.map((p) => p.id))} group by 1`) : [];
  return list.map((p) => ({ ...p, done: 0, doneCents: 0, waits: 0, waitsCents: 0, failed: 0, failedCents: 0, trouble: null, ...sums.find((s) => s.id === p.id) }));
}
/** Those that Stripe has refused for good are tried once more (five times, as at first), for instance after somebody has put money into the account there. */
export const again = async () => (await (await db()).update(rebates).set({ state: 'waits', due: sql`now()` }).where(eq(rebates.state, 'failed')).returning({ id: rebates.id })).length;
