// Who is driving right now, and where in the game's city. Nothing here says where anybody really is.
import { sql } from 'drizzle-orm';
import { FIRST, twins } from '../src/cities/signs.js';
import { rows } from './db';

export type Live = { n: number; cabs: [x: number, z: number][] };

/** A shift reports every half minute; whoever has not for longer than that has left or is not touching anything. */
export const HERE = sql`seen_at > now() - interval '75 seconds'`;
/** On all servers of this city together: they have the same streets. */
export async function live(city: string = FIRST): Promise<Live> {
  const l = await rows<{ x: number | null; z: number | null }>(sql`
    select distinct on (player_id) x, z from sessions where city = any (${`{${twins(city).join()}}`}::text[]) and ${HERE} order by player_id, seen_at desc`);
  return { n: l.length, cabs: l.flatMap(({ x, z }): Live['cabs'] => (x === null || z === null ? [] : [[x, z]])) };
}

/** The front page keeps quiet about it below this many: an empty city is no invitation, and a single dot is somebody. */
const COMPANY = 3;
export async function company(city: string = FIRST): Promise<Live> {
  const l = await live(city);
  return l.n >= COMPANY ? l : { n: 0, cabs: [] };
}
