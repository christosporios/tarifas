// Links for friends from before there were codes (lib/codes.ts): each lets them talk to passengers without a pass. They still work, but no new ones are made.
// The link carries the key's id and our signature. Whether it is still good is looked up every time, so taking it back works at once.
import { eq, sql } from 'drizzle-orm';
import type { cookies } from 'next/headers';
import { friends } from '../db/schema';
import { db, rows } from './db';
import { cookie, seal, signed, today } from './guard';
import { SITE } from './site';

type Jar = Awaited<ReturnType<typeof cookies>>;
const NAME = 'tarifas-friend';

export const link = (id: string) => `${SITE}/?k=${seal(id, 'friend')}`;

/** The id in a sealed key, if we made it and have not taken it back. */
async function good(sealed: string | undefined) {
  const id = signed(sealed, 'friend');
  if (!id) return null;
  const [f] = await (await db()).select({ gone: friends.revokedAt }).from(friends).where(eq(friends.id, id));
  return f && !f.gone ? id : null;
}
/** The friend's key that came with this request, or null. */
export const friend = (jar: Jar) => good(jar.get(NAME)?.value);
/** Somebody has opened a friend's link. False if it is not good any more. */
export async function welcome(jar: Jar, sealed: string) {
  if (!(await good(sealed))) return false;
  jar.set(NAME, sealed, { ...cookie, maxAge: 365 * 86400 });
  return true;
}
export const part = (jar: Jar) => jar.delete(NAME);

export type Friend = { id: string; name: string; gone: boolean; now: number; all: number; last: string | null };
/** All of them for /admin, with the answers they have had today, altogether, and the last day they had any. */
export const everyone = () => rows<Friend>(sql`
  select f.id, f.name, f.revoked_at is not null as gone, coalesce(sum(u.n) filter (where u.day = ${today}), 0)::int as now, coalesce(sum(u.n), 0)::int as all, to_char(max(u.day), 'YYYY-MM-DD') as last
  from friends f left join usage u on u.key = 'friend:' || f.id || ':turn' group by f.id order by gone, f.created_at desc`);
