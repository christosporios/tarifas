// How many drivers have met each of the rare passengers (src/game/guests.js) so far. What every driver has says whom they met (lib/saves.ts), so nobody has to go through the notes of all shifts for it.
import { sql } from 'drizzle-orm';
import { GUESTS, NAMES } from '../src/game/guests.js';
import { rows } from './db';

const MET = 'tarifas-guests'; // the same as in src/game/rare.js: the list of their ids, for all cities together

/** drivers: all of whom we have something. any: those who have met one at least. list: each of the rare passengers and how many have met them, the most first. cities: the only ones where they get in.
 *  Each comes to a driver once, so these are drivers and nearly always rides as well. Only who leaves a pass may come again to somebody who got none.
 *  A new game forgets whom they met, so what they had before it counts too, for as long as we have it. Whoever has not been back since 27 December 2026, when we began to keep it, is missing. */
export type Guests = { drivers: number; any: number; list: { id: string; name: string; cities: string[]; players: number }[] };
export async function guests(): Promise<Guests> {
  // The text comes from a browser, so it is only looked at and never read as JSON, which could fail for everybody
  const [r] = await rows<Record<string, number>>(sql`
    with g as materialized (select concat(items->>${MET}::text, before->>${MET}::text) as met from saves where not moved)
    select count(*)::int as drivers, (count(*) filter (where ${sql.join(NAMES.map((id) => has(id)), sql` or `)}))::int as "any", ${sql.join(NAMES.map((id) => sql`(count(*) filter (where ${has(id)}))::int as ${sql.identifier(`n_${id}`)}`), sql`, `)} from g`);
  const all = GUESTS as unknown as Record<string, { person: { name: string }; goes: Record<string, string[]> }>;
  return { drivers: r.drivers, any: r.any, list: NAMES.map((id) => ({ id, name: all[id].person.name, cities: Object.keys(all[id].goes), players: r[`n_${id}`] })).sort((a, b) => b.players - a.players) };
}
const has = (id: string) => sql`strpos(met, ${`"${id}"`}::text) > 0`;
