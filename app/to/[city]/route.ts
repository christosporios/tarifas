import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cities } from '@/lib/cities';
import { type Id, built } from '@/lib/city';
import { COOKIE, FIRST, SIGNS, isCity, mapOf } from '@/src/cities/signs.js';

/** The short address of a city, /ath or /skg (next.config.ts): the game opens there, wherever they drove last, with whatever else the address says, such as a code. A city that they may not see yet is the ordinary start page, which says nothing about it. */
export async function GET(req: Request, { params }: { params: Promise<{ city: string }> }) {
  const said = (await params).city, id = isCity(said) && (said === FIRST || (built().includes(said as Id) && (await cities()).includes(said as Id))) ? (said as Id) : null, jar = await cookies();
  // the start page leads to where one drove last, so that has to be the first city now
  if (id && mapOf(id) === FIRST && jar.has(COOKIE)) jar.set(COOKIE, FIRST, { path: '/', maxAge: 31536000, sameSite: 'lax' });
  const { searchParams } = new URL(req.url);
  if (mapOf(id || FIRST) !== (id || FIRST)) searchParams.set('room', id!); // tarifas.cab/ath2: where a friend drives (src/game/room.js)
  redirect(SIGNS[id || FIRST].path + (searchParams.size ? `?${searchParams}` : ''));
}
