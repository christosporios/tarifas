// What the ETA learns from, and how good it was (server/eta.ts).
import { inArray, sql } from 'drizzle-orm';
import { CITY } from '#here';
import { afar, crowd, passes, towns, waits } from '../db/schema';
import { note as machine, type Minute } from '../lib/box';
import { FIRST } from '../src/cities/signs.js';
import { db, rows } from '../lib/db';
import { hold } from '../lib/hours';
import type { Bought, Word } from './city';
import type { Eta } from './eta';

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
  for (const [id, p] of has) all.set(id, { was: people.get(id)!, now: { until: p.until, which: p.id, ...(p.fine && { fine: p.fine }), at: p.at } });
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
const MINUTE = sql`date_trunc('minute', now())`;
/** Once a minute: how many are here, how far from the middle of the city each of them is, in metres, and how the machine and we were doing. While one city takes over from another both may say so: the last word counts.
    The first city has a table for each of the three, from before there were others. All the others are in one, and say nothing of the machine: it is the same. */
export async function minute(now: { free: number; paid: number; waiting: number }, metres: number[], how: Minute | null) {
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
