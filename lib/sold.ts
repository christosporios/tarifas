// What sells, when, and to whom: the payments one by one, beside the hours in which somebody waited in a queue. Days are Athens days.
import { sql } from 'drizzle-orm';
import type { Span } from './crowd';
import { rows } from './db';
import { today } from './guard';
import { DEAL, DEAR, PLAIN, reduced } from './passes';

const start = (days: number) => sql`((${today} - ${days - 1}::int)::timestamp at time zone 'Europe/Athens')`;

/** One payment that did not go back. played: seconds that its player had driven before it. Null: nobody knows who it was. */
export type Bought = { at: number; hours: number; cents: number; fine: boolean; played: number | null };
export const bought = (days: number) => rows<Bought>(sql`
  select (extract(epoch from p.created_at) * 1000)::float8 as at, hours, cents, fine,
         case when player_id is null then null else (select coalesce(sum(seconds), 0)::int from sessions s where s.player_id = p.player_id and s.started_at < p.created_at) end as played
  from passes p where kind = 'paid' and refunded_at is null and created_at >= ${start(days)} order by created_at`);

/** Which of the passes on sale one was: the short one, the long one, the long one at the price for whoever has driven enough, the finer one. Null: at a price from before. */
export const KINDS = ['short', 'long', 'deal', 'fine'] as const;
export type Kind = (typeof KINDS)[number];
export const PASS: Record<Kind, { hours: number; cents: number }> = { short: PLAIN[0], long: PLAIN[1], deal: DEAL, fine: DEAR };
export function kind(b: Pick<Bought, 'hours' | 'cents' | 'fine'>): Kind | null {
  if (b.fine) return b.hours === DEAR.hours && b.cents === DEAR.cents ? 'fine' : null;
  return reduced(b) ? 'deal' : (['short', 'long'] as const).find((k) => PASS[k].hours === b.hours && PASS[k].cents === b.cents) || null;
}
/** How many of each, and what they brought in euros. The most first, those from before last. */
export function sorts(list: Bought[]) {
  const by = Map.groupBy(list, kind);
  return [...KINDS, null].map((k) => ({ kind: k, n: by.get(k)?.length || 0, paid: (by.get(k) || []).reduce((sum, b) => sum + b.cents, 0) / 100 })).filter((s) => s.n).sort((a, b) => +!a.kind - +!b.kind || b.paid - a.paid);
}

const GAP = 5 * 60e3; // a queue that is empty for less than this is still the same queue
/** The stretches of time in which somebody waited in the queue of a city, the earliest first. */
export async function queues(days: number): Promise<Span[]> {
  const list = await rows<{ at: number }>(sql`
    select (extract(epoch from at) * 1000)::float8 as at from (select at from crowd where waiting > 0 union select at from towns where waiting > 0) q where at >= ${start(days)} order by 1`);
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
    select count(*) filter (where last >= ${start(days)})::int as players, count(*)::int as ever, count(*) filter (where n > 1)::int as again from p`);
  return r;
}
