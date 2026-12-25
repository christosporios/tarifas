// The hours somebody has. The passes of one player stand one after the other, and each is good from where the one before it ends: when they end says it all.
// So no hour is good twice, and a pass whose money goes back, or that moves to another browser, takes its own hours along and no others: what stood behind it begins that much sooner.
import { and, asc, eq, getTableColumns, gt, inArray, isNull, sql } from 'drizzle-orm';
import { passes } from '../db/schema';
import { CENTS } from '../src/game/fine.js';
import { type Db, db, rows } from './db';
import type { Paid } from './guard';

export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export const HOUR = 3600e3;
const LOCK = 270550; // a number of our own, for the database

/** Whether one is of the finer kind. A web from before there were two leaves that out when somebody pays, but not how much it was. */
export const FINER = sql<boolean>`(${passes.fine} or (${passes.kind} = 'paid' and ${passes.cents} = ${CENTS}))`;

/** What somebody has paid for: a pass, or answers on top of one, which have no hours, and so are in nothing here but hold(). */
export const BOUGHT = inArray(passes.kind, ['paid', 'pack']);
export const PACK = eq(passes.kind, 'pack');

/** A pass that somebody has. code: the one that takes it to another browser. left: how many milliseconds of its own. until: when those are over, with all that comes before them. answers: how many it was sold with, or null: Pot in guard.ts. */
export type Own = { id: string; code: string | null; paid: boolean; fine: boolean; day: string; left: number; until: number; answers: number | null };
export const own = (p: Omit<typeof passes.$inferSelect, 'fine'> & { fine: boolean }, left: number): Own => // where an older version moved or took back what stood before it, there may seem to be more
  ({ id: p.id, code: p.kind === 'prize' ? p.mine : p.code, paid: p.kind === 'paid', fine: p.fine, day: p.createdAt.toISOString().slice(0, 10), left: Math.min(left, p.hours * HOUR), until: +(p.until || 0), answers: p.answers });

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
    row.push(own(p, +p.until! - (row.at(-1)?.until ?? now)));
    all.set(p.playerId!, row);
  }
  return all;
}
/** What this player has that is not over, the one they are using now first. */
export const row = async (t: Tx, player: string | null, now: number) => (player && (await each(t, [player], now)).get(player)) || [];

/** Where a new one goes. The extras are there at once, also for what is left of those that were paid for, and a plain one that somebody was given waits meanwhile: it may be good for a year, and they are not. Everything else comes last. */
export const put = (all: Own[], p: Own) => (p.fine ? [...all.filter((o) => o.fine || o.paid), p, ...all.filter((o) => !o.fine && !o.paid)] : [...all, p]);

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

/** The one whose code the menu shows, «για άλλη συσκευή». It stands for everything they have: whoever types it in somewhere else has all of it there. The last that was paid for, or else the last. */
export const main = (all: Own[]) => all.findLast((p) => p.paid) || all.at(-1)!;

/** What these players have now, for those who have anything. Answers on top are good only with a pass, whenever that is, and come after its own: those are over with it. */
export async function hold(players: string[]) {
  const now = Date.now(), d = await db(), have = await each(d, players, now), more = new Map<string, Paid['pots']>();
  const packs = have.size ? await d.select().from(passes).where(and(inArray(passes.playerId, [...have.keys()]), PACK, isNull(passes.refundedAt))).orderBy(asc(passes.createdAt)) : [];
  for (const p of packs) more.set(p.playerId!, [...(more.get(p.playerId!) || []), pot(own(p, 0), false)]);
  return new Map([...have].map(([player, all]): [string, Paid] => [player, {
    id: main(all).id, code: main(all).code, until: all.at(-1)!.until, fine: all.findLast((p) => p.fine)?.until || 0, free: !all.some((p) => p.paid), pots: [...all.map((p) => pot(p, !p.paid)), ...(more.get(player) || [])], at: now,
  }]));
}
const pot = ({ id, day, answers }: Own, free: boolean) => ({ id, day, free, answers });
/** The same for one of them, or null. */
export const held = async (player: string | null) => (player && (await hold([player])).get(player)) || null;
