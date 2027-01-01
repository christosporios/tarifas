import { maybeDb } from '@/lib/db';
import { IDS, cityOf } from '@/lib/city';
import { playing } from '@/lib/prompts';
import { whole } from './whole';

// It takes a tenth of a second of a processor, so 600 pages that load again together stood still for half a minute when each had it made anew.
// A page keeps its answer until it is closed, so a few seconds more change nothing for what an admin takes out.
const words = Object.fromEntries(IDS.map((id) => [id, whole('prompts', () => playing(id), 20_000)]));

/** What passengers may bring up in the city that the page is in. An empty answer makes the game use the questions it came with. */
export async function GET(req: Request) {
  void req.headers; // at every request: what an admin takes out should soon be out
  try {
    const all = (await maybeDb()) && (await words[cityOf(new URL(req.url).searchParams.get('city'))]());
    if (all) return Response.json(all, { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json({ said: [], greek: [], tourist: [], news: [] }, { headers: { 'cache-control': 'no-store' } });
}
