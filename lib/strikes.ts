// How many strikes the check of the wireless has given (lib/moderate.ts), for the charts on the first page of /admin and for get_stats. Who got one is known for a week. After that only how many there were on a day stays, among the counts in `usage`: nothing in it says who.
import { sql } from 'drizzle-orm';
import { talks } from '../db/schema';
import { rows } from './db';
import { today } from './guard';

const day = (t: ReturnType<typeof sql>) => sql`(${t} at time zone 'Europe/Athens')::date`;
/** Some strikes, as counts by day. Each driver is counted with the last one of theirs on that day, so that a day of which half is deleted has nobody in it twice. void: they do not count, because they came too soon after another one or an admin has taken them back. */
const sums = (those: ReturnType<typeof sql>) => sql`
  select ${day(sql`t.at`)} as day, 'strikes:' || k as key, count(*)::int as n from ${those} t cross join lateral (
    select case when t.counts then t.strike else 'void' end as k
    union all select 'drivers' where t.counts and not exists (select 1 from talks l where l.player_id = t.player_id and l.strike is not null and l.counts and (l.at, l.id) > (t.at, t.id) and ${day(sql`l.at`)} = ${day(sql`t.at`)})) k
  group by 1, 2`;

/** Deletes those that are older than so many days, and keeps how many there were. */
export const retire = (days: number) => rows(sql`
  with gone as (delete from talks where strike is not null and at < now() - make_interval(days => ${days}) returning id, player_id, at, strike, counts)
  insert into usage (day, key, n) ${sums(sql`gone`)} on conflict (day, key) do update set n = usage.n + excluded.n returning n`);

export const KINDS = talks.strike.enumValues;
/** n: those that count, and of: for what they were. drivers: different ones. since: the day of the first one of all, or null. */
export type Given = { since: string | null; days: { day: string; n: number; drivers: number; void: number; of: Record<(typeof KINDS)[number], number> }[]; hours: { at: number; n: number; drivers: number }[] };
/** The last days, today included, and the last 24 hours one by one. */
export async function given(days: number): Promise<Given> {
  const all = sql`(select day, key, n from usage where key like 'strikes:%' union all ${sums(sql`(select * from talks where strike is not null)`)})`;
  const [list, hours, [{ since }]] = await Promise.all([
    rows<{ day: string; key: string | null; n: number }>(sql`
      select to_char(g.d, 'YYYY-MM-DD') as day, substr(a.key, 9) as key, coalesce(sum(a.n), 0)::int as n
      from generate_series(${today} - ${days - 1}::int, ${today}, interval '1 day') g(d) left join ${all} a on a.day = g.d::date group by 1, 2 order by 1`),
    rows<Given['hours'][number]>(sql`
      select (extract(epoch from h) * 1000)::float8 as at, count(t.id)::int as n, count(distinct t.player_id)::int as drivers
      from generate_series(date_trunc('hour', now()) - interval '23 hours', date_trunc('hour', now()), interval '1 hour') h left join talks t on t.strike is not null and t.counts and date_trunc('hour', t.at) = h group by h order by h`),
    rows<{ since: string | null }>(sql`select to_char(min(day), 'YYYY-MM-DD') as since from ${all} a`),
  ]);
  return {
    since, hours, days: [...Map.groupBy(list, (r) => r.day)].map(([day, those]) => {
      const many = (key: string) => those.find((r) => r.key === key)?.n || 0, of = Object.fromEntries(KINDS.map((k) => [k, many(k)])) as Given['days'][number]['of'];
      return { day, n: Object.values(of).reduce((a, b) => a + b), drivers: many('drivers'), void: many('void'), of };
    }),
  };
}
