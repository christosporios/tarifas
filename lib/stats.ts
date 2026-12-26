// The numbers about players in /admin. Days are Athens days.
import { and, eq, inArray, sql } from 'drizzle-orm';
import { rides } from '../db/schema';
import { FIRST } from '../src/cities/signs.js';
import { db, rows } from './db';
import { today } from './guard';
import { LEVELS, type Level } from './levels';
import { heard, spent } from './money';

const day = (col: string) => sql.raw(`(${col} at time zone 'Europe/Athens')::date`);

type Totals = { players: number; fresh: number; shifts: number; hours: number; median: number; paid: number; answers: number; score: number | null; back: number | null };

async function totals(from: number, to: number): Promise<Totals> {
  const inside = (col: string) => sql`${day(col)} > ${today} - ${from}::int and ${day(col)} <= ${today} - ${to}::int`;
  const [r] = await rows<Totals>(sql`
    with s as (select * from sessions where ${inside('started_at')}),
         r as (select * from rides where ${inside('started_at')})
    select (select count(distinct player_id) from s)::int as players,
           (select count(*) from players where ${inside('created_at')} and id in (select player_id from s))::int as fresh,
           (select count(*) from s)::int as shifts,
           (select coalesce(sum(seconds), 0) from s)::float / 3600 as hours,
           (select coalesce(percentile_cont(0.5) within group (order by seconds), 0) from s)::float / 60 as median,
           (select count(*) from r where outcome = 'paid')::int as paid,
           (select count(*) from answers where ${inside('created_at')} and theme is distinct from 'way')::int as answers,
           (select avg(score) from r where score is not null)::float as score,
           (select avg((days > 1)::int) from (select count(distinct ${day('started_at')}) as days from sessions where player_id in (select player_id from s) group by player_id) d)::float as back`);
  return r;
}

/** How many played on each of the last days, for how long, and how many rides they brought to their end. */
export const daily = (days: number) => rows<{ day: string; players: number; minutes: number; rides: number }>(sql`
  with r as (select ${day('started_at')} as on_day, count(*)::int as n from rides where outcome = 'paid' and ${day('started_at')} > ${today} - ${days}::int group by 1)
  select to_char(d, 'YYYY-MM-DD') as day, count(distinct s.player_id)::int as players, round(coalesce(sum(s.seconds), 0) / 60.0)::int as minutes, coalesce(max(r.n), 0)::int as rides
  from generate_series(${today} - ${days - 1}::int, ${today}, interval '1 day') d left join sessions s on ${day('s.started_at')} = d::date left join r on r.on_day = d::date group by d order by d`);

export type Done = { all: number; today: number };
/** How many rides each of these players has brought to their end: ever, and today. Whoever has none is not in it. */
export async function done(players: string[]): Promise<Map<string, Done>> {
  if (!players.length) return new Map();
  const list = await (await db()).select({ id: rides.playerId, all: sql<number>`count(*)::int`, today: sql<number>`(count(*) filter (where ${day('started_at')} = ${today}))::int` })
    .from(rides).where(and(inArray(rides.playerId, players), eq(rides.outcome, 'paid'))).groupBy(rides.playerId);
  return new Map(list.map(({ id, ...n }) => [id, n]));
}

/** What today's conversations took. claude, voice, each: in dollars. */
export async function answered() {
  const used = await rows<{ key: string; n: number }>(sql`select 'said' as key, count(*)::int as n from answers where ${day('created_at')} = ${today} union all select key, n from (${heard}) h where day = ${today} union all select key, n from usage where day = ${today} and (key like 'used:%' or key like 'all:%' or key like 'friend:%:turn')`), u = Object.fromEntries(used.map((r) => [r.key, r.n])), { claude, voice } = spent(u);
  return { answers: u.said || 0, own: u['all:own-turn'] || 0, friends: used.reduce((sum, r) => sum + (r.key.startsWith('friend:') ? r.n : 0), 0), claude, voice, each: u.said ? (claude + voice) / u.said : null, letters: u['used:voice-letters'] || 0 };
}

export type Drawn = { touch: boolean; level: Level; hours: number; fell: number };
/** How long was played on each level of detail, in hours. fell: of these, the ones after a machine that was too slow had gone down to it in the middle of a shift. */
export async function drawn(days: number): Promise<Drawn[]> {
  // no page can say more of the levels below than it has played
  const list = await rows<Drawn>(sql`
    with s as (select touch, quality, seconds, thinned, (select coalesce(sum(v::float8), 0) from jsonb_each_text(thinned) t(k, v)) as down from sessions where ${day('started_at')} > ${today} - ${days}::int),
         p as (select touch, quality as level, greatest(seconds - down, 0) as secs, 0 as fell from s
               union all select touch, k, x, x from s, jsonb_each_text(thinned) t(k, v), lateral (select v::float8 * least(1, seconds / nullif(down, 0)) as x) x)
    select touch, level, sum(secs) / 3600 as hours, sum(fell) / 3600 as fell from p group by 1, 2 having sum(secs) > 0`);
  return list.filter((d) => LEVELS.includes(d.level)).sort((a, b) => +a.touch - +b.touch || LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
}
/** The same as parts of the time: of everybody, on computers, on phones and tablets. Null where nobody has played. */
export type Shares = [all: number | null, computers: number | null, phones: number | null];
export function shares(list: Drawn[]) {
  const by = <T,>(how: (part: Drawn[]) => T) => [list, list.filter((d) => !d.touch), list.filter((d) => d.touch)].map(how) as [all: T, computers: T, phones: T];
  const sum = (part: Drawn[], what: 'hours' | 'fell' = 'hours') => part.reduce((n, d) => n + d[what], 0), of = (n: number, part: Drawn[]) => (part.length ? n / sum(part) : null);
  return {
    levels: LEVELS.map((level) => ({ level, of: by((part) => of(sum(part.filter((d) => d.level === level)), part)) })),
    fell: by((part) => of(sum(part, 'fell'), part)), hours: by((part) => sum(part)),
  };
}

/** The same days city by city, for all that somebody drove in: how many players, for how long, and the rides that they brought to their end. players: in all of them, everybody once. both: of those, how many drove in more than one. */
export type ByCity = { list: { city: string; players: number; minutes: number; rides: number }[]; players: number; both: number };
export async function byCity(days: number): Promise<ByCity> {
  const recent = (col: string) => sql`${day(col)} > ${today} - ${days}::int`;
  const [list, [all]] = await Promise.all([
    rows<ByCity['list'][number]>(sql`
      with r as (select s.city, count(*)::int as n from rides r join sessions s on s.id = r.session_id where r.outcome = 'paid' and ${recent('r.started_at')} group by 1)
      select s.city, count(distinct s.player_id)::int as players, round(sum(s.seconds) / 60.0)::int as minutes, coalesce(max(r.n), 0)::int as rides
      from sessions s left join r on r.city = s.city where ${recent('s.started_at')} group by s.city order by players desc, s.city`),
    rows<Omit<ByCity, 'list'>>(sql`select count(*)::int as players, count(*) filter (where cities > 1)::int as both from (select count(distinct city) as cities from sessions where ${recent('started_at')} group by player_id) p`),
  ]);
  return { list, ...all };
}

export async function stats(days: number) {
  const recent = (col: string) => sql`${day(col)} > ${today} - ${days}::int`;
  const [now, before, byDay, steps, hours, machines, asked, talks, played, quality] = await Promise.all([
    totals(days, 0), totals(days * 2, days),
    daily(days),
    rows<{ opened: number; started: number; boarded: number; spoke: number; paid: number }>(sql`
      with s as (select id from sessions where ${recent('started_at')})
      select (select coalesce(sum(n), 0) from usage where key = 'open' and day > ${today} - ${days}::int)::int as opened, (select count(*) from s)::int as started,
             (select count(distinct session_id) from rides where session_id in (select id from s))::int as boarded,
             (select count(distinct r.session_id) from answers a join rides r on r.id = a.ride_id where r.session_id in (select id from s))::int as spoke,
             (select count(distinct session_id) from rides where outcome = 'paid' and session_id in (select id from s))::int as paid`),
    rows<{ hour: number; shifts: number }>(sql`
      select h as hour, count(s.id)::int as shifts from generate_series(0, 23) h left join sessions s on extract(hour from s.started_at at time zone 'Europe/Athens') = h and ${recent('s.started_at')} group by h order by h`),
    rows<{ touch: boolean; shifts: number; minutes: number; ms: number | null; load: number | null }>(sql`
      select touch, count(*)::int as shifts, (percentile_cont(0.5) within group (order by seconds))::float / 60 as minutes, (percentile_cont(0.5) within group (order by frame_ms))::float as ms, (percentile_cont(0.5) within group (order by load_ms))::float / 1000 as load
      from sessions where ${recent('started_at')} group by touch order by touch`),
    questions(days),
    answered(),
    rows<{ bin: number; n: number; median: number; long: number }>(sql`
      with p as (select sum(seconds) / 60.0 as m from sessions where ${recent('started_at')} group by player_id)
      select width_bucket(m, array[1, 2, 5, 10, 20, 40]::numeric[])::int as bin, count(*)::int as n,
             (select percentile_cont(0.5) within group (order by m) from p)::float as median, (select percentile_cont(0.9) within group (order by m) from p)::float as long
      from p group by 1`),
    drawn(days).then(shares),
  ]);
  const time = ['Κάτω από 1 λεπτό', '1–2 λεπτά', '2–5 λεπτά', '5–10 λεπτά', '10–20 λεπτά', '20–40 λεπτά', 'Πάνω από 40 λεπτά'].map((at, i) => ({ at, n: played.find((r) => r.bin === i)?.n || 0 }));
  return {
    now, before, daily: byDay, steps: steps[0], hours, machines, asked, time: { bins: time, median: played[0]?.median || 0, long: played[0]?.long || 0 },
    today: talks, quality,
  };
}

/** How the game has run in the last 24 hours, hour by hour: what a fix has changed shows here on the same day. load: seconds until it can be played, slow: for the worst quarter. */
export const hourly = () => rows<{ at: string; touch: boolean; shifts: number; minutes: number; load: number | null; slow: number | null; ms: number | null }>(sql`
  select to_char(date_trunc('hour', started_at at time zone 'Europe/Athens'), 'YYYY-MM-DD HH24:MI') as at, touch, count(*)::int as shifts, (percentile_cont(0.5) within group (order by seconds))::float / 60 as minutes,
         (percentile_cont(0.5) within group (order by load_ms))::float / 1000 as load, (percentile_cont(0.75) within group (order by load_ms))::float / 1000 as slow, (percentile_cont(0.5) within group (order by frame_ms))::float as ms
  from sessions where started_at > now() - interval '24 hours' group by 1, 2 order by 1, 2`);

export type Asked = { id: string; asked: number; answered: number; score: number | null };
/** How each question does: how often it was brought up, how often somebody answered, and how good the stories were. */
export const questions = (days: number) => rows<Asked>(sql`
  with a as (select l ->> 'prompt' as id, count(*)::int as asked from rides, jsonb_array_elements(transcript) l where l ? 'prompt' and ${day('started_at')} > ${today} - ${days}::int group by 1),
       b as (select a.prompt_id as id, count(distinct a.ride_id)::int as answered, avg(a.score)::float as score
             from (select distinct a.prompt_id, a.ride_id, r.score from answers a join rides r on r.id = a.ride_id where a.prompt_id is not null and a.theme is distinct from 'way' and ${day('a.created_at')} > ${today} - ${days}::int) a group by 1)
  select coalesce(a.id, b.id) as id, greatest(coalesce(a.asked, 0), coalesce(b.answered, 0)) as asked, coalesce(b.answered, 0) as answered, b.score from a full join b on a.id = b.id order by b.score desc nulls last, asked desc`);

/** How often the waiting time that the queue was told came true, in the last 30 days (server/eta.ts). */
export async function guesses(city: string = FIRST) {
  const [r] = await rows<{ n: number; right: number }>(sql`select count(*)::int as n, count(*) filter (where minutes between told_from and told_to)::int as right from waits where city = ${city} and created_at > now() - interval '30 days'`);
  return r;
}
