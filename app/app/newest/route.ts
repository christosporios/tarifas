import { connection } from 'next/server';
import { newest } from '@/lib/releases';

/** The newest version of each of our own apps, for the apps themselves (src/game/newer.js). It knows nothing of who asks. */
export async function GET() {
  await connection();
  return Response.json(await newest(), { headers: { 'cache-control': 'no-store' } });
}
