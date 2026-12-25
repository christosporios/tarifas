import { maybeDb } from '@/lib/db';
import { cityOf } from '@/lib/city';
import { playing } from '@/lib/prompts';

/** What passengers may bring up in the city that the page is in. An empty answer makes the game use the questions it came with. */
export async function GET(req: Request) {
  void req.headers; // at every request: what an admin takes out should be out
  try {
    if (await maybeDb()) return Response.json(await playing(cityOf(new URL(req.url).searchParams.get('city'))), { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json({ said: [], greek: [], tourist: [], news: [] }, { headers: { 'cache-control': 'no-store' } });
}
