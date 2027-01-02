// The big sums of the panel, kept in the database: a page shows what was last counted and says from when it is, and nobody waits while it is counted again. All copies of the web and the tools for Claude share them.
// They go through all that was ever played. On 1 January 2027, with 40,000 players, a page waited up to 37 seconds for them, and each copy of the web counted them for itself.
// Only sums belong in here, nothing about one player: whoever has everything deleted must not go on standing in this table.
import { sql } from 'drizzle-orm';
import { came, cohorts, reach, week } from './back';
import { RUNS } from './city';
import { aside, direct, maybeDb, rows } from './db';
import { economy } from './economy';
import { met, talk } from './events';
import { firsts } from './firsttime';
import { money } from './money';
import { sofar } from './sofar';
import { answered, byCity, stats, wheel } from './stats';
import { why } from './why';

type Arg = string | number | undefined;
/** mins: whoever asks for one that is older sets off the next. day: after midnight nobody gets to see the one of the day before. */
type Job = { ask: (...of: Arg[]) => Promise<object>; mins: number; day: boolean };
const dayOf = (t: number) => new Date(t).toLocaleDateString('sv', { timeZone: 'Europe/Athens' });
const MINS = 10, OLD = 60; // minutes: so old is what nobody has asked for, and older than that nobody gets to see unless there is nothing newer
const EVERY = 5000, REST = 4; // milliseconds between two looks at what is due, and how many times as long as the last sum took nobody counts ahead: together they never take more than a fifth of one processor
const KEPT = 3, GONE = 7; // days after somebody last looked: so long it is counted ahead, and after that it goes
const LOST = 5; // minutes after which whoever was at it has not come to an end: a copy that was stopped
const LOOKS = 500, PATIENCE = 65; // milliseconds between two looks whether another copy is done, and seconds in all
const KEEPER = 'keeper', version = RUNS.commit || 'here';

const jobs = new Map<string, Job>(), ages = new WeakMap<object, number>();
/** From when that is, or the oldest of them, in milliseconds since 1970. What was not kept is from now. */
export const asOf = (...of: object[]) => Math.min(...of.map((o) => ages.get(o) ?? Date.now()));
const dated = <T extends object>(value: T, at: number): T => (ages.set(value, at), value);

type Row = { value: object | null; at: number | null; begun: number; asked: number };
const read = async (key: string) => (await rows<Row>(sql`select value, (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from begun) * 1000)::float8 as begun, (extract(epoch from asked) * 1000)::float8 as asked from counts where key = ${key} and version = ${version}`))[0];

/** Counts it, unless another copy is at it: then null. */
async function count(key: string): Promise<object | null> {
  const [name, ...of] = JSON.parse(key) as [string, ...(Arg | null)[]], job = jobs.get(name);
  if (!job) return null;
  const mine = await rows(sql`insert into counts (key, version, busy) values (${key}, ${version}, true) on conflict (key, version) do update set begun = now(), busy = true where not counts.busy or counts.begun < now() - ${LOST}::int * interval '1 minute' returning key`);
  if (!mine.length) return null;
  const at = Date.now();
  try {
    const text = JSON.stringify(await aside(() => job.ask(...of.map((a) => a ?? undefined))));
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
  try {
    const is = await count(key);
    if (is) return is;
  } catch (e) {
    if (!old) throw e;
    console.warn('[counts]', key, why(e));
  }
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

/** Never what an admin can change and wants to see changed. */
export const today = stored('sofar', sofar, 1, true), cash = stored('money', money, 5), talks = stored('answered', answered, 5, true), numbers = stored('stats', stats), wireless = stored('talk', talk), road = stored('met', met), inEach = stored('byCity', byCity), atWheel = stored('wheel', wheel);
export const crowds = stored('came', came), returned = stored('cohorts', cohorts), hours = stored('week', week), reached = stored('reach', reach), purses = stored('economy', economy), newcomers = stored('firsts', firsts);
/** What the pages, and get_stats, show when somebody opens them without choosing anything. */
const FIRST: [string, ...Arg[]][] = [['sofar'], ['answered'], ['cohorts', 7], ...['money', 'came', 'week', 'wheel', 'byCity', 'firsts', 'stats', 'reach', 'talk', 'met', 'economy'].map((name): [string, number] => [name, 14]), ...['stats', 'money', 'came', 'week', 'reach', 'wheel', 'talk', 'met', 'byCity'].map((name): [string, number] => [name, 30])];

/** A new version begins with what was looked at in the one before, and with the quick ones, so that most of it is there soon. */
export async function begin() {
  await rows(sql`delete from counts where asked < now() - ${GONE}::int * interval '1 day' or (version <> ${version} and version <> '' and begun < now() - interval '1 day')`);
  const before = (await rows<{ key: string; asked: string }>(sql`select key, max(asked)::text as asked from counts where version <> ${version} and version <> '' and asked > now() - ${KEPT}::int * interval '1 day' group by key order by max(took), key`)).filter((r) => jobs.has(JSON.parse(r.key)[0]));
  const first = before.length ? before : FIRST.map((of) => ({ key: JSON.stringify(of), asked: new Date().toISOString() }));
  for (const [i, { key, asked }] of first.entries()) await rows(sql`insert into counts (key, version, asked, begun) values (${key}, ${version}, ${asked}::timestamptz, to_timestamp(${i}::int)) on conflict do nothing`);
  await rows(sql`insert into counts (key, version, begun) values (${KEEPER}, '', 'epoch') on conflict do nothing`);
}

const due = async () => (await rows<{ key: string }>(sql`select key from counts where version = ${version} and (not busy or begun < now() - ${LOST}::int * interval '1 minute') and asked > now() - ${KEPT}::int * interval '1 day' and begun < now() - ${MINS}::int * interval '1 minute' order by begun, key limit 1`))[0]?.key;
/** Counts the one that has waited the longest, if one is due and no other copy is counting ahead. Which one it was. */
export async function ahead(): Promise<string | null> {
  if (!(await due())) return null;
  const turn = await rows<{ begun: string }>(sql`update counts set begun = now(), asked = now(), busy = true where key = ${KEEPER} and version = '' and (not busy or begun < now() - ${LOST}::int * interval '1 minute') and (at is null or at + took * ${REST}::int * interval '1 second' <= now()) returning begun::text as begun`);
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
