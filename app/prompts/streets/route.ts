import { cityOf } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { streets } from '@/lib/streets';

/** The streets that one voice (?who=) says by name, in the city that the page is in (?city=). Asked for when the first passenger with that voice gets in. */
export async function GET(req: Request) {
  const ask = new URL(req.url).searchParams, who = ask.get('who') || '';
  try {
    if (await maybeDb()) return Response.json(await streets(who, cityOf(ask.get('city'))), { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json([], { headers: { 'cache-control': 'no-store' } });
}
