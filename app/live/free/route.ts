import { connection } from 'next/server';
import { running } from '@/lib/cities';
import { seats } from '@/lib/rooms';

/** For those who wait in the queue of one city, whose page asks every ten seconds (src/game/towns.js): how many more could drive for nothing at once, in each city that is open to everybody, and under `queue` how many wait there.
    Whoever waits there already comes first. A city that does not answer has no room, and we do not speak of its queue. The same answer serves everybody for a while. */
export async function GET() {
  await connection();
  const [ids, all] = await Promise.all([running(), seats()]);
  return Response.json({ ...Object.fromEntries(ids.map((id) => [id, all[id]?.free ?? 0])), queue: Object.fromEntries(ids.flatMap((id) => (all[id] ? [[id, all[id].waiting]] : []))) }, { headers: { 'cache-control': 'no-store' } });
}
