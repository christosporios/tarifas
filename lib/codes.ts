// Access codes: whoever types one in is in the city at once, without the queue, for as long as it is good. Those who pay get one (lib/pay.ts), and /admin gives them to friends for nothing.
import { randomBytes } from 'node:crypto';
import { and, desc, eq, getTableColumns, gt, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { passes } from '../db/schema';
import { db, rows } from './db';
import { FINER, MOVED, alone, lay, own, put, row, unbegun } from './hours';
import { KINDS, SPANS, type Kind } from './kinds';
import { OURS, TOOK, answer, gone, kept, keptOf } from './money';
import type { Kind as Sort } from './passes';
import { SORT } from './prices';
import { SITE } from './site';

export { KINDS, SPANS, type Kind };

const SIGNS = 'AEHKMNPTXYZ34679'; // sixteen that are not taken for each other, and whose letters a Greek keyboard has as well
const LATIN: Record<string, string> = { Α: 'A', Ε: 'E', Η: 'H', Κ: 'K', Μ: 'M', Ν: 'N', Ρ: 'P', Π: 'P', Τ: 'T', Χ: 'X', Υ: 'Y', Ζ: 'Z' };
const LONG = 8; // four thousand million of them: nobody finds one by trying

export const make = (long = LONG) => [...randomBytes(long)].map((b) => SIGNS[b & 15]).join('');
export const shown = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
/** What somebody has typed, in Greek or Latin letters, small or capital, with or without the dash. Null if it cannot be a code. long: how many signs it has. */
export function read(text: string, long = LONG) {
  const s = [...text.normalize('NFD').toUpperCase()].map((c) => LATIN[c] || c).join('').replace(/[^A-Z0-9]/g, '');
  return s.length === long && [...s].every((c) => SIGNS.includes(c)) ? s : null;
}
/** Types the code in for whoever opens it. */
export const link = (code: string) => `${SITE}/?code=${shown(code)}`;

/** Makes some for nothing. name: who they are for, which only /admin shows. fine: of the finer kind, also while that is not for sale. skip: only past the queue, and the passengers do not answer. things: what whoever comes with it finds in the cab, and keeps. */
export async function give({ kind, name, hours, fine = false, skip = false, n = 1, things = [] }: { kind: Exclude<Kind, 'paid'>; name: string; hours: number; fine?: boolean; skip?: boolean; n?: number; things?: string[] }) {
  const made = Array.from({ length: n }, () => ({ id: `c_${randomBytes(12).toString('hex')}`, code: make(), kind, fine, skip, name, hours, cents: 0, things: things.length ? things : null }));
  await (await db()).insert(passes).values(made);
  return made.map((m) => m.code);
}
/** Takes one back, or makes the same one good again. Meanwhile its hours go on, and those of the others that its player has are not touched. The city looks at once: whoever drives with nothing else loses the licence. Those that were paid for end at Stripe, together with the money. Says whether there is such a code. */
export async function allow(id: string, to: boolean): Promise<boolean> {
  return alone(async (t, now) => {
    const [p] = await t.select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(and(eq(passes.id, id), ne(passes.kind, 'paid')));
    if (!p || !p.refundedAt === to) return !!p; // that is how it is
    const has = await row(t, p.playerId, now), it = has.find((o) => o.id === id), left = p.until ? +p.until - now : 0;
    await t.update(passes).set({ refundedAt: to ? null : new Date(now), ...(it && { until: new Date(now + it.left) }) }).where(eq(passes.id, id));
    if (!to) await lay(t, p.playerId, has.filter((o) => o !== it), now);
    else if (left > 0) await lay(t, p.playerId, put(has, own(p, left)), now, has);
    return true;
  });
}
/** What these bring for the cab from now on, in place of what they brought. Whoever has one now gets what they do not have, and nobody loses anything. Says how many there are of them. */
export const bring = async (ids: string[], things: string[]) => (await (await db()).update(passes).set({ things: things.length ? things : null, thingsTo: null }).where(and(inArray(passes.id, ids), ne(passes.kind, 'paid'))).returning({ id: passes.id })).length;
/** For good. Only one that nobody has typed in, or whose time is over: until then a browser may hold it, and the city asks us which are taken back. */
export const drop = async (id: string) => (await (await db()).delete(passes).where(and(eq(passes.id, id), ne(passes.kind, 'paid'), or(isNull(passes.until), lt(passes.until, sql`now()`)))).returning({ id: passes.id })).length > 0;

export type Code = { id: string; code: string | null; kind: Kind; fine: boolean; skip: boolean; name: string | null; hours: number; cents: number; back: number; sort: Sort | null; player: string | null; at: Date; until: Date | null; moved: number; most: number; said: number; cost: number; profit: number; untold: boolean; waits: boolean; things: string[]; is: 'new' | 'good' | 'over' | 'gone' };
/** All that are good or could still be, and of the others the last ones. The newest first. moved: how often it has gone to another browser by its code, since 27 December 2026, and most: on one day. said: answers of passengers so far. cost: what these answers took, in euros, at what an answer costs these days (lib/money.ts). profit: what is kept of the price after VAT and Stripe, without that cost; one that nobody paid for keeps nothing, and one whose money went back less than that, because Stripe does not return what it took. back: how many of the cents went back, which is also only the difference to a lower price while the pass goes on. sort: which of those on sale it was. Both are estimates. untold: an admin put it into their cab, and they have not read of it yet. only: those of one kind alone, so that the last ones are the last of that kind, not what is left of the last of all. */
export async function everyCode(most = 500, only?: Kind): Promise<Code[]> {
  const d = await db(), order = [desc(passes.createdAt), desc(passes.id)], those = only && eq(passes.kind, only), last = d.select({ id: passes.id }).from(passes).where(those).orderBy(...order).limit(most);
  return priced(await d.select({ ...getTableColumns(passes), fine: FINER, sort: SORT }).from(passes).where(and(those, or(isNull(passes.until), gt(passes.until, sql`now()`), inArray(passes.id, last)))).orderBy(...order), answer());
}
/** One page of all there are, also of those that are long over, the newest first. page: 0 is the first. each: what an answer costs. */
export async function codesOn(page: number, most: number, only: Kind | undefined, each: Promise<number | null> = answer()): Promise<Code[]> {
  return priced(await (await db()).select({ ...getTableColumns(passes), fine: FINER, sort: SORT }).from(passes).where(only && eq(passes.kind, only)).orderBy(desc(passes.createdAt), desc(passes.id)).limit(most).offset(page * most), each);
}
/** How many there are of each kind, their answers, and what these cost and all leave together, as everyCode reckons it for each. A kind of which there is none is missing. */
export async function codeSums(each: Promise<number | null> = answer()): Promise<Map<Kind, { n: number; said: number; cost: number; profit: number }>> {
  const [list, cost] = await Promise.all([rows<{ kind: Kind; n: number; cents: number; ours: number; fees: number; said: number }>(sql`
    with s as (select split_part(key, ':', 2) as id, sum(n) as n from usage where key like 'paid:%:turn' or key like 'friend:%:turn' group by 1)
    select kind, count(*)::int as n, sum(cents)::int as cents, sum(${OURS})::int as ours, sum(${TOOK}) as fees, coalesce(sum(s.n), 0)::int as said from passes left join s on s.id = passes.id group by kind`), each]);
  return new Map(list.map((k) => {
    const took = k.said * (cost || 0);
    return [k.kind, { n: k.n, said: k.said, cost: took, profit: (k.kind === 'paid' ? keptOf(k.cents, k.fees / 100, k.cents - k.ours) : 0) - took }];
  }));
}
/** All that one player has or had, the newest first, also those that are over or went back. each: what an answer costs: whoever asks often keeps it for a while. */
export const owned = async (player: string, each: Promise<number | null> = answer()): Promise<Code[]> =>
  priced(await (await db()).select({ ...getTableColumns(passes), fine: FINER, sort: SORT }).from(passes).where(eq(passes.playerId, player)).orderBy(desc(passes.createdAt), desc(passes.id)), each);
/** With the answers that each had, what these cost and what is left of its price. */
async function priced(list: (Omit<typeof passes.$inferSelect, 'fine'> & { fine: boolean })[], price: Promise<number | null>): Promise<Code[]> {
  const pots = list.flatMap((p) => [`paid:${p.id}:turn`, `friend:${p.id}:turn`]);
  const [went, used, each] = await Promise.all([
    pots.length ? rows<{ key: string; n: number; most: number }>(sql`select key, sum(n)::int as n, max(n)::int as most from usage where ${inArray(sql`key`, list.map((p) => MOVED + p.id))} group by key`) : [],
    pots.length ? rows<{ key: string; n: number }>(sql`select key, sum(n)::int as n from usage where ${inArray(sql`key`, pots)} group by key`) : [],
    price,
  ]), moves = new Map(went.map((u) => [u.key.slice(MOVED.length), u])), said = new Map(used.map((u) => [u.key.split(':')[1], u.n]));
  return list.map((p) => {
    const n = said.get(p.id) || 0, cost = n * (each || 0), back = p.kind === 'paid' ? gone(p) : 0;
    return {
      id: p.id, code: p.code, kind: p.kind as Kind, fine: p.fine, skip: p.skip, name: p.name, hours: p.hours, cents: p.cents, back, sort: p.sort, player: p.playerId, at: p.createdAt, until: p.until, moved: moves.get(p.id)?.n || 0, most: moves.get(p.id)?.most || 0, said: n, cost, profit: (p.kind === 'paid' ? kept(p.cents, back, p.createdAt) : 0) - cost, untold: p.untold, waits: !p.refundedAt && unbegun(p, Date.now()), things: p.things || [],
      is: p.refundedAt ? 'gone' : !p.until ? 'new' : +p.until > Date.now() ? 'good' : 'over',
    };
  });
}

/** What a player drives with. kind, name, fine, skip, until: of the pass they are using now; without one they drive for nothing. bought: the cents they have paid for passes so far, also for those that are over, without what went back to them. */
export type Holder = { now: { kind: Kind; name: string | null; fine: boolean; skip?: true; until: number } | null; bought: number; free: Kind[] }; // bought: cents. free: the kinds of code that nobody paid for and that they have or had
/** Of these players, those who have or had one. */
export async function holders(players: string[]): Promise<Map<string, Holder>> {
  const all = new Map<string, Holder>();
  if (!players.length) return all;
  const list = await (await db()).select({ ...getTableColumns(passes), fine: FINER }).from(passes).where(and(inArray(passes.playerId, players), isNull(passes.refundedAt))).orderBy(passes.until);
  for (const p of list) {
    const h = all.get(p.playerId!) || { now: null, bought: 0, free: [] }, until = +(p.until || 0), kind = p.kind as Kind;
    if (kind === 'paid') h.bought += p.cents - gone(p);
    else if (!h.free.includes(kind)) h.free.push(kind);
    if (!h.now && until > Date.now()) h.now = { kind, name: p.name, fine: p.fine, ...(p.skip && { skip: p.skip as true }), until }; // they stand one after the other, and the first that is not over is the one in use
    all.set(p.playerId!, h);
  }
  return all;
}
