// The numbers about players in /admin. Days are Athens days, and 1 is the last 24 hours, by the hour (lib/period.ts).
import { and, eq, inArray, sql } from 'drizzle-orm';
import { rides } from '../db/schema';
import { FIRST } from '../src/cities/signs.js';
import { db, rows } from './db';
import { today } from './guard';
import { LEVELS, type Level } from './levels';
import { heard, spent } from './money';
import { opened, period } from './period';
import { parts, shifts } from './shifts';
import type { System } from './systems';

const day = (col: string) => sql.raw(`(${col} at time zone 'Europe/Athens')::date`);

type Totals = { players: number; fresh: number; shifts: number; hours: number; median: number; paid: number; answers: number; score: number | null; back: number | null };

/** back: 1 for the same time before, up to this time of day. */
export async function totals(days: number, back: 0 | 1): Promise<Totals> {
  const p = period(days), inside = (col: string) => p.inside(col, back);
  const [r] = await rows<Totals>(sql`
    with s as (select player_id, started_at, seconds from sessions where ${inside('started_at')}), m as (select distinct player_id from sessions where ${p.played(back)}), w as (${shifts(inside('started_at'))}),
         r as (select outcome, score from rides where ${inside('started_at')})
    select (select count(*) from m)::int as players,
           (select count(*) from players where ${inside('created_at')} and id in (select player_id from s))::int as fresh,
           (select count(*) from w)::int as shifts,
           (select coalesce(sum(${p.secs(back)}), 0) from s)::float / 3600 as hours,
           (select coalesce(percentile_cont(0.5) within group (order by seconds), 0) from w)::float / 60 as median,
           (select count(*) from r where outcome = 'paid')::int as paid,
           (select count(*) from answers where ${inside('created_at')} and theme is distinct from 'way')::int as answers,
           (select avg(score) from r where score is not null)::float as score,
           (select avg((days > 1)::int) from (select count(distinct ${day('started_at')}) as days from sessions where player_id in (select player_id from m) group by player_id) d)::float as back`);
  return r;
}

/** How many played on each of the last days, for how long, and how many rides they brought to their end. */
export function daily(days: number) {
  const { inside, played, during, each, of, name } = period(days);
  return rows<{ day: string; players: number; minutes: number; rides: number }>(sql`
    with r as (select ${of('started_at')} as at, count(*)::int as n from rides where outcome = 'paid' and ${inside('started_at')} group by 1),
         s as (select ${of('started_at')} as at, sum(seconds) as secs from sessions where ${inside('started_at')} group by 1),
         m as (select at, count(distinct player_id)::int as players from sessions, ${during} at where ${played()} group by 1)
    select ${name('g.at')} as day, coalesce(m.players, 0)::int as players, round(coalesce(s.secs, 0) / 60.0)::int as minutes, coalesce(r.n, 0)::int as rides
    from ${each} g left join m on m.at = g.at left join s on s.at = g.at left join r on r.at = g.at order by g.at`);
}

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
    with s as (select touch, quality, seconds, thinned, (select coalesce(sum(v::float8), 0) from jsonb_each_text(thinned) t(k, v)) as down from sessions where ${period(days).inside('started_at')}),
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

/** What they played on: how many players and how many hours on each system, in all of the days and on each of them. Whoever plays on two is in both. known: how many players we know it of; of: how many there were. */
export type Systems = { list: { system: System; players: number; hours: number }[]; days: { day: string; players: Partial<Record<System, number>> }[]; known: number; of: number };
export async function systems(days: number): Promise<Systems> {
  const { inside, played, during, each, name } = period(days);
  const [list, byDay, [all]] = await Promise.all([
    rows<Systems['list'][number]>(sql`
      select system, count(distinct player_id)::int as players, coalesce(sum(seconds) filter (where ${inside('started_at')}), 0)::float / 3600 as hours
      from sessions where ${played()} and system is not null group by system order by players desc, system`),
    rows<{ day: string; system: System; players: number }>(sql`
      with m as (select at, system, count(distinct player_id)::int as players from sessions, ${during} at where ${played()} and system is not null group by 1, 2)
      select ${name('g.at')} as day, m.system, m.players from ${each} g join m on m.at = g.at order by g.at`),
    rows<{ known: number; of: number }>(sql`select count(distinct player_id) filter (where system is not null)::int as known, count(distinct player_id)::int as of from sessions where ${played()}`),
  ]);
  const on = [...Map.groupBy(byDay, (r) => r.day)].map(([day, l]) => ({ day, players: Object.fromEntries(l.map((r) => [r.system, r.players])) }));
  return { list, days: on, ...all };
}

/** The same days city by city, for all that somebody drove in: how many players, for how long, and the rides that they brought to their end. players: in all of them, everybody once. both: of those, how many drove in more than one. */
export type ByCity = { list: { city: string; players: number; minutes: number; rides: number }[]; players: number; both: number };
export async function byCity(days: number): Promise<ByCity> {
  const { inside: recent, played } = period(days);
  const [list, [all]] = await Promise.all([
    rows<ByCity['list'][number]>(sql`
      with r as (select s.city, count(*)::int as n from rides r join sessions s on s.id = r.session_id where r.outcome = 'paid' and ${recent('r.started_at')} group by 1)
      select s.city, count(distinct s.player_id)::int as players, round(coalesce(sum(s.seconds) filter (where ${recent('s.started_at')}), 0) / 60.0)::int as minutes, coalesce(max(r.n), 0)::int as rides
      from sessions s left join r on r.city = s.city where ${played()} group by s.city order by players desc, s.city`),
    rows<Omit<ByCity, 'list'>>(sql`select count(*)::int as players, count(*) filter (where cities > 1)::int as both from (select count(distinct city) as cities from sessions where ${played()} group by player_id) p`),
  ]);
  return { list, ...all };
}

/** How long each of the two drivers of src/game/driver.js was at the wheel, in hours, and how many players drove as one or the other: whoever changed over is in both.
    Shifts from before 29 Dec 2026 do not say who drove. They count for whom the player has chosen by now, as far as we have what they have (lib/saves.ts): guessed is the hours of those, and unknown the hours of the others, which are in neither. */
export type Wheel = { her: number; him: number; unknown: number; guessed: number; women: number; men: number };
export async function wheel(days: number, city?: string): Promise<Wheel> {
  const [r] = await rows<Wheel>(sql`
    with s as (select s.player_id, seconds, her is null as old, case when her is not null then least(her, seconds) when v.player_id is null or v.moved then null when v.items->>'tarifas-driver' = 'woman' then seconds else 0 end as hers
               from sessions s left join saves v on v.player_id = s.player_id where ${period(days).inside('started_at')} ${city ? sql`and city = ${city}` : sql``})
    select coalesce(sum(hers), 0)::float / 3600 as her, coalesce(sum(seconds - hers), 0)::float / 3600 as him,
           coalesce(sum(seconds) filter (where hers is null), 0)::float / 3600 as unknown, coalesce(sum(seconds) filter (where old and hers is not null), 0)::float / 3600 as guessed,
           count(distinct player_id) filter (where hers > 0)::int as women, count(distinct player_id) filter (where seconds > hers)::int as men from s`);
  return r;
}

export async function stats(days: number) {
  const { inside: recent } = period(days);
  const [now, before, byDay, steps, hours, machines, asked, talks, played, quality, on] = await Promise.all([
    totals(days, 0), totals(days, 1),
    daily(days),
    rows<{ opened: number | null; started: number; boarded: number; spoke: number; paid: number }>(sql`
      with s as (${parts(recent('started_at'))})
      select ${opened(days)} as opened, (select count(distinct shift) from s)::int as started,
             (select count(distinct s.shift) from rides r join s on s.id = r.session_id)::int as boarded,
             (select count(distinct s.shift) from answers a join rides r on r.id = a.ride_id join s on s.id = r.session_id)::int as spoke,
             (select count(distinct s.shift) from rides r join s on s.id = r.session_id where r.outcome = 'paid')::int as paid`),
    rows<{ hour: number; shifts: number }>(sql`
      select h as hour, count(s.id)::int as shifts from generate_series(0, 23) h left join (${shifts(recent('started_at'))}) s on extract(hour from s.started_at at time zone 'Europe/Athens') = h group by h order by h`),
    rows<{ touch: boolean; shifts: number; minutes: number; ms: number | null; load: number | null }>(sql`
      with w as (select touch, count(*)::int as shifts, (percentile_cont(0.5) within group (order by seconds))::float / 60 as minutes from (${shifts(recent('started_at'))}) s group by touch),
           l as (select touch, (percentile_cont(0.5) within group (order by frame_ms))::float as ms, (percentile_cont(0.5) within group (order by load_ms))::float / 1000 as load from sessions where ${recent('started_at')} group by touch)
      select touch, shifts, minutes, ms, load from w join l using (touch) order by touch`),
    questions(days),
    answered(),
    rows<{ bin: number; n: number; median: number; long: number }>(sql`
      with p as (select sum(seconds) / 60.0 as m from sessions where ${recent('started_at')} group by player_id)
      select width_bucket(m, array[1, 2, 5, 10, 20, 40]::numeric[])::int as bin, count(*)::int as n,
             (select percentile_cont(0.5) within group (order by m) from p)::float as median, (select percentile_cont(0.9) within group (order by m) from p)::float as long
      from p group by 1`),
    drawn(days).then(shares),
    systems(days),
  ]);
  const time = ['Κάτω από 1 λεπτό', '1–2 λεπτά', '2–5 λεπτά', '5–10 λεπτά', '10–20 λεπτά', '20–40 λεπτά', 'Πάνω από 40 λεπτά'].map((at, i) => ({ at, n: played.find((r) => r.bin === i)?.n || 0 }));
  return {
    now, before, daily: byDay, steps: steps[0], hours, machines, asked, time: { bins: time, median: played[0]?.median || 0, long: played[0]?.long || 0 },
    today: talks, quality, systems: on,
  };
}

/** How the game has run in the last 24 hours, hour by hour: what a fix has changed shows here on the same day. shifts, minutes: of those that began in that hour. load: seconds until it can be played, each time it was loaded, slow: for the worst quarter. */
export const hourly = () => rows<{ at: string; touch: boolean; shifts: number; minutes: number | null; load: number | null; slow: number | null; ms: number | null }>(sql`
  with w as (select date_trunc('hour', started_at at time zone 'Europe/Athens') as h, touch, count(*)::int as shifts, (percentile_cont(0.5) within group (order by seconds))::float / 60 as minutes from (${shifts(sql`started_at > now() - interval '24 hours'`)}) s group by 1, 2),
       l as (select date_trunc('hour', started_at at time zone 'Europe/Athens') as h, touch, (percentile_cont(0.5) within group (order by load_ms))::float / 1000 as load, (percentile_cont(0.75) within group (order by load_ms))::float / 1000 as slow, (percentile_cont(0.5) within group (order by frame_ms))::float as ms
             from sessions where started_at > now() - interval '24 hours' group by 1, 2)
  select to_char(h, 'YYYY-MM-DD HH24:MI') as at, touch, coalesce(shifts, 0)::int as shifts, minutes, load, slow, ms from l left join w using (h, touch) order by 1, 2`);

export type Asked = { id: string; asked: number; answered: number; score: number | null };
/** How each question does: how often it was brought up, how often somebody answered, and how good the stories were. */
export const questions = (days: number) => rows<Asked>(sql`
  with a as (select l ->> 'prompt' as id, count(*)::int as asked from rides, jsonb_array_elements(transcript) l where l ? 'prompt' and ${period(days).inside('started_at')} group by 1),
       b as (select a.prompt_id as id, count(distinct a.ride_id)::int as answered, avg(a.score)::float as score
             from (select distinct a.prompt_id, a.ride_id, r.score from answers a join rides r on r.id = a.ride_id where a.prompt_id is not null and a.theme is distinct from 'way' and ${period(days).inside('a.created_at')}) a group by 1)
  select coalesce(a.id, b.id) as id, greatest(coalesce(a.asked, 0), coalesce(b.answered, 0)) as asked, coalesce(b.answered, 0) as answered, b.score from a full join b on a.id = b.id order by b.score desc nulls last, asked desc`);

/** How often the waiting time that the queue was told came true, in the last 30 days (server/eta.ts). */
export async function guesses(city: string = FIRST) {
  const [r] = await rows<{ n: number; right: number }>(sql`select count(*)::int as n, count(*) filter (where minutes between told_from and told_to)::int as right from waits where city = ${city} and created_at > now() - interval '30 days'`);
  return r;
}
