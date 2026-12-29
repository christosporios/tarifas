// One of the rare passengers (GUESTS in src/game/guests.js, whoever has a `gift`) leaves a plain pass for two hours with the fare: to each player once, and only to somebody who has none just then.
// The page asks for nothing: it says that the ride is over, as after any other, and we look in our own books whether it can have been one of those. Who sits in the cab is drawn by the page, so whoever writes a program can still say that it was this one.
// That is why it takes a whole drive by our clock, a ride before it, and why there are only so many in a day, for all together and from one network.
import { randomBytes } from 'node:crypto';
import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { passes } from '../db/schema';
import { GUESTS } from '../src/game/guests.js';
import { banned } from './bans';
import { type Id, cityOf } from './city';
import { mapOf } from '../src/cities/signs.js';
import { make } from './codes';
import { db, rows } from './db';
import { count, sign, today } from './guard';
import { HOUR, alone, row } from './hours';
import { answer } from './money';
import { went } from './moves';
import { period } from './period';
import { settled } from './settings';

export const HOURS = 2; // by the clock, from the moment it is given
const LEAST = { secs: 60, km: 0.5, drove: 300 }, FASTEST = 150; // of the ride, and how long they have to have driven in all. km/h, on average
const ROOM = 2; // from one network in a day

/** made: it is theirs, from now on. has: they have a pass already, and can still get this one another time. had: they have had it. late: there is none left today. no: that ride does not count. off: an admin gives none. */
export type Given = 'made' | 'has' | 'had' | 'late' | 'no' | 'off';
const gives = (who: string) => (GUESTS as Record<string, { gift?: string; goes: Record<string, string[]> }>)[who];

/** Their ride is over and paid. Null: it was with somebody who gives nothing. */
export async function gift(player: string, ride: string): Promise<Given | null> {
  const [r] = await rows<{ voice: string; city: string; secs: number; km: number; fresh: boolean; before: boolean; drove: number }>(sql`
    select r.voice, s.city, extract(epoch from r.ended_at - r.started_at)::float8 as secs, coalesce(r.km, 0)::float8 as km, r.ended_at > now() - interval '5 minutes' as fresh,
      exists (select from rides o where o.player_id = r.player_id and o.outcome = 'paid' and o.id <> r.id) as before,
      (select coalesce(sum(seconds), 0)::int from sessions where player_id = r.player_id) as drove
    from rides r join sessions s on s.id = r.session_id where r.id = ${ride}::uuid and r.player_id = ${player}::uuid and r.outcome = 'paid'`);
  const from = r && gives(r.voice);
  if (!from?.gift) return null;
  const { gifts } = await settled();
  if (!gifts) return 'off';
  if (!from.goes[mapOf(cityOf(r.city)) as Id] || !r.fresh || !r.before || r.secs < LEAST.secs || r.km < LEAST.km || r.drove < LEAST.drove || r.km / (r.secs / 3600) > FASTEST || (await banned(player))) return 'no';
  const id = 'g_' + sign('gift' + player).slice(0, 24);
  const is = await alone(async (t, now): Promise<Given> => {
    const [had] = await rows(sql`select 1 from passes where id = ${id} or (player_id = ${player}::uuid and kind = 'rider')`, t);
    if (had) return 'had';
    if ((await row(t, player, now)).length) return 'has';
    const [n] = await rows<{ day: number; near: number }>(sql`
      with g as (select player_id from passes where kind = 'rider' and (created_at at time zone 'Europe/Athens')::date = ${today})
      select (select count(*) from g)::int as day,
        (select count(distinct g.player_id) from g join addresses a on a.player_id = g.player_id join addresses b on b.ip = a.ip where b.player_id = ${player}::uuid)::int as near`, t);
    if (n.day >= gifts || n.near >= ROOM) return 'late';
    await t.insert(passes).values({ id, code: make(), kind: 'rider', hours: HOURS, cents: 0, playerId: player, until: new Date(now + HOURS * HOUR) });
    return 'made';
  });
  await count({ [`gift:${is}`]: 1 });
  return is;
}

/** An admin gives one player a plain pass for so many hours, straight into their cab and without a code to type. They count from now. Only to who has none: nothing that somebody has is touched. Returns until when it is good, or has: they have one already. gone: what they had is on another device now, under another number. banned: they are kept out, and it would run out meanwhile. */
export async function hand(player: string, hours: number): Promise<number | 'has' | 'gone' | 'banned'> {
  if (await banned(player)) return 'banned';
  if (await went(player)) return 'gone';
  return alone(async (t, now) => {
    if ((await row(t, player, now)).length) return 'has';
    const until = now + hours * HOUR;
    await t.insert(passes).values({ id: `c_${randomBytes(12).toString('hex')}`, code: make(), kind: 'gift', name: 'Κατευθείαν στο ταξί', hours, cents: 0, playerId: player, until: new Date(until), untold: true });
    return until;
  });
}
const waits = (player: string) => and(eq(passes.playerId, player), eq(passes.untold, true), isNull(passes.refundedAt), gt(passes.until, sql`now()`));
/** Whether they have such a one and no page of theirs has said so yet. */
export const untold = async (player: string) => (await (await db()).select({ id: passes.id }).from(passes).where(waits(player)).limit(1)).length > 0;
/** Now one has. */
export const told = async (player: string) => void (await (await db()).update(passes).set({ untold: false }).where(waits(player)));

/** How many were given: today, in these days and ever, and what the answers on them have cost so far, in euros, an estimate. The last two are of those given in these days, and of all. bought: how many of all who got one have paid for a pass since then, and cents how much, without what went back. */
export async function riders(days = 1): Promise<{ today: number; these: number; all: number; cost: number; cost_all: number; bought: number; cents: number }> {
  const { inside } = period(days), [[r], [paid], each] = await Promise.all([
    rows<{ today: number; these: number; all: number; said: number; said_all: number }>(sql`
      with g as (select created_at, (select coalesce(sum(n), 0) from usage where key = 'friend:' || p.id || ':turn') as said from passes p where kind = 'rider')
      select (count(*) filter (where (created_at at time zone 'Europe/Athens')::date = ${today}))::int as today, (count(*) filter (where ${inside('created_at')}))::int as these, count(*)::int as all,
        (coalesce(sum(said) filter (where ${inside('created_at')}), 0))::int as said, coalesce(sum(said), 0)::int as said_all from g`),
    rows<{ bought: number; cents: number }>(sql`
      select count(distinct b.player_id)::int as bought, coalesce(sum(b.cents - coalesce(b.back, 0)), 0)::int as cents from passes g join passes b on b.player_id = g.player_id
      where g.kind = 'rider' and b.kind = 'paid' and b.refunded_at is null and b.created_at > g.created_at`),
    answer(),
  ]);
  return { today: r.today, these: r.these, all: r.all, cost: r.said * (each || 0), cost_all: r.said_all * (each || 0), ...paid };
}
