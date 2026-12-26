// What an admin can change while the city runs. Written by /admin, read by the city server, which hears of every change at once.
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { settings } from '../db/schema';
import { FIRST } from '../src/cities/signs.js';
import { EVERY } from '../src/game/onair.js';
import { db, rows } from './db';
import { handy } from './handy';

export const FREE = 20; // who can play for nothing at the same time, until an admin says otherwise
export const MOST = 80; // and the most that an admin can say
export const LAST = 100; // the highest number there is in a city, so that is also how many it holds: the owner's word of 25 Dec 2026. The roofs have signs up to 119 (src/actors/vehicles.js)
export const EXTRA = LAST - FREE; // with a code (lib/codes.ts), who do not count towards those. Fewer when there are more free ones: nobody should ever meet this limit
export const Settings = z.object({
  licences: z.number().int().min(1).max(MOST).catch(FREE),
  fine: z.boolean().catch(true), // whether the finer pass is for sale (src/game/fine.js). Whoever has one keeps it
  radio: z.number().catch(0), // when it was switched on, or 0: everybody is asked again after each time
  moderate: z.boolean().catch(false), // whether what is said on it is written down and checked (lib/moderate.ts)
  thanks: z.enum(['off', 'on']).catch('on'), // whether drivers who talk like cabbies on it are thanked (lib/thanks.ts), which needs the check
  open: z.array(z.string()).catch([]), // the cities that everybody may see, besides the first (lib/cities.ts)
  members: z.boolean().catch(false), // only whoever has a pass drives in this one, for the first hours of a new city: there are no free licences (server/city.ts). The others see it, and are offered a pass at its door
  breaks: z.number().int().min(EVERY[0]).max(EVERY[1]).catch(15), // minutes of music between two breaks on the cars' radios (server/adverts.ts)
  quiet: z.record(z.string(), z.number()).catch({}), // players that an admin, or a strike, has taken off the air, and until when
  banned: z.record(z.string(), z.number()).catch({}), // and those that an admin keeps out of the city
});
export type Settings = z.infer<typeof Settings>;
/** What each city has for itself. All the rest is the same everywhere: whoever is kept out of one is kept out of all of them. */
const OWN: readonly string[] = ['licences', 'members'];
/** Under which name it is written down. That of the first city is as it was before there were others. */
const named = (key: string, city: string) => (city === FIRST || !OWN.includes(key) ? key : `${key}@${city}`);
export const DEFAULTS: Settings = Settings.parse({});

export async function settled(city: string = FIRST): Promise<Settings> {
  const l = await rows<{ key: string; value: unknown }>(sql`select key, value from settings`), all = Object.fromEntries(l.map((r) => [r.key, r.value]));
  return Settings.parse({ ...all, ...Object.fromEntries(OWN.map((key) => [key, all[named(key, city)]])) });
}
/** The same for the pages that everybody opens. */
export const current = handy('settings', settled, DEFAULTS);
export async function settle(change: Partial<Settings>, city: string = FIRST) {
  const d = await db();
  for (const [what, value] of Object.entries(change)) {
    const key = named(what, city);
    await d.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
  }
  await rows(sql`select pg_notify('city', '')`);
}
/** Puts a player on one of the two lists until then, or with 0 takes them off it. Whose time is over goes with them. */
export async function hold(list: 'quiet' | 'banned', who: string, until: number) {
  const now = Date.now(), one = JSON.stringify(until > now ? { [who]: until } : {});
  // in one step: two at the same moment, an admin and the AI for example, would each write down a list without the other's
  await rows(sql`
    insert into settings as s (key, value) values (${list}, ${one}::jsonb)
    on conflict (key) do update set value = coalesce((select jsonb_object_agg(k, t) from jsonb_each(s.value) as l (k, t) where k <> ${who} and t > to_jsonb(${now}::float8)), '{}'::jsonb) || excluded.value, updated_at = now()
    returning key`);
  await rows(sql`select pg_notify('city', '')`);
}
