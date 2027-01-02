// The time that a page of numbers in /admin is about, for the questions to the database: so many days of Athens, today as the last, or the last 24 hours up to this minute. Those go by the hour in place of the day.
import { type SQL, sql } from 'drizzle-orm';
import { today } from './guard';

/** Today since midnight, and the last 24 hours. Every other number is so many days. */
export const TODAY = 0, LAST24 = 1;
/** Whether somebody drove in that shift at or after this time. In two halves, so that each finds its index. */
export const drove = (from: SQL) => sql`(started_at >= ${from} or drove_at >= ${from})`;

/** start: when it began. from, to: the ends of the one so many times before. inside: whether that column is in it, or with back in the one so many times as long before it. That one ends at this time of day too, for a day that has only begun beside a whole one says nothing: with TODAY, back 1 is yesterday until now, and 7 the same day a week ago. played: whether a shift reaches into it. Whoever drives on past midnight has played on both days, though the shift, its time and its rides count for the day they began. secs: of a shift in it, the seconds that fit before its end. each: its days or hours as rows (at), the first and the last hour only in part. of: the day or hour of a time, to go with `at`. during: every such day or hour that a shift reaches into. name: that as text, 2026-12-26 or 2026-12-26 19:00, and of the first hour the minute in which it begins. */
export function period(days: number) {
  const hourly = days === LAST24, n = days || 1, col = (c: string) => sql.raw(c);
  const from = (back: number): SQL => (hourly ? sql`(now() - ${24 * (back + 1)}::int * interval '1 hour')` : sql`((${today} - ${n * (back + 1) - 1}::int)::timestamp at time zone 'Europe/Athens')`);
  const to = (back: number): SQL => (hourly ? from(back - 1) : sql`((now() at time zone 'Europe/Athens' - ${n * back}::int * interval '1 day') at time zone 'Europe/Athens')`);
  return {
    hourly, start: from(0), from, to,
    inside: (c: string, back = 0) => (back ? sql`(${col(c)} >= ${from(back)} and ${col(c)} < ${to(back)})` : sql`(${col(c)} >= ${from(0)})`),
    played: (back = 0) => (back ? sql`(${drove(from(back))} and started_at < ${to(back)})` : drove(from(0))),
    secs: (back = 0) => (back ? sql`least(seconds, extract(epoch from ${to(back)} - started_at))` : sql`seconds`),
    each: hourly
      ? sql`(select g as at from generate_series(date_trunc('hour', ${from(0)}), date_trunc('hour', now()), interval '1 hour') g)`
      : sql`(select g::date as at from generate_series(${today} - ${n - 1}::int, ${today}, interval '1 day') g)`,
    of: (c: string) => (hourly ? sql`date_trunc('hour', ${col(c)})` : sql`(${col(c)} at time zone 'Europe/Athens')::date`),
    during: hourly
      ? sql`generate_series(date_trunc('hour', started_at), date_trunc('hour', coalesce(drove_at, started_at)), interval '1 hour')`
      : sql`generate_series((started_at at time zone 'Europe/Athens')::date, (coalesce(drove_at, started_at) at time zone 'Europe/Athens')::date, interval '1 day')`,
    name: (c: string) => (hourly ? sql`to_char(greatest(${col(c)}, ${from(0)}) at time zone 'Europe/Athens', 'YYYY-MM-DD HH24:MI')` : sql`to_char(${col(c)}, 'YYYY-MM-DD')`),
  };
}

const AT = sql`((day + make_interval(hours => substr(key, 6, 2)::int)) at time zone 'Europe/Athens')`, FIRST = sql`date_trunc('hour', now() - interval '24 hours')`;
/** What count() in lib/guard.ts has counted by the hour, of the last 24: at, key, n. Of the hour in which they begin only its part. */
export const counted = sql`(
  select at, key, round(n * least(1, extract(epoch from at - now() + interval '25 hours') / 3600))::int as n
  from (select ${AT} as at, substr(key, 9) as key, n from usage where key like 'hour:%' and day >= ${today} - 2) h where at >= ${FIRST})`;
/** How often the page was opened. Null: it has not been counted by the hour for that long. */
export const opened = (days: number) => (days === LAST24
  ? sql`(select case when exists (select 1 from usage where key like 'hour:%' and ${AT} <= ${FIRST}) then (select coalesce(sum(n), 0) from ${counted} c where key = 'open') end)::int`
  : sql`(select coalesce(sum(n), 0) from usage where key = 'open' and day > ${today} - ${days || 1}::int)::int`);
