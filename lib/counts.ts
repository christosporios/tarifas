// The big sums of the panel, kept in the database: a page shows what was last counted and says from when it is, and nobody waits while it is counted again. All copies of the web and the tools for Claude share them.
// They go through all that was ever played. On 1 January 2027, with 40,000 players, a page waited up to 37 seconds for them, and each copy of the web counted them for itself.
// Only sums belong in here, nothing about one player: whoever has everything deleted must not go on standing in this table.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { came, cohorts, reach, week } from './back';
import { RUNS, built } from './city';
import { aside, direct, maybeDb, rows } from './db';
import { economy } from './economy';
import { met, talk } from './events';
import { firsts } from './firsttime';
import { money } from './money';
import * as quick from './quick';
import { sofar } from './sofar';
import { mode } from './sums';
import { answered, byCity, stats, wheel } from './stats';
import { why } from './why';

type Arg = string | number | undefined;
/** mins: whoever asks for one that is older sets off the next. day: after midnight nobody gets to see the one of the day before. */
type Job = { ask: (...of: Arg[]) => Promise<object>; mins: number; day: boolean };
const dayOf = (t: number) => new Date(t).toLocaleDateString('sv', { timeZone: 'Europe/Athens' });
const MINS = 30, OLD = 720; // minutes: so old is counted again, and older than that nobody gets to see unless there is nothing newer
const EVERY = 5000, REST = 4; // milliseconds between two looks at what is due, and how many times as long as the last sum took nobody counts ahead: together they never take more than a fifth of one processor
const KEPT = 3, GONE = 7; // days after somebody last looked: so long it is counted ahead, and after that it goes
const LOST = 5; // minutes after which whoever was at it has not come to an end: a copy that was stopped
const LOOKS = 500, PATIENCE = 65; // milliseconds between two looks whether another copy is done, and seconds in all
const ALONE = 1_274, QUEUE = 240; // the number of the lock in the database for who is counting, and seconds after which whoever waits for it gives up: less than LOST
const MADE = '["made"]'; // stands beside the sums of each version: how each of them was made, so that the next version knows which it may go on showing
const KEEPER = 'keeper', version = RUNS.commit || 'here', NEWEST = JSON.stringify({ version }); // what stands with the keeper: the version that began last, and only that one counts ahead. The copies of the one before stay for an hour after a release, and on 2 January 2027 they went on counting for nobody

const jobs = new Map<string, Job>(), ages = new WeakMap<object, number>();
/** From when that is, or the oldest of them, in milliseconds since 1970. What was not kept is from now. */
export const asOf = (...of: object[]) => Math.min(...of.map((o) => ages.get(o) ?? Date.now()));
const dated = <T extends object>(value: T, at: number): T => (ages.set(value, at), value);

type Row = { value: object | null; at: number | null; begun: number; asked: number };
const read = async (key: string) => (await rows<Row>(sql`select value, (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from begun) * 1000)::float8 as begun, (extract(epoch from asked) * 1000)::float8 as asked from counts where key = ${key} and version = ${version}`))[0];

let last: Promise<unknown> = Promise.resolve();
/** One big sum at a time, in all copies of the web together. On 2 January 2027 each copy counted what was looked at there, several at once, and with more than three processors busy with it everybody's pages were slow. The lock belongs to the connection for the panel, of which each copy has one: a copy that is stopped lets go of it. */
function alone<T>(work: () => Promise<T>): Promise<T> {
  const mine = last.then(() => aside(async () => {
    for (const until = Date.now() + QUEUE * 1000; !(await rows<{ is: boolean }>(sql`select pg_try_advisory_lock(${ALONE}::int) as is`))[0].is; await new Promise((done) => setTimeout(done, LOOKS))) if (Date.now() > until) throw new Error('others are counting');
    try { return await work(); } finally { await rows(sql`select pg_advisory_unlock(${ALONE}::int)`); }
  }));
  last = mine.catch(() => {});
  return mine;
}
/** Counts it, unless another copy is at it: then null. */
async function count(key: string): Promise<object | null> {
  const [name, ...of] = JSON.parse(key) as [string, ...(Arg | null)[]], job = jobs.get(name);
  if (!job) return null;
  const mine = await rows(sql`insert into counts (key, version, busy) values (${key}, ${version}, true) on conflict (key, version) do update set begun = now(), busy = true where not counts.busy or counts.begun < now() - ${LOST}::int * interval '1 minute' returning key`);
  if (!mine.length) return null;
  let at = Date.now();
  try {
    const text = await alone(async () => {
      at = Date.now();
      await direct(() => rows(sql`update counts set begun = now() where key = ${key} and version = ${version}`)); // it may have stood in line for minutes
      return JSON.stringify(await job.ask(...of.map((a) => a ?? undefined)));
    });
    await rows(sql`update counts set value = ${text}::jsonb, at = ${new Date(at).toISOString()}::timestamptz, took = ${(Date.now() - at) / 1000}::real, busy = false where key = ${key} and version = ${version}`);
    return dated(JSON.parse(text) as object, at);
  } catch (e) {
    await rows(sql`update counts set busy = false where key = ${key} and version = ${version}`).catch(() => {});
    throw e;
  }
}

async function get(key: string, { mins, day }: Job): Promise<object> {
  const r = await read(key), now = Date.now(), old = r?.value && r.at !== null ? dated(r.value, r.at) : null, age = old ? (now - r.at!) / 60_000 : Infinity;
  if (r && now - r.asked > 600_000) await rows(sql`update counts set asked = now() where key = ${key} and version = ${version}`);
  if (old && age < OLD && !(day && dayOf(r.at!) !== dayOf(now))) {
    if (age >= mins && now - r.begun >= mins * 60_000) count(key).catch((e) => console.warn('[counts]', key, why(e))); // for whoever looks next
    return old;
  }
  let late: NodeJS.Timeout | undefined;
  try {
    const mine = count(key), is = await Promise.race([mine, new Promise<'late'>((done) => (late = setTimeout(done, PATIENCE * 1000, 'late')))]);
    if (is === 'late') mine.catch((e) => console.warn('[counts]', key, why(e))); // it goes on, for whoever looks next
    else if (is) return is;
  } catch (e) {
    if (!old) throw e;
    console.warn('[counts]', key, why(e));
  } finally { clearTimeout(late); }
  if (old) return old;
  for (const until = now + PATIENCE * 1000; Date.now() < until; ) {
    await new Promise((done) => setTimeout(done, LOOKS));
    const is = await read(key);
    if (is?.value && is.at !== null) return dated(is.value, is.at);
  }
  throw new Error(`${key} is still being counted`);
}

/** The tests change the numbers and look again at once. */
const straight = () => !!process.env.LOCAL_DB?.startsWith('memory:') && !process.env.KEEP_COUNTS;
export function stored<A extends Arg[], T extends object>(name: string, ask: (...of: A) => Promise<T>, mins = MINS, day = false): (...of: A) => Promise<T> {
  const job: Job = { ask: ask as unknown as Job['ask'], mins, day };
  jobs.set(name, job);
  return async (...of) => {
    if (straight()) return ask(...of);
    while (of.length && of.at(-1) === undefined) of.pop(); // the same question, whether nothing stands there or `undefined`
    return (await direct(() => get(JSON.stringify([name, ...of]), job))) as T;
  };
}

/** These go over the connections that the players have too. So only one is asked at a time, and whoever wants the same one meanwhile gets that answer. */
let turn: Promise<unknown> = Promise.resolve();
const waiting = new Map<string, Promise<unknown>>();
function inTurn<T>(key: string, ask: () => Promise<T>): Promise<T> {
  const same = waiting.get(key) as Promise<T> | undefined;
  if (same) return same;
  const mine = turn.then(ask).finally(() => waiting.delete(key));
  waiting.set(key, mine);
  turn = mine.catch(() => {});
  return mine;
}
/** What has been added up (lib/quick.ts), where the switch says so and it is there and right. Otherwise, and if anything goes wrong, null. */
async function instead<T>(key: string, ask: () => Promise<T | null>): Promise<T | null> {
  if (straight()) return null;
  try { return await inTurn(key, () => direct(async () => ((await mode()) === 'on' ? await ask() : null))); } catch (e) { console.warn('[sums]', why(e)); return null; }
}
let kinds = 0; // their own names may be gone after the build
const either = <A extends Arg[], T extends object>(now: (...of: A) => Promise<T | null>, old: (...of: A) => Promise<T>, kind = kinds++) => async (...of: A): Promise<T> => (await instead(JSON.stringify([kind, ...of]), () => now(...of))) || old(...of);
/** The same where only some of it adds up: the page goes on saying from when the rest is. */
const within = <A extends Arg[], T extends object, N>(now: (...of: A) => Promise<N | null>, old: (...of: A) => Promise<T>, put: (old: T, now: N) => T, kind = kinds++) => async (...of: A): Promise<T> => {
  const [is, has] = await Promise.all([old(...of), instead(JSON.stringify([kind, ...of]), () => now(...of))]);
  return has ? dated(put(is, has), asOf(is)) : is;
};

/** Never what an admin can change and wants to see changed. */
export const talks = stored('answered', answered, 15, true), wireless = stored('talk', talk), road = stored('met', met), atWheel = stored('wheel', wheel);
export const crowds = stored('came', came), returned = stored('cohorts', cohorts), hours = stored('week', week), reached = stored('reach', reach), newcomers = stored('firsts', firsts);
export const cash = either(quick.money, stored('money', (days: number) => money(days), 15)), inEach = either(quick.byCity, stored('byCity', byCity));
export const today = within(quick.today, stored('sofar', sofar, 5, true), (old, { now, then }) => ({ ...old, now: { ...old.now, ...now }, then: { ...old.then, ...then } }));
export const numbers = within(quick.numbers, stored('stats', stats), (old, { now, before, daily }) => ({ ...old, now: { ...old.now, ...now }, before: { ...old.before, ...before }, daily: daily || old.daily }));
export const purses = within(quick.purse, stored('economy', economy), (old, { now, before, days }) => ({
  ...old, now: { ...old.now, ...now }, before: { ...old.before, ...before }, days: old.days.map((d) => ({ ...d, ...days.find((x) => x.day === d.day) })),
  losses: old.losses.map((l) => ({ ...l, euros: old.now.lost ? (l.euros / old.now.lost) * now.lost : l.euros })), // together they are as much as `lost`
}));
/** What the pages, and get_stats, show when somebody opens them without choosing anything. */
const FIRST: [string, ...Arg[]][] = [['sofar'], ['answered'], ['cohorts', 7], ...['money', 'came', 'week', 'wheel', 'byCity', 'firsts', 'stats', 'reach', 'talk', 'met', 'economy'].map((name): [string, number] => [name, 14]), ...['stats', 'money', 'came', 'week', 'reach', 'wheel', 'talk', 'met', 'byCity'].map((name): [string, number] => [name, 30])];

/** The file that says what is in each sum. While that is the same, and the cities are, a new version shows what the one before has counted until it has counted for itself: there are several releases a day, and a page would wait after each. */
export const HOME: Record<string, string> = { sofar: 'sofar', answered: 'stats', stats: 'stats', wheel: 'stats', byCity: 'stats', talk: 'events', met: 'events', came: 'back', cohorts: 'back', week: 'back', reach: 'back', firsts: 'firsttime', economy: 'economy', money: 'money' };
/** A mark for each of them, which is another one as soon as it may have other things in it. None where the file is not there to be read: that one is counted anew. */
export function made(): Record<string, string> {
  const towns = built().join();
  return Object.fromEntries(Object.entries(HOME).flatMap(([name, file]) => {
    try { return [[name, createHash('sha256').update(towns).update(readFileSync(`${process.cwd()}/lib/${file}.ts`)).update(readFileSync(`${process.cwd()}/lib/period.ts`)).digest('hex').slice(0, 16)]]; } catch { return []; }
  }));
}

/** A new version begins with what was looked at in the one before, and with the quick ones, so that most of it is there soon. */
export async function begin() {
  await rows(sql`delete from counts where asked < now() - ${GONE}::int * interval '1 day' or (version <> ${version} and version <> '' and begun < now() - interval '1 day')`);
  const before = (await rows<{ key: string; asked: string }>(sql`select key, max(asked)::text as asked from counts where version <> ${version} and version <> '' and asked > now() - ${KEPT}::int * interval '1 day' group by key order by max(took), key`)).filter((r) => jobs.has(JSON.parse(r.key)[0]));
  const first = before.length ? before : FIRST.map((of) => ({ key: JSON.stringify(of), asked: new Date().toISOString() }));
  const [was] = await rows<{ version: string | null }>(sql`select value ->> 'version' as version from counts where key = ${KEEPER} and version = ''`); // the one that began last
  const mine = made(), name = (key: string) => JSON.parse(key)[0] as string;
  await rows(sql`insert into counts (key, version, value) values (${MADE}, ${version}, ${JSON.stringify(mine)}::jsonb) on conflict (key, version) do update set value = excluded.value`);
  const theirs = new Map((await rows<{ version: string; value: Record<string, string> }>(sql`select version, value from counts where key = ${MADE} and version <> ${version}`)).map((r) => [r.version, r.value]));
  if (!theirs.size && was?.version && was.version !== version) theirs.set(was.version, mine); // the very first time nobody has left a mark yet. The release of 2 January 2027 that brings this changes none of these sums
  const there = await rows<{ key: string; version: string }>(sql`select key, version from counts where version <> ${version} and version <> '' and key <> ${MADE} and value is not null and at > now() - ${OLD}::int * interval '1 minute' order by at desc`);
  for (const [i, { key, asked }] of first.entries()) {
    const from = mine[name(key)] && there.find((r) => r.key === key && theirs.get(r.version)?.[name(key)] === mine[name(key)]);
    if (from) await rows(sql`insert into counts (key, version, value, at, took, asked, begun) select key, ${version}, value, at, took, ${asked}::timestamptz, to_timestamp(${i}::int) from counts where key = ${key} and version = ${from.version} and value is not null on conflict do nothing`);
  }
  for (const [i, { key, asked }] of first.entries()) await rows(sql`insert into counts (key, version, asked, begun) values (${key}, ${version}, ${asked}::timestamptz, to_timestamp(${i}::int)) on conflict do nothing`);
  await rows(sql`insert into counts (key, version, begun, value) values (${KEEPER}, '', 'epoch', ${NEWEST}::jsonb) on conflict (key, version) do update set value = excluded.value`);
}

const due = async () => (await rows<{ key: string }>(sql`select key from counts where version = ${version} and key <> ${MADE} and (not busy or begun < now() - ${LOST}::int * interval '1 minute') and asked > now() - ${KEPT}::int * interval '1 day' and begun < now() - ${MINS}::int * interval '1 minute' order by begun, key limit 1`))[0]?.key;
/** Counts the one that has waited the longest, if one is due and no other copy is counting ahead. Which one it was. */
export async function ahead(): Promise<string | null> {
  if (!(await due())) return null;
  const turn = await rows<{ begun: string }>(sql`update counts set begun = now(), asked = now(), busy = true where key = ${KEEPER} and version = '' and value = ${NEWEST}::jsonb and (not busy or begun < now() - ${LOST}::int * interval '1 minute') and (at is null or at + took * ${REST}::int * interval '1 second' <= now()) returning begun::text as begun`);
  if (!turn.length) return null;
  const from = Date.now();
  let key: string | null = null;
  try {
    const next = await due(); // another copy may just have counted that one
    if (next) await count((key = next));
  } finally {
    await rows(sql`update counts set at = now(), took = ${(Date.now() - from) / 1000}::real, busy = false where key = ${KEEPER} and version = '' and begun = ${turn[0].begun}::timestamptz`); // unless a release has taken the turn meanwhile (tools/db.mjs)
  }
  return key;
}
/** For as long as the web server runs. */
export async function keepUp() {
  if (!(await maybeDb())) return;
  await begin();
  let at = false;
  setInterval(async () => {
    if (at) return;
    at = true;
    try { await ahead(); } catch (e) { console.warn('[counts]', why(e)); } finally { at = false; }
  }, EVERY).unref();
}
