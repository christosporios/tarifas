import { isAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { headcount } from '@/lib/city';
import { live } from '@/lib/live';
import { towns } from '@/lib/towns';

/** The map in /admin asks again and again. Unlike the one on the front page it always answers. ?towns: all cities side by side instead. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  if (new URL(req.url).searchParams.has('towns')) return Response.json(await towns(), { headers: { 'cache-control': 'no-store' } });
  const at = await shown(), [now, city] = await Promise.all([live(at), headcount(at)]);
  return Response.json({ ...now, city }, { headers: { 'cache-control': 'no-store' } });
}
