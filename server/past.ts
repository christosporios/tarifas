// What the ETA learns from, and how good it was (server/eta.ts).
import { inArray, sql } from 'drizzle-orm';
import { CITY } from '#here';
import { afar, crowd, passes, rides, towns, waits } from '../db/schema';
import { note as machine, type Minute } from '../lib/box';
import { FIRST } from '../src/cities/signs.js';
import { db, rows } from '../lib/db';
import { hold } from '../lib/hours';
import type { Bought, Word } from './city';
import type { Eta } from './eta';
import { LAST, type Ride } from './top';

/** How long the shifts of the last thirty days were, in minutes. Those that may still go on are left out. */
export async function shifts() {
  const l = await rows<{ m: number }>(sql`
    select (extract(epoch from seen_at - started_at) / 60)::float as m from sessions
    where city = ${CITY.id} and started_at > now() - interval '30 days' and seen_at < now() - interval '5 minutes' order by started_at desc limit 5000`);
  return l.map((r) => r.m);
}
/** The payments whose money went back while they were still good (lib/pay.ts). */
export async function returned() {
  return (await rows<{ id: string }>(sql`select id from passes where refunded_at is not null and until > now()`)).map((r) => r.id);
}
/** What has become of the passes of these people, by what we have for each of them. Of one that is not in these books it says nothing. */
export async function books(people: Map<string, Bought>) {
  const all = new Map<string, Word>(), has = await hold([...people.keys()]), rest = [...people].filter(([id]) => !has.has(id));
  for (const [id, p] of has) all.set(id, { was: people.get(id)!, now: { until: p.until, which: p.id, ...(p.fine && { fine: p.fine }), ...(!p.free && { bought: true as const }), at: p.at } });
  if (!rest.length) return all;
  const theirs = new Map((await (await db()).select().from(passes).where(inArray(passes.id, rest.map(([, was]) => was.which)))).map((p) => [p.id, p]));
  for (const [id, was] of rest) {
    const p = theirs.get(was.which);
    if (p) all.set(id, { was, now: p.refundedAt ? 'refund' : p.playerId === id ? 'over' : 'elsewhere' });
  }
  return all;
}
/** Somebody's turn has come. */
export async function remember(place: number, [from, to]: Eta, minutes: number) {
  await (await db()).insert(waits).values({ place, from, to, minutes, city: CITY.id });
}
/** What these people have been paid for, the first ride first: all since six in the morning, in either city, and the last ones whose stars count. A day of the leaderboard begins at six, when the night shift is over. */
export async function fares(ids: string[]) {
  const all = new Map<string, Ride[]>();
  if (!ids.length) return all;
  const l = await rows<Ride & { id: string }>(sql`
    select id, "from", "to", sum, stars, today from (
      select player_id as id, (extract(epoch from started_at) * 1000)::float as "from", (extract(epoch from ended_at) * 1000)::float as "to",
        (coalesce(fare, 0) + coalesce(tip, 0) + coalesce(story, 0) - coalesce(cut, 0))::float as sum, coalesce(stars, 0)::float as stars,
        ended_at >= (date_trunc('day', now() at time zone 'Europe/Athens' - interval '6 hours') + interval '6 hours') at time zone 'Europe/Athens' as today,
        row_number() over (partition by player_id order by ended_at desc) as n
      from rides where ${inArray(rides.playerId, ids)} and outcome = 'paid' and ended_at is not null) r
    where today or n <= ${LAST} order by "to"`);
  for (const { id, ...r } of l) all.get(id)?.push(r) ?? all.set(id, [r]);
  return all;
}
const MINUTE = sql`date_trunc('minute', now())`;
/** Once a minute: how many are here, how far from the middle of the city each of them is, in metres, and how the machine and we were doing. While one city takes over from another both may say so: the last word counts.
    The first city has a table for each of the three, from before there were others. All the others are in one, and say nothing of the machine: it is the same. */
export async function minute(now: { free: number; paid: number; waiting: number }, metres: number[], how: Minute | null) {
  try {
    await write(now, metres, how);
  } catch (e) {
    if (how?.each === undefined && how?.own === undefined && how?.pace === undefined) throw e;
    // A city on a machine of its own may have the new version before the front has changed the database (deploy/up.sh): then once more without what the old tables do not know
    const { each, own, pace, ...old } = how;
    await write(now, metres, old);
  }
}
async function write(now: { free: number; paid: number; waiting: number }, metres: number[], how: Minute | null) {
  const d = await db(), far = metres.map((m) => Math.min(Math.round(m / 100), 999));
  if (CITY.id !== FIRST) {
    const { cpu, memory, swap, disk, lent, walk, ...ours } = how || {}, all = { ...now, far, ...ours };
    return void (await d.insert(towns).values({ town: CITY.id, at: MINUTE, ...all }).onConflictDoUpdate({ target: [towns.town, towns.at], set: all }));
  }
  await Promise.all([
    d.insert(crowd).values({ at: MINUTE, ...now }).onConflictDoUpdate({ target: crowd.at, set: now }),
    far.length && d.insert(afar).values({ at: MINUTE, far }).onConflictDoUpdate({ target: afar.at, set: { far } }), // a minute without anybody is not noted
    how && machine(how),
  ]);
}
