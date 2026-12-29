// A receipt that somebody sends to a friend: a short address, and what stands on the paper. Nothing of a ride can be seen from outside until its driver has asked for that address.
import { randomInt } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { rides, sessions, shares } from '../db/schema';
import { CITIES } from '../src/cities/all.js';
import { ERRANDS, titled } from '../src/cities/athens/errands.js';
import { NAMES } from '../src/game/guests.js';
import { SWAP, words } from '../src/game/remarks.js';
import { type Id, cityOf } from './city';
import { db, rows } from './db';

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789', LONG = 9; // none that look alike
export const Code = z.string().regex(new RegExp(`^[${LETTERS}]{${LONG}}$`));
export const Sent = z.object({ ride: z.uuid(), line: z.string().max(12).default('') });

/** An address for a ride that this player was paid for, always the same one. Null if there is no such ride, or not yet: the game writes it down at the same moment. */
export async function share(player: string, { ride, line }: z.infer<typeof Sent>): Promise<{ code: string; first: boolean } | null> {
  const code = Array.from({ length: LONG }, () => LETTERS[randomInt(LETTERS.length)]).join('');
  const [made] = await rows<{ code: string }>(sql`
    insert into shares (code, ride_id, line) select ${code}, id, ${words(line) ? line : ''} from rides where id = ${ride}::uuid and player_id = ${player}::uuid and outcome = 'paid'
    on conflict (ride_id) do update set opened = shares.opened returning code`);
  return made ? { code: made.code, first: made.code === code } : null;
}

export type Slip = { city: Id; to: string; fare: number; tip: number; story: number; cut: number; total: number; stars: number; times: number; title: string; remark: string; swap?: string };
/** What stands on it. Null: there is none, or its driver has had everything deleted. */
export async function slip(code: string): Promise<Slip | null> {
  if (!Code.safeParse(code).success) return null;
  const [r] = await (await db()).select({ to: rides.destination, fare: rides.fare, tip: rides.tip, story: rides.story, cut: rides.cut, stars: rides.stars, times: rides.times, mean: rides.mean, title: rides.title, remark: rides.remark, line: shares.line, city: sessions.city })
    .from(shares).innerJoin(rides, eq(rides.id, shares.rideId)).innerJoin(sessions, eq(sessions.id, rides.sessionId)).where(eq(shares.code, code));
  if (!r) return null;
  const [fare, tip, story, cut] = [r.fare, r.tip, r.story, r.cut].map((v) => v || 0), told = !!r.title && !r.mean, city = cityOf(r.city), own = NAMES.includes(r.line.replace(/\d$/, '')) && words(r.line); // an insult is not a story. own: a rare passenger has their own remark, whatever they heard
  return { city, to: known(r.to) ? r.to : '', fare, tip, story, cut, total: Math.max(0, fare + tip + story - cut), stars: r.stars || 0, times: r.times || 0, title: told ? r.title! : '', remark: own || (told && r.remark) || words(r.line, CITIES[city].talk), ...(r.line === 'influencer1' && { swap: SWAP.what }) };
}
/** Somebody has come to the game by it. */
/** Whether this receipt has an address still, and with a player whether it is of a ride of theirs. */
export async function stands(code: string, player?: string) {
  return (await rows(sql`select 1 from shares s join rides r on r.id = s.ride_id where s.code = ${code} and r.outcome = 'paid' and ${player ? sql`r.player_id = ${player}::uuid` : sql`true`}`)).length > 0;
}

export async function came(code: string) {
  return (await rows(sql`update shares set opened = opened + 1 where code = ${code} returning code`)).length > 0;
}

let places: Set<string> | undefined, streets: Set<string>, towns: Set<string>;
/** Whether this is a place on one of our maps. Where a ride went is what the page told us, and nobody writes something else on a paper of ours. */
export function known(to: string) {
  if (!places) { // of a city that is still being built there may be no map yet
    const all = Object.values(CITIES).filter(({ files }) => existsSync(`${process.cwd()}/public/${files}map/graph.json`)), read = (f: string) => all.flatMap(({ files, south, dytika }) => ['map', ...(south ? ['south'] : []), ...(dytika ? ['dytika'] : [])].map((of) => JSON.parse(readFileSync(`${process.cwd()}/public/${files}${of}/${f}.json`, 'utf8'))));
    streets = new Set((read('graph') as { names: [string][] }[]).flatMap((g) => g.names.map((n) => n[0])));
    places = new Set([...(read('places') as Record<string, [string][]>[]).flatMap((p) => [...(p.famous || []), ...p.landmarks]), ...all.flatMap(({ roads }) => [...roads.doors, ...roads.places, ...roads.southern]), ...Object.values(ERRANDS).flat().map((e) => [titled(e)])].map((p) => String(p[0])));
    towns = new Set(all.flatMap(({ roads }) => (Object.values(roads.towns) as (string | string[])[][]).flatMap((t) => (Array.isArray(t[0]) ? [t[0][0], t[1][0]] : [t[0] as string])))); // as they stand in an address
  }
  const house = / \d{1,4}[^\s\d]{0,2}$/, [at, town, more] = to.split(', '); // in the south with its town
  return places.has(to) || (house.test(at) && streets.has(at.replace(house, '')) && (!town || towns.has(town)) && !more);
}
