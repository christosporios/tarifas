// What an admin can change while the city runs. Written by /admin, read by the city server, which hears of every change at once.
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { settings } from '../db/schema';
import { EVERY } from '../src/game/onair.js';
import { db, rows } from './db';
import { handy } from './handy';

export const FREE = 20; // who can play for nothing at the same time, until an admin says otherwise
export const MOST = 50; // and the most that an admin can say
export const LAST = 119; // the highest number there is, because of the machine, and of the roofs: there is no sign for 120 (src/actors/vehicles.js)
export const EXTRA = LAST - FREE; // with a code (lib/codes.ts), who do not count towards those. Fewer when there are more free ones: nobody should ever meet this limit
export const Settings = z.object({
  licences: z.number().int().min(1).max(MOST).catch(FREE),
  fine: z.boolean().catch(true), // whether the finer pass is for sale (src/game/fine.js). Whoever has one keeps it
  radio: z.number().catch(0), // when it was switched on, or 0: everybody is asked again after each time
  moderate: z.boolean().catch(false), // whether what is said on it is written down and checked (lib/moderate.ts)
  breaks: z.number().int().min(EVERY[0]).max(EVERY[1]).catch(15), // minutes of music between two breaks on the cars' radios (server/adverts.ts)
  quiet: z.record(z.string(), z.number()).catch({}), // players that an admin, or the third strike, has taken off the air, and until when
});
export type Settings = z.infer<typeof Settings>;
export const DEFAULTS: Settings = Settings.parse({});

export async function settled(): Promise<Settings> {
  const l = await rows<{ key: string; value: unknown }>(sql`select key, value from settings`);
  return Settings.parse(Object.fromEntries(l.map((r) => [r.key, r.value])));
}
export async function settle(change: Partial<Settings>) {
  const d = await db();
  for (const [key, value] of Object.entries(change)) await d.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
  await rows(sql`select pg_notify('city', '')`);
}
