// The database: any Postgres at DATABASE_URL, or, at home without one, a small Postgres of our own in .data/db.
import { AsyncLocalStorage } from 'node:async_hooks';
import type { SQL } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from '../db/schema';
import { key } from './keys';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
// one for all requests, also when the development server reloads this file
const kept = globalThis as unknown as { tarifasDb?: Promise<Db | null>; tarifasAside?: Promise<Db | null> };
const ASIDE = 1; // connection for the panel's questions, in each copy of the web. With the 4 for players that is 30 while a release has six copies, and 56 more for seven cities (server/index.ts): 86 of the 97 that there are. One, so nothing in here may ask for a second while it is in a transaction
const panel = new AsyncLocalStorage<true | undefined>();
/** Runs what only reads for the panel, on a connection of its own, one after the other. One look at the numbers asks some thirty questions at once and some take many seconds: with them on the players' connections, on 31 December 2026, whoever played or paid had to wait for one to come free. */
export const aside = <T>(work: () => T): T => panel.run(true, work);
/** And out of there again, for a question that is over at once and must not wait behind those. */
export const direct = <T>(work: () => T): T => panel.run(undefined, work);

const LONGEST = 60_000; // milliseconds that one question of the panel may take
async function open(max = +(process.env.DB_POOL || 4), longest?: number): Promise<Db | null> {
  const url = key('DATABASE_URL');
  if (url) {
    const [{ default: postgres }, { drizzle }] = await Promise.all([import('postgres'), import('drizzle-orm/postgres-js')]);
    // prepare: false, because pooled connections do not keep prepared statements
    // jit: `numbers()` in lib/mates.ts needs it off. Postgres takes that question for a very big one and would compile it each time, several times a second: 15 to 20 ms for an answer of 2
    return drizzle({ client: postgres(url, { prepare: false, max, idle_timeout: 20, connect_timeout: 8, connection: { jit: 'off', ...(longest && { statement_timeout: longest }) } }), schema }) as unknown as Db;
  }
  if (process.env.VERCEL) return null; // the game runs without one, but nobody can talk and nothing is kept
  const [{ PGlite }, { drizzle }] = await Promise.all([import('@electric-sql/pglite'), import('drizzle-orm/pglite')]);
  return drizzle({ client: new PGlite(process.env.LOCAL_DB || '.data/db'), schema }) as unknown as Db;
}

export const maybeDb = () => {
  const of = panel.getStore() && key('DATABASE_URL') ? 'tarifasAside' : 'tarifasDb'; // the small one at home has only one
  return (kept[of] ??= (of === 'tarifasAside' ? open(ASIDE, LONGEST) : open()).catch((e) => ((kept[of] = undefined), Promise.reject(e))));
};
export async function db() {
  const d = await maybeDb();
  if (!d) throw new Error('DATABASE_URL is not set');
  return d;
}
/** Whether a query failed because the database does not have a column or a table yet. The main machine brings its changes along, and a city on a machine of its own may start with the same release before that. */
export const early = (e: unknown): boolean => !!e && (['42703', '42P01'].includes((e as { code?: string }).code!) || early((e as Error).cause));
/** Runs a query of our own, in a transaction if there is one. The two drivers hand the rows over differently. */
export async function rows<T>(q: SQL, on?: Pick<Db, 'execute'>): Promise<T[]> {
  const r = (await (on || (await db())).execute(q)) as unknown as T[] | { rows: T[] };
  return Array.isArray(r) ? r : r.rows;
}
