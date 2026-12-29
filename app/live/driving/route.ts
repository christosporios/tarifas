import { connection } from 'next/server';
import { opened } from '@/lib/cities';
import { handy } from '@/lib/handy';
import { company } from '@/lib/live';
import { FIRST } from '@/src/cities/signs.js';

/** How many drive in each city that is open to everybody. 0: nobody, or too few to speak of. */
const driving = handy('driving', async () => Object.fromEntries(await Promise.all([FIRST, ...(await opened())].map(async (id) => [id, (await company(id)).n]))), {} as Record<string, number>, 20_000);

/** For the foot of the menu in the street (src/ui/options.js). The same answer serves everybody for a while, so it costs the database the same however many have it open. */
export async function GET() {
  await connection();
  return Response.json(await driving(), { headers: { 'cache-control': 'no-store' } });
}
