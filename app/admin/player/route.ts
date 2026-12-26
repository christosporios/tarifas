import { isAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { player } from '@/lib/player';

/** One player, for the card (app/admin/(in)/player.tsx): ?id, or ?taxi of one who is driving in the city that the panel is in. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const q = new URL(req.url).searchParams, taxi = Number(q.get('taxi'));
  const p = await player(taxi > 0 ? taxi : q.get('id') || '', await shown());
  return Response.json(p, { status: p ? 200 : 404, headers: { 'cache-control': 'no-store' } });
}
