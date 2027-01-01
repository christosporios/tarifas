// Friends in the game: two drivers who found each other on the road, and see from then on when the other one drives, in which city and with which number. Nothing else goes from one to the other: no name, no word, no address. What somebody calls a friend is for their own eyes (`call`).
// It must not become a way to pester somebody. So whoever has asked once never asks the same one again, unless that one asks them. Whoever is refused, removed or blocked is told nothing. How many somebody can ask in a day is counted, and nobody new to the game can ask at all.
// Whoever brings a new player by a link is something else: lib/friends.ts.
import { sql } from 'drizzle-orm';
import { mates } from '../db/schema';
import { close, played } from './bans';
import type { Id } from './city';
import { db, rows } from './db';
import { count } from './guard';
import type { Tx } from './hours';
import { settled } from './settings';
import { child as minor } from './terms';

export const LAPSE = 14; // days that a request waits for an answer. After that it counts as a no
export const DAILY = 10; // how many drivers one can ask in 24 hours
const FULL = 10; // requests that wait for the same driver. More do not reach them
const OPEN = sql`state = 'asked' and at > now() - ${LAPSE}::int * interval '1 day'`;
type State = (typeof mates.$inferSelect)['state'];
type Row = { id: string; from: string; to: string; state: State; city: Id; fromCab: number; toCab: number; fromSays: string | null; toSays: string | null; open: boolean };
const COLS = sql`id, from_id as "from", to_id as "to", state, city, from_cab as "fromCab", to_cab as "toCab", from_says as "fromSays", to_says as "toSays", (${OPEN}) as open`;

/** One after the other for all that these players do here, on whichever connection: what one may do depends on what the other has just done. */
export const turns = async (t: Tx, ...ids: string[]) => { for (const id of [...new Set(ids)].sort()) await rows(sql`select pg_advisory_xact_lock(hashtextextended(${`mates ${id}`}, 0))`, t); };
/** All numbers of whoever has one of these: a player who went to another device has a new one there, and the old one is still good in the browser that they left. of: the one that was asked about. `offset 0`: one after the other by the index. Postgres takes them for many more than they are, and went through all players twice, several times a second. */
const numbers = (of: string[], t?: Tx) => rows<{ of: string; id: string }>(sql`
  with recursive up (o, id, went) as (select id, id, went_id from players where id = any (${`{${of.join(',')}}`}::uuid[]) union select up.o, p.id, p.went_id from up cross join lateral (select id, went_id from players where id = up.went offset 0) p),
    down (o, id) as (select o, id from up where went is null union select down.o, p.id from down cross join lateral (select id from players where went_id = down.id offset 0) p)
  select o as "of", id from down`, t);

/** Where somebody drives now. */
export type Cab = { city: string; licence: number };
/** says: what this player calls them. */
export type Friend = { id: string; says?: string; was: number; met: string; since: number; now?: Cab };
export type Mates = { asks: { id: string; was: number; met: string; at: number }[]; friends: Friend[]; blocked: { id: string; says?: string; was: number; met: string }[]; shy: boolean };
/** What the page «Φίλοι» shows. where: who drives now, by their numbers, which stay here. Of whom they have asked and not heard from it says nothing, or they could see that somebody has refused. Of whoever has asked not where they drive now, and of a child nothing: only friends see that. */
export async function list(player: string, where: Map<string, Cab> = new Map()): Promise<Mates> {
  const [{ quiet }, all, [me]] = await Promise.all([
    settled(),
    rows<Row & { at: number; since: number }>(sql`select ${COLS}, (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from since) * 1000)::float8 as since from mates
      where (to_id = ${player} and (state in ('friends', 'blocked') or ${OPEN})) or (from_id = ${player} and state = 'friends') order by coalesce(since, at) desc`),
    rows<{ shy: boolean }>(sql`select shy from players where id = ${player}`),
  ]);
  const child = (r: Row) => minor(quiet[r.from]) || minor(quiet[r.to]), l = all.filter((r) => r.state !== 'asked' || !child(r));
  const of = (r: Row) => { const mine = r.from === player, now = r.state === 'friends' && !child(r) && where.get(mine ? r.to : r.from), says = mine ? r.fromSays : r.toSays; return { id: r.id, ...(says && { says }), was: mine ? r.toCab : r.fromCab, met: r.city, ...(now && { now }) }; };
  return {
    asks: l.filter((r) => r.state === 'asked').map((r) => ({ ...of(r), at: r.at })).sort((a, b) => a.at - b.at), // a new one comes last, or it would push the buttons away under a finger
    friends: l.filter((r) => r.state === 'friends').map((r) => ({ ...of(r), since: r.since })).sort((a, b) => +!!b.now - +!!a.now),
    blocked: l.filter((r) => r.state === 'blocked').map(of), // whether these drive is none of their business any more
    shy: !!me?.shy,
  };
}

/** sent: it is on its way, or would be if the other one wanted to hear of it: nobody learns the difference. friends: they are now, or were already. new: they have to bring a passenger to the end of a ride first. quiet: not while they are off the wireless. */
export type Asked = 'sent' | 'friends' | 'new' | 'quiet' | 'enough' | 'off';
/** Somebody asks another driver of the same city. deaf: that one has just muted them. mum: they are off the wireless themselves.
    Every request counts, also one that goes nowhere, and before anything else is looked at: or whoever has used up their ten could try all taxis and see by the answer who of them has refused them. */
export async function ask(player: string, cab: number, whom: { id: string; licence: number; deaf?: boolean }, city: string, mum = false): Promise<Asked> {
  const { mates: on, quiet } = await settled();
  if (on === 'off') return 'off';
  if (mum || quiet[player] > Date.now()) return 'quiet';
  if (!(await played(player))) return 'new';
  const d = await db(), said = await d.transaction(async (t): Promise<Asked | 'asked' | 'joined'> => {
    await turns(t, player, whom.id);
    const all = await numbers([player, whom.id], t), us = sql.param(`{${all.flatMap((a) => (a.of === player ? [a.id] : [])).join(',')}}`), themAll = sql.param(`{${all.flatMap((a) => (a.of === player ? [] : [a.id])).join(',')}}`);
    const [{ n }] = await rows<{ n: number }>(sql`select count(*)::int as n from mate_asks where from_id = any (${us}::uuid[]) and at > now() - interval '1 day'`, t);
    if (n >= DAILY) return 'enough';
    await rows(sql`insert into mate_asks (from_id, cab, city) values (${player}, ${whom.licence}::int, ${city})`, t);
    const both = await rows<Row>(sql`select ${COLS} from mates where (from_id = ${player} and to_id = ${whom.id}) or (from_id = ${whom.id} and to_id = ${player}) for update`, t);
    const theirs = both.find((r) => r.from !== player);
    if (both.some((r) => r.state === 'friends')) return 'friends';
    if (minor(quiet[whom.id])) return 'sent'; // of a child nobody is told when they play
    if (theirs?.open) return await join(t, theirs), 'joined'; // both have asked
    const before = await rows(sql`select 1 from mates where (from_id = any (${us}::uuid[]) and to_id = any (${themAll}::uuid[]) and state <> 'friends') or (from_id = any (${themAll}::uuid[]) and to_id = any (${us}::uuid[]) and state = 'blocked') limit 1`, t); // under any number of either
    if (before.length) return 'sent'; // once, and never again. Whom they have blocked themselves they may not know by this number: it stays so until they take it back
    const [them] = await rows<{ shy: boolean; n: number }>(sql`select shy, (select count(*)::int from mates where to_id = ${whom.id} and ${OPEN}) as n from players where id = ${whom.id}`, t);
    if (!them || them.shy || them.n >= FULL) return 'sent';
    const no = whom.deaf || (await close(player, sql`select from_id from mates where to_id = ${whom.id} and state in ('blocked', 'no')`, t)); // the second: somebody whom they have refused may be back in another browser
    const made = await rows(sql`insert into mates (from_id, to_id, state, city, from_cab, to_cab) values (${player}, ${whom.id}, ${no ? 'no' : 'asked'}, ${city}, ${cab}::int, ${whom.licence}::int) on conflict do nothing returning id`, t);
    return made.length && !no ? 'asked' : 'sent';
  });
  if (said === 'asked') return await count({ 'mates:asked': 1 }), 'sent';
  if (said === 'joined') return await count({ 'mates:friends': 1 }), 'friends';
  return said;
}
/** They are friends from now on. One line is enough for both. */
async function join(t: Tx, { id, from, to }: Pick<Row, 'id' | 'from' | 'to'>) {
  await rows(sql`update mates set state = 'friends', since = now() where id = ${id}`, t);
  await rows(sql`delete from mates where from_id = ${to} and to_id = ${from}`, t);
}

export const DOES = ['yes', 'no', 'drop', 'block', 'free'] as const;
/** yes, no: to a request. drop: not friends any more. block: somebody who has asked, or a friend. free: takes that back. The other one is told of none of it but a yes. False if there is nothing by that name that they can do this to. */
export async function answer(player: string, id: string, what: (typeof DOES)[number]): Promise<boolean> {
  const { quiet } = await settled(), done = await (await db()).transaction(async (t) => {
    const [pair] = await rows<Pick<Row, 'from' | 'to'>>(sql`select from_id as "from", to_id as "to" from mates where id = ${id}::uuid and (from_id = ${player} or to_id = ${player})`, t);
    if (!pair) return false;
    await turns(t, pair.from, pair.to);
    const [r] = await rows<Row>(sql`select ${COLS} from mates where id = ${id}::uuid and (from_id = ${player} or to_id = ${player}) for update`, t);
    if (!r) return false;
    const asked = r.open && r.to === player, friends = r.state === 'friends';
    if (what === 'yes') return asked && !minor(quiet[r.from]) && !minor(quiet[r.to]) && (await join(t, r), true);
    if (what === 'free') return r.state === 'blocked' && r.to === player && (await rows(sql`update mates set state = 'no', to_says = null where id = ${r.id}`, t), true); // one hears them again, and they still do not ask
    if (what === 'no' ? !asked : what === 'drop' ? !friends : !asked && !friends) return false;
    // from now on the line says that the other one may not ask, also if it was this one who had asked once
    const state = what === 'block' ? 'blocked' : 'no';
    await rows(sql`delete from mates where from_id = ${player} and to_id = ${r.from === player ? r.to : r.from} and state = 'asked'`, t); // what they had asked themselves. That the other one does not want to be asked by them stays
    // what the other one called them goes, and what they called the other one stays only with a block, to know who it is
    const says = what === 'block' ? (r.to === player ? r.toSays : r.fromSays) : null;
    if (r.to === player) await rows(sql`update mates set state = ${state}, since = null, from_says = null, to_says = ${says} where id = ${r.id}`, t);
    else await rows(sql`delete from mates where from_id = ${r.to} and to_id = ${player}`, t), await rows(sql`update mates set state = ${state}, since = null, from_id = to_id, to_id = from_id, from_cab = to_cab, to_cab = from_cab, from_says = null, to_says = ${says} where id = ${r.id}`, t);
    return true;
  });
  if (done) await count({ [`mates:${{ yes: 'friends', no: 'no', drop: 'dropped', block: 'blocked', free: 'freed' }[what]}`]: 1 });
  return done;
}
export const LONG = 24; // letters of what one calls a friend
/** What they call a friend, for themselves: the number of a taxi is another one in each shift. The other one is not told, and nobody else sees it. Empty: only the number again. */
export async function call(player: string, id: string, says: string): Promise<boolean> {
  const is = [...says.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, LONG).join('').trim() || null;
  return (await rows(sql`update mates set from_says = case when from_id = ${player} then ${is} else from_says end, to_says = case when to_id = ${player} then ${is} else to_says end
    where id = ${id}::uuid and state = 'friends' and (from_id = ${player} or to_id = ${player}) returning id`)).length > 0;
}
/** Whether nobody can ask them. */
export const hide = (player: string, shy: boolean) => rows(sql`update players set shy = ${shy} where id = ${player}`);

/** What the city has to know of those who are there (server/city.ts). was: as which taxi the first of them knows the second, and says: what they call them. */
export type Circle = { friends: { id: string; of: string; is: string; was: number; since: number; says?: string | null }[]; asks: { of: string; was: number; at: number }[]; blocked: { by: string; whom: string }[] };
export async function circle(here: string[]): Promise<Circle> {
  const { mates: on, quiet } = await settled();
  if (!here.length) return { friends: [], asks: [], blocked: [] };
  const at = new Map<string, string[]>(); // under any of their numbers, who of those here it is
  for (const { of, id } of await numbers(here)) at.set(id, [...(at.get(id) || []), of]);
  const all = sql.param(`{${here.join(',')}}`), every = sql.param(`{${[...at.keys()].join(',')}}`), l = await rows<Row & { at: number; since: number }>(sql`
    select ${COLS}, (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from since) * 1000)::float8 as since from mates
    where (state = 'friends' and from_id = any (${all}::uuid[]) and to_id = any (${all}::uuid[])) or (state = 'blocked' and from_id = any (${every}::uuid[]) and to_id = any (${every}::uuid[])) or (to_id = any (${all}::uuid[]) and ${OPEN})`);
  const blocked = l.filter((r) => r.state === 'blocked').flatMap((r) => (at.get(r.to) || []).flatMap((by) => (at.get(r.from) || []).map((whom) => ({ by, whom }))));
  if (on === 'off') return { friends: [], asks: [], blocked }; // whoever is blocked stays so
  const known = l.filter((r) => !minor(quiet[r.from]) && !minor(quiet[r.to])); // nobody is told when a child plays, also not who was a friend before we knew
  return {
    friends: known.filter((r) => r.state === 'friends').flatMap(({ id, from, to, fromCab, toCab, fromSays, toSays, since }) => [{ id, of: from, is: to, was: toCab, since, says: fromSays }, { id, of: to, is: from, was: fromCab, since, says: toSays }]),
    asks: known.filter((r) => r.state === 'asked').map((r) => ({ of: r.to, was: r.fromCab, at: r.at })),
    blocked,
  };
}

const STRONG: State[] = ['blocked', 'friends', 'no', 'asked'];
/** The same player goes on under another number (lib/moves.ts): their friends go along, and so does everybody who does not want to be asked by them. was: the numbers until now. Where two of them knew the same driver, one line stays, and a block goes before everything else. */
export async function carry(t: Tx, was: string[], to: string) {
  await turns(t, 'move'); // two who know each other may go at the same moment
  await turns(t, ...was, to);
  const olds = new Set([...was, to]), now = (id: string) => (olds.has(id) ? to : id), all = sql.param(`{${[...olds].join(',')}}`);
  const l = await rows<Row>(sql`select ${COLS} from mates where from_id = any (${all}::uuid[]) or to_id = any (${all}::uuid[]) order by at for update`, t);
  const best = new Map<string, Row>(), key = (r: Row) => `${now(r.from)} ${now(r.to)}`, back = (r: Row) => `${now(r.to)} ${now(r.from)}`;
  for (const r of l.sort((a, b) => STRONG.indexOf(a.state) - STRONG.indexOf(b.state))) {
    const other = best.get(back(r));
    if (now(r.from) === now(r.to) || best.has(key(r)) || other?.state === 'friends' || (r.state === 'friends' && other?.state === 'blocked')) continue;
    best.set(key(r), r);
  }
  const stay = new Set([...best.values()].map((r) => r.id));
  for (const r of l) if (!stay.has(r.id)) await rows(sql`delete from mates where id = ${r.id}`, t);
  for (const r of best.values()) await rows(sql`update mates set from_id = ${now(r.from)}, to_id = ${now(r.to)} where id = ${r.id}`, t);
  await rows(sql`update players set went_id = ${to} where id = any (${all}::uuid[]) and id <> ${to}`, t);
  await rows(sql`update mate_asks set from_id = ${to} where from_id = any (${all}::uuid[])`, t);
  await rows(sql`update players set shy = true where id = ${to} and exists (select from players where id = any (${all}::uuid[]) and shy)`, t);
}
/** For their own copy of what we have. What became of a request that they sent is not in it, only that they sent it: the rest is about the other one. */
export async function own(player: string) {
  const [l, asked] = await Promise.all([
    rows<{ state: State; cab: number; says: string | null; city: string; at: string; since: string | null }>(sql`
      select state, case when from_id = ${player} then to_cab else from_cab end as cab, case when from_id = ${player} then from_says else to_says end as says, city, at, since from mates
      where to_id = ${player} or (from_id = ${player} and state = 'friends') order by at`),
    rows<{ taxi: number; city: string; at: string }>(sql`select cab as taxi, city, at from mate_asks where from_id = ${player} order by at`),
  ]);
  return [...asked.map((r) => ({ ...r, is: 'you asked' })), ...l.map(({ state, cab, says, ...r }) => ({ taxi: cab, ...(says && { you_call_them: says }), ...r, is: { friends: 'friends', asked: 'asked you', no: 'may not ask you', blocked: 'blocked by you' }[state] }))];
}
