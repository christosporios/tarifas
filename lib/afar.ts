// How far from the centre people drive, and how far the rides go, for /admin. The city server notes the first every minute (server/past.ts), the second is in the rides.
import { sql } from 'drizzle-orm';
import { FIRST } from '../src/cities/signs.js';
import { type Range, about, stretch } from './crowd';
import { rows } from './db';

/** Kilometres from the middle of the city at which one ring ends and the next begins. */
export const RINGS = [1, 2, 3, 5] as const;
/** Kilometres from which a ride is a long one. */
export const LONG_RIDE = 3;
/** Minutes to a column: fewer, and a night has hardly a ride in each. */
const STEP = { 1: 60, 7: 120, 30: 1440 } as const;

/** from, to: when. hours: how long all of them drove together. far: kilometres from its middle, for half of that time it was less. rings: the parts of it within each of RINGS, and beyond the last.
    rides: how many were paid. km: driven on such a ride, half of them were shorter. long: the part of them over LONG_RIDE. Null: nobody there. */
export type Away = { from: number; to: number; hours: number; far: number | null; rings: number[]; rides: number; km: number | null; long: number | null };

export async function afar(days: Range, city: string = FIRST): Promise<{ list: Away[]; all: Omit<Away, 'from' | 'to'> }> {
  const { start, step, n } = stretch(days, STEP[days]), from = new Date(start).toISOString();
  const column = (at: string) => sql`floor((extract(epoch from ${sql.raw(at)}) * 1000 - ${start}::float8) / ${step}::float8)::int`;
  const [drove, went] = await Promise.all([
    rows<{ i: number | null; n: number; far: number; rings: number[] }>(sql`
      with d as (select ${column('at')} as i, d, width_bucket(d, array[${sql.raw(RINGS.map((k) => k * 10).join())}]) as ring from ${about('afar', city)}, unnest(far) d where at >= ${from}::timestamptz),
           r as (select i, ring, count(*)::int as n from d group by grouping sets ((i, ring), (ring)))
      select g.i, g.n, g.far, (select jsonb_agg(coalesce(r.n, 0)::float8 / g.n order by k) from generate_series(0, ${sql.raw(String(RINGS.length))}) k left join r on r.ring = k and r.i is not distinct from g.i) as rings
      from (select i, count(*)::int as n, (percentile_cont(0.5) within group (order by d))::float8 / 10 as far from d group by grouping sets ((i), ())) g where g.n > 0`),
    rows<{ i: number | null; n: number; km: number; long: number }>(sql`
      with r as (select ${column('started_at')} as i, km from rides where outcome = 'paid' and km is not null and started_at >= ${from}::timestamptz and session_id in (select id from sessions where city = ${city}))
      select i, count(*)::int as n, (percentile_cont(0.5) within group (order by km))::float8 as km, avg((km > ${LONG_RIDE})::int)::float8 as long from r group by grouping sets ((i), ()) having count(*) > 0`),
  ]);
  const of = (i: number | null) => {
    const d = drove.find((r) => r.i === i), w = went.find((r) => r.i === i);
    return { hours: (d?.n || 0) / 60, far: d?.far ?? null, rings: d?.rings ?? [], rides: w?.n || 0, km: w?.km ?? null, long: w?.long ?? null };
  };
  return { list: Array.from({ length: n }, (_, i) => ({ from: start + i * step, to: start + (i + 1) * step, ...of(i) })), all: of(null) };
}
