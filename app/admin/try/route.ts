import { isAdmin } from '@/lib/admin';
import { tried } from '@/lib/packs';

/** The passenger of an advertiser for an admin who tries the ride (src/trying.js): ?guest. It asks no player and writes nothing down, so it is in no figures of the advertiser. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  return Response.json(await tried(new URL(req.url).searchParams.get('guest') || ''), { headers: { 'cache-control': 'no-store' } });
}
