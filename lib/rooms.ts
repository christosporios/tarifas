// On which server of a city somebody drives, where there is more than one with the same streets: Athens and the second Athens (`like` in src/cities/signs.js).
// Nobody has to choose. The page asks before it calls the city (/talk/join), and goes on asking while it waits in a queue (src/game/towns.js).
import { sql } from 'drizzle-orm';
import { twins } from '../src/cities/signs.js';
import { cities, lets } from './cities';
import { type Id, built, headcount, room } from './city';
import { rows } from './db';
import { handy } from './handy';
import { HERE } from './live';

/** free: how many could drive there at once for nothing. waiting: how many stand in its queue. driving: with and without a pass. */
export type Seats = { free: number; waiting: number; driving: number };
/** Of every city that answers. The same answer serves everybody for a few seconds. */
export const seats = handy('seats', async (): Promise<Partial<Record<Id, Seats>>> => Object.fromEntries((await Promise.all(built().map(async (id) => {
  const c = await headcount(id);
  return c ? [[id, { free: room(c), waiting: c.waiting, driving: c.free + c.paid + c.offered }]] : [];
}))).flat()), {});

/** Which of them. was: where they drive or wait already, or want to go. friends: how many of theirs drive on each. Those that do not answer are not among `all`. */
export function choose(ids: Id[], all: Partial<Record<Id, Seats>>, { was, paid = false, friends = {} }: { was?: string; paid?: boolean; friends?: Record<string, number> } = {}): Id {
  if (was && ids.includes(was as Id) && (all[was as Id] || !ids.some((id) => all[id]))) return was as Id;
  const up = ids.filter((id) => all[id]), space = (id: Id) => { const { free, waiting, driving } = all[id]!; return paid ? -driving : free || -waiting; };
  const open = (id: Id) => paid || all[id]!.free > 0, some = up.some(open); // a friend is where one wants to be, unless there is a queue there and none next door
  return up.sort((a, b) => +(some && open(b)) - +(some && open(a)) || (friends[b] || 0) - (friends[a] || 0) || space(b) - space(a) || ids.indexOf(a) - ids.indexOf(b))[0] ?? ids[0];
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
  const now = await seats();
  return choose(ids, now, { was, paid, friends: was && now[was as Id] ? {} : await company(player, ids, friend).catch(() => ({})) });
}
