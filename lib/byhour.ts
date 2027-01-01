// How many played in each city, hour by hour of Athens' time, over the last days: which city grows, and when each of them is full.
import { sql } from 'drizzle-orm';
import { FIRST } from '../src/cities/signs.js';
import { rows } from './db';
import { kept } from './minute';

/** players: everybody once who played in that hour, also if they had begun before. driving, waiting: the most in one minute, and `usual` and `queue` on average. These four are null where nobody noted anything. */
export type Hour = { at: string; city: string; players: number; driving: number | null; usual: number | null; waiting: number | null; queue: number | null };
/** city: only this one. A shift counts in each of its hours, up to 24, which is longer than any real one. */
export const byHour = kept((days: number, city?: string) => {
  const from = sql`(date_trunc('hour', now()) - ${days * 24 - 1}::int * interval '1 hour')`, one = city ?? null;
  return rows<Hour>(sql`
    with s as (
      select city, h, count(distinct player_id)::int as players from sessions, lateral generate_series(date_trunc('hour', greatest(started_at, ${from}, seen_at - interval '24 hours')), seen_at, interval '1 hour') h
      where seen_at >= ${from} and (${one}::text is null or city = ${one}::text) group by 1, 2),
    m as (
      select city, date_trunc('hour', at) as h, max(n)::int as driving, avg(n)::float8 as usual, max(waiting)::int as waiting, avg(waiting)::float8 as queue
      from (select ${FIRST}::text as city, at, free + paid as n, waiting from crowd where at >= ${from} union all select town, at, free + paid, waiting from towns where at >= ${from}) c
      where ${one}::text is null or city = ${one}::text group by 1, 2)
    select to_char(h at time zone 'Europe/Athens', 'YYYY-MM-DD HH24:00') as at, city, coalesce(players, 0) as players, driving, usual, waiting, queue
    from s full join m using (city, h) where coalesce(players, 0) + coalesce(driving, 0) + coalesce(waiting, 0) > 0 order by h, city`);
});
