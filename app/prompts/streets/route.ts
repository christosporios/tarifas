import { IDS, cityOf } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { streets } from '@/lib/streets';
import { LIVE } from '@/lib/talk/voices';
import { whole } from '../whole';

// As in ../route.ts. Only for voices that there are, because anybody can ask for any other and each would stay in memory. A minute, for there are many of them and a street is recorded once.
const names = Object.fromEntries(IDS.flatMap((id) => LIVE.map((who) => [`${id} ${who}`, whole('streets', () => streets(who, id), 60_000)])));

/** The streets that one voice (?who=) says by name, in the city that the page is in (?city=). Asked for when the first passenger with that voice gets in. */
export async function GET(req: Request) {
  const ask = new URL(req.url).searchParams, who = ask.get('who') || '';
  try {
    if (await maybeDb()) return Response.json((await names[`${cityOf(ask.get('city'))} ${who}`]?.()) ?? [], { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json([], { headers: { 'cache-control': 'no-store' } });
}
