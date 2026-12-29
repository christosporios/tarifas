import { connection } from 'next/server';
import { known } from '@/lib/releases';

/** The newest version of each of our own apps, for the apps themselves (src/game/newer.js). It knows nothing of who asks. */
export async function GET() {
  await connection();
  const all = await known();
  return Response.json(all, { status: all ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
