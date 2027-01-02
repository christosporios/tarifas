// A story that goes on between rides (the owner's word of 30 December 2026). A storyteller (lib/talk/teller.ts) reads what a driver and their passengers said, first before the third ride with a talk and then after every five, and leaves one or two small things for later passengers to bring up. Nobody waits for it: it reads while a ride begins, and what it leaves is for the rides after that.
// Only for whoever has a pass with which passengers answer: all others hear recordings. A trial (lib/trials.ts), with a switch and a daily number in /admin/players/story and in change_settings (lib/mcp.ts).
import { and, eq, sql } from 'drizzle-orm';
import { type Beat, stories, trials } from '../db/schema';
import { CITIES } from '../src/cities/all.js';
import type { Id } from './city';
import { db, rows } from './db';
import { today } from './guard';
import { said } from './play';
import { type Settings, current, settle, settled } from './settings';
import type { Services } from './talk/services';
import { OPENS } from './talk/ask';
import { type Cast, type Read, type Told, sound } from './talk/teller';
import { type Arm, apart, drawn, enrol, lot, says, till } from './trials';

export const FIRST = 2, EVERY = 5; // rides with a talk, before the first reading and between two
export const WORTH = 2; // answers from which on a ride counts as one with a talk
export const EACH = 6; // readings in a day for one player at the most
const STALE = 6; // rides after which something that nobody has brought up is dropped
const WAY = 2; // how the storyteller works. What it left when it worked in another way nobody tells any more: until 31 Dec 2026 it hinted at things that only it understood
const AFTER = [2, 3, 4, 6, 8]; // the answer of the driver from which on it may come up, another on each ride: most came up at the first or second
const BUSY = 2; // minutes: a reading that has not come back by then never will

const DAY = (t: string) => sql.raw(`(${t} at time zone 'Europe/Athens')::date`);
const cast = (city: Id): Cast[] => CITIES[city].talk.people.filter((p: { is: string }) => p.is !== 'sloane'); // no tourist

/** Whether somebody has the storyteller. ask: draw them, if they have not been. */
async function has(player: string, { story, storyFor, storyShare }: Settings, ask: boolean): Promise<boolean> {
  if (storyFor.includes(player)) return true;
  if (story === 'most') {
    // Who was in the trial by halves before this. Whoever had it keeps it. Whoever did not goes on without it until the day is over by which that trial counts, and is drawn anew then
    const [was] = await (await db()).select({ arm: trials.arm, due: sql<boolean>`${DAY('trials.at')} < ${today} - 1` }).from(trials).where(and(eq(trials.name, 'story'), eq(trials.playerId, player)));
    return was?.arm === 'on' || ((!was || was.due) && ask && (await enrol('storyMost', player, 100)) === 'on');
  }
  if (story !== 'trial') return story === 'all';
  return ask && (await enrol('story', player, storyShare)) === 'on';
}
const row = async (player: string) => (await (await db()).select().from(stories).where(eq(stories.playerId, player)))[0];
/** Rides with a talk that it has not read, the last ones only, the oldest first. What was said in hatred it never gets. */
const unread = (player: string, since: Date | null) => rows<{ id: string; who: string; to: string }>(sql`
  select id, passenger as who, destination as to from (
    select r.id, r.passenger, r.destination, r.started_at from rides r
    where r.player_id = ${player} and not r.tourist and r.ended_at is not null and r.mean is not true and r.started_at > coalesce(${since?.toISOString() ?? null}::timestamptz, now() - interval '14 days')
      and (select count(*) from answers a where a.ride_id = r.id) >= ${WORTH}
      and not exists (select 1 from meetings m where m.ride = r.id) -- what an advertiser's passenger said stays on their ride, where the sign is
    order by r.started_at desc limit ${EVERY}) l order by started_at`);

/** What is due on the ride after this one, or null: who should be waving. */
const due = (beats: Beat[], ride: number, city: string) => {
  const last = Math.max(-9, ...beats.map((b) => b.told ?? -9));
  return last >= ride - 1 ? undefined : beats.find((b) => b.v === WAY && b.told === undefined && b.city === city && b.at <= ride && ride <= b.at + STALE);
};
/** Somebody gets in. Counts the ride, says who has something to tell on the next one, and has the storyteller read when it is time: `read` is that work, for after the answer. */
export async function boards(player: string, city: Id, S: Services): Promise<{ next?: string; read?: () => Promise<unknown> }> {
  const s = await current();
  if (s.story === 'off' && !s.storyFor.includes(player)) return {};
  if (s.story === 'trial' && !s.storyFor.includes(player) && !drawn('story', player, s.storyShare)) return {}; // most of them, while the trial is small: nothing is looked up for them
  const is = await row(player);
  if (!is) {
    // they are drawn at the moment in which the two halves part, and not before: whoever never talks is in neither
    if ((await unread(player, null)).length < FIRST || !(await has(player, s, true))) return {};
    await (await db()).insert(stories).values({ playerId: player }).onConflictDoNothing();
    return { read: () => read(player, city, S) };
  }
  if (!(await has(player, s, true))) return {};
  const [{ rides, beats }] = await (await db()).update(stories).set({ rides: sql`${stories.rides} + 1`, at: sql`now()` }).where(eq(stories.playerId, player)).returning();
  const next = due(beats, rides + 1, city), ready = (await unread(player, is.readTo)).length >= (is.readTo ? EVERY : FIRST);
  return { ...(next && { next: next.who }), ...(ready && { read: () => read(player, city, S) }) };
}
/** One reading. It never says no aloud: without it passengers are as always. */
export async function read(player: string, city: Id, S: Services) {
  const { storyReadings: most } = await current(), d = await db();
  // one at a time for each of them, and not more in a day than there are, for them and for all
  const [is] = await d.update(stories).set({ busy: sql`now()` }).where(and(eq(stories.playerId, player), sql`(${stories.busy} is null or ${stories.busy} < now() - ${BUSY}::int * interval '1 minute')`)).returning();
  if (!is) return;
  let to = is.readTo, told: Told | null = null;
  try {
    const add = (key: string, max: number, after = sql`true`) => sql`insert into usage (day, key, n) select ${today}, ${key}, 1 where ${after} and ${max}::int > 0 on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${max}::int returning 1`;
    const [{ ok }] = await rows<{ ok: number }>(sql`with a as (${add(`player:${player}:story`, EACH)}), b as (${add('all:story', most, sql`exists (select from a)`)}) select (select count(*) from b)::int as ok`);
    if (!ok) return;
    const list = await unread(player, is.readTo);
    if (!list.length) return;
    const all: Read[] = await Promise.all(list.map(async (r) => ({ who: r.who, to: r.to, talk: await said(player, r.id), told: is.beats.find((b) => b.v === WAY && b.ride === r.id)?.what })));
    const [l] = await rows<{ at: string }>(sql`select started_at as at from rides where id = ${list.at(-1)!.id}`), who = cast(city);
    told = sound(await S.tell(CITIES[city].talk.prompt.name, who, is.beats.some((b) => b.v !== WAY) ? '' : is.notebook, all, Math.floor(lot('story:ways', player) * 40) + 2 * Math.floor(is.rides / EVERY)), who); // two ways further at each reading
    to = new Date(l.at);
  } catch (e) {
    console.warn('[story]', (e as Error).message.slice(0, 120));
  } finally {
    const had = is.beats.filter((b) => b.v === WAY && b.told !== undefined).slice(-4); // so that what was told is known for as long as those rides are to be read
    await d.update(stories).set({ busy: null, ...(told && { notebook: told.notebook, readTo: to, beats: sql`${JSON.stringify([...had, ...told.beats.map(({ after, who, what }) => ({ at: is.rides + after, who, what, city, v: WAY }))])}::jsonb` }) }).where(eq(stories.playerId, player));
  }
}
/** What this passenger has to tell on this ride, and whether they may still come to it. Null: nothing. */
export async function carries(player: string, ride: string, who: string, city: string): Promise<{ what: string; now: boolean; from?: number; opens?: string } | null> {
  const s = await current();
  if (s.story === 'off' && !s.storyFor.includes(player)) return null;
  const is = await row(player);
  if (!is) return null;
  const had = is.beats.find((b) => b.ride === ride);
  if (had) return { what: had.what, now: false }; // one answer and no second: nearly all of them had told it in the first, and Claude thought for seconds about whether it had (31 Dec 2026)
  const b = due(is.beats, is.rides, city);
  return b?.who === who && (await has(player, s, true)) ? { what: b.what, now: true, from: AFTER[Math.floor(lot('story:from', ride) * AFTER.length)], opens: OPENS[Math.floor(lot('story:opens', ride) * OPENS.length)] } : null;
}
/** They have had a chance to bring it up. True: the first one on this ride. */
export async function brought(player: string, ride: string, what: string) {
  const [is] = await rows<{ tries: number }>(sql`update stories set beats = (select coalesce(jsonb_agg(case when b ->> 'what' = ${what} and (b -> 'told' is null or b ->> 'ride' = ${ride}) then b || jsonb_build_object('told', coalesce((b ->> 'told')::int, rides), 'ride', ${ride}::text, 'tries', coalesce((b ->> 'tries')::int, 0) + 1) else b end order by n), '[]'::jsonb) from jsonb_array_elements(beats) with ordinality as l (b, n)) where player_id = ${player} returning (select max((b ->> 'tries')::int) from jsonb_array_elements(beats) b where b ->> 'ride' = ${ride}) as tries`);
  return is?.tries === 1;
}

/** Has the storyteller for one player in any case, or no more. At most TRYING of them: whoever came first leaves. */
const TRYING = 20;
export async function tries(player: string, on: boolean) {
  const rest = (await settled()).storyFor.filter((p) => p !== player);
  await settle({ storyFor: on ? [...rest, player].slice(-TRYING) : rest });
}

/** What the storyteller has left, for whoever looks after it: the last who had something brought up first, and then the last read. talk: the ride on which a passenger had it. */
export async function tales(page = 0, most = 10) {
  const list = await rows<{ player: string; notebook: string; beats: Beat[]; rides: number; at: string }>(sql`
    select player_id as player, notebook, beats, rides, at from stories where notebook <> '' or beats <> '[]'::jsonb
    order by exists (select from jsonb_array_elements(beats) b where b ->> 'ride' is not null) desc, at desc limit ${most + 1} offset ${page * most}`);
  return { further: list.length > most, list: await Promise.all(list.slice(0, most).map(async (t) => ({ ...t, beats: await Promise.all(t.beats.map(async (b) => ({ ...b, talk: b.ride ? await said(t.player, b.ride) : null }))) }))) };
}

/** One half since each of them was drawn. next: drove on the day after, out of `due`, those for whom that day is over. rides, minutes: begun after that. */
export type Half = { people: number; rides: number; minutes: number; next: number; due: number; buyers: number; cents: number };
/** How one trial goes. What counts is whether they drive again on the next day. */
async function halves(name: 'story' | 'storyMost') {
  const [list, paid] = await Promise.all([
    rows<{ arm: Arm; people: number; rides: number; minutes: number; next: number; due: number }>(sql`
      with t as materialized (select player_id as player, arm, at from trials where name = ${name}),
      r as (select t.player, count(*) as rides from t join rides r on r.player_id = t.player and r.started_at >= t.at and r.outcome = 'paid' group by 1),
      s as (select t.player, coalesce(sum(s.seconds) filter (where s.started_at >= t.at), 0) as secs, bool_or(${DAY('s.started_at')} = ${DAY('t.at')} + 1) as next from t join sessions s on s.player_id = t.player and s.started_at >= t.at - interval '1 day' group by 1)
      select t.arm, count(*)::int as people, coalesce(sum(r.rides), 0)::int as rides, (coalesce(sum(s.secs), 0) / 60)::float as minutes,
        count(*) filter (where s.next and ${DAY('t.at')} < ${today} - 1)::int as next, count(*) filter (where ${DAY('t.at')} < ${today} - 1)::int as due
      from t left join r using (player) left join s using (player) group by 1`),
    till(name),
  ]);
  const of = (arm: Arm): Half => { const { people = 0, rides = 0, minutes = 0, next = 0, due = 0 } = list.find((r) => r.arm === arm) || {}; return { people, rides, minutes, next, due, buyers: paid[arm].buyers, cents: paid[arm].cents }; };
  const on = of('on'), off = of('off'), back = (h: Half) => ({ n: h.next, of: h.due });
  return { on, off, apart: apart(back(on), back(off)), says: says(name, back(on), back(off)) };
}
/** How the two trials go, the one by halves and the one with nine in ten, and what the storyteller did today. */
export async function told() {
  const [half, nine, [now], { storyReadings: most }] = await Promise.all([
    halves('story'), halves('storyMost'),
    rows<{ readings: number; brought: number; held: number; cost: number } & Record<'lines' | 'late' | 'failed' | 'others' | 'others_late' | 'others_failed', number>>(sql`select coalesce(sum(n) filter (where key = 'all:story'), 0)::int as readings, coalesce(sum(n) filter (where key = 'used:story:brought'), 0)::int as brought, coalesce(sum(n) filter (where key = 'used:story:held'), 0)::int as held, coalesce(sum(n) filter (where key = 'used:for:story'), 0)::float / 1e6 as cost,
      ${sql.join(([['lines', 'story:lines'], ['late', 'story:late'], ['failed', 'story:failed'], ['others', 'plain:lines'], ['others_late', 'plain:late'], ['others_failed', 'plain:failed']] as const).map(([as, key]) => sql`coalesce(sum(n) filter (where key = ${'used:' + key}), 0)::int as ${sql.raw(as)}`), sql`, `)} from usage where day = ${today}`),
    settled(),
  ]);
  return { half, nine, today: now, most };
}
