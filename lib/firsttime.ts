// The first day of everybody who is new, for /admin/players/first: how far they get in their first 24 hours, and, while the first passenger who says how things are done is on trial (lib/tutorial.ts), how the two halves of it differ, how far that passenger gets with what they have to say, and what they are asked.
import { sql } from 'drizzle-orm';
import { LINES } from '../src/game/host.js';
import { rows } from './db';
import { today } from './guard';
import { period } from './period';
import { FEW, FIRST, TRIALS, type Apart, type Arm, type Says, type Till, type Trial, apart, says, till } from './trials';

/** So many of the new ones did it, each within 24 hours. people: all who began a shift. boarded: a passenger got in. paid: one has paid them. again: a second one got in. twice: and two have paid. spoke: said something to a passenger. bought: paid for a pass. long: and were at the wheel for LONG minutes, out of `ripe`, those who came HOURS ago or more: nobody can have done it sooner than that, and the last ones would pull it down. next: drove on the day after their first one, out of `due`, those for whom that day is over. minutes: at the wheel, the middle one of them. wait: seconds from the start until the first passenger got in, the middle one. */
export type Firsts = { people: number; boarded: number; paid: number; again: number; twice: number; spoke: number; bought: number; long: number; ripe: number; next: number; due: number; minutes: number; wait: number | null };
/** What `long` means. The time is what a shift counts anyway (`seconds` in db/schema.ts): somebody drives and the page is in view, so neither the queue nor a page that was left open. */
export const LONG = 30, HOURS = 2;
const NONE: Firsts = { people: 0, boarded: 0, paid: 0, again: 0, twice: 0, spoke: 0, bought: 0, long: 0, ripe: 0, next: 0, due: 0, minutes: 0, wait: null };
const DATE = (t: string) => sql.raw(`(${t} at time zone 'Europe/Athens')::date`);
/** of: who, as player, t0 (from when they are counted) and what they are grouped by. A shift begins a moment before its player is drawn, so shifts are looked for from a little earlier. */
const each = (of: ReturnType<typeof sql>) => sql`
  p as materialized (${of}),
  r as (select p.player, count(*) as got, count(*) filter (where r.outcome = 'paid') as paid, min(r.started_at) as first from p join rides r on r.player_id = p.player and r.started_at >= p.t0 and r.started_at < p.t0 + interval '24 hours' group by 1),
  s as (select p.player, coalesce(sum(s.seconds) filter (where s.started_at < p.t0 + interval '24 hours'), 0) as secs, (array_agg(s.touch order by s.started_at))[1] as touch, bool_or(${DATE('s.started_at')} = ${DATE('p.t0')} + 1) as next from p join sessions s on s.player_id = p.player and s.started_at >= p.t0 - interval '1 minute' group by 1),
  a as (select distinct p.player from p join answers a on a.player_id = p.player and a.created_at >= p.t0 and a.created_at < p.t0 + interval '24 hours'),
  b as (select distinct p.player from p join passes b on b.player_id = p.player and b.kind = 'paid' and b.refunded_at is null and b.created_at >= p.t0 and b.created_at < p.t0 + interval '24 hours'),
  w as (select p.*, coalesce(r.got, 0) as got, coalesce(r.paid, 0) as paid, extract(epoch from r.first - p.t0) as wait, coalesce(s.secs, 0) as secs, coalesce(s.touch, false) as touch, coalesce(s.next, false) as next, ${DATE('p.t0')} < ${today} - 1 as due, p.t0 < now() - ${HOURS}::int * interval '1 hour' as ripe, a.player is not null as spoke, b.player is not null as bought from p left join r using (player) left join s using (player) left join a using (player) left join b using (player))`;
const SUMS = sql`count(*)::int as people, count(*) filter (where got > 0)::int as boarded, count(*) filter (where paid > 0)::int as paid, count(*) filter (where got > 1)::int as again, count(*) filter (where paid > 1)::int as twice, count(*) filter (where spoke)::int as spoke, count(*) filter (where bought)::int as bought,
  count(*) filter (where ripe and got > 0 and secs >= ${LONG * 60}::int)::int as long, count(*) filter (where ripe and got > 0)::int as ripe,
  count(*) filter (where due and next)::int as next, count(*) filter (where due)::int as due, (coalesce(percentile_cont(0.5) within group (order by secs), 0) / 60)::float as minutes, (percentile_cont(0.5) within group (order by wait))::float as wait`;

/** Everybody who began their first shift in these days (lib/period.ts; a row in `players` alone may be a number that was given up for another device), in all, by phone and computer, and day by day or hour by hour. */
export async function firsts(days: number): Promise<{ all: Firsts; phone: Firsts; computer: Firsts; days: ({ day: string } & Firsts)[] }> {
  const { inside, of, name, each: slots } = period(days);
  const list = await rows<Firsts & { touch: boolean | null; day: string | null; by: number }>(sql`
    with ${each(sql`select id as player, created_at as t0, ${name('at')} as day from (select id, created_at, ${of('created_at')} as at from players where ${inside('created_at')} and exists (select from sessions where player_id = players.id)) n`)}
    select grouping(touch, day)::int as by, touch, day, ${SUMS} from w group by grouping sets ((), (touch), (day))`);
  const names = await rows<{ day: string }>(sql`select ${name('g.at')} as day from ${slots} g order by g.at`), one = ({ by: _, touch: __, day: ___, ...f }: Firsts & { touch?: unknown; day?: unknown; by?: unknown }): Firsts => f;
  const pick = (ok: (r: (typeof list)[number]) => boolean) => { const r = list.find(ok); return r ? one(r) : { ...NONE }; };
  return { all: pick((r) => r.by === 3), phone: pick((r) => r.by === 1 && r.touch === true), computer: pick((r) => r.by === 1 && r.touch === false), days: names.map(({ day }) => ({ day, ...pick((r) => r.by === 2 && r.day === day) })) };
}

/** What is compared between the halves: how many did it, out of how many, and what that says. The first is what the trial is decided by, among those with whom a passenger has been, for until then both halves are alike, and who came HOURS ago or more. That was the owner's choice of 28 December 2026. The others only help to understand it: of so many numbers one is always far apart by chance. */
export const ASKED = ['long', 'again', 'paid', 'twice', 'spoke', 'next', 'bought'] as const;
export type Asked = (typeof ASKED)[number];
export type Compared = { what: Asked; on: { n: number; of: number }; off: { n: number; of: number }; apart: Apart | null; few: boolean }; // apart: null while one of the halves has nobody. few: one has fewer than FEW
/** since, until: when the first and the last were drawn. per: how many of each half have to count for the first line of `compared` before it says anything. pace: how many of the smaller half came to count for it in the last day. Null until there is a whole day to count from. halves: those who are counted. drawn: all of them, also those of the last hour. phone, computer: the first line of `compared`, by device. */
export type Tried = { since: number; until: number; says: Says; per: number; pace: number | null; halves: Record<Arm, Firsts>; drawn: number; phone: Compared; computer: Compared; compared: Compared[]; till: Record<Arm, Till> };
const SOON = 1; // hours after the draw in which nobody is counted: their first ride may not be over
const compare = (what: Asked, on: Firsts, off: Firsts): Compared => {
  const of = (f: Firsts) => ({ n: f[what], of: what === 'next' ? f.due : what === 'long' ? f.ripe : what === 'bought' ? f.people : f.boarded }), [a, b] = [of(on), of(off)];
  return { what, on: a, off: b, apart: apart(a, b), few: Math.min(a.of, b.of) < FEW };
};
/** A trial so far, from its first day: the one that runs now, unless another is named. Null: nobody has been drawn yet, or not for long enough. */
export async function tried(name: Trial = FIRST): Promise<Tried | null> {
  const [list, money, [when]] = await Promise.all([
    rows<Firsts & { arm: Arm; touch: boolean | null; lately: boolean | null; by: number }>(sql`
      with ${each(sql`select player_id as player, at as t0, arm, at > now() - ${24 + HOURS}::int * interval '1 hour' as lately from trials where name = ${name} and at < now() - ${SOON}::int * interval '1 hour'`)}
      select grouping(touch, lately)::int as by, arm, touch, lately, ${SUMS} from w group by grouping sets ((arm), (arm, touch), (arm, lately))`),
    till(name), rows<{ since: number | null; until: number }>(sql`select (extract(epoch from min(at)) * 1000)::float8 as since, (extract(epoch from max(at)) * 1000)::float8 as until from trials where name = ${name}`),
  ]);
  if (!list.length || !when.since) return null;
  const half = (by: number, ok: (r: (typeof list)[number]) => boolean = () => true) => Object.fromEntries((['on', 'off'] as const).map((arm) => { const r = list.find((r) => r.by === by && r.arm === arm && ok(r)); if (!r) return [arm, { ...NONE }]; const { by: _, arm: __, touch: ___, lately: ____, ...f } = r; return [arm, f]; })) as Record<Arm, Firsts>;
  const all = half(3), phone = half(1, (r) => r.touch === true), computer = half(1, (r) => r.touch === false), last = half(2, (r) => r.lately === true), compared = ASKED.map((what) => compare(what, all.on, all.off));
  return { since: when.since, until: when.until, says: says(name, compared[0].on, compared[0].off), per: TRIALS[name].per, pace: Date.now() - when.since < (24 + HOURS) * 3600_000 ? null : Math.min(last.on.ripe, last.off.ripe), halves: all, drawn: money.on.people + money.off.people, phone: compare(ASKED[0], phone.on, phone.off), computer: compare(ASKED[0], computer.on, computer.off), compared, till: money };
}

/** When a trial that is early will probably have enough in both halves, in milliseconds: as fast as in its own last day or, before there is a whole one, as in the one that ended. Null: nothing to go by. */
export function ready(t: Pick<Tried, 'per' | 'pace' | 'compared'>, ended: Pick<Tried, 'since' | 'until' | 'compared'> | null, now = Date.now()): number | null {
  const least = ({ compared: [{ on, off }] }: Pick<Tried, 'compared'>) => Math.min(on.of, off.of), DAY = 24 * 3600_000;
  const daily = t.pace ?? (ended && ended.until > ended.since ? (least(ended) / (ended.until - ended.since)) * DAY : 0);
  return daily > 0 ? now + (Math.max(0, t.per - least(t)) / daily) * DAY + (least(t) ? 0 : HOURS * 3600_000) : null;
}

/** What the passenger has said in these days, and what they were asked. rides: how many had them, and said: how many of those heard each line, in the order in which they come. `has` is said in place of `pass` to whoever has one, and is counted with it. asked: how many asked something, and answers: how often. today: answers of today, for all. talks: the last of them, word for word. */
export type Hosted = { rides: number; said: [line: keyof typeof LINES, n: number][]; asked: number; answers: number; today: number; talks: { at: number; ride: string; player: string; text: string; reply: string }[] };
export async function hostedTalk(days: number, most = 20): Promise<Hosted> {
  const { inside } = period(days);
  const theirs = sql`h as materialized (select distinct r.id, r.player_id, e.how from events e join sessions s on s.visit = e.visit join rides r on r.session_id = s.id and r.id::text = e.place where e.what = 'host' and ${inside('e.at')})`; // the note says in which ride: it may come in only after the next one has begun
  const [lines, [sums], talks, [used]] = await Promise.all([
    rows<{ how: string; n: number }>(sql`with ${theirs} select how, count(distinct player_id)::int as n from h group by 1`),
    rows<{ rides: number; asked: number; answers: number }>(sql`with ${theirs}, k as (select distinct id, player_id from h) select count(distinct k.player_id)::int as rides, count(distinct a.player_id)::int as asked, count(a.id)::int as answers from k left join answers a on a.ride_id = k.id`),
    rows<Hosted['talks'][number]>(sql`with ${theirs} select (extract(epoch from a.created_at) * 1000)::float8 as at, a.ride_id as ride, a.player_id as player, a.text, a.reply from answers a where a.ride_id in (select id from h) order by a.created_at desc limit ${most}::int`),
    rows<{ n: number }>(sql`select coalesce(sum(n), 0)::int as n from usage where day = ${today} and key = 'all:tutorial-turn'`),
  ]);
  const heard = (of: string[]) => lines.reduce((n, l) => n + (of.includes(l.how) ? l.n : 0), 0);
  return { ...sums, said: (Object.keys(LINES) as (keyof typeof LINES)[]).filter((l) => l !== 'has').map((l) => [l, heard(l === 'pass' ? ['pass', 'has'] : [l])]), today: used.n, talks };
}
