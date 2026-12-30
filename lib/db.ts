// The database: any Postgres at DATABASE_URL, or, at home without one, a small Postgres of our own in .data/db.
import type { SQL } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from '../db/schema';
import { key } from './keys';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
// one for all requests, also when the development server reloads this file
const kept = globalThis as unknown as { tarifasDb?: Promise<Db | null> };

async function open(): Promise<Db | null> {
  const url = key('DATABASE_URL');
  if (url) {
    const [{ default: postgres }, { drizzle }] = await Promise.all([import('postgres'), import('drizzle-orm/postgres-js')]);
    // prepare: false, because pooled connections do not keep prepared statements
    return drizzle({ client: postgres(url, { prepare: false, max: +(process.env.DB_POOL || 5), idle_timeout: 20, connect_timeout: 8 }), schema }) as unknown as Db;
  }
  if (process.env.VERCEL) return null; // the game runs without one, but nobody can talk and nothing is kept
  const [{ PGlite }, { drizzle }] = await Promise.all([import('@electric-sql/pglite'), import('drizzle-orm/pglite')]);
  return drizzle({ client: new PGlite(process.env.LOCAL_DB || '.data/db'), schema }) as unknown as Db;
}

export const maybeDb = () => (kept.tarifasDb ??= open().catch((e) => ((kept.tarifasDb = undefined), Promise.reject(e))));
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
