// How each copy of the web is doing and how it answers, by route. `front` (lib/front.ts) has only the busiest of them, and says nothing of what they had to do.
import { randomBytes } from 'node:crypto';
import diagnostics from 'node:diagnostics_channel';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { performance } from 'node:perf_hooks';
import { sql } from 'drizzle-orm';
import { webs } from '../db/schema';
import { mark, used } from './box';
import { RUNS } from './city';
import { maybeDb, rows } from './db';
import { why } from './why';

/** What a route answered: how often, how often with 500 or more, how often the line was cut before the end, milliseconds until the end of all answers together, of the longest, and how many took longer than SLOW. */
export type Did = [n: number, failed: number, cut: number, ms: number, most: number, slow: number];
export const SLOW = 1000, KEEP = 14; // milliseconds; days
const EVERY = 5; // minutes. With a row every minute four copies would fill the disk faster than all that is played
const KINDS = new Set(['play', 'talk', 'pay', 'oauth', 'admin']); // those that do many different things, under names of ours
const NAMED = new Set(['_next', 'app', 'aporrito', 'apotelesmata', 'diafimistite', 'f', 'filoi', 'goneis', 'larissa', 'live', 'london', 'mcp', 'nea', 'odigos', 'onair', 'oroi', 'patra', 'pinakides', 'posters', 'prompts', 'r', 's', 'spoken', 'streamers', 'tarifes', 'thessaloniki', 'to', 'twitch', 'updates', 'volos']);

/** The name under which an answer is counted. Never what somebody has made up, nor a code or an id: whatever we do not know is `other`, and what is not there `404`. */
export function routeOf(url: string, status: number) {
  if (status === 404) return '404';
  const [, a = '', b = ''] = url.split('?')[0].split('/');
  if (!a) return '/';
  if (KINDS.has(a)) return /^[a-z]{1,12}$/.test(b) ? `/${a}/${b}` : `/${a}`;
  return NAMED.has(a) ? `/${a}` : 'other';
}
const MOST = 80; // names. There are not that many, unless somebody tries out words
let did = new Map<string, Did>();
export function answered(url: string, status: number, ms: number, whole: boolean) {
  const name = routeOf(url, status), known = did.has(name) || did.size < MOST ? name : 'other';
  let d = did.get(known);
  if (!d) did.set(known, (d = [0, 0, 0, 0, 0, 0]));
  d[0]++, (d[3] += ms), (d[4] = Math.max(d[4], ms));
  if (status >= 500) d[1]++;
  if (!whole) d[2]++;
  if (ms > SLOW) d[5]++;
}
const listen = () => diagnostics.subscribe('http.server.request.start', (m) => {
  const { request, response } = m as { request: IncomingMessage; response: ServerResponse }, from = performance.now(), url = request.url || '';
  response.once('close', () => answered(url, response.statusCode, performance.now() - from, response.writableFinished));
});
/** What was counted since the last time. */
export function taken(): Record<string, Did> {
  const all = did;
  did = new Map();
  return Object.fromEntries([...all].map(([name, d]) => [name, d.map(Math.round) as Did]));
}
export type Copy = { copy: string; commit: string | null; busy: number; used: number; mb: number; routes: Record<string, Did> };
export async function note(c: Copy) {
  const d = await maybeDb();
  await d?.insert(webs).values({ at: sql`date_bin(${`${EVERY} minutes`}::interval, now(), 'epoch')`, ...c }).onConflictDoNothing();
}
/** For as long as the web server runs. */
export function keepUp() {
  const copy = randomBytes(3).toString('hex');
  let loop = performance.eventLoopUtilization(), began = mark();
  listen();
  setInterval(() => {
    const all = performance.eventLoopUtilization(), c: Copy = { copy, commit: RUNS.commit, busy: performance.eventLoopUtilization(all, loop).utilization, used: used(began), mb: Math.round(process.memoryUsage.rss() / 2 ** 20), routes: taken() };
    loop = all, began = mark();
    void note(c).catch((e) => console.warn('[webs]', why(e)));
  }, EVERY * 60_000).unref();
}

/** The copies that run now, of the last quarter of an hour: busy and used the mean, mb the most. since: when we first heard of each. */
export type Running = { copy: string; commit: string | null; since: number; busy: number; used: number; mb: number };
export const running = () => rows<Running>(sql`
  select copy, max(commit) as commit, (extract(epoch from (select min(at) from webs f where f.copy = w.copy)) * 1000)::float8 as since, avg(busy)::float8 as busy, avg(used)::float8 as used, max(mb)::int as mb
  from webs w where at > now() - interval '15 minutes' group by copy having max(at) > now() - ${2 * EVERY + 1}::int * interval '1 minute' order by 3, 1`);
/** What all copies together have answered in the last hours, the route with the most work first. ms: on average. */
export type Route = { route: string; n: number; failed: number; cut: number; ms: number; most: number; slow: number };
export const routes = (hours: number) => rows<Route>(sql`
  select key as route, sum((value ->> 0)::int)::int as n, sum((value ->> 1)::int)::int as failed, sum((value ->> 2)::int)::int as cut, (sum((value ->> 3)::float8) / greatest(sum((value ->> 0)::int), 1))::float8 as ms, max((value ->> 4)::int)::int as most, sum((value ->> 5)::int)::int as slow
  from webs, jsonb_each(routes) where at > now() - ${hours}::int * interval '1 hour' group by 1 order by sum((value ->> 3)::float8) desc, 1`);
/** What the database is at right now, this question not counted. No word of what it was asked: that may have a player in it. longest: seconds that the oldest question still running has taken. hits: which part of what it read was in memory, since it began to count. */
export type Base = { open: number; busy: number; held: number; idle: number; longest: number | null; hits: number | null; deadlocks: number };
export async function base(): Promise<Base> {
  const [r] = await rows<Base>(sql`
    select count(*) filter (where backend_type = 'client backend')::int as open, count(*) filter (where state = 'active' and backend_type = 'client backend')::int as busy, count(*) filter (where wait_event_type = 'Lock')::int as held,
      count(*) filter (where state like 'idle in transaction%')::int as idle, (extract(epoch from max(now() - query_start) filter (where state = 'active' and backend_type = 'client backend')))::float8 as longest,
      (select (blks_hit::float8 / nullif(blks_hit + blks_read, 0)) from pg_stat_database where datname = current_database())::float8 as hits, (select deadlocks from pg_stat_database where datname = current_database())::int as deadlocks
    from pg_stat_activity where pid <> pg_backend_pid()`);
  return r;
}
