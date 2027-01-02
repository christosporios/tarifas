import { connection } from 'next/server';
import { closed, running } from '@/lib/cities';
import { keeps, resting, seats } from '@/lib/rooms';
import { current } from '@/lib/settings';
import { twins } from '@/src/cities/signs.js';
import { streamed } from '../twitch';

/** For those who wait in the queue of one city, whose page asks every ten seconds (src/game/towns.js): how many more could drive for nothing at once, in each city that is open to everybody, and under `queue` how many wait there. `closed`: servers that take nobody in any more, while another of the same city does. `keep`: how many stay in a queue when the others go over to the second server; that one is only among them while many wait (`resting` in lib/rooms.ts). `driving`: how many drive on each server of a city that has more than one, also on one that rests (src/game/livelier.js). `streams`: how many stream the game on Twitch.
    Whoever waits there already comes first. A city that does not answer has no room, and we do not speak of its queue. The same answer serves everybody for a while. */
export async function GET() {
  await connection();
  const [every, all, shut, set] = await Promise.all([running(), seats(), closed(), current()]), idle = resting(every, all, set), ids = every.filter((id) => !idle.includes(id));
  return Response.json({ ...Object.fromEntries(ids.map((id) => [id, all[id]?.free ?? 0])), queue: Object.fromEntries(ids.flatMap((id) => (all[id] ? [[id, all[id].waiting]] : []))), closed: shut, keep: keeps(ids, all, set), driving: Object.fromEntries(every.flatMap((id) => (all[id] && twins(id).length > 1 ? [[id, all[id].driving]] : []))), streams: streamed() }, { headers: { 'cache-control': 'no-store' } });
}
