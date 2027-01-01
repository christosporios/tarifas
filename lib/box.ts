// How a machine is doing: memory, processors, disk. The server of each city notes it every minute about the one that it runs on (server/index.ts), and the web about the front (lib/front.ts). get_server tells Claude (lib/mcp.ts).
// From inside a container these are the numbers of the whole machine, and `/` is on the disk that also holds the images, the logs and the database.
import { readFileSync } from 'node:fs';
import { readFile, statfs } from 'node:fs/promises';
import { availableParallelism, cpus, freemem, hostname, totalmem, uptime } from 'node:os';
import { performance, PerformanceObserver } from 'node:perf_hooks';
import { sql } from 'drizzle-orm';
import { box, type Heaps, type Stood, type Whole } from '../db/schema';
import { FIRST } from '../src/cities/signs.js';
import { type Range, about, stretch } from './crowd';
import { db, rows } from './db';

const MB = 2 ** 20;
/** Megabytes, and hours since it was switched on. id: as in db/schema.ts. */
export type Box = { id: string; memory: number; memoryOf: number; swap: number; swapOf: number; disk: number; diskOf: number; processors: number; hours: number };
/** From city on: what only the city server knows, as in db/schema.ts. */
export type Minute = { cpu: number; memory: number; swap: number; disk: number; city?: number; busy?: number; queue?: number | null; late?: number; stood?: Stood | null; used?: number; cars?: number; step?: number; each?: number; own?: number; pace?: number; lent?: number | null; walk?: number; whole?: Whole; main?: number; worst?: number; heaps?: Heaps | null };

/** Used and in all, from /proc/meminfo. Where there is no such file, as on a Mac, none. */
export function swapped(info: string): [used: number, of: number] {
  const kb = (what: string) => +(info.match(new RegExp(`^${what}:\\s+(\\d+) kB`, 'm'))?.[1] || 0), of = kb('SwapTotal');
  return [Math.round((of - kb('SwapFree')) / 1024), Math.round(of / 1024)];
}
export async function look(): Promise<Box> {
  const [d, info, id] = await Promise.all([statfs('/'), readFile('/proc/meminfo', 'utf8').catch(() => ''), readFile('/proc/sys/kernel/random/boot_id', 'utf8').catch(hostname)]), [swap, swapOf] = swapped(info), size = (blocks: number) => Math.round((blocks * d.bsize) / MB);
  return {
    id: id.trim(), // not the name of the machine: each container has one of its own
    memory: Math.round((totalmem() - freemem()) / MB), memoryOf: Math.round(totalmem() / MB), swap, swapOf,
    disk: size(d.blocks - d.bfree), diskOf: size(d.blocks - d.bfree + d.bavail), // without what only root may fill, as df counts
    processors: availableParallelism(), hours: uptime() / 3600,
  };
}
export const whole = (b: Box): Whole => ({ id: b.id, processors: b.processors, memory: b.memoryOf, swap: b.swapOf, disk: b.diskOf });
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
  let first = 0, last = 0, late = 0, loop = performance.eventLoopUtilization(), was = had(), then = [now(), was?.[1]] as const, stood: (Stood & { from: number }) | null = null, began = mark(), second = loop, looked = now(), worst = 0, cleared: { startTime: number; duration: number }[] = [];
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
      if (t - looked >= 1000) {
        const all = performance.eventLoopUtilization();
        (worst = Math.max(worst, performance.eventLoopUtilization(all, second).utilization)), (second = all), (looked = t);
      }
    },
    since() {
      const all = performance.eventLoopUtilization(), { from = 0, ...s } = stood ?? {}, to = from + (stood?.ms ?? 0) + every;
      const clearing = Math.round(cleared.reduce((sum, { startTime: a, duration }) => sum + Math.max(0, Math.min(to, a + duration) - Math.max(from, a)), 0));
      const t = now(), waited = had()?.[1], queue = waited === undefined || then[1] === undefined || t <= then[0] ? null : Math.min(1, (waited - then[1]) / (t - then[0]));
      const minute = { city: Math.round(process.memoryUsage.rss() / MB), busy: performance.eventLoopUtilization(all, loop).utilization, worst, queue, late: Math.round(late), used: used(began), stood: stood && ({ ...s, clearing } as Stood) };
      loop = all, then = [t, waited], began = mark(), late = worst = 0, stood = null, cleared = [];
      return minute;
    },
  };
}

/** Where the megabytes of this process are. threads: bytes in use and taken of each thread for the traffic, none where this thread drives the cars itself. */
export function heaps(threads: [used: number, held: number][] = [], own: Pick<NodeJS.MemoryUsage, 'heapUsed' | 'heapTotal' | 'external'> = process.memoryUsage()): Heaps {
  const mb = (b: number) => Math.round(b / MB), sum = (at: 0 | 1) => threads.reduce((a, t) => a + t[at], 0);
  return { main: mb(own.heapUsed), held: mb(own.heapTotal), out: mb(own.external), thread: mb(Math.max(0, ...threads.map((t) => t[0]))), threads: mb(sum(0)), kept: mb(sum(1)) };
}

/** While one city takes over from another both may say so: the last word counts. */
export async function note(m: Minute) {
  await (await db()).insert(box).values({ at: sql`date_trunc('minute', now())`, ...m }).onConflictDoUpdate({ target: box.at, set: m });
}
/** cpu, busy, main, queue, used, cars, step, each, own, pace, lent, walk: the mean, and peak the busiest minute. worst: the busiest second of the main thread. The others: the most. driving: the most at any one moment. */
export type Stretch = { from: number; cpu: number | null; peak: number | null; memory: number | null; swap: number | null; disk: number | null; driving: number | null; city: number | null; busy: number | null; main: number | null; worst: number | null; queue: number | null; late: number | null; used: number | null; cars: number | null; step: number | null; each: number | null; own: number | null; pace: number | null; lent: number | null; walk: number | null; heaps: Heaps | null };
/** Only the stretches in which something was noted. */
export async function past(days: Range, city: string = FIRST): Promise<Stretch[]> {
  const { start, step } = stretch(days), from = new Date(start).toISOString();
  const list = await rows<Omit<Stretch, 'from'> & { i: number }>(sql`
    select floor((extract(epoch from box.at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, avg(box.cpu)::float8 as cpu, max(box.cpu)::float8 as peak, max(box.memory)::int as memory, max(box.swap)::int as swap, max(box.disk)::int as disk, max(crowd.free + crowd.paid)::int as driving, max(box.city)::int as city, avg(box.busy)::float8 as busy, avg(box.main)::float8 as main, max(box.worst)::float8 as worst, avg(box.queue)::float8 as queue, max(box.late)::int as late, avg(box.used)::float8 as used, avg(box.cars)::float8 as cars, avg(box.step)::float8 as step, avg(box."each")::float8 as "each", avg(box.own)::float8 as own, avg(box.pace)::float8 as pace, avg(box.lent)::float8 as lent, avg(box.walk)::float8 as walk,
      case when count(box.heaps) > 0 then jsonb_build_object('main', max((box.heaps ->> 'main')::int), 'held', max((box.heaps ->> 'held')::int), 'out', max((box.heaps ->> 'out')::int), 'thread', max((box.heaps ->> 'thread')::int), 'threads', max((box.heaps ->> 'threads')::int), 'kept', max((box.heaps ->> 'kept')::int)) end as heaps
    from ${about('box', city)} left join ${about('crowd', city)} on crowd.at = box.at where box.at >= ${from}::timestamptz group by 1 order by 1`);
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
export const stood = async (city: string = FIRST) => (await rows<{ stood: Stood }>(sql`select stood from ${about('box', city)} where at > now() - interval '1 day' and stood is not null order by (stood ->> 'ms')::int desc limit 12`)).map((r) => r.stood);

/** The last minute that a city server noted about its machine. */
export type Its = { at: number; cpu: number; lent: number | null; memory: number; swap: number; disk: number; whole: Whole | null };
/** Of the last quarter of an hour: cpu, busy, main, queue and step the mean, worst, late and city the most. calm: what a quarter of the minutes of the last hour stayed under, which is about what the game takes while nothing is being built. Null: nothing was noted. */
export type Lately = Record<'cpu' | 'calm' | 'busy' | 'main' | 'worst' | 'queue' | 'step' | 'pace' | 'late' | 'city', number | null>;
/** One city server and its machine. its is null if it has noted nothing in the last quarter of an hour. */
export type Crew = { town: string; its: Its | null; last: Lately };
/** Of these cities, each of them, in their order. One question for all: every page of the panel asks it. */
export async function crews(cities: string[]): Promise<Crew[]> {
  const recent = sql`filter (where at > now() - interval '15 minutes')`, cols = sql.raw('at, cpu, lent, memory, swap, disk, whole, busy, main, worst, queue, step, pace, late, city');
  const newest = (col: string) => sql`(array_agg(${sql.raw(col)} order by at desc) filter (where at > now() - interval '15 minutes' and cpu is not null))[1]`;
  const list = await rows<Lately & { town: string } & { [k in keyof Its as `its_${k}`]: Its[k] | null }>(sql`
    with m as (
      select ${FIRST}::text as town, ${cols} from box where at > now() - interval '1 hour'
      union all select c.town, t.* from unnest(${`{${cities.join()}}`}::text[]) as c (town), lateral (select ${cols} from towns where towns.town = c.town and at > now() - interval '1 hour') t)
    select town, (avg(cpu) ${recent})::float8 as cpu, (percentile_cont(0.25) within group (order by cpu))::float8 as calm, (avg(busy) ${recent})::float8 as busy, (avg(main) ${recent})::float8 as main, (max(worst) ${recent})::float8 as worst, (avg(queue) ${recent})::float8 as queue, (avg(step) ${recent})::float8 as step, (avg(pace) ${recent})::float8 as pace, (max(late) ${recent})::int as late, (max(city) ${recent})::int as city,
      extract(epoch from ${newest('at')})::float8 * 1000 as its_at, ${newest('cpu')}::float8 as its_cpu, ${newest('lent')}::float8 as its_lent, ${newest('memory')} as its_memory, ${newest('swap')} as its_swap, ${newest('disk')} as its_disk, ${newest('whole')} as its_whole
    from m group by town`);
  const none: Lately = { cpu: null, calm: null, busy: null, main: null, worst: null, queue: null, step: null, pace: null, late: null, city: null };
  return cities.map((town) => {
    const r = list.find((l) => l.town === town);
    if (!r) return { town, its: null, last: none };
    const { town: _, its_at: at, its_cpu: cpu, its_lent: lent, its_memory: memory, its_swap: swap, its_disk: disk, its_whole: whole, ...last } = r;
    return { town, its: at === null ? null : ({ at, cpu, lent, memory, swap, disk, whole } as Its), last };
  });
}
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
/** All machines at this moment (`machines` in lib/front.ts). b, front: the front, read just now, and over the last 15 minutes. one: the city runs on the front. Null: nobody knows, because its server is not running or does not say. */
export type Machines = { b: Box; front: { cpu: number | null; busy: number | null; connections: number | null; connectionsOf: number | null }; cities: (Omit<Crew, 'last'> & { last: Pick<Lately, 'cpu' | 'busy' | 'late'>; one: boolean | null })[]; copy: Copy };
/** What is short, each only if it is: memory, swap and disk in percent, the processors, the busiest copy of the web and the city server (busy) in percent of the last 15 minutes, the connections to the database in percent of those allowed, the longest standstill of that time in milliseconds, and how many hours old the last copy of the database is (-1: there is none). */
export type Ail = Partial<Record<'memory' | 'swap' | 'disk' | 'cpu' | 'web' | 'connections' | 'busy' | 'stood' | 'copy', number>>;
/** By `front` and by city, only those that want for something. What is short on the front stands there alone, also if a city runs on it. */
export type Ails = Record<string, Ail>;
export function ails({ b, front, cities, copy }: Machines): Ails {
  const late = overdue(copy), many = full(front.connections ?? 0, front.connectionsOf ?? 0), most = (v: number | null, from: number) => (v !== null && v >= from ? Math.round(v * 100) : 0);
  const tight = (m: Pick<Box, 'memory' | 'swap' | 'disk'>, of: Pick<Whole, 'memory' | 'swap' | 'disk'> | null | undefined, busy: number | null): Ail => {
    const [memory, swap, disk] = (['memory', 'swap', 'disk'] as const).map((k) => full(m[k], of?.[k] ?? 0)), cpu = most(busy, 0.75);
    return { ...(memory >= 85 && { memory }), ...(swap >= 50 && { swap }), ...(disk >= 80 && { disk }), ...(cpu && { cpu }) };
  };
  const web = most(front.busy, 0.85);
  const all: [string, Ail][] = [['front', { ...tight(b, whole(b), front.cpu), ...(web && { web }), ...(many >= 80 && { connections: many }), ...(late && { copy: late.at ? Math.round((Date.now() - late.at) / 3600e3) : -1 }) }]];
  for (const { town, its, last, one } of cities) {
    const busy = most(last.busy, 0.85), stood = last.late ?? 0;
    all.push([town, { ...(its && !one && tight(its, its.whole, last.cpu)), ...(busy && { busy }), ...(stood >= 1000 && { stood }) }]);
  }
  return Object.fromEntries(all.filter(([, a]) => Object.keys(a).length));
}
/** The same in words. Nothing to say: all is well. A new version that the machine has to build itself keeps both processors busy for a few minutes, which is no reason to worry. */
export function worries(m: Machines): string[] {
  const { front = {}, ...cities } = ails(m), late = overdue(m.copy), here = m.cities.filter((c) => c.one).map((c) => c.town);
  const machine = (name: string, a: Ail) => [
    ...(a.memory ? [`${name}: memory is ${a.memory}% full`] : []),
    ...(a.swap ? [`${name}: ${a.swap}% of the swap is in use: memory is short`] : []),
    ...(a.disk ? [`${name}: the disk is ${a.disk}% full`] : []),
    ...(a.cpu ? [`${name}: the processors were ${a.cpu}% busy over the last 15 minutes`] : []),
  ];
  return [
    ...machine(here.length ? `the front, where the city server of ${here.join(' and ')} runs too` : 'the front', front),
    ...(front.web ? [`the busiest copy of the web was at work ${front.web}% of the last 15 minutes: at 100% it no longer keeps up`] : []),
    ...(front.connections ? [`${front.connections}% of the connections that the database allows were in use at some moment of the last 15 minutes`] : []),
    ...Object.entries(cities).flatMap(([city, a]) => [
      ...machine(`the machine of ${city}`, a),
      ...(a.busy ? [`the city server of ${city} was at work ${a.busy}% of the last 15 minutes: at 100% it no longer keeps up`] : []),
      ...(a.stood ? [`in ${city} all other cabs and cars stood still for ${(a.stood / 1000).toFixed(1)} s at some moment of the last 15 minutes`] : []),
    ]),
    ...(front.copy ? [`${front.copy > 0 ? `${late?.which} of the database outside this machine is ${front.copy} hours old` : 'there is no copy of the database outside this machine'}${late?.why ? `: ${late.why}` : ''}`] : []),
  ];
}
