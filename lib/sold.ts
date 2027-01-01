// What sells, when, and to whom: the payments one by one, beside the hours in which somebody waited in a queue. Days are Athens days, and 1 is the last 24 hours (lib/period.ts).
import { sql } from 'drizzle-orm';
import type { Span } from './crowd';
import { rows } from './db';
import { DEAL, DEAR, KINDS, type Kind, PLAIN, type Prices } from './passes';
import { OURS } from './money';
import { period } from './period';
import { SORT } from './prices';

export { KINDS, type Kind };

/** One payment that did not go back. back: how many of the cents did, because the pass costs less now. sort: which of those on sale it was. played: seconds that its player had driven before it. Null: nobody knows who it was. */
export type Bought = { at: number; hours: number; cents: number; back: number; fine: boolean; sort: Kind | null; played: number | null };
export const bought = (days: number) => rows<Bought>(sql`
  select (extract(epoch from p.created_at) * 1000)::float8 as at, hours, cents, cents - ${OURS} as back, fine, (${SORT}) as sort,
         case when player_id is null then null else (select coalesce(sum(seconds), 0)::int from sessions s where s.player_id = p.player_id and s.started_at < p.created_at) end as played
  from passes p where kind = 'paid' and refunded_at is null and created_at >= ${period(days).start} order by created_at`);

/** How long each lasts, and what it cost at first. What it costs now: onSale() in lib/prices.ts. */
export const PASS: Record<Kind, { hours: number; cents: number }> = { short: PLAIN[0], long: PLAIN[1], deal: DEAL, fine: DEAR };
/** Which of the passes on sale one was, if it was bought at the price of now. Null: at another one. */
export const kind = (b: Pick<Bought, 'cents' | 'sort'>, now: Prices): Kind | null => (b.sort && now[b.sort] === b.cents ? b.sort : null);
/** How many of each, and what they brought in euros, without what went back. The most first, those from before last. */
export function sorts(list: Bought[], now: Prices) {
  const by = Map.groupBy(list, (b) => kind(b, now));
  return [...KINDS, null].map((k) => ({ kind: k, n: by.get(k)?.length || 0, paid: (by.get(k) || []).reduce((sum, b) => sum + b.cents - b.back, 0) / 100 })).filter((s) => s.n).sort((a, b) => +!a.kind - +!b.kind || b.paid - a.paid);
}

/** One hour, of all cities together. queue: how many waited, on average. players: everybody once who played in it. sold: the payments that did not go back. each: those for every hundred players, for more are sold anyway where more play. null: nobody noted it, or nobody played. */
export type Hour = { at: number; queue: number | null; players: number; sold: number; each: number | null };
export async function hourly(days: number): Promise<Hour[]> {
  const from = sql`(date_trunc('hour', now()) - ${days * 24 - 1}::int * interval '1 hour')`;
  const list = await rows<Omit<Hour, 'each'>>(sql`
    with h as (select g as at from generate_series(${from}, date_trunc('hour', now()), interval '1 hour') g),
    q as (select date_trunc('hour', at) as at, avg(n)::float8 as n from (select at, sum(waiting) as n from (select at, waiting from crowd where at >= ${from} union all select at, waiting from towns where at >= ${from}) c group by 1) m group by 1),
    s as (
      select g as at, count(distinct player_id)::int as n from sessions, lateral generate_series(date_trunc('hour', greatest(started_at, ${from}, seen_at - interval '24 hours')), seen_at, interval '1 hour') g
      where seen_at >= ${from} group by 1),
    p as (select date_trunc('hour', created_at) as at, count(*)::int as n from passes where kind = 'paid' and refunded_at is null and created_at >= ${from} group by 1)
    select (extract(epoch from h.at) * 1000)::float8 as at, q.n as queue, coalesce(s.n, 0) as players, coalesce(p.n, 0) as sold from h left join q using (at) left join s using (at) left join p using (at) order by 1`);
  return list.map((h) => ({ ...h, each: h.players ? (h.sold / h.players) * 100 : null }));
}

const GAP = 5 * 60e3; // a queue that is empty for less than this is still the same queue
/** The stretches of time in which somebody waited in the queue of a city, the earliest first. */
export async function queues(days: number): Promise<Span[]> {
  const list = await rows<{ at: number }>(sql`
    select (extract(epoch from at) * 1000)::float8 as at from (select at from crowd where waiting > 0 union select at from towns where waiting > 0) q where at >= ${period(days).start} order by 1`);
  const spans: Span[] = [];
  for (const { at } of list) {
    const last = spans.at(-1);
    if (last && at - last[1] <= GAP) last[1] = at + 60e3;
    else spans.push([at, at + 60e3]);
  }
  return spans;
}
/** How the payments went with a queue and without one: how many there were, in how many hours, so how many an hour. Null: there was no such time. */
export function rate(list: Bought[], spans: Span[], from: number, to: number) {
  const inside = (at: number) => spans.some(([a, b]) => at >= a && at < b), waited = spans.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(b, to) - Math.max(a, from)), 0) / 3600e3, all = (to - from) / 3600e3;
  const there = list.filter((b) => b.at >= from && b.at < to), queue = there.filter((b) => inside(b.at)).length, per = (n: number, hours: number) => (hours > 0 ? n / hours : null);
  return { queue: { n: queue, hours: waited, each: per(queue, waited) }, free: { n: there.length - queue, hours: all - waited, each: per(there.length - queue, all - waited) } };
}
/** How long they had driven before they paid: not at all, up to ten minutes, up to the two hours after which the long pass costs less, longer. */
export const BEFORE = [0, 600, 7200] as const;
export const played = (list: Bought[]) => [...BEFORE, Infinity].map((most, i) => list.filter((b) => b.played !== null && b.played <= most && (i === 0 || b.played > BEFORE[i - 1])).length);

/** Who paid in these days: how many different players, and of all who ever paid how many did so more than once. */
export async function buyers(days: number) {
  const [r] = await rows<{ players: number; ever: number; again: number }>(sql`
    with p as (select player_id, count(*) as n, max(created_at) as last from passes where kind = 'paid' and refunded_at is null and player_id is not null group by 1)
    select count(*) filter (where last >= ${period(days).start})::int as players, count(*)::int as ever, count(*) filter (where n > 1)::int as again from p`);
  return r;
}
