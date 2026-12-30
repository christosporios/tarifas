// What a driver has: the one copy that counts. The browser plays with another (src/game/save.js), so that the game needs nobody to answer, and brings us whatever is new in it.
// Who writes is known by a number that each page makes up when it is opened. A browser remembers the last one that we have heard of: if it is not ours, somebody else has written since, and what that browser has is old. Then it gets ours, and not the other way round.
// So a copy of a browser's memory, put back or taken somewhere else, is worth nothing.
import { randomUUID } from 'node:crypto';
import { and, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { passes, players, saves } from '../db/schema';
import { GIVES, STAYS } from '../src/game/bought.js';
import { ITEMS, LONGEST, STREETS, purse, worth } from '../src/game/saved.js';
import { db, rows } from './db';
import { count } from './guard';
import type { Tx } from './hours';
import { follows, instead, went } from './moves';
import { settled } from './settings';

/** null: it is gone from there. What is too long to be true is left out, and the rest still counts. */
const text = (most: number) => z.string().max(most).transform((s) => s.replaceAll('\0', '')).nullable().optional().catch(undefined);
const by = (names: string[], most: number) => z.object(Object.fromEntries(names.map((n) => [n, text(most)]))).default({});
/** me: the page that writes. v: those that this browser knows to have written before, itself among them. open: the page has only just been opened, and takes what we have if its own is old. all: this is everything it has, and not only what is new. */
export const Save = z.object({ me: z.uuid(), v: z.array(z.uuid()).max(12), open: z.boolean().default(false), all: z.boolean().default(false), items: by(ITEMS, LONGEST.item), streets: by(STREETS, LONGEST.streets) });
export type Save = z.infer<typeof Save>;
type All = Record<string, string>;
/** v: who has written last, once this is done. take: this is what they have, all of it. moved: because it has gone to another browser. old: the same to a page in the middle of a shift, which cannot take anything. all: we have nothing of theirs and need everything. give: these things for the cab are from us, and the page does not have them yet. who: the number that they have by now. Without v: there is nothing to keep yet. */
export type Kept = { v?: string; take?: All; moved?: true; old?: true; all?: true; give?: string[]; who?: string };

const SURE = 500, TIMES = 3; // euros that we believe without looking: on 27 Dec 2026, after four days, 9 of 2,727 drivers had more than 200. And how many times what their rides brought
/** The rides that somebody has brought to their end, and what these brought. */
const books = (player: string) => rows<{ n: number; brought: number }>(sql`select count(*)::int as n, coalesce(sum(greatest(fare + tip + story - coalesce(cut, 0), 0)), 0)::float8 as brought from rides where player_id = ${player} and outcome = 'paid'`);
/** Money is what the page says, as long as it could be. More than that stays in that browser, and nobody loses it there: it is only not carried to another. */
async function fair(player: string, items: Save['items']) {
  if (!items.tarifas) return items;
  const has = purse(items.tarifas);
  if (has.money > SURE) {
    const [{ brought }] = await books(player), most = Math.max(SURE, brought * TIMES);
    if (has.money > most) (has.money = Math.round(most)), await count({ 'save:cut': 1 });
  }
  return { ...items, tarifas: JSON.stringify(has) };
}
const LAG = { rides: 10, euros: 50 }; // that may be missing in our books, when a line was bad
/** Whether this is what they had before it went to another device (lib/moves.ts): more than they have driven for since. It lay in a page that stayed open, or somebody had put it aside. */
async function back(player: string, items: Save['items']) {
  const { money, done } = purse(items.tarifas);
  if ((done <= LAG.rides && money <= LAG.euros) || !(await went(player))) return false;
  const [{ n, brought }] = await books(player);
  return done > n + LAG.rides || money > brought * TIMES + LAG.euros;
}
const BOUGHT = 'tarifas-bought';
const names = (l: unknown) => (Array.isArray(l) ? l.filter((id): id is string => typeof id === 'string') : []);
/** What a text says about the things in the cab, whatever it is. given: those of them that are from us and have not arrived yet. No page ever writes that, so it is gone as soon as one that has them writes its own. */
function cab(text?: string | null) {
  let is: Record<string, unknown> | null = null;
  try {
    is = JSON.parse(text || '{}');
  } catch {}
  return { ...is, has: names(is?.has), given: names(is?.given) };
}
/** The same text with these in it, from us. */
const giving = (text: string | null | undefined, ids: string[]) => { const is = cab(text); return JSON.stringify({ ...is, has: [...new Set([...is.has, ...ids])], given: ids }); };
const some = (l: Record<string, unknown>) => Object.values(l).some((v) => v !== undefined);
const add = (to: typeof saves.items | typeof saves.streets, l: Save['items']) => sql`jsonb_strip_nulls(${to} || ${JSON.stringify(l)}::jsonb)`;
const there = (l: Save['items']) => Object.fromEntries(Object.entries(l).filter(([, v]) => typeof v === 'string')) as All;

/** The passes of theirs with things for the cab that they do not have from it yet. Also one that is over by now: they came with it. */
const waits = (player: string) => sql`${passes.playerId} = ${player}::uuid and ${passes.things} is not null and ${passes.thingsTo} is distinct from ${player}::uuid and ${passes.refundedAt} is null`;
/** Puts them into the cab, once for each who has had the pass: it goes to another browser only so often in a day (claim() in lib/pay.ts). False: we have nothing of theirs to put them into, and it is for the next time. */
async function present(player: string) {
  const d = await db(), those = await d.select({ id: passes.id, things: passes.things }).from(passes).where(waits(player));
  if (!those.length || (await give(player, those.flatMap((p) => p.things!))) === 'none') return false;
  await d.update(passes).set({ thingsTo: player }).where(and(inArray(passes.id, those.map((p) => p.id)), eq(passes.playerId, player)));
  return true;
}

/** A pass goes from one browser to another by its code (claim() in lib/pay.ts), and what was bought for the cab there comes along: whoever plays on a phone and a computer has bought the GPS once. It stays where it was as well. From here on it goes the way of what a code brings, so it also waits for a browser of which we have nothing yet. */
export async function along(t: Tx, pass: { id: string; things: string[] | null }, from: string) {
  const [s] = await t.select({ items: saves.items, moved: saves.moved }).from(saves).where(eq(saves.playerId, from)), has = s && !s.moved ? cab(s.items[BOUGHT]).has : [];
  const all = GIVES.filter((id) => pass.things?.includes(id) || (STAYS.includes(id) && has.includes(id))); // nothing that only we give, unless the code has it
  if (all.length) await t.update(passes).set({ things: all, thingsTo: null }).where(eq(passes.id, pass.id));
}

/** A page brings what is new, or asks whether what it has is still good. */
export async function save(player: string, q: Save): Promise<Kept> {
  const d = await db(), mine = eq(saves.playerId, player), [is] = await d.select({ v: saves.v, moved: saves.moved, now: sql<string | null>`${saves.items}->>'tarifas'`, before: sql<string | null>`${saves.before}->>'tarifas'`, bought: sql<string | null>`${saves.items}->>${sql.raw(`'${BOUGHT}'`)}`, due: sql<boolean>`exists (select from passes where ${waits(player)})` }).from(saves).where(mine);
  if (!is) return first(player, q);
  if (is.due && !is.moved && (await present(player))) return save(player, q);
  const old = async (gone = is.moved): Promise<Kept> => {
    if (!q.open) return { old: true, ...(gone && { moved: true }) };
    const [{ v, items, streets, moved }] = await d.select().from(saves).where(mine);
    if (!moved && !gone) await count({ 'save:given': 1 });
    return { v, take: { ...items, ...streets }, ...((moved || gone) && { moved: true }) };
  };
  if (!q.v.includes(is.v)) return old();
  const { given } = cab(is.bought), says = q.items[BOUGHT], left = says === undefined ? given : given.filter((id) => !cab(says).has.includes(id)); // from us, and not there yet
  const items = says !== undefined && left.length ? { ...q.items, [BOUGHT]: giving(says, left) } : q.items, tell = left.length > 0 && { give: left };
  if (!some(items) && !some(q.streets)) return { v: is.v, ...tell };
  if (q.items.tarifas && (await back(player, q.items))) return await count({ 'save:back': 1 }), old(true);
  const has = purse(is.now), anew = q.items.tarifas !== undefined && purse(q.items.tarifas).done < has.done && purse(is.before).done <= has.done; // a new game. What they had stays beside it, unless there is more in what is there already
  const done = await d.update(saves).set({ v: q.me, moved: false, savedAt: sql`now()`, ...(anew && { before: sql`${saves.items}`, beforeAt: sql`now()` }), ...(some(items) && { items: add(saves.items, await fair(player, items)) }), ...(some(q.streets) && { streets: add(saves.streets, q.streets) }) })
    .where(and(mine, inArray(saves.v, q.v), sql`${saves.items}->>${sql.raw(`'${BOUGHT}'`)} is not distinct from ${is.bought}::text`)).returning({ v: saves.v });
  return done.length ? { v: q.me, ...tell } : save(player, q); // since we looked it has gone to another browser, or somebody has given them something: we look again
}
/** We have nothing by this number. Either they have just begun, or from before we kept it, and then we take it as it is; or their cookie is gone and the rest is not, and then it goes from that number to this one. */
async function first(player: string, q: Save): Promise<Kept> {
  const d = await db(), who = await instead(player);
  if (who) return { ...(await save(who, { ...q, v: [] })), who }; // something came here from another device (lib/moves.ts), and the page was closed before it heard of it
  const lists = q.v.length ? await settled() : null;
  if (lists && (await d.transaction(async (t) => {
    const [was] = await t.select({ id: saves.playerId }).from(saves).where(inArray(saves.v, q.v)).limit(1).for('update');
    if (!was) return false;
    await t.insert(players).values({ id: player }).onConflictDoNothing();
    await t.update(saves).set({ playerId: player }).where(eq(saves.playerId, was.id));
    await t.insert(saves).values({ playerId: was.id, v: randomUUID(), moved: true }); // whoever still has that number has nothing any more
    await follows(t, was.id, player, lists);
    return true;
  }))) return save(player, q);
  const items = there(q.items), streets = there(q.streets);
  if (!q.all) return some(q.items) || some(q.streets) ? { all: true } : {};
  if (!worth({ ...items, ...streets })) return {};
  await d.insert(players).values({ id: player }).onConflictDoNothing();
  const made = await d.insert(saves).values({ playerId: player, v: q.me, items: there(await fair(player, items)), streets }).onConflictDoNothing().returning({ v: saves.v });
  if (made.length) return await count({ 'save:new': 1 }), { v: q.me };
  return save(player, q); // two pages of theirs in the same moment
}
/** What somebody had before a new game, as long as we have it: euros, rides, and since when it is not there any more. */
export async function before(player: string) {
  const [s] = await (await db()).select({ before: saves.before, at: saves.beforeAt }).from(saves).where(eq(saves.playerId, player));
  if (!s?.before || !s.at) return null;
  const { money, done } = purse(s.before.tarifas);
  return { money, done, at: +s.at };
}
/** It comes back, and what they have now takes its place there. Their browser gets it when the page opens the next time. False if there is nothing. */
export const restore = async (player: string) => (await (await db()).update(saves).set({ items: sql`${saves.before}`, before: sql`${saves.items}`, beforeAt: sql`now()`, v: randomUUID() }).where(and(eq(saves.playerId, player), isNotNull(saves.before))).returning({ v: saves.v })).length > 0;
/** What is in their cab and stays there. null: we have nothing of theirs. */
export async function things(player: string) {
  const [s] = await (await db()).select({ items: saves.items, moved: saves.moved }).from(saves).where(eq(saves.playerId, player));
  return !s || s.moved ? null : GIVES.filter((id) => cab(s.items[BOUGHT]).has.includes(id));
}
export const UNGIVEN = { has: 'Τα έχει ήδη.', none: 'Δεν έχουμε ακόμα την πρόοδό του. Θα την έχουμε μόλις ανοίξει ξανά το παιχνίδι και κάνει μια κούρσα.' };
/** Some of these from us, for nothing. Returns those that they did not have. has: they had them all. none: we have nothing of theirs, or not any more, and nowhere to put it. A page that is open hears of it within two minutes, also in the middle of a shift, and goes on writing whatever is new; any other hears of it when it opens. */
export const give = async (player: string, ids: string[]): Promise<string[] | keyof typeof UNGIVEN> => (await db()).transaction(async (t) => {
  const [is] = await t.select({ items: saves.items, moved: saves.moved }).from(saves).where(eq(saves.playerId, player)).for('update');
  if (!is || is.moved) return 'none';
  const { has, given } = cab(is.items[BOUGHT]), fresh = GIVES.filter((id) => ids.includes(id) && !has.includes(id));
  if (!fresh.length) return 'has';
  await t.update(saves).set({ items: add(saves.items, { [BOUGHT]: giving(is.items[BOUGHT], [...given, ...fresh]) }) }).where(eq(saves.playerId, player));
  return fresh;
});
