// The hours somebody has. The passes of one player stand one after the other, and each is good from where the one before it ends: when they end says it all.
// So no hour is good twice, and a pass whose money goes back, or that moves to another browser, takes its own hours along and no others: what stood behind it begins that much sooner.
import { and, eq, getTableColumns, gt, inArray, isNull, sql } from 'drizzle-orm';
import { passes } from '../db/schema';
import { CENTS } from '../src/game/fine.js';
import { type Db, db, rows } from './db';
import type { Paid } from './guard';

export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export const HOUR = 3600e3;
const LOCK = 270550; // a number of our own, for the database

/** Whether one is of the finer kind. A web from before there were two leaves that out when somebody pays, but not how much it was. Where it is written down what was bought, the price says nothing: any pass may cost that one day. */
export const FINER = sql<boolean>`(${passes.fine} or (${passes.kind} = 'paid' and ${passes.sort} is null and ${passes.cents} = ${CENTS}))`;

/** The one that a passenger leaves (lib/gift.ts) waits for the first word to a passenger, and until then it stands here with more time than its own. This much more: with less it just runs out by the clock. So nobody has to write down that it has begun, and whatever else moves it, another pass or another device, begins it. */
export const unbegun = (p: { kind: string; hours: number; until: Date | null }, now: number) => p.kind === 'rider' && +(p.until || 0) > now + (p.hours + 1) * HOUR;

/** A pass that somebody has. rider: a passenger has left it. waits: and its hours have not begun. skip: it only leads past the queue. once: nobody paid for it, and its answers are counted in all and not by the day. code: the one that takes it to another browser. hours: how long it was made for. left: how many milliseconds of its own. until: when those are over, with all that comes before them. */
export type Own = { rider?: true; waits?: true; id: string; code: string | null; paid: boolean; once?: true; fine: boolean; skip: boolean; day: string; hours: number; left: number; until: number };
export const own = (p: Omit<typeof passes.$inferSelect, 'fine'> & { fine: boolean }, left: number): Own => // where an older version moved or took back what stood before it, there may seem to be more
  ({ id: p.id, code: p.kind === 'prize' ? p.mine : p.code, paid: p.kind === 'paid', ...((p.kind === 'referral' || p.kind === 'rider') && { once: true as const }), ...(p.kind === 'rider' && { rider: true as const }), fine: p.fine, skip: p.skip, day: p.createdAt.toISOString().slice(0, 10), hours: p.hours, left: Math.min(left, p.hours * HOUR), until: +(p.until || 0) });

/** Whatever changes a pass does it in here, one after the other for everybody: what one is good for depends on the others, and somebody may pay twice in the same second. The city looks at once. now: by the clock of the database. */
export async function alone<T>(work: (t: Tx, now: number) => Promise<T>): Promise<T> {
  return (await db()).transaction(async (t) => {
    await t.execute(sql`select pg_advisory_xact_lock(${LOCK})`);
    const [{ now }] = await rows<{ now: number }>(sql`select floor(extract(epoch from clock_timestamp()) * 1000)::float8 as now`, t), is = await work(t, now);
    await t.execute(sql`select pg_notify('city', '')`);
    return is;
  });
}

async function each(on: Pick<Db, 'select'>, players: string[], now: number) {
  const all = new Map<string, Own[]>();
  if (!players.length) return all;
  const list = await on.select({ ...getTableColumns(passes), fine: FINER }).from(passes)
    .where(and(inArray(passes.playerId, players), isNull(passes.refundedAt), gt(passes.until, new Date(now)))).orderBy(passes.until);
  for (const p of list) {
    const row = all.get(p.playerId!) || [];
    if (row.length) delete row[0].waits; // it is no longer the only one
    row.push({ ...own(p, +p.until! - (row.at(-1)?.until ?? now)), ...(!row.length && unbegun(p, now) && { waits: true as const }) });
    all.set(p.playerId!, row);
  }
  return all;
}
/** What this player has that is not over, the one they are using now first. */
export const row = async (t: Tx, player: string | null, now: number) => (player && (await each(t, [player], now)).get(player)) || [];

/** Somebody has said their first word to a passenger: if their hours have waited for that, they begin. */
export const begin = (player: string) => alone(async (t, now) => {
  const [p] = await row(t, player, now);
  if (p?.waits) await t.update(passes).set({ until: new Date(now + p.left) }).where(eq(passes.id, p.id));
});

/** Where a new one goes. The extras are there at once, also for what is left of those that were paid for, and a plain one that somebody was given waits meanwhile: it may be good for a year, and they are not. Everything else comes last, and behind all of it what only leads past the queue: the others do that too. */
export const put = (all: Own[], p: Own): Own[] => (p.skip ? [...all, p] : [...before(all.filter((o) => !o.skip), p), ...all.filter((o) => o.skip)]);
const before = (all: Own[], p: Own) => (p.fine ? [...all.filter((o) => o.fine || o.paid), p, ...all.filter((o) => !o.fine && !o.paid)] : [...all, p]);

/** Makes this what the player has from now on, in this order. had: when somebody gets more. What an older version left may say more hours than there were, and it does not end sooner because of that. */
export async function lay(t: Tx, player: string | null, all: Own[], now: number, had: Own[] = []) {
  let until = now;
  for (const p of all) {
    until += p.left;
    if (p === all.at(-1)) until = Math.max(until, had.at(-1)?.until || 0);
    await t.update(passes).set({ playerId: player, until: new Date(until) }).where(eq(passes.id, p.id));
  }
}

/** Whatever is good now is good for so many minutes more. What waits behind another one moves with it, and keeps its own hours. */
export const longer = (t: Tx, minutes: number, now: number) => t.update(passes).set({ until: sql`${passes.until} + ${minutes}::int * interval '1 minute'` }).where(and(isNull(passes.refundedAt), gt(passes.until, new Date(now))));

/** Under which name it is counted in `usage` that a pass goes to another browser by its code, day by day and for each by itself (claim() in lib/pay.ts). Nothing in it says who, but the id of a payment opens the pass, so nobody gets to see it. */
export const MOVED = 'moved:';
/** The one whose code the menu shows, «για άλλη συσκευή». It stands for everything they have: whoever types it in somewhere else has all of it there. The last that was paid for, or else the last. */
export const main = (all: Own[]) => all.findLast((p) => p.paid) || all.at(-1)!;

/** What these players have now, for those who have anything. */
export async function hold(players: string[]) {
  const now = Date.now();
  return new Map([...(await each(await db(), players, now))].map(([player, all]): [string, Paid] => [player, {
    id: main(all).id, code: main(all).code, until: all.at(-1)!.until, fine: all.findLast((p) => p.fine)?.until || 0, free: !all.some((p) => p.paid), ...(all.length === 1 && all[0].rider && { rider: true as const }), ...(all[0].waits && { waits: true as const }), ...(all.some((p) => p.skip) && { talk: all.findLast((p) => !p.skip)?.until || 0 }), pots: all.filter((p) => !p.skip).map((p) => ({ id: p.id, day: p.day, free: !p.paid, ...(p.paid && { hours: p.hours }), ...(p.once && { once: p.once }) })), at: now,
  }]));
}
/** The same for one of them, or null. */
export const held = async (player: string | null) => (player && (await hold([player])).get(player)) || null;
