// A receipt that somebody sends to a friend: a short address, and what stands on the paper. Nothing of a ride can be seen from outside until its driver has asked for that address.
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { rides, shares } from '../db/schema';
import { DOORS, PLACES } from '../src/game/doors.js';
import { words } from '../src/game/remarks.js';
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

export type Slip = { to: string; fare: number; tip: number; story: number; cut: number; total: number; stars: number; times: number; title: string; remark: string };
/** What stands on it. Null: there is none, or its driver has had everything deleted. */
export async function slip(code: string): Promise<Slip | null> {
  if (!Code.safeParse(code).success) return null;
  const [r] = await (await db()).select({ to: rides.destination, fare: rides.fare, tip: rides.tip, story: rides.story, cut: rides.cut, stars: rides.stars, times: rides.times, mean: rides.mean, title: rides.title, remark: rides.remark, line: shares.line })
    .from(shares).innerJoin(rides, eq(rides.id, shares.rideId)).where(eq(shares.code, code));
  if (!r) return null;
  const [fare, tip, story, cut] = [r.fare, r.tip, r.story, r.cut].map((v) => v || 0), told = !!r.title && !r.mean; // an insult is not a story
  return { to: known(r.to) ? r.to : '', fare, tip, story, cut, total: Math.max(0, fare + tip + story - cut), stars: r.stars || 0, times: r.times || 0, title: told ? r.title! : '', remark: (told && r.remark) || words(r.line) };
}
/** Somebody has come to the game by it. */
export async function came(code: string) {
  return (await rows(sql`update shares set opened = opened + 1 where code = ${code} returning code`)).length > 0;
}

let places: Set<string> | undefined, streets: Set<string>;
/** Whether this is a place on our map. Where a ride went is what the page told us, and nobody writes something else on a paper of ours. */
export function known(to: string) {
  if (!places) {
    const read = (f: string) => JSON.parse(readFileSync(`${process.cwd()}/public/map/${f}.json`, 'utf8')), { famous, landmarks } = read('places') as Record<string, [string][]>;
    streets = new Set((read('graph').names as [string][]).map((n) => n[0]));
    places = new Set([...famous, ...landmarks, ...DOORS, ...PLACES].map((p) => String(p[0])));
  }
  const house = / \d{1,4}[^\s\d]{0,2}$/;
  return places.has(to) || (house.test(to) && streets.has(to.replace(house, '')));
}
