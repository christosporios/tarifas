// What the panel shows of lib/sums.ts: the same numbers as the questions in lib/stats.ts, lib/money.ts, lib/sofar.ts and lib/economy.ts, as far as they add up. Each says null when the old way has to answer. One question after the other, never two at once: they go over the connections that the players have too.
// Not in here, because two halves do not make the whole of it: middles of any kind, shifts (what belongs to one is only known from the rows beside it), who is new, and how many different drivers a sale or a ride had.
import { type SQL, sql } from 'drizzle-orm';
import { rows } from './db';
import { type Economy, economy } from './economy';
import { type Day, money as moneyOf } from './money';
import { LAST24, period } from './period';
import { START, type SoFar, until } from './sofar';
import { type ByCity, byCity as byCityOf, daily as dailyOf, totals } from './stats';
import { type Differs, type Kind, type Mode, type State, added, catchUp, known, myTurn, past, settledFrom, state, untried } from './sums';

const ENDS = sql.raw(`timestamp with time zone`);
const whole = (a: SQL, b: SQL | null = null, i = 0) => sql`(select ${i}::int as i, ${a}::${ENDS} as a, ${b || sql`null`}::${ENDS} as b)`;
/** The days or hours of a period one by one, the last one without an end. */
const parts = ({ each, hourly, start }: ReturnType<typeof period>) => {
  const a = hourly ? sql`g.at` : sql`(g.at::timestamp at time zone 'Europe/Athens')`;
  return sql`(select (row_number() over (order by g.at) - 1)::int as i, greatest(${a}, ${start}) as a, lead(${a}) over (order by g.at) as b from ${each} g)`;
};
const names = async ({ each, name }: ReturnType<typeof period>) => (await rows<{ day: string }>(sql`select ${name('g.at')} as day from ${each} g order by g.at`)).map((r) => r.day);
const START_DAY = (start: SQL) => sql`(${start} at time zone 'Europe/Athens')::date`;

type Part = { hours: number; paid: number; answers: number; players?: number };
export type Numbers = { now: Part; before: Part; daily: { day: string; players: number; minutes: number; rides: number }[] | null };
/** Of stats(). daily and the players: only by whole days, for who drove in which hour is not written down. */
export async function numbers(days: number): Promise<Numbers | null> {
  const p = period(days), KINDS: Kind[] = ['seconds', 'paid', 'answers'];
  const all = await added(sql`(select * from ${whole(p.from(0))} x union all select * from ${whole(p.from(1), p.to(1), 1)} y)`, KINDS);
  if (!all || !(await known(p.from(0)))) return null;
  const [now, before] = all, part = (s: typeof now, less = 0): Part => ({ hours: (s.seconds - less) / 3600, paid: s.paid, answers: s.answers }), over = await past(p.from(1), p.to(1));
  if (p.hourly) return { now: part(now), before: part(before, over), daily: null };
  const day = START_DAY(p.start), each = await added(parts(p), ['seconds', 'paid']), called = await names(p);
  const drove = await rows<{ day: string; n: number }>(sql`select to_char(day, 'YYYY-MM-DD') as day, count(distinct player_id)::int as n from driven where day >= ${day} group by 1`);
  const [{ players }] = await rows<{ players: number }>(sql`select count(distinct player_id)::int as players from driven where day >= ${day}`), of = new Map(drove.map((d) => [d.day, d.n]));
  return each && { now: { ...part(now), players }, before: part(before, over), daily: each.map((e, i) => ({ day: called[i], players: of.get(called[i]) || 0, minutes: Math.round(e.seconds / 60), rides: e.paid })) };
}

/** As byCity() in lib/stats.ts. */
export async function byCity(days: number): Promise<ByCity | null> {
  const p = period(days);
  if (p.hourly || !(await known(p.start))) return null;
  const day = START_DAY(p.start), all = await added(whole(p.start), ['seconds', 'paid']);
  const list = await rows<{ city: string; players: number }>(sql`select city, count(distinct player_id)::int as players from driven where day >= ${day} group by city order by players desc, city`);
  const [both] = await rows<Omit<ByCity, 'list'>>(sql`select count(*)::int as players, count(*) filter (where cities > 1)::int as both from (select count(distinct city) as cities from driven where day >= ${day} group by player_id) c`);
  return all && { list: list.map((c) => { const s = all[0].cities.get(c.city); return { ...c, minutes: Math.round((s?.seconds || 0) / 60), rides: s?.paid || 0 }; }), ...both };
}

/** As money() in lib/money.ts. */
export async function money(days: number): Promise<{ list: Day[]; since: string | null } | null> {
  const hourly = days === LAST24, p = period(hourly ? 2 : days), all = await added(parts(p), ['sold', 'cents', 'undone', 'were', 'ours', 'less', 'fees', 'lost', 'letters']), called = await names(p);
  return all && moneyOf(days, { sales: hourly ? [] : all.map((s, i) => ({ ...s, day: called[i] })), letters: all.map((s, i) => ({ day: called[i], n: s.letters })) });
}

type Until = Pick<SoFar, 'hours' | 'rides' | 'sold' | 'paid'> & { players?: number };
/** Of sofar(): today, and yesterday until this time of day. */
export async function today(): Promise<{ now: Until; then: Until } | null> {
  const a = sql`(${START} - interval '1 day')`, b = sql`(now() - interval '1 day')`, all = await added(sql`(select * from ${whole(START)} x union all select * from ${whole(a, b, 1)} y)`, ['seconds', 'paid', 'sold', 'ours']);
  if (!all || !(await known(START))) return null;
  const [now, then] = all, part = (s: typeof now, less = 0): Until => ({ hours: (s.seconds - less) / 3600, rides: s.paid, sold: s.sold, paid: s.ours / 100 }), over = await past(a, b);
  const [{ players }] = await rows<{ players: number }>(sql`select count(distinct player_id)::int as players from driven where day >= ${START_DAY(START)}`);
  return { now: { ...part(now), players }, then: part(then, over) };
}

type Earned = Pick<Economy['now'], 'rides' | 'fare' | 'tip' | 'story' | 'brought' | 'lost' | 'each'>;
/** Of economy(): what the rides brought. What was bought stands in the notes, and those are asked as before. */
export async function purse(days: number, city?: string): Promise<{ now: Earned; before: Earned; days: { day: string; brought: number; lost: number }[] } | null> {
  const p = period(days), all = await added(sql`(select * from ${whole(p.from(0))} x union all select * from ${whole(p.from(1), p.to(1), 1)} y)`, ['seconds', 'fair', 'fare', 'tip', 'story', 'cut'], city);
  if (!all) return null;
  const each = await added(parts(p), ['fare', 'tip', 'story', 'cut'], city), called = await names(p), over = await past(p.from(1), p.to(1), city);
  const part = (s: (typeof all)[0], less = 0): Earned => { const brought = s.fare + s.tip + s.story, hours = (s.seconds - less) / 3600; return { rides: s.fair, fare: s.fare, tip: s.tip, story: s.story, brought, lost: s.cut, each: hours ? (brought - s.cut) / hours : null }; };
  return each && { now: part(all[0]), before: part(all[1], over), days: each.map((e, i) => ({ day: called[i], brought: e.fare + e.tip + e.story, lost: e.cut })) };
}

/** Every number in it, by where it stands. What is of a city goes by its name: the order may change while both are asked. */
function numbersIn(of: unknown, at = ''): [string, number][] {
  if (typeof of === 'number') return [[at, of]];
  return of && typeof of === 'object' ? Object.entries(of).flatMap(([k, v]) => numbersIn(v, `${at}.${(v as { city?: string } | null)?.city || k}`)) : [];
}
const WIDTHS = [LAST24, 7, 14, 30, 90], PART = 0.002, LEAST = 1; // periods of the panel. What may differ: two in a thousand, and one minute, euro or hour
/** Asks the old way between two times the new one. As people go on playing, what it says has to lie between those two. */
async function differ(what: string, old: () => Promise<unknown>, now: () => Promise<unknown>, slack: boolean): Promise<Differs[] | null> {
  await catchUp(0); // the old questions take long, and meanwhile nobody else may have looked
  const a = await now();
  if (!a) return null;
  const is = new Map(numbersIn(await old())), b = (await catchUp(0), await now());
  if (!b) return null;
  const then = new Map(numbersIn(b));
  return numbersIn(a).flatMap(([at, x]) => {
    const y = then.get(at) ?? x, o = is.get(at) ?? 0, room = slack ? Math.max(LEAST, Math.abs(o) * PART) : 1e-6 + Math.abs(o) * 1e-6; // `real` has seven digits
    return o < Math.min(x, y) - room || o > Math.max(x, y) + room ? [{ what: what + at, old: o, now: x }] : [];
  });
}
/** Both ways side by side, the shortest period first, until one is not all counted yet or is not the same. What agrees may be shown. */
export const compare = (slack = true) => untried(async () => {
  const day = await differ('today', async () => ({ now: await until(0), then: await until(1) }), today, slack);
  let agreed: number | null = null, differs = day;
  for (const days of differs?.length === 0 ? WIDTHS : []) {
    const all = [
      await differ(`players ${days}`, async () => ({ now: await totals(days, 0), before: await totals(days, 1), daily: await dailyOf(days) }), () => numbers(days), slack),
      await differ(`money ${days}`, () => moneyOf(days), () => money(days), slack),
      await differ(`economy ${days}`, () => economy(days), () => purse(days), slack),
      ...(days === LAST24 ? [] : [await differ(`cities ${days}`, () => byCityOf(days), () => byCity(days), slack)]),
    ];
    if (all.includes(null)) break;
    if ((differs = all.flatMap((d) => d!)).length) break;
    const [{ from }] = await rows<{ from: number }>(sql`select (extract(epoch from ${period(days).from(1)}) * 1000)::float8 as "from"`), is = await state();
    agreed = from;
    if (is?.full && from <= is.from) { agreed = 0; break; } // that was all there is
  }
  await settledFrom(agreed, differs || []);
  return { agreed, differs: differs || [] };
});
const HOUR = 3600e3, FROM = 2, TO = 17; // and the hours of Athens between which the two are compared: the old questions take a minute, and in the evening the machine has the players to look after
const hour = () => +new Date().toLocaleTimeString('sv', { timeZone: 'Europe/Athens' }).slice(0, 2);
/** Milliseconds until the two are compared again: an hour while it is being tried, a day when it is shown. Should they ever drift apart, the panel goes back to the old way by itself. Ten minutes while something is missing, and while something is wrong twice as long each time, up to a day. */
export const pause = (mode: Mode, { agreed, full, wrong }: Pick<State, 'agreed' | 'full' | 'wrong'>) => wrong ? Math.min((HOUR / 6) * 2 ** wrong, 24 * HOUR) : agreed === null ? HOUR / 6 : mode === 'on' && full && agreed === 0 ? 24 * HOUR : HOUR;
export async function compareIf(mode: Mode) {
  if (hour() < FROM || hour() >= TO) return;
  const is = await state(), enough = is && (is.full || is.from < Date.now() - 50 * HOUR);
  if (!is || !enough || (is.compared && Date.now() - is.compared < pause(mode, is)) || !(await myTurn(is))) return;
  const { agreed, differs } = await compare();
  if (differs.length) console.warn('[sums] not the same as the old way:', JSON.stringify(differs.slice(0, 10)));
  else console.log('[sums] the same as the old way', agreed === 0 ? 'from the beginning' : agreed === null ? 'nowhere yet' : `since ${new Date(agreed).toISOString()}`);
}
