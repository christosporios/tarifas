// Today so far beside yesterday up to the same time of day, and what happened last: the first page of /admin. Days are Athens days.
import { sql } from 'drizzle-orm';
import { FIRST } from '../src/cities/signs.js';
import { FEW, type Jam } from '../server/jam';
import { type Ail, ails } from './box';
import { type Handover, type Id, traffic } from './city';
import { type Left, left, short } from './credits';
import { about } from './crowd';
import { rows } from './db';
import { machines } from './front';
import { today } from './guard';
import { kept } from './minute';
import { quarrel } from './moderate';
import { OURS } from './money';
import type { Kind } from './passes';
import { sells } from './pay';
import { drove } from './period';
import { SORT } from './prices';
import { type Spent, spent } from './spent';
import type { Towns } from './towns';
import { type Lately as Voices, bad, early, lately } from './late';

export const START = sql`(${today}::timestamp at time zone 'Europe/Athens')`; // when today began

/** players: also those who had begun the day before and drove on past midnight. hours: of play. sold, paid: payments and what they brought in euros, without what went back. spoke: different drivers on the wireless. */
export type SoFar = { players: number; fresh: number; hours: number; rides: number; sold: number; paid: number; spoke: number };
export async function until(back: 0 | 1): Promise<SoFar> {
  const from = sql`(${START} - ${back}::int * interval '1 day')`, to = sql`(now() - ${back}::int * interval '1 day')`, within = (col: string) => sql`${sql.raw(col)} >= ${from} and ${sql.raw(col)} < ${to}`;
  const [r] = await rows<SoFar>(sql`
    select (select count(distinct player_id) from sessions where ${drove(from)} and started_at < ${to})::int as players,
           (select count(*) from players p where ${within('p.created_at')} and exists (select 1 from sessions s where s.player_id = p.id))::int as fresh,
           (select coalesce(sum(least(seconds, extract(epoch from ${to} - started_at))), 0) from sessions where ${within('started_at')})::float / 3600 as hours,
           (select count(*) from rides where outcome = 'paid' and ${within('started_at')})::int as rides,
           (select count(*) from passes where kind = 'paid' and refunded_at is null and ${within('created_at')})::int as sold,
           (select coalesce(sum(${OURS}), 0) from passes where kind = 'paid' and ${within('created_at')})::float / 100 as paid,
           (select count(distinct s.player_id) from events e join sessions s on s.visit = e.visit where e.what = 'air' and e.how = 'spoke' and ${within('e.at')})::int as spoke`);
  return r;
}

/** How many were driving and waiting yesterday in this very minute, in all cities together. Where a city was just being replaced by a new version, the last minute that it noted before. Null: none of them noted anything. */
export type Then = { driving: number; waiting: number };
async function minute(): Promise<Then | null> {
  const then = sql`(at <= now() - interval '1 day' and at > now() - interval '1 day 5 minutes')`;
  const [r] = await rows<{ [k in keyof Then]: number | null }>(sql`
    select sum(free + paid)::int as driving, sum(waiting)::int as waiting from (
      select distinct on (town) free, paid, waiting from (select ${FIRST}::text as town, at, free, paid, waiting from crowd where ${then} union all select town, at, free, paid, waiting from towns where ${then}) c order by town, at desc) m`);
  return r.driving === null ? null : { driving: r.driving, waiting: r.waiting || 0 };
}

/** at: hours since midnight. then: yesterday until this time of day; of a shift that went on past it only what fits before it. minute: yesterday at this moment. came: in each hour of the day, how many drove for the first time on that day, today and yesterday. Whoever was driving at midnight is in the first. */
export type Today = { at: number; now: SoFar; then: SoFar; minute: Then | null; came: [now: number[], then: number[]] };
export async function sofar(): Promise<Today> {
  const [now, then, was, first, [{ at }]] = await Promise.all([
    until(0), until(1), minute(),
    rows<{ now: boolean; hour: number; n: number }>(sql`
      with d as (select ${START} - back * interval '1 day' as start, back from generate_series(0, 1) back),
           f as (select back, greatest(min(started_at), start) at time zone 'Europe/Athens' as t from sessions join d on (started_at >= start or drove_at >= start) and started_at < start + interval '1 day' group by player_id, back, start)
      select back = 0 as now, extract(hour from t)::int as hour, count(*)::int as n from f group by 1, 2`),
    rows<{ at: number }>(sql`select (extract(epoch from now() - ${START}) / 3600)::float8 as at`),
  ]);
  const by = (is: boolean) => Array.from({ length: 24 }, (_, h) => first.find((r) => r.now === is && r.hour === h)?.n || 0);
  return { at, now, then, minute: was, came: [by(true), by(false)] };
}

export const QUEUE = 10; // waiting: from here on a queue is news. It is never a warning: a long one only means that many want to play
/** A payment (played: seconds that they had driven before it, null if nobody knows who it was), a strike on the wireless, a story with full marks, a queue that grew past QUEUE, a new version of a city server, or news of ours that went out. */
export type Item = { at: number } & (
  | { what: 'buy'; cents: number; hours: number; fine: boolean; sort: Kind | null; player: string | null; played: number | null }
  | { what: 'strike'; player: string; licence: number; city: string; kind: string; counts: boolean }
  | { what: 'tale'; ride: string; player: string; city: string; title: string }
  | { what: 'queue'; city: string }
  | { what: 'version'; city: string; took: number; drove: number; back: number }
  | { what: 'news'; id: string; title: string });
export const BEST = 2.75; // of 3: a story from here on is one to read

/** What happened in the last hours, the latest first. run: what the city servers say of the last time a new version took over. */
export async function latest(run: { city: string; now: { handover?: Handover | null } }[] = [], cities: string[] = [FIRST], hours = 24): Promise<Item[]> {
  const since = sql`now() - ${hours}::int * interval '1 hour'`, ms = (col: string) => sql`(extract(epoch from ${sql.raw(col)}) * 1000)::float8 as at`;
  const [buys, strikes, tales, news, ...queues] = await Promise.all([
    rows<Item>(sql`select 'buy' as what, ${ms('p.created_at')}, cents, hours, fine, (${SORT}) as sort, player_id as player, case when player_id is null then null else (select coalesce(sum(seconds), 0)::int from sessions s where s.player_id = p.player_id and s.started_at < p.created_at) end as played
      from passes p where kind = 'paid' and refunded_at is null and created_at > ${since}`),
    rows<Item>(sql`select 'strike' as what, ${ms('at')}, player_id as player, licence, city, strike as kind, counts from talks where strike is not null and at > ${since}`),
    rows<Item>(sql`select 'tale' as what, ${ms('r.started_at')}, r.id as ride, r.player_id as player, s.city, r.title from rides r join sessions s on s.id = r.session_id where r.score >= ${BEST} and r.title is not null and r.started_at > ${since} order by r.started_at desc limit 12`),
    rows<Item>(sql`select 'news' as what, ${ms('at')}, id, title from updates where at > ${since} and at <= now()`),
    ...cities.map((city) => rows<Item>(sql`select 'queue' as what, ${ms('at')}, ${city}::text as city from (select at, waiting, lag(waiting) over (order by at) as was from ${about('crowd', city)} where at > ${since}) c where waiting > ${QUEUE} and was <= ${QUEUE}`)),
  ]);
  const versions = run.flatMap(({ city, now: { handover: h } }): Item[] => (h && h.at > Date.now() - hours * 3600e3 ? [{ what: 'version', at: h.at, city, took: h.took, drove: h.drove, back: h.back.filter((t) => t <= 3000).length }] : []));
  return [...buys, ...strikes, ...tales, ...news, ...queues.flat(), ...versions].sort((a, b) => b.at - a.at);
}

export const HELD = 20 * 60_000; // milliseconds: in the rush hour of the game queues take a quarter of an hour to clear
/** Of the jams that a city tells of, those that are more than a rush hour: FEW cars and more have stood there for LASTS, and the first of them for HELD. */
const stuck = (jams: Jam[] = []) => jams.filter((j) => (j.long || 0) >= FEW && Date.now() - (j.stood ?? j.since) >= HELD);
export const TRAM = 300; // seconds that a tram may be held up before somebody should look
/** The trams of a city that are held up for so long: how many, since when the first of them, and where that one is. Every page asks, so the city is asked once a minute at most. */
const blocked = kept(async (city: string) => {
  const t = await traffic(city), [first, ...more] = (t?.trams || []).filter((o) => o.held >= TRAM).sort((a, b) => b.held - a.held);
  return first ? { n: more.length + 1, since: t!.at - first.held * 1000, street: first.street } : null;
});
/** What somebody should look at now: an account for the AI that is empty, the voices coming late and since when (lib/late.ts), the voices running out, a machine short of something (where: the front, or a city, whose server counts too), a city server that does not answer though players may drive there, a quarrel on the wireless in the last hour, payments that are closed, and streets in which the same cars have stood still for longer than in any rush hour, and trams that somebody has kept from going on for TRAM. */
export type Heed = { what: 'voice'; credits: Left } | ({ what: 'late'; since: number; early: boolean } & Voices) | ({ what: 'machine'; where: 'front' | Id } & Ail) | { what: 'city'; city: Id } | { what: 'quarrel'; strikes: number; drivers: number; from: number; to: number } | { what: 'payments' } | { what: 'jam'; city: Id; jams: Jam[] } | { what: 'trams'; city: Id; n: number; since: number; street: string } | ({ what: 'spent' } & Spent);
export async function heed({ list }: Pick<Towns, 'list'>): Promise<Heed[]> {
  const [both, credits, row, empty, since, spoke, trams] = await Promise.all([machines(), left(), quarrel(1), spent(), bad(), lately(), Promise.all(list.map(async (t) => ({ city: t.id, is: t.now && (await blocked(t.id)) })))]), wrong = Object.entries(ails(both)) as ['front' | Id, Ail][];
  return [
    ...empty.map((e) => ({ what: 'spent' as const, ...e })),
    ...(since === null ? [] : [{ ...spoke, what: 'late' as const, since, early: early(spoke) }]),
    ...(short(credits).length ? [{ what: 'voice' as const, credits }] : []),
    ...(sells() ? [] : [{ what: 'payments' as const }]),
    ...list.filter((t) => (!t.now || t.noted) && t.doors !== 'off').map((t) => ({ what: 'city' as const, city: t.id })),
    ...wrong.map(([where, a]) => ({ what: 'machine' as const, where, ...a })),
    ...list.flatMap((t) => { const jams = stuck(t.now?.jams); return jams.length ? [{ what: 'jam' as const, city: t.id, jams }] : []; }),
    ...trams.flatMap(({ city, is }) => (is ? [{ what: 'trams' as const, city, ...is }] : [])),
    ...(row ? [{ what: 'quarrel' as const, ...row }] : []),
  ];
}
