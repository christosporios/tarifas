import { connection } from 'next/server';
import { driving } from '../cities';

/** For the foot of the menu in the street (src/ui/options.js). The same answer serves everybody for a while, so it costs the database the same however many have it open. */
export async function GET() {
  await connection();
  return Response.json(await driving(), { headers: { 'cache-control': 'no-store' } });
}
