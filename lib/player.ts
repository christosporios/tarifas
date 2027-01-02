// Everything about one player at one glance, for the card that opens in /admin from wherever they stand (app/admin/(in)/player.tsx), and for Claude.
// A player is a browser, not a person: whoever deletes the cookie is somebody new.
import { sql } from 'drizzle-orm';
import { FIRST } from '../src/cities/signs.js';
import { around } from './bans';
import { ties } from './circles';
import { type Given, claims } from './claims';
import { cityOf, everywhere, type Id, streets } from './city';
import { holders, owned, type Code, type Holder, type Kind } from './codes';
import { rows } from './db';
import { answer } from './money';
import { strikes, transcript, type Talk } from './moderate';
import { circle } from './referrals';
import { handed } from './left';
import { type Has, holds, trail } from './moves';
import { type Deed, deed } from './deeds';
import { before, things } from './saves';
import { settled } from './settings';
import { shifts as whole } from './shifts';

export type Player = {
  id: string;
  /** taxi: the one they drive, or the last one we know of. */
  taxi: number | null; here: { city: Id; since: number; street: string; ride: boolean; away: boolean } | null;
  quiet: number; banned: number; parked: number; // until when they may not speak on the radio, not come in, and have no cab because they drove into others (lib/rams.ts), or 0
  first: number | null; last: number | null; shifts: number; seconds: number; km: number; rides: number; today: number;
  days: number; byDay: Day[]; // on how many different days they began a shift, by the calendar of Athens, and the last DAYS of them one by one, today last
  touch: boolean | null; stars: number | null; answers: number; // their last shift was on a phone or tablet, the stars of their rides on average, and how often they said something to a passenger
  cities: { city: Id; shifts: number }[]; // where they have driven, the one with the most shifts first
  pass: Holder['now']; bought: number; free: Kind[]; // cents, and the kinds of code that nobody paid for
  passes: Pass[]; cost: number; profit: number; // all they have or had, the newest first, and in euros what the answers on them cost and what they leave together: estimates, see everyCode in lib/codes.ts
  friends: Awaited<ReturnType<typeof circle>>; // whom they have brought, and who has sent them
  ties: Awaited<ReturnType<typeof ties>>; // their friends in the game
  known: Awaited<ReturnType<typeof around>>; // their addresses, and who else came from there
  moves: { at: number; from: string | null; to: string | null; gone: boolean }[]; // when what they have came from another device, or went to one, and under which number it stands there. gone: what they had was wiped, because that came in its place
  progress: Has | null; // what they have with us now, which a code could take to another browser
  handed: Awaited<ReturnType<typeof handed>>; // from whom a pass of theirs came without the progress, or to whom one went
  claims: Given[]; // who has asked for it from us, and which admin made a code (lib/claims.ts)
  before: Awaited<ReturnType<typeof before>>; // what they had before a new game, which can be brought back
  cab: string[] | null; // the things in it that stay, by the names of src/game/bought.js. null: we have nothing of theirs yet
  deed: Deed | null; // their own cab: its plate and what stands on its doors
  strikes: number; said: Pick<Talk, 'id' | 'city' | 'channel' | 'at' | 'text' | 'strike' | 'trouble'>[]; lines: number; // the last things they said on it, and how many there are
};
export type Day = { day: string; seconds: number; shifts: number; rides: number };
/** One of their passes, as lib/codes.ts counts it, without the code itself. at, until: milliseconds. */
export type Pass = Pick<Code, 'kind' | 'fine' | 'skip' | 'name' | 'hours' | 'cents' | 'back' | 'said' | 'cost' | 'profit' | 'untold' | 'waits' | 'is'> & { at: number; until: number | null };
const WHOLE = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/, SHORT = /^[\da-f]{8}$/, LAST = 5;
export const DAYS = 14; // that the card shows one by one
const KEEP = 600_000; // milliseconds
let price: { at: number; is: Promise<number | null> } | null = null;
/** What an answer costs, asked for every ten minutes at most: a card that is open looks every few seconds, and it hardly changes. */
const each = () => (price && Date.now() - price.at < KEEP ? price : (price = { at: Date.now(), is: answer().catch(() => null) })).is;
const DATE = sql.raw(`to_char((started_at at time zone 'Europe/Athens')::date, 'YYYY-MM-DD')`);

/** The whole id of somebody by its first eight letters, which is how they are called where people and Claude read it. */
export async function named(name: string): Promise<string | null> {
  if (WHOLE.test(name)) return name;
  if (!SHORT.test(name)) return null;
  const known = await rows<{ id: string }>(sql`select id from players where id between ${`${name}-0000-0000-0000-000000000000`}::uuid and ${`${name}-ffff-ffff-ffff-ffffffffffff`}::uuid limit 2`);
  return known.length === 1 ? known[0].id : null;
}
/** who: an id, its first eight letters, or the number of a taxi that is being driven now, in the city `at`: every city has a number 7. Null: there is nobody by that name. By a whole id there always is: of somebody who has only just come, or had everything about them deleted, we know nothing else. */
export async function player(who: string | number, at: Id = FIRST): Promise<Player | null> {
  const here = (await everywhere()).flatMap(({ city, now }) => now.drivers.map((d) => ({ ...d, city }))).find((d) => (typeof who === 'number' ? d.city === at && d.licence === who : d.id.startsWith(who))), id = here?.id || (typeof who === 'string' && (await named(who)));
  if (!id) return null;
  const now = Date.now(), [[p], shifts, rode, has, mine, bad, talks, { quiet, banned, parked }, street, known, friends, went, had, cab, tied, owns, progress, asked, gave] = await Promise.all([
    rows<{ first: number; last: number; touch: boolean | null; answers: number }>(sql`
      select (extract(epoch from created_at) * 1000)::float8 as first, (extract(epoch from seen_at) * 1000)::float8 as last, (select touch from sessions where player_id = ${id} order by started_at desc limit 1) as touch, (select count(*)::int from answers where player_id = ${id}) as answers
      from players where id = ${id}`),
    rows<{ day: string; city: string; shifts: number; seconds: number; km: number }>(sql`select ${DATE} as day, city, count(*)::int as shifts, coalesce(sum(seconds), 0)::int as seconds, coalesce(sum(km), 0)::float8 as km from sessions where player_id = ${id} group by 1, 2`),
    rows<{ day: string; rides: number; stars: number; rated: number }>(sql`select ${DATE} as day, count(*)::int as rides, coalesce(sum(stars), 0)::float8 as stars, count(stars)::int as rated from rides where player_id = ${id} and outcome = 'paid' group by 1`),
    holders([id]), owned(id, each()), strikes(id), transcript({ player: id }), settled(), here ? streets(here.city) : null, around(id), circle(id), trail(id), before(id), things(id), ties(id), deed(id), holds(id), claims(id, 10), handed(id),
  ]);
  const sum = <T,>(list: T[], of: (one: T) => number) => list.reduce((n, one) => n + of(one), 0), still = (t = 0) => (t > now ? t : 0), pass = has.get(id), rated = sum(rode, (r) => r.rated);
  const today = new Date(now).toLocaleDateString('sv', { timeZone: 'Europe/Athens' }), last = Array.from({ length: DAYS }, (_, i) => new Date(Date.parse(`${today}T12:00Z`) - (DAYS - 1 - i) * 86400e3).toISOString().slice(0, 10));
  const cities = [...Map.groupBy(shifts, (s) => s.city)].map(([city, on]) => ({ city: cityOf(city), shifts: sum(on, (s) => s.shifts) })).sort((a, b) => b.shifts - a.shifts || (a.city < b.city ? -1 : 1));
  return {
    id, taxi: here?.licence ?? talks.talks[0]?.licence ?? null, here: here ? { city: here.city, since: here.since, street: street?.[here.licence] || '', ride: here.ride, away: here.away } : null,
    quiet: still(quiet[id]), banned: still(banned[id]), parked: still(parked[id]),
    first: p?.first ?? null, last: p?.last ?? null, shifts: sum(shifts, (s) => s.shifts), seconds: sum(shifts, (s) => s.seconds), km: sum(shifts, (s) => s.km), cities, rides: sum(rode, (r) => r.rides), today: rode.find((r) => r.day === today)?.rides || 0,
    days: new Set(shifts.map((s) => s.day)).size, byDay: last.map((day) => { const on = shifts.filter((s) => s.day === day); return { day, seconds: sum(on, (s) => s.seconds), shifts: sum(on, (s) => s.shifts), rides: rode.find((r) => r.day === day)?.rides || 0 }; }),
    touch: p?.touch ?? null, stars: rated ? sum(rode, (r) => r.stars) / rated : null, answers: p?.answers || 0,
    pass: pass?.now || null, bought: pass?.bought || 0, free: pass?.free || [], passes: mine.map(({ kind, fine, skip, name, hours, cents, back, said, cost, profit, untold, waits, is, at, until }) => ({ kind, fine, skip, name, hours, cents, back, said, cost, profit, untold, waits, is, at: +at, until: until && +until })), cost: sum(mine, (c) => c.cost), profit: sum(mine, (c) => c.profit), friends, ties: tied, known,
    moves: went.map((m) => ({ at: m.at, from: m.to === id ? m.from : null, to: m.to === id ? null : m.to, gone: m.gone === id })), progress, claims: asked, handed: gave, before: had, cab, deed: owns,
    strikes: bad.length, said: talks.talks.slice(0, LAST).map(({ id, city, channel, at, text, strike, trouble }) => ({ id, city, channel, at, text, strike, trouble })), lines: talks.of || 0,
  };
}
export const ORDERS = ['hours', 'rides', 'days'] as const;
export type Order = (typeof ORDERS)[number];
const COLUMN: Record<Order, string> = { hours: 'seconds', rides: 'rides', days: 'days' };
/** days: different ones on which they began a shift, by the calendar of Athens. rides: brought to their end. last: when they were last at the wheel. bought: cents for passes, without what went back. free: the kinds of code that nobody paid for and that they have or had. */
export type Top = { id: string; days: number; shifts: number; seconds: number; rides: number; last: number; pass: Holder['now']; bought: number; free: Kind[] };
type Row = Pick<Top, 'id' | 'days' | 'shifts' | 'seconds' | 'rides' | 'last'>;
const FRESH = 60_000, counted = new Map<string, { at: number; is: Promise<Row[]> }>(); // milliseconds. The count goes over every shift there ever was, and get_stats is asked often: whoever asks for the same within a minute gets the same
/** The players with the most hours at the wheel, rides or days, in all cities together and since the first day, the first of them first. Who is level in rides or days comes by the hours. What they paid is read anew every time: an admin can change it. */
export async function top(by: Order = 'hours', most = 20): Promise<Top[]> {
  const key = `${by} ${most}`, was = counted.get(key), now = was && Date.now() - was.at < FRESH ? was : { at: Date.now(), is: rows<Row>(sql`
    select * from (
      select s.player_id as id, count(distinct (s.started_at at time zone 'Europe/Athens')::date)::int as days, count(*)::int as shifts, coalesce(sum(s.seconds), 0)::int as seconds, coalesce(max(r.n), 0)::int as rides, (extract(epoch from max(s.seen_at)) * 1000)::float8 as last
      from sessions s left join (select player_id, count(*)::int as n from rides where outcome = 'paid' group by player_id) r on r.player_id = s.player_id group by s.player_id
    ) p order by ${sql.raw(COLUMN[by] || COLUMN.hours)} desc, seconds desc, id limit ${most}`) };
  if (now !== was) counted.set(key, now), now.is.catch(() => counted.get(key) === now && counted.delete(key));
  const list = await now.is, has = await holders(list.map((p) => p.id));
  return list.map((p) => { const h = has.get(p.id); return { ...p, pass: h?.now || null, bought: h?.bought || 0, free: h?.free || [] }; });
}
/** One who was at the wheel lately. turns: all their shifts since the first day, the oldest first: when each began, and for how many seconds they drove in it. seconds: of those that began in the hours that were asked for. */
export type Lately = { id: string; seconds: number; ever: number; days: number; rides: number; touch: boolean; turns: [at: number, seconds: number][]; bought: number; free: Kind[] };
/** Everybody who began a shift in the last so many hours, in all cities together, who drove the longest in them first. A shift is what it is in lib/shifts.ts. */
export async function droveIn(hours: number): Promise<Lately[]> {
  const from = Date.now() - hours * 3600e3, list = await rows<{ id: string; at: number; day: string; seconds: number; touch: boolean; rides: number }>(sql`
    with w as (${whole(sql`player_id in (select player_id from sessions where started_at >= ${new Date(from).toISOString()}::timestamptz)`)}), r as (select player_id, count(*)::int as n from rides where outcome = 'paid' group by player_id)
    select w.player_id as id, (extract(epoch from w.started_at) * 1000)::float8 as at, ${DATE} as day, w.seconds, w.touch, coalesce(r.n, 0)::int as rides from w left join r using (player_id) order by w.started_at, w.id`);
  const by = Map.groupBy(list, (s) => s.id), has = await holders([...by.keys()]), sum = (l: typeof list) => l.reduce((n, s) => n + s.seconds, 0);
  return [...by].map(([id, l]) => ({ id, seconds: sum(l.filter((s) => s.at >= from)), ever: sum(l), days: new Set(l.map((s) => s.day)).size, rides: l[0].rides, touch: l.at(-1)!.touch, turns: l.map((s) => [s.at, s.seconds] as [number, number]), bought: has.get(id)?.bought || 0, free: has.get(id)?.free || [] }))
    .filter((p) => p.turns.at(-1)![0] >= from).sort((a, b) => b.seconds - a.seconds || (a.id < b.id ? -1 : 1));
}
/** Who is kept out of the city now, whoever comes back last at the end. */
export async function barred() {
  const now = Date.now();
  return Object.entries((await settled()).banned).filter(([, until]) => until > now).map(([player, until]) => ({ player, until })).sort((a, b) => a.until - b.until);
}
