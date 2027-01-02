// A pass that is typed in somewhere else goes there alone, and the progress of whoever had it stays behind. Somebody who has lost their browser cannot go back for it, so we remember for a while where it is: one number for each pass, and when.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import type { Tx } from './hours';

export const DAYS = 30;
const ids = (l: string[]) => sql.param(`{${l.join(',')}}`);
/** These passes go on from this player, who still has something. */
export const leave = (passes: string[], from: string, t: Tx) => rows(sql`insert into left_behind (pass_id, player_id) select unnest(${ids(passes)}::text[]), ${from}::uuid on conflict (pass_id) do update set player_id = excluded.player_id, at = now()`, t);
/** Who had it last, or null. */
export const last = async (pass: string) => (await rows<{ player: string }>(sql`select player_id as player from left_behind where pass_id = ${pass} and at > now() - ${DAYS}::int * interval '1 day'`))[0]?.player || null;
/** Nobody has to be found any more: what they had has come after the pass, or is deleted. */
export const found = (players: string[], t?: Tx) => rows(sql`delete from left_behind where player_id = any (${ids(players)}::uuid[])`, t);
/** The same player goes on under another number. */
export const renumber = (from: string, to: string, t: Tx) => rows(sql`update left_behind set player_id = ${to} where player_id = ${from}`, t);
export const tidyLeft = () => rows(sql`delete from left_behind where at < now() - ${DAYS}::int * interval '1 day'`);
/** For the card of a player: who had a pass of theirs before, and who has one now that they had. */
export const handed = (player: string) => rows<{ at: number; from: string; to: string }>(sql`
  select (extract(epoch from max(h.at)) * 1000)::float8 as at, h.player_id as "from", p.player_id as "to" from left_behind h join passes p on p.id = h.pass_id where p.player_id is not null and p.player_id <> h.player_id and ${player}::uuid in (h.player_id, p.player_id) and h.at > now() - ${DAYS}::int * interval '1 day' group by 2, 3 order by 1 desc`);
