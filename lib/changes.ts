// When a setting was changed or a new version began to run, for whoever looks for the reason why something went better or worse from then on.
import { sql } from 'drizzle-orm';
import { changes } from '../db/schema';
import type { Handover, Id } from './city';
import { db, rows } from './db';

/** Lists of players. Who is on them is written down elsewhere, and none of our business here. */
const PEOPLE: readonly string[] = ['quiet', 'banned', 'parked', 'storyFor'];
export type Change = { what: string; city: string | null; from: unknown; to: unknown };

/** Never throws: a setting counts also if nobody can look it up later. */
export async function wrote(list: Change[]) {
  const those = list.filter((c) => !PEOPLE.includes(c.what) && JSON.stringify(c.from ?? null) !== JSON.stringify(c.to));
  if (those.length) await (await db()).insert(changes).values(those).catch((e) => console.warn('[changes]', (e as Error).message));
}
/** A city server has taken over. Also if it is the same version as before: then the one before has gone down. */
export const opened = (city: string, commit: string | null, h: Handover | null) => wrote([{ what: 'city server', city, from: null, to: { commit, ...(h && { ms: Math.round(h.took), drove: h.drove }) } }]);
/** A copy of the web has started. Several do so at the same time, and only the first one of a version counts. */
export async function served(commit: string | null) {
  if (!commit) return;
  await (await db()).transaction(async (t) => {
    await t.execute(sql`select pg_advisory_xact_lock(hashtext('changes: website'))`);
    await t.execute(sql`
      with was as (select (select "to" from changes where what = 'website' order by id desc limit 1) as v)
      insert into changes (what, "from", "to") select 'website', v, to_jsonb(${commit}::text) from was where v is distinct from to_jsonb(${commit}::text)`);
  });
}
export type Noted = Omit<Change, 'city'> & { at: number; city: Id | null };
/** The newest first, without the codes of lib/claims.ts, which are about players. city: only what is for this one, or for all. */
export const since = (days: number, city?: string, most = 300) => rows<Noted>(sql`
  select (extract(epoch from at) * 1000)::float8 as at, what, city, "from", "to" from changes
  where what <> 'progress code' and at > now() - ${days}::int * interval '1 day' and (${city ?? null}::text is null or city is null or city = ${city ?? null}::text) order by id desc limit ${most}`);
