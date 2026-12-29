// Who has driven for long enough for the third channel of the wireless (server/city.ts): whoever has the last rank of the game, «Ταρίφας». It takes about four hours or more, and it is what they have done that counts and not the time.
import { sql } from 'drizzle-orm';
import { VETERAN } from '../src/game/saved.js';
import { rows } from './db';

/** Those of these players who are. A good ride is one with three stars or more. Our books have every ride they ever had, also those of a game before this one, and go with them to another device (lib/moves.ts).
 * Their own copy counts as well (lib/saves.ts), for a ride whose stars were lost on a bad line: the game tells them that they have the rank, and then they do. But not for more than they have driven. */
export async function veterans(ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const l = await rows<{ id: string }>(sql`
    select p.id from unnest(${sql.param(`{${ids.join(',')}}`)}::uuid[]) as p (id)
    cross join lateral (select count(*)::int as paid, (count(*) filter (where stars >= 3))::int as good from rides where player_id = p.id and outcome = 'paid') r
    left join saves s on s.player_id = p.id and not s.moved
    where r.good >= ${VETERAN}::int or (r.paid >= ${VETERAN}::int and ((s.items->>'tarifas')::jsonb->>'good')::float8 >= ${VETERAN}::int)`);
  return l.map((r) => r.id);
}
