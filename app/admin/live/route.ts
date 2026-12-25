import { isAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { headcount } from '@/lib/city';
import { live } from '@/lib/live';

/** The map in /admin asks again and again. Unlike the one on the front page it always answers. */
export async function GET() {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const at = await shown(), [now, city] = await Promise.all([live(at), headcount(at)]);
  return Response.json({ ...now, city }, { headers: { 'cache-control': 'no-store' } });
}
