import { me } from '@/lib/admin';
import { built, cityOf } from '@/lib/city';
import { player } from '@/lib/player';

/** One player, for the card (app/admin/(in)/player.tsx): ?id, or ?taxi of one who is driving in ?city. A taxi without a city: the first city in which somebody drives that number. */
export async function GET(req: Request) {
  const who = await me();
  if (!who) return new Response(null, { status: 401 });
  const q = new URL(req.url).searchParams, taxi = Number(q.get('taxi')), at = q.get('city');
  let p = null;
  for (const city of taxi > 0 && !at ? built() : [cityOf(at)]) if ((p = await player(taxi > 0 ? taxi : q.get('id') || '', city))) break;
  if (p && who.role !== 'admin') (p.known.addresses = []), (p.claims = []); // where somebody is on the net is not for readers, nor which admin did what
  return Response.json(p, { status: p ? 200 : 404, headers: { 'cache-control': 'no-store' } });
}
