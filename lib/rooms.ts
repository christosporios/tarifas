// On which server of a city somebody drives, where there is more than one with the same streets: Athens and the second Athens (`like` in src/cities/signs.js).
// Nobody has to choose. The page asks before it calls the city (/talk/join), and goes on asking while it waits in a queue (src/game/towns.js).
import { sql } from 'drizzle-orm';
import { twins } from '../src/cities/signs.js';
import { cities, lets } from './cities';
import { type Id, built, headcount, holds, room } from './city';
import { rows } from './db';
import { handy } from './handy';
import { HERE } from './live';
import { holds as holdsAtMost } from './settings';

/** free: how many could drive there at once for nothing. waiting: how many stand in its queue. driving: with and without a pass. licences: how many an admin lets drive there. */
export type Seats = { free: number; waiting: number; driving: number; licences: number };
const LOST = 300_000; // milliseconds without an answer until a server counts as gone. A release changes it within seconds, and a place in its queue is kept for ten minutes
const born = Date.now(), heard = new Map<string, number>(); // when each last answered this copy of the web
/** Whether one that does not answer now did so a moment ago. After a start of the web nobody has been heard yet, and that is no reason to give one up. */
const lately = (id: string) => Date.now() - (heard.get(id) ?? born) < LOST;
/** Of every city that answers. The same answer serves everybody for a few seconds. */
export const seats = handy('seats', async (): Promise<Partial<Record<Id, Seats>>> => Object.fromEntries((await Promise.all(built().map(async (id) => {
  const c = await headcount(id);
  if (c) heard.set(id, Date.now());
  return c ? [[id, { free: room(c), waiting: c.waiting, driving: c.free + c.paid + c.offered, licences: c.licences }]] : [];
}))).flat()), {});

const SPARE = 0.1; // of the licences of the larger one, which is filled first: with the same room on both the smaller one is all but empty at night, 16 drivers there and 105 on the other in Thessaloniki on 31 Dec 2026 at 03:55. From there on both fill: what is known of them is some seconds old, and nobody should get into a queue while there is room next door
/** Which of them. was: where they drive or wait already, or want to go. friends: how many of theirs drive on each. Those that do not answer are not among `all`. */
export function choose(ids: Id[], all: Partial<Record<Id, Seats>>, { was, paid = false, friends = {} }: { was?: string; paid?: boolean; friends?: Record<string, number> } = {}): Id {
  if (was && ids.includes(was as Id) && (all[was as Id] || !ids.some((id) => all[id]))) return was as Id;
  const up = ids.filter((id) => all[id]), space = (id: Id) => { const { free, waiting, driving, licences } = all[id]!; return paid ? licences - driving : free || -waiting; }; // a pass gets in also above the licences. But whoever lowers them on one server, because its machine is too slow, wants fewer there, and until 30 Dec 2026 everybody who had just paid was sent to that one
  const open = (id: Id) => (paid ? all[id]!.driving < holdsAtMost(all[id]!.licences) : all[id]!.free > 0), some = up.some(open); // a friend is where one wants to be, unless there is a queue there and none next door
  const large = [...up].sort((a, b) => all[b]!.licences - all[a]!.licences)[0], fills = (id: Id) => id === large && space(id) > SPARE * all[id]!.licences;
  return up.sort((a, b) => +(some && open(b)) - +(some && open(a)) || (friends[b] || 0) - (friends[a] || 0) || +fills(b) - +fills(a) || space(b) - space(a) || ids.indexOf(a) - ids.indexOf(b))[0] ?? ids[0];
}

/** Where the friends of a player drive now, and whoever has sent them by a link. */
async function company(player: string, ids: Id[], friend: string | null) {
  const l = await rows<{ city: string; n: number }>(sql`
    select s.city, count(distinct s.player_id)::int as n from sessions s where s.city = any (${`{${ids.join()}}`}::text[]) and s.${HERE} and s.player_id in (
      select case when from_id = ${player} then to_id else from_id end from mates where state = 'friends' and (from_id = ${player} or to_id = ${player})
      union select player_id from invites where code = ${friend}) group by 1`);
  return Object.fromEntries(l.map((r) => [r.city, r.n]));
}

/** For /talk/join. at: the city of the page. Undefined where there is only one server, or nothing to say: then the page stays where it is. */
export async function place(player: string, { at, was, paid, friend }: { at: Id; was?: string; paid: boolean; friend: string | null }): Promise<Id | undefined> {
  const all = (twins(at) as Id[]).filter((id) => built().includes(id));
  if (all.length < 2) return;
  const may = await Promise.all(all.map((id) => lets(id, paid))), ids = all.filter((_, i) => may[i]);
  if (was && all.includes(was as Id) && !ids.includes(was as Id) && (await cities()).includes(was as Id)) return was as Id; // an admin looks at it before it opens
  if (ids.length < 2) return ids[0];
  if (!was) { // their page does not know, because it was opened before there was a second one, or they have been away for long. Until 29 Dec 2026, 17:00, whoever loaded such a page again was last in the other queue, after two hours in this one
    const said = await Promise.all(ids.map(async (id) => ({ id, has: await holds(player, id) }))), has = said.flatMap(({ id, has }) => (has ? [{ id, ...has }] : []));
    if (has.length) return has.sort((a, b) => +b.cab - +a.cab || a.since - b.since)[0].id;
    if (said.some((s) => s.has === undefined) && (await seats())[ids[0]]) return ids[0]; // for the minutes in which a release has changed the web and not yet every city: the first one is where such a page was. Whoever is new there and has to wait is moved by the queue itself
  }
  const now = await seats();
  if (was && !now[was as Id] && ids.includes(was as Id) && lately(was)) return was as Id; // it is changing to a new version, and has their place. Until 30 Dec 2026 whoever asked in that moment was sent to the end of the other queue
  return choose(ids, now, { was, paid, friends: was && now[was as Id] ? {} : await company(player, ids, friend).catch(() => ({})) });
}
