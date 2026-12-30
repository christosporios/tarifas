// How the machine that all of this runs on is doing: memory, processors, disk. The city server notes it every minute (server/index.ts), and get_server tells Claude (lib/mcp.ts).
// From inside a container these are the numbers of the whole machine, and `/` is on the disk that also holds the images, the logs and the database.
import { readFileSync } from 'node:fs';
import { readFile, statfs } from 'node:fs/promises';
import { availableParallelism, cpus, freemem, totalmem, uptime } from 'node:os';
import { performance, PerformanceObserver } from 'node:perf_hooks';
import { sql } from 'drizzle-orm';
import { box, type Stood } from '../db/schema';
import { type Range, stretch } from './crowd';
import { db, rows } from './db';

const MB = 2 ** 20;
/** Megabytes, and hours since it was switched on. */
export type Box = { memory: number; memoryOf: number; swap: number; swapOf: number; disk: number; diskOf: number; processors: number; hours: number };
/** From city on: what only the city server knows, as in db/schema.ts. */
export type Minute = { cpu: number; memory: number; swap: number; disk: number; city?: number; busy?: number; queue?: number | null; late?: number; stood?: Stood | null; used?: number; cars?: number; step?: number; each?: number; own?: number; pace?: number; lent?: number | null; walk?: number };

/** Used and in all, from /proc/meminfo. Where there is no such file, as on a Mac, none. */
export function swapped(info: string): [used: number, of: number] {
  const kb = (what: string) => +(info.match(new RegExp(`^${what}:\\s+(\\d+) kB`, 'm'))?.[1] || 0), of = kb('SwapTotal');
  return [Math.round((of - kb('SwapFree')) / 1024), Math.round(of / 1024)];
}
export async function look(): Promise<Box> {
  const [d, info] = await Promise.all([statfs('/'), readFile('/proc/meminfo', 'utf8').catch(() => '')]), [swap, swapOf] = swapped(info), size = (blocks: number) => Math.round((blocks * d.bsize) / MB);
  return {
    memory: Math.round((totalmem() - freemem()) / MB), memoryOf: Math.round(totalmem() / MB), swap, swapOf,
    disk: size(d.blocks - d.bfree), diskOf: size(d.blocks - d.bfree + d.bavail), // without what only root may fill, as df counts
    processors: availableParallelism(), hours: uptime() / 3600,
  };
}
/** Tells how busy all processors together were since it was last asked, from 0 to 1. */
export function meter() {
  const read = () => cpus().reduce(([busy, all], { times: t }) => { const b = t.user + t.nice + t.sys + t.irq; return [busy + b, all + b + t.idle]; }, [0, 0]);
  let last = read();
  return () => {
    const now = read(), busy = now[0] - last[0], all = now[1] - last[1];
    last = now;
    return all > 0 ? busy / all : 0;
  };
}
/** How much of the time that this machine wanted its processors they worked for other customers of the same host (steal), from 0 to 1: from one reading of /proc/stat to the next, or since it was switched on. Null: nothing to go by, as on a Mac. */
export function lent(stat: string, was = ''): number | null {
  const read = (t: string) => (t.match(/^cpu +(.*)$/m)?.[1] || '').split(' ').map(Number), now = read(stat), then = read(was);
  const [user, nice, system, , , irq, softirq, steal] = now.map((n, i) => n - (then[i] || 0)), all = user + nice + system + irq + softirq + steal;
  return all > 0 ? steal / all : null;
}
/** For lent(). */
export const ticks = () => readFile('/proc/stat', 'utf8').catch(() => '');

/** For used(): how long this process has been there, and what it has had of the processors, in milliseconds. */
export const mark = () => { const { user, system } = process.cpuUsage(); return { at: process.uptime() * 1000, work: (user + system) / 1000 }; };
/** How many processors this process kept busy since then, or since it opened: with the helpers that Node has for clearing up, and so more than 1 at times. */
export const used = (was = { at: 0, work: 0 }) => { const is = mark(); return is.at > was.at ? (is.work - was.work) / (is.at - was.at) : 0; };

/** The same small piece of work each time, a walk through 8 MB with no order to it: about what the traffic does all the time. If it takes longer than an hour ago, then the machine has become slower and not the game: other customers of the host share more with us than the processors. Gives milliseconds. */
export function stroll(size = 2 ** 21, steps = 10_000) {
  const next = new Uint32Array(size).map((_, i) => i);
  for (let i = size - 1; i > 0; i--) { const j = Math.floor(Math.random() * i), was = next[i]; (next[i] = next[j]), (next[j] = was); } // one round through all of it (Sattolo)
  let at = 0;
  return () => {
    const took = [0, 0, 0, 0, 0].map(() => { const from = performance.now(); for (let k = 0; k < steps; k++) at = next[at]; return performance.now() - from; });
    return took.sort((a, b) => a - b)[2]; // whoever had to wait for a processor in between does not count
  };
}

const LONG = 500; // milliseconds: from then on we want to know why
/** For how long this thread has had a processor so far, and for how long it has waited for one, in milliseconds. Null: not on Linux. */
function turns(): [number, number] | null {
  try {
    const [had, waited] = readFileSync('/proc/self/schedstat', 'utf8').split(' ');
    return [+had / 1e6, +waited / 1e6];
  } catch {
    return null;
  }
}
/** For the city server itself: step() at each of its steps, which should come every `every` milliseconds, and since() once a minute, which tells how it was doing since the last time. did: what it has been doing since the step before, in milliseconds. */
export function pulse(every: number, now = () => performance.now(), had = turns, did: () => Record<string, number> = () => ({})) {
  let first = 0, last = 0, late = 0, loop = performance.eventLoopUtilization(), was = had(), then = [now(), was?.[1]] as const, stood: (Stood & { from: number }) | null = null, began = mark(), cleared: { startTime: number; duration: number }[] = [];
  new PerformanceObserver((l) => void cleared.push(...l.getEntries().filter((e) => e.duration > 20))).observe({ entryTypes: ['gc'] }); // it only hears of them afterwards, so since() puts the two together
  return {
    step() {
      const t = now(), is = had(), ms = t - last - every, what = did();
      first ||= t;
      if (last && ms > late) {
        late = ms;
        stood = ms < LONG ? null : { at: Date.now(), ms: Math.round(ms), open: Math.round((t - first) / 1000), ...(is && was && { work: Math.round(is[0] - was[0]), queue: Math.round(is[1] - was[1]) }), clearing: 0, what, from: last };
      }
      last = t, was = is;
    },
    since() {
      const all = performance.eventLoopUtilization(), { from = 0, ...s } = stood ?? {}, to = from + (stood?.ms ?? 0) + every;
      const clearing = Math.round(cleared.reduce((sum, { startTime: a, duration }) => sum + Math.max(0, Math.min(to, a + duration) - Math.max(from, a)), 0));
      const t = now(), waited = had()?.[1], queue = waited === undefined || then[1] === undefined || t <= then[0] ? null : Math.min(1, (waited - then[1]) / (t - then[0]));
      const minute = { city: Math.round(process.memoryUsage.rss() / MB), busy: performance.eventLoopUtilization(all, loop).utilization, queue, late: Math.round(late), used: used(began), stood: stood && ({ ...s, clearing } as Stood) };
      loop = all, then = [t, waited], began = mark(), late = 0, stood = null, cleared = [];
      return minute;
    },
  };
}

/** While one city takes over from another both may say so: the last word counts. */
export async function note(m: Minute) {
  await (await db()).insert(box).values({ at: sql`date_trunc('minute', now())`, ...m }).onConflictDoUpdate({ target: box.at, set: m });
}
/** cpu, busy, queue, used, cars, step, each, own, pace, lent, walk: the mean, and peak the busiest minute. The others: the most. driving: the most at any one moment. */
export type Stretch = { from: number; cpu: number; peak: number; memory: number; swap: number; disk: number; driving: number | null; city: number | null; busy: number | null; queue: number | null; late: number | null; used: number | null; cars: number | null; step: number | null; each: number | null; own: number | null; pace: number | null; lent: number | null; walk: number | null };
/** Only the stretches in which something was noted. */
export async function past(days: Range): Promise<Stretch[]> {
  const { start, step } = stretch(days), from = new Date(start).toISOString();
  const list = await rows<Omit<Stretch, 'from'> & { i: number }>(sql`
    select floor((extract(epoch from b.at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, avg(cpu)::float8 as cpu, max(cpu)::float8 as peak, max(memory)::int as memory, max(swap)::int as swap, max(disk)::int as disk, max(free + paid)::int as driving, max(city)::int as city, avg(busy)::float8 as busy, avg(queue)::float8 as queue, max(late)::int as late, avg(used)::float8 as used, avg(cars)::float8 as cars, avg(step)::float8 as step, avg("each")::float8 as each, avg(own)::float8 as own, avg(pace)::float8 as pace, avg(lent)::float8 as lent, avg(walk)::float8 as walk
    from box b left join crowd c on c.at = b.at where b.at >= ${from}::timestamptz group by 1 order by 1`);
  return list.map(({ i, ...m }) => ({ from: start + i * step, ...m }));
}
/** Megabytes of the whole database, and its biggest tables with what belongs to them. */
export async function weight() {
  const [[all], tables] = await Promise.all([
    rows<{ mb: number }>(sql`select (pg_database_size(current_database()) / 1048576.0)::float8 as mb`),
    rows<{ name: string; mb: number }>(sql`select relname as name, (pg_total_relation_size(oid) / 1048576.0)::float8 as mb from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace order by 2 desc, 1 limit 5`),
  ]);
  return { mb: all.mb, tables };
}

/** The longest of those moments in the last 24 hours. */
export const stood = async () => (await rows<{ stood: Stood }>(sql`select stood from box where at > now() - interval '1 day' and stood is not null order by (stood ->> 'ms')::int desc limit 12`)).map((r) => r.stood);

/** Of the last quarter of an hour: cpu, busy and queue the mean, late and city the most. calm: what a quarter of the minutes of the last hour stayed under, which is about what the game takes while nothing is being built. Null: nothing was noted. */
export async function lately() {
  const recent = sql`filter (where at > now() - interval '15 minutes')`;
  const [r] = await rows<Lately & { calm: number | null }>(sql`
    select avg(cpu) ${recent}::float8 as cpu, avg(busy) ${recent}::float8 as busy, avg(queue) ${recent}::float8 as queue, (max(late) ${recent})::int as late, (max(city) ${recent})::int as city, (percentile_cont(0.25) within group (order by cpu))::float8 as calm from box where at > now() - interval '1 hour'`);
  return r;
}
export type Lately = Record<'cpu' | 'busy' | 'queue' | 'late' | 'city', number | null>;
/** The same of the city servers of the other cities, for those that are running. What the machine does is in the first one's alone. */
export const elsewhere = () => rows<Pick<Lately, 'busy' | 'queue' | 'late' | 'city'> & { town: string }>(sql`
  select town, avg(busy)::float8 as busy, avg(queue)::float8 as queue, max(late)::int as late, max(city)::int as city from towns where at > now() - interval '15 minutes' and city is not null group by 1 order by 1`);
/** The copies of the database outside this machine, in the words of deploy/backup.sh, which makes them: when the last one was sent, how big it is and how many seconds one of an hour took, when the last one of a night was (tried: put into an empty Postgres and counted), and what went wrong since with those of the night (trouble) and of the hour. */
export type Copy = { at?: number; mb?: number; seconds?: number; tried?: number; trouble?: string; hour_trouble?: string };
/** The time of the one that is overdue: one comes every hour, and one every night. From before there were any by the hour, `tried` is not there. Nothing: all is well. */
function overdue({ at = 0, tried, trouble, hour_trouble }: Copy) {
  const old = (t: number, hours: number) => Date.now() - t > hours * 3600e3;
  if (old(at, tried ? 4 : 36)) return { at, which: 'the last copy', why: (tried && hour_trouble) || trouble };
  return tried && old(tried, 36) ? { at: tried, which: 'the last copy that was tried', why: trouble } : undefined;
}
export const copied = async (): Promise<Copy> => (await rows<{ value: Copy }>(sql`select value from settings where key = 'backup'`))[0]?.value ?? {};
/** What takes up the disk of the machine with the web and the database, as deploy/up.sh wrote it down after the last release, or an hour after it. */
export const filled = async (): Promise<{ at?: number; says?: string }> => (await rows<{ value: { at?: number; says?: string } }>(sql`select value from settings where key = 'disk'`))[0]?.value ?? {};
/** Percent. */
export const full = (used: number, of: number) => (of ? Math.round((used / of) * 100) : 0);
/** What is short, each only if it is: memory, swap and disk in percent, the processors and the city server in percent of the last 15 minutes, the longest standstill of that time in milliseconds, and how many hours old the last copy of the database is (-1: there is none). */
export type Ails = Partial<Record<'memory' | 'swap' | 'disk' | 'cpu' | 'busy' | 'stood' | 'copy', number>>;
export function ails(b: Box, { cpu, busy, late: stood }: Pick<Lately, 'cpu' | 'busy' | 'late'>, copy: Copy): Ails {
  const memory = full(b.memory, b.memoryOf), swap = full(b.swap, b.swapOf), disk = full(b.disk, b.diskOf), late = overdue(copy);
  return {
    ...(memory >= 85 && { memory }), ...(swap >= 50 && { swap }), ...(disk >= 80 && { disk }),
    ...(cpu !== null && cpu >= 0.75 && { cpu: Math.round(cpu * 100) }), ...(busy !== null && busy >= 0.85 && { busy: Math.round(busy * 100) }), ...(stood !== null && stood >= 1000 && { stood }),
    ...(late && { copy: late.at ? Math.round((Date.now() - late.at) / 3600e3) : -1 }),
  };
}
/** The same in words. Nothing to say: all is well. A new version that the machine has to build itself keeps both processors busy for a few minutes, which is no reason to worry. */
export function worries(b: Box, last: Pick<Lately, 'cpu' | 'busy' | 'late'>, copy: Copy): string[] {
  const a = ails(b, last, copy), late = overdue(copy);
  return [
    ...(a.memory ? [`memory is ${a.memory}% full`] : []),
    ...(a.swap ? [`${a.swap}% of the swap is in use: memory is short`] : []),
    ...(a.disk ? [`the disk is ${a.disk}% full`] : []),
    ...(a.cpu ? [`the processors were ${a.cpu}% busy over the last 15 minutes`] : []),
    ...(a.busy ? [`the city server was at work ${a.busy}% of the last 15 minutes: at 100% it no longer keeps up`] : []),
    ...(a.stood ? [`all other cabs and cars stood still for ${(a.stood / 1000).toFixed(1)} s at some moment of the last 15 minutes`] : []),
    ...(a.copy ? [`${a.copy > 0 ? `${late?.which} of the database outside this machine is ${a.copy} hours old` : 'there is no copy of the database outside this machine'}${late?.why ? `: ${late.why}` : ''}`] : []),
  ];
}
