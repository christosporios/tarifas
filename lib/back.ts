// Who comes, and who comes back: new players beside those who had played before, day by day and first day by first day. Days are Athens days, and 1 is the last 24 hours, by the hour (lib/period.ts).
// With a city: only the shifts driven there. Somebody is new on the day of their first shift in any city.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { today } from './guard';
import { opened, period } from './period';
import { parts, shifts } from './shifts';

const DAY = sql.raw(`(started_at at time zone 'Europe/Athens')::date`);
const there = (city?: string) => (city ? sql`and city = ${city}` : sql``);
/** The first day of everybody, and when it began. */
const FIRSTS = sql`select player_id, min(${DAY}) as d, min(started_at) as t from sessions group by 1`;

/** back: the part of them that has played on more than one day, ever. median, long: minutes that each played in these days: half of them more than that, one in ten more than that. */
export type Crowd = { players: number; fresh: number; back: number | null; hours: number; median: number; long: number };
const crowd = async ({ inside, played, secs }: ReturnType<typeof period>, back: number, city?: string) => (await rows<Crowd>(sql`
  with s as (select player_id, sum(${secs(back)}) filter (where ${inside('started_at', back)}) as secs from sessions where ${played(back)} ${there(city)} group by 1), f as (${FIRSTS})
  select count(*)::int as players, count(*) filter (where ${inside('f.t', back)})::int as fresh,
         avg(((select count(distinct ${DAY}) from sessions x where x.player_id = s.player_id) > 1)::int)::float as back,
         coalesce(sum(secs), 0)::float / 3600 as hours, coalesce(percentile_cont(0.5) within group (order by secs), 0)::float / 60 as median, coalesce(percentile_cont(0.9) within group (order by secs), 0)::float / 60 as long
  from s join f using (player_id)`))[0];

/** These days beside the same number of days before them, up to this time of day, and day by day how many played and how many of those for the first time. By the hour: how many drove in it. */
export async function came(days: number, city?: string) {
  const p = period(days), [now, before, list] = await Promise.all([
    crowd(p, 0, city), crowd(p, 1, city),
    rows<{ day: string; players: number; fresh: number }>(sql`
      with s as (select distinct player_id, at from sessions, ${p.during} at where ${p.played()} ${there(city)}), f as (${FIRSTS})
      select ${p.name('g.at')} as day, count(s.player_id)::int as players, count(*) filter (where ${p.of('f.t')} = s.at)::int as fresh
      from ${p.each} g left join s on s.at = g.at left join f using (player_id) group by g.at order by g.at`),
  ]);
  return { now, before, days: list };
}

/** Of those who came for the first time on a day, how many played again so many days later. came: how many they were. back: the part of them for each day after it that has begun, the day after first. */
export type Cohort = { day: string; came: number; back: number[] };
export async function cohorts(days = 7, city?: string): Promise<Cohort[]> {
  const list = await rows<{ day: string; age: number; after: number; n: number }>(sql`
    with f as (${FIRSTS}), x as (select distinct player_id, ${DAY} as d from sessions where ${DAY} >= ${today} - ${days}::int ${there(city)})
    select to_char(f.d, 'YYYY-MM-DD') as day, (${today} - f.d)::int as age, (x.d - f.d)::int as after, count(*)::int as n from f join x using (player_id)
    where f.d >= ${today} - ${days}::int and f.d < ${today} and exists (select 1 from x o where o.player_id = f.player_id and o.d = f.d) group by 1, 2, 3 order by 1, 3`);
  return [...Map.groupBy(list, (r) => r.day)].map(([day, of]) => {
    const size = of.find((r) => r.after === 0)?.n || 0;
    return { day, came: size, back: Array.from({ length: of[0].age }, (_, k) => (size ? (of.find((r) => r.after === k + 1)?.n || 0) / size : 0)) };
  });
}

/** Shifts by day of the week and hour of the day in which they began: seven rows from Monday, 24 numbers each. */
export async function week(days: number, city?: string): Promise<number[][]> {
  const list = await rows<{ day: number; hour: number; n: number }>(sql`
    select extract(isodow from started_at at time zone 'Europe/Athens')::int as day, extract(hour from started_at at time zone 'Europe/Athens')::int as hour, count(*)::int as n
    from (${shifts(sql`${period(days).inside('started_at')} ${there(city)}`)}) s group by 1, 2`);
  return Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => list.find((r) => r.day === d + 1 && r.hour === h)?.n || 0));
}

/** How far the shifts of these days got, and what else those who drove them did. opened: how often the page was loaded, in all cities, also in the middle of a shift (null: see lib/period.ts). shifts: begun, with a passenger, with a ride that was paid.
    Then players: all, who spoke on the wireless, who has played on more than one day, who answered a passenger, who paid for a pass in these days. aired, others: of those who spoke on the wireless and of the rest, the part that has played on more than one day. */
export async function reach(days: number, city?: string) {
  const { inside, played, start } = period(days);
  const [r] = await rows<{ opened: number | null; started: number; boarded: number; paid: number; players: number; air: number; back: number; spoke: number; bought: number; aired: number | null; others: number | null }>(sql`
    with s as materialized (${parts(sql`${inside('started_at')} ${there(city)}`)}),
         went as materialized (select r.id, r.player_id, r.outcome, s.shift from rides r join s on s.id = r.session_id),
         p as (select player_id, (select count(distinct ${DAY}) from sessions x where x.player_id = s.player_id) > 1 as back,
                      exists (select 1 from events e join sessions v on v.visit = e.visit where v.player_id = s.player_id and e.what = 'air' and e.how = 'spoke' and e.at >= ${start}) as air
               from (select distinct player_id from sessions where ${played()} ${there(city)}) s)
    select ${opened(days)} as opened, (select count(distinct shift) from s)::int as started, w.boarded, w.paid,
           (select count(*) from p)::int as players, (select count(*) from p where air)::int as air, (select count(*) from p where back)::int as back,
           (select count(distinct went.player_id) from answers a join went on went.id = a.ride_id where a.theme is distinct from 'way')::int as spoke,
           (select count(distinct player_id) from passes where kind = 'paid' and refunded_at is null and created_at >= ${start} and player_id in (select player_id from p))::int as bought,
           (select avg(back::int) from p where air)::float as aired, (select avg(back::int) from p where not air)::float as others
    from (select count(distinct shift)::int as boarded, count(distinct shift) filter (where outcome = 'paid')::int as paid from went) w`);
  return r;
}
