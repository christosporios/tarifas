// How the front is doing, the machine with the web, Caddy and the database, which all cities need. Since the cities have machines of their own, what their servers note (lib/box.ts) says nothing about this one.
import { performance } from 'node:perf_hooks';
import { sql } from 'drizzle-orm';
import { front } from '../db/schema';
import { copied, crews, lent, look, mark, meter, ticks, used } from './box';
import { built } from './city';
import { type Range, stretch } from './crowd';
import { db, maybeDb, rows } from './db';
import { why } from './why';

export type Minute = { cpu: number; lent: number | null; memory: number; swap: number; disk: number; busy: number; used: number };
/** Every copy of the web says so, and for an hour after a release those of the version before as well. About the machine they all say the same, so the last word counts. About themselves the largest number does: a mean would hide the one that no longer keeps up behind those that nobody asks. */
export async function note(m: Minute, away = !!process.env.WEB_AWAY) {
  const most = (col: 'busy' | 'used' | 'connections') => sql`greatest(${front[col]}, excluded.${sql.identifier(col)})`, { busy, used, ...its } = m;
  const machine = away ? {} : its; // a copy on a machine of its own (deploy/web.yaml) sees that one, not the front: about the machine the copy that the front keeps has the last word
  await (await db()).insert(front).values({ at: sql`date_trunc('minute', now())`, ...m, connections: sql`(select count(*)::int from pg_stat_activity where backend_type = 'client backend')`, connectionsOf: sql`current_setting('max_connections')::int` })
    .onConflictDoUpdate({ target: front.at, set: { ...machine, connectionsOf: sql`excluded.connections_of`, busy: most('busy'), used: most('used'), connections: most('connections') } });
}
/** For as long as the web server runs. */
export function keepUp() {
  const cpu = meter();
  let was = ticks(), loop = performance.eventLoopUtilization(), began = mark();
  setInterval(async () => {
    try {
      const all = performance.eventLoopUtilization(), before = was, own = { busy: performance.eventLoopUtilization(all, loop).utilization, used: used(began) };
      loop = all, began = mark(), was = ticks();
      const [{ memory, swap, disk }, then, now] = await Promise.all([look(), before, was]);
      const m = { cpu: cpu(), lent: lent(now, then), memory, swap, disk, ...own };
      if (await maybeDb()) await note(m);
    } catch (e) { console.warn('[front]', why(e)); }
  }, 60_000).unref();
}

/** Of the last quarter of an hour: cpu, lent and busy the mean, busy of the busiest copy of the web in each minute; peak the busiest minute of the processors; used and connections the most. calm: as in lib/box.ts. Null: nothing was noted. */
export type Lately = Record<'cpu' | 'peak' | 'lent' | 'busy' | 'used' | 'connections' | 'connectionsOf' | 'calm', number | null>;
export async function lately() {
  const recent = sql`filter (where at > now() - interval '15 minutes')`;
  const [r] = await rows<Lately>(sql`
    select (avg(cpu) ${recent})::float8 as cpu, (max(cpu) ${recent})::float8 as peak, (avg(lent) ${recent})::float8 as lent, (avg(busy) ${recent})::float8 as busy, (max(used) ${recent})::float8 as used, (max(connections) ${recent})::int as connections, (max(connections_of) ${recent})::int as "connectionsOf",
      (percentile_cont(0.25) within group (order by cpu))::float8 as calm from front where at > now() - interval '1 hour'`);
  return r;
}
/** cpu, lent, busy: the mean. peak, crest: the busiest minute of the processors and of a copy of the web. The others: the most. */
export type Stretch = { from: number; cpu: number; peak: number; lent: number | null; memory: number; swap: number; disk: number; busy: number; crest: number; used: number; connections: number; connectionsOf: number };
/** Only the stretches in which something was noted. */
export async function past(days: Range): Promise<Stretch[]> {
  const { start, step } = stretch(days), from = new Date(start).toISOString();
  const list = await rows<Omit<Stretch, 'from'> & { i: number }>(sql`
    select floor((extract(epoch from at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, avg(cpu)::float8 as cpu, max(cpu)::float8 as peak, avg(lent)::float8 as lent, max(memory)::int as memory, max(swap)::int as swap, max(disk)::int as disk,
      avg(busy)::float8 as busy, max(busy)::float8 as crest, max(used)::float8 as used, max(connections)::int as connections, max(connections_of)::int as "connectionsOf"
    from front where at >= ${from}::timestamptz group by 1 order by 1`);
  return list.map(({ i, ...m }) => ({ from: start + i * step, ...m }));
}
/** All of them. Only the web may ask: `b` is the machine of whoever does. */
export async function machines(cities: string[] = built()) {
  const [b, front, all, copy] = await Promise.all([look(), lately(), crews(cities), copied()]);
  return { b, front, copy, cities: all.map((c) => ({ ...c, one: c.its?.whole ? c.its.whole.id === b.id : null })) };
}
