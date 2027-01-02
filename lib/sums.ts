// What adds up, added up before anybody asks: for each quarter of an hour, and for each two, four, eight of them and so on. Any stretch of time is then a few of these rows, and what is not over yet is counted from the tables themselves, so a page is fast and its numbers are of this moment.
// Quarters, because both ends of every day of Athens, and both changes of its clock, are on one in UTC.
// A quarter may still change after it was counted: a shift goes on, a ride ends late, money goes back, a player has everything deleted. Then it is counted again from its rows, and all that it is part of is added up again. Nothing is ever put right by a difference, so a mistake cannot stay, and nothing counts twice.
import { AsyncLocalStorage } from 'node:async_hooks';
import { sql, type SQL } from 'drizzle-orm';
import { type Db, aside, db, maybeDb, rows } from './db';
import { CUT, FAIR } from './economy';
import { SUMS } from './money';
import { GUARDS } from './shield';
import { why } from './why';

const QUARTER = 900, TOP = 12; // seconds, and the highest level: 2^12 quarters are six weeks
const SETTLE = 120; // seconds after which a quarter that is over is counted: whoever wrote something at its end is through by then
const EVERY = 10_000, LAG = 300; // milliseconds between two looks, and seconds after which, if nobody has looked, the old way is the better one
const TIDY = 600_000; // milliseconds between two times that the marks are tidied up while it is switched off
const PIECE = 16, REST = 4; // quarters of the past that are counted at a time, and how many times as long as that took nobody goes on with it
const LONGEST = 96; // quarters: no real shift is longer (lib/byhour.ts)

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
const fair = (v: SQL) => sql`sum((${v})::numeric) filter (where ${FAIR})`; // as numeric: added up as `real`, the cents are gone after some hundred thousand rides
/** Where each sum comes from. city: empty where no page asks for it and it would take other tables. Whoever changes this runs `tools/sums.ts again` after the release. */
const FROM: Record<'sessions' | 'rides' | 'answers' | 'passes', { from: SQL; at: SQL; city: SQL; kinds: Partial<Record<Kind, SQL>> }> = {
  sessions: { from: sql`sessions s`, at: sql`s.started_at`, city: sql`s.city`, kinds: { seconds: sql`sum(s.seconds)` } },
  rides: { from: sql`rides r join sessions s on s.id = r.session_id`, at: sql`r.started_at`, city: sql`s.city`, kinds: { paid: sql`count(*) filter (where r.outcome = 'paid')`, fair: sql`count(*) filter (where ${FAIR})`, fare: fair(sql`r.fare`), tip: fair(sql`r.tip`), story: fair(sql`r.story`), cut: fair(CUT) } },
  answers: { from: sql`answers a`, at: sql`a.created_at`, city: sql`''::text`, kinds: { answers: sql`count(*) filter (where a.theme is distinct from 'way')`, letters: sql`sum(length(a.text)) filter (where not a.typed)` } },
  passes: { from: sql`(select created_at, ${SUMS} from passes where kind = 'paid' group by created_at) p`, at: sql`p.created_at`, city: sql`''::text`, kinds: { sold: sql`sum(p.sold)`, cents: sql`sum(p.cents)`, undone: sql`sum(p.undone)`, were: sql`sum(p.were)`, ours: sql`sum(p.ours)`, less: sql`sum(p.less)`, fees: sql`sum(p.fees)`, lost: sql`sum(p.lost)` } },
};
type Source = keyof typeof FROM;
export type Kind = 'seconds' | 'paid' | 'fair' | 'fare' | 'tip' | 'story' | 'cut' | 'answers' | 'letters' | 'sold' | 'cents' | 'undone' | 'were' | 'ours' | 'less' | 'fees' | 'lost';
const SOURCES = Object.keys(FROM) as Source[], KINDS = SOURCES.flatMap((s) => Object.keys(FROM[s].kinds));
const array = (of: (number | string)[], type: 'int' | 'text' | 'float8') => sql`${`{${of.join(',')}}`}::${sql.raw(type)}[]`;
const when = (quarter: SQL) => sql`to_timestamp((${quarter})::float8 * ${QUARTER}::int)`, quarterOf = (at: SQL) => sql`floor(extract(epoch from ${at}) / ${QUARTER}::int)::int`;

/** i, city, kind, n: what there is in each of these stretches of time (i, a, b), from the table itself. The same question for what is kept and for what is not over yet. */
function count(source: Source, stretches: SQL) {
  const { from, at, city, kinds } = FROM[source], all = Object.entries(kinds) as [string, SQL][];
  return sql`select x.i, x.city, v.kind, v.n from ${stretches} t
    cross join lateral (select t.i, ${city} as city, ${sql.join(all.map(([k, n]) => sql`(${n})::float8 as ${sql.identifier(k)}`), sql`, `)} from ${from} where ${at} >= t.a and ${at} < t.b group by 1, 2) x
    cross join lateral (values ${sql.join(all.map(([k]) => sql`(${k}::text, x.${sql.identifier(k)})`), sql`, `)}) v(kind, n) where v.n <> 0`;
}

/** Puts these rows (quarter, city, kind, n) in the place of those that are there for these quarters and kinds. What has not changed is not written. */
const put = (t: Tx, level: number, quarters: number[], kinds: string[], is: SQL) => rows(sql`
  with new as materialized (${is}),
       gone as (delete from sums s where level = ${level}::int and quarter = any(${array(quarters, 'int')}) and kind = any(${array(kinds, 'text')}) and not exists (select 1 from new where new.quarter = s.quarter and new.kind = s.kind and new.city = s.city))
  insert into sums (level, quarter, kind, city, n) select ${level}::int, quarter, kind, city, n from new
  on conflict (level, quarter, kind, city) do update set n = excluded.n where sums.n <> excluded.n`, t);

/** Counts these quarters, and adds up again all that they are part of, as far as it lies between lo and hi. */
async function recount(t: Tx, due: [Source, number[]][], lo: number, hi: number) {
  const some = due.filter(([, q]) => q.length);
  for (const [source, q] of some) await put(t, 0, q, Object.keys(FROM[source].kinds), sql`select i as quarter, city, kind, n from (${count(source, sql`(select q as i, ${when(sql`q`)} as a, ${when(sql`q + 1`)} as b from unnest(${array(q, 'int')}) q)`)}) c`);
  let of = [...new Set(some.flatMap(([, q]) => q))];
  for (let level = 1; level <= TOP && of.length; level++) {
    const long = 2 ** level;
    of = [...new Set(of.map((q) => q - (q % long)))].filter((q) => q >= lo && q + long <= hi);
    if (of.length) await put(t, level, of, KINDS, sql`select p as quarter, c.city, c.kind, sum(c.n) as n from unnest(${array(of, 'int')}) p join sums c on c.level = ${level - 1}::int and c.quarter in (p, p + ${long / 2}::int) group by p, c.city, c.kind having sum(c.n) <> 0`);
  }
}
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

/** The days on which these shifts were driven, as `during` in lib/period.ts has them. */
const drove = (t: Tx, where: SQL) => rows(sql`
  insert into driven (player_id, day, city) select distinct s.player_id, d::date, s.city
  from sessions s, generate_series((s.started_at at time zone 'Europe/Athens')::date, (coalesce(s.drove_at, s.started_at) at time zone 'Europe/Athens')::date, interval '1 day') d where ${where} on conflict do nothing`, t);

const AGO = sql.raw(`interval '${SETTLE} seconds'`), OVER = quarterOf(sql`now() - ${AGO}`);
/** The row is the lock: one copy of the web at a time, and one that is stopped in the middle lets go of it, with all that it had begun undone. */
const mine = async (t: Tx) => (await rows<{ lo: number; hi: number; full: boolean; over: number; idle: number; rested: boolean }>(sql`select lo, hi, "full", ${OVER} as over, extract(epoch from now() - looked)::float8 as idle, next <= now() as rested from sum_state for update skip locked`, t))[0];

/** Counts what is over since the last time, and again what has changed in what was counted. False if somebody is at it, or has just been. */
export const catchUp = async (least = (EVERY * 0.8) / 1000) => (await db()).transaction(async (t) => {
  const [first] = await rows(sql`insert into sum_state (lo, hi) values (${OVER}, ${OVER}) on conflict do nothing returning id`, t);
  const s = await mine(t);
  if (!s || (!first && s.hi === s.over && s.idle < least)) return false;
  const { lo } = s, hi = Math.min(s.over, s.hi + PIECE), fresh = range(s.hi, hi), kept = (list: { quarter: number }[]) => list.map((r) => r.quarter).filter((q) => q >= lo && q < s.hi); // what is not counted yet will be, with the change in it
  // whoever wrote a mark has also written what it is about, and the questions after this one see it
  const marks = await rows<{ what: string; quarter: number }>(sql`with m as (delete from sum_marks returning what, quarter) select distinct what, quarter from m`, t);
  const seen = sql`s.seen_at >= (select looked from sum_state) - ${AGO}`, grown = await rows<{ quarter: number }>(sql`select distinct ${quarterOf(sql`s.started_at`)} as quarter from sessions s where ${seen}`, t);
  await recount(t, SOURCES.map((source) => [source, [...new Set([...fresh, ...kept(marks.filter((m) => m.what === source)), ...(source === 'sessions' ? kept(grown) : [])])]]), lo, hi);
  // goBack has only what began before `lo`. What began after it and was over before anybody looked is in neither
  await drove(t, first ? sql`(${seen} or s.started_at >= ${when(sql`${lo}::int`)})` : seen);
  await rows(sql`update sum_state set hi = ${hi}::int, looked = now()`, t);
  return true;
});

/** One more piece of the past, the latest first. False if there is none left, or nobody may go on yet. */
export const goBack = async (rest = REST) => (await db()).transaction(async (t) => {
  const s = await mine(t);
  if (!s || s.full || !(s.rested || !rest)) return false;
  const lo = s.lo - (s.lo % PIECE || PIECE), from = when(sql`${lo}::int`);
  await recount(t, SOURCES.map((source) => [source, range(lo, s.lo)]), lo, s.hi);
  await drove(t, sql`s.started_at >= ${from} and s.started_at < ${when(sql`${s.lo}::int`)}`);
  const [{ more }] = await rows<{ more: boolean }>(sql`select ${sql.join(SOURCES.map((source) => sql`exists (select 1 from ${FROM[source].from} where ${FROM[source].at} < ${from})`), sql` or `)} as more`, t);
  await rows(sql`update sum_state set lo = ${lo}::int, "full" = ${!more}::boolean, next = clock_timestamp() + ${rest}::int * (clock_timestamp() - now())`, t);
  return true;
});
/** All of it anew. Until it is there and has been compared, the panel has the old way. */
export const again = async () => (await db()).transaction(async (t) => { for (const table of ['sum_state', 'sums', 'driven']) await rows(sql`delete from ${sql.identifier(table)}`, t); });

/** While it is switched off nobody reads the marks, and the triggers go on writing them. Before anything was counted they are of no use; after that one of each is enough for whoever switches it on again. */
export const tidy = async () => (await db()).transaction(async (t) => {
  await rows(sql`lock table sum_state in share mode`, t); // whoever is just counting for the first time may have missed a change whose mark is there already
  await rows(sql`with m as (delete from sum_marks returning what, quarter) insert into sum_marks (what, quarter) select distinct what, quarter from m where exists (select 1 from sum_state)`, t);
});

/** Level and first quarter of the fewest rows that are exactly these quarters. */
export function buckets(from: number, to: number): [level: number, quarter: number][] {
  const all: [number, number][] = [];
  for (let q = from; q < to; ) {
    let level = 0;
    while (level < TOP && q % 2 ** (level + 1) === 0 && q + 2 ** (level + 1) <= to) level++;
    all.push([level, q]);
    q += 2 ** level;
  }
  return all;
}

export type Mode = (typeof GUARDS)[number];
/** What the switch says. It stands with the other settings (lib/settings.ts). */
export async function mode(): Promise<Mode> {
  const [r] = await rows<{ value: Mode }>(sql`select value from settings where key = 'sums'`);
  return GUARDS.includes(r?.value) ? r.value : 'off';
}
export type State = { from: number; to: number; full: boolean; looked: number; compared: number | null; agreed: number | null; differs: Differs[] | null; wrong: number; marks: number };
export type Differs = { what: string; old: number; now: number };
/** How far it is, in milliseconds since 1970. agreed: from when on it may be shown. wrong: how many times in a row the two ways differed. */
export async function state(): Promise<State | null> {
  const ms = (c: string) => sql`(extract(epoch from ${sql.raw(c)}) * 1000)::float8`;
  return (await rows<State>(sql`select lo * 900000::float8 as "from", hi * 900000::float8 as "to", "full", ${ms('looked')} as looked, ${ms('compared')} as compared, agreed * 900000::float8 as agreed, differs, wrong, (select count(*) from sum_marks)::int as marks from sum_state`))[0] || null;
}
/** Only one copy of the web compares. It says so before it begins: if that goes wrong, the next one waits as long as after any other. The hundredth of a millisecond is for what the time loses on its way through a float; with a whole one, two who came at once both had their turn. */
export const myTurn = async ({ compared }: State) => !!(await rows(sql`update sum_state set compared = now() where ${compared === null ? sql`compared is null` : sql`compared <= to_timestamp(${(compared + 0.01) / 1000}::float8)`} returning id`)).length;
/** What came of comparing. agreed: the first moment from which on both ways say the same, or null. */
export const settledFrom = (agreed: number | null, differs: Differs[]) => rows(sql`update sum_state set compared = now(), agreed = ${agreed === null ? null : Math.floor(agreed / 1000 / QUARTER)}::int, differs = ${JSON.stringify(differs)}::jsonb, wrong = ${differs.length ? sql`least(wrong + 1, 100)` : sql`0`}`);

const trying = new AsyncLocalStorage<true>();
/** For comparing: also what has not been found right yet. */
export const untried = <T>(work: () => T): T => trying.run(true, work);
/** Whether all from there on is counted, somebody looks after it, and it has been found right. */
const good = (first: SQL) => sql`(s.looked > now() - ${LAG}::int * interval '1 second' and (s."full" or s.lo <= ${first}) and (${!!trying.getStore()}::boolean or s.agreed <= ${first}))`;
/** The same for `driven`, which also has those who had begun before. */
export const known = async (from: SQL) => !!(await rows(sql`select 1 from sum_state s where ${good(quarterOf(from))} and (s."full" or s.lo <= ${quarterOf(from)} - ${LONGEST}::int)`)).length;

export type Sum<K extends Kind> = Record<K, number> & { cities: Map<string, Record<K, number>> };
/** What there was in each of these stretches of time: rows i, a, b, with i from 0, and b null for what goes on. In one city, or in all of them. Null: the old way has to say it. */
export async function added<K extends Kind>(stretches: SQL, kinds: K[], city?: string): Promise<Sum<K>[] | null> {
  const list = await rows<{ i: number; a: number; b: number | null; lo: number; hi: number; good: boolean }>(sql`
    select t.i::int as i, extract(epoch from t.a)::float8 as a, extract(epoch from t.b)::float8 as b, s.lo, s.hi, coalesce(${good(quarterOf(sql`t.a`))}, false) as good from ${stretches} t, sum_state s order by 1`);
  if (!list.length || list.some((r) => !r.good)) return null;
  const kept: [i: number, level: number, quarter: number][] = [], live: [i: number, a: number, b: number][] = [];
  for (const { i, a, b: end, lo, hi } of list) {
    const b = end ?? Infinity, from = Math.max(Math.ceil(a / QUARTER), lo), to = Math.min(Math.floor(b / QUARTER), hi);
    if (from >= to) { live.push([i, a, b]); continue; }
    kept.push(...buckets(from, to).map(([level, q]): [number, number, number] => [i, level, q]));
    if (a < from * QUARTER) live.push([i, a, from * QUARTER]);
    if (to * QUARTER < b) live.push([i, to * QUARTER, b]);
  }
  const col = (of: number[][], n: number, type: 'int' | 'float8') => array(of.map((r) => r[n]), type);
  const asked = SOURCES.filter((s) => kinds.some((k) => k in FROM[s].kinds)), open = sql`(select i, to_timestamp(a) as a, to_timestamp(b) as b from unnest(${col(live, 0, 'int')}, ${col(live, 1, 'float8')}, ${col(live, 2, 'float8')}) u(i, a, b))`;
  const found = await rows<{ i: number; city: string; kind: K; n: number }>(sql`
    select i, city, kind, sum(n)::float8 as n from (
      select u.i, s.city, s.kind, s.n from unnest(${col(kept, 0, 'int')}, ${col(kept, 1, 'int')}, ${col(kept, 2, 'int')}) u(i, level, quarter) join sums s on s.level = u.level and s.quarter = u.quarter and s.kind = any(${array(kinds, 'text')})
      ${live.length ? sql.join(asked.map((s) => sql`union all ${count(s, open)}`), sql` `) : sql``}) c
    where kind = any(${array(kinds, 'text')}) ${city === undefined ? sql`` : sql`and city = ${city}`} group by 1, 2, 3`);
  const none = () => Object.fromEntries(kinds.map((k) => [k, 0])) as Record<K, number>, out = list.map(() => ({ ...none(), cities: new Map<string, Record<K, number>>() }));
  for (const { i, city: where, kind, n } of found) {
    const all = out[i] as Record<K, number>, there = out[i].cities.get(where) || none();
    all[kind] += n, there[kind] += n;
    out[i].cities.set(where, there);
  }
  return out as Sum<K>[];
}
/** Seconds that the shifts begun between a and b were driven only after b, when b is not now: they do not count for what was until then. */
export async function past(a: SQL, b: SQL, city?: string) {
  const [{ n }] = await rows<{ n: number }>(sql`select coalesce(sum(greatest(0, seconds - extract(epoch from ${b} - started_at))), 0)::float8 as n from sessions where started_at >= greatest(${a}, ${b} - ${LONGEST * QUARTER}::int * interval '1 second') and started_at < ${b} ${city ? sql`and city = ${city}` : sql``}`);
  return n;
}

/** Without that index each look would go through all that was ever said (tools/db.mjs makes it). */
const indexed = async () => !!(await rows(sql`select 1 from pg_index where indexrelid = to_regclass('answers_created') and indisvalid`)).length;
/** For as long as the web server runs. */
export async function keepUp() {
  if (!(await maybeDb())) return;
  const { compareIf } = await import('./quick');
  let at = false, can = false, said = '', tidied = 0;
  setInterval(async () => {
    if (at) return;
    at = true;
    try {
      await aside(async () => {
        const is = await mode();
        if (is === 'off') {
          if (Date.now() - tidied > TIDY) tidied = Date.now(), await tidy();
          return;
        }
        if (!(can ||= await indexed())) throw new Error('no index answers_created: run tools/db.mjs again');
        await catchUp();
        if ((await goBack()) && (await state())?.full) console.log('[sums] the past is counted');
        await compareIf(is);
      });
      said = '';
    } catch (e) {
      if (why(e) !== said) console.warn('[sums]', (said = why(e)));
    } finally { at = false; }
  }, EVERY).unref();
}
