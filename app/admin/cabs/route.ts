import { isAdmin } from '@/lib/admin';
import { cityOf, state } from '@/lib/city';

/** The big map of a city (?city) asks every two seconds as long as somebody looks at it, so only the city is asked, which has all of it at hand, and not the books. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const city = await state(cityOf(new URL(req.url).searchParams.get('city')));
  return Response.json({ now: Date.now(), taxis: city && city.drivers }, { headers: { 'cache-control': 'no-store' } });
}
