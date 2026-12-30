import { randomUUID } from 'node:crypto';
import { me } from '@/lib/admin';
import { pass } from '@/lib/straight';

/** Asked for by each line on which a page of /admin hears a city (badged in src/game/desk.js). A city takes six lines from one player (EACH in server/index.ts), and the pages of the wireless have up to three open in each:
    with a second tab, or the game beside it, the bar at the foot was left out and never got in. So each line comes as somebody of its own. It gets them no more than any visitor has: speaking wants a word of its own (../voice/route.ts).
    At home the city does not know at which address the game is, and takes only the cookie. */
export async function GET() {
  if (!(await me())) return new Response(null, { status: 401 });
  return Response.json(process.env.SITE_URL ? { badge: pass(randomUUID()) } : {}, { headers: { 'cache-control': 'no-store' } });
}
