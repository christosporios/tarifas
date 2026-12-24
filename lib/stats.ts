// The numbers on the first page of /admin. Days are Athens days.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { EVERYBODY, round, today } from './guard';

const day = (col: string) => sql.raw(`(${col} at time zone 'Europe/Athens')::date`);
/** Dollars per million tokens. claude is Opus 5.6, haiku is Haiku 5.5; write and read are what goes into the cache and what comes out of it. */
const PRICE = { 'claude-in': 4, 'claude-write': 5, 'claude-read': 0.2, 'claude-out': 20, 'haiku-in': 0.1, 'haiku-write': 0.125, 'haiku-read': 0.01, 'haiku-out': 0.5 };
const VOICE = 40; // dollars per million letters, for eleven_v4_turbo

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

export async function stats(days: number) {
  const recent = (col: string) => sql`${day(col)} > ${today} - ${days}::int`;
  const [now, before, daily, steps, hours, machines, countries, asked, used, played] = await Promise.all([
    totals(days, 0), totals(days * 2, days),
    rows<{ day: string; players: number; minutes: number }>(sql`
      select to_char(d, 'YYYY-MM-DD') as day, count(distinct s.player_id)::int as players, round(coalesce(sum(s.seconds), 0) / 60.0)::int as minutes
      from generate_series(${today} - ${days - 1}::int, ${today}, interval '1 day') d left join sessions s on ${day('s.started_at')} = d::date group by d order by d`),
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
    rows<{ country: string | null; players: number }>(sql`
      select country, count(distinct p.id)::int as players from players p join sessions s on s.player_id = p.id where ${recent('s.started_at')} group by country order by 2 desc limit 6`),
    questions(days),
    rows<{ key: string; n: number }>(sql`select 'said' as key, count(*)::int as n from answers where ${day('created_at')} = ${today} union all select key, n from usage where (day = ${today} and key like 'used:%') or (day = ${round} and (key like 'all:%' or key like 'friend:%:turn'))`),
    rows<{ bin: number; n: number; median: number; long: number }>(sql`
      with p as (select sum(seconds) / 60.0 as m from sessions where ${recent('started_at')} group by player_id)
      select width_bucket(m, array[1, 2, 5, 10, 20, 40]::numeric[])::int as bin, count(*)::int as n,
             (select percentile_cont(0.5) within group (order by m) from p)::float as median, (select percentile_cont(0.9) within group (order by m) from p)::float as long
      from p group by 1`),
  ]);
  const time = ['Κάτω από 1 λεπτό', '1–2 λεπτά', '2–5 λεπτά', '5–10 λεπτά', '10–20 λεπτά', '20–40 λεπτά', 'Πάνω από 40 λεπτά'].map((at, i) => ({ at, n: played.find((r) => r.bin === i)?.n || 0 }));
  const u = Object.fromEntries(used.map((r) => [r.key, r.n]));
  const claude = Object.entries(PRICE).reduce((sum, [what, price]) => sum + ((u['used:' + what] || 0) * price) / 1e6, 0), voice = ((u['used:voice-letters'] || 0) * VOICE) / 1e6;
  return {
    now, before, daily, steps: steps[0], hours, machines, countries, asked, limit: EVERYBODY(), time: { bins: time, median: played[0]?.median || 0, long: played[0]?.long || 0 },
    today: { answers: u['all:turn'] || 0, own: u['all:own-turn'] || 0, friends: used.reduce((sum, r) => sum + (r.key.startsWith('friend:') ? r.n : 0), 0), claude, voice, each: u.said ? (claude + voice) / u.said : null, letters: u['used:voice-letters'] || 0 },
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
export async function guesses() {
  const [r] = await rows<{ n: number; right: number }>(sql`select count(*)::int as n, count(*) filter (where minutes between told_from and told_to)::int as right from waits where created_at > now() - interval '30 days'`);
  return r;
}
