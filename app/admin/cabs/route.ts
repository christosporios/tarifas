import { me } from '@/lib/admin';
import { cityOf, state, traffic } from '@/lib/city';

/** The big map of a city (?city) asks every two seconds as long as somebody looks at it, so only the city is asked, which has all of it at hand, and not the books. */
export async function GET(req: Request) {
  if (!(await me())) return new Response(null, { status: 401 });
  const id = cityOf(new URL(req.url).searchParams.get('city')), [city, cars] = await Promise.all([state(id), traffic(id)]);
  return Response.json({ now: Date.now(), taxis: city && city.drivers, ranks: city?.ranks, traffic: cars }, { headers: { 'cache-control': 'no-store' } });
}
