import { cityOf } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { company } from '@/lib/live';
import { driving } from './cities';
import { streamed } from './twitch';

/** How many are driving and where, for the front page, how many in each city (`towns`), how many stream the game, and what time it is: the city's hour and weather come from that. The same answer serves everybody for a while. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url); // at every request: the answer changes
  try {
    if (await maybeDb()) {
      const [here, towns] = await Promise.all([company(cityOf(searchParams.get('city'))), driving()]);
      return Response.json({ ...here, towns, streams: streamed(), now: Date.now() }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=40' } });
    }
  } catch (e) {
    console.warn('[live]', (e as Error).message);
  }
  return Response.json({ n: 0, cabs: [], now: Date.now() }, { headers: { 'cache-control': 'no-store' } });
}
