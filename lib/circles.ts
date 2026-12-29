// What /admin and Claude see of the friends in the game (lib/mates.ts): how many ask and what comes of it, who has the most, whom others do not want, and all of one player.
// What somebody calls a friend is in none of it: they were promised that nobody else reads that.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { today } from './guard';
import { LAPSE } from './mates';
import { counted, period } from './period';

export const TOLD = ['asked', 'reached', 'friends', 'no', 'dropped', 'blocked'] as const;
export type Told = (typeof TOLD)[number];
const OPEN = sql`(state = 'asked' and at > now() - ${LAPSE}::int * interval '1 day')`;

/** Day by day, the first one first: requests, those that somebody got to see, new friends (each two once), refusals, friends removed and players blocked. The last 24 hours by the hour (lib/period.ts). */
export async function byDay(days: number): Promise<({ day: string } & Record<Told, number>)[]> {
  const { each, hourly, inside, name, of } = period(days), l = await rows<{ day: string; key: string; n: number }>(sql`
    select ${name('at')} as day, case substr(key, 7) when 'asked' then 'reached' else substr(key, 7) end as key, n from ${hourly ? counted : sql`(select day as at, key, n from usage where day > ${today} - ${days}::int)`} u where key like 'mates:%'
    union all select ${name('at')}, 'asked', n from (select ${of('at')} as at, count(*)::int as n from mate_asks where ${inside('at')} group by 1) a
    union all select ${name('at')}, 'asked', 0 from ${each} e`);
  const all = new Map<string, Record<string, number>>();
  for (const { day, key, n } of l) { const d = all.get(day) || all.set(day, Object.fromEntries(TOLD.map((k) => [k, 0]))).get(day)!; if (key in d) d[key] += n; }
  return [...all].sort(([a], [b]) => (a < b ? -1 : 1)).map(([day, d]) => ({ day, ...(d as Record<Told, number>) }));
}

/** askers: different players who asked in these days. The rest is how it stands now. pairs: two friends once. people: who has at least one. most: how many the one with the most has. waiting: requests without an answer. shy: who takes none. */
export type Standing = { askers: number; pairs: number; people: number; most: number; waiting: number; blocks: number; shy: number };
export const standing = async (days: number): Promise<Standing> => (await rows<Standing>(sql`
  with f as (select p, count(*)::int as n from (select from_id as p from mates where state = 'friends' union all select to_id from mates where state = 'friends') b group by p)
  select (select count(distinct from_id) from mate_asks where ${period(days).inside('at')})::int as askers, (select count(*) from f)::int as people, (select coalesce(max(n), 0) from f)::int as most,
    count(*) filter (where state = 'friends')::int as pairs, count(*) filter (where ${OPEN})::int as waiting, count(*) filter (where state = 'blocked')::int as blocks, (select count(*) from players where shy)::int as shy from mates`))[0];

export const ORDERS = ['friends', 'asked', 'refused', 'blocked'] as const;
export type Order = (typeof ORDERS)[number];
/** asked: how often they have asked, ever. refused: who takes no request from them, because they said no, removed them or had just muted them. blocked: who has blocked them. */
export type Social = { id: string; friends: number; asked: number; refused: number; blocked: number };
/** The players with the most of it, each with at least one. id: only this one. */
export const social = (by: Order = 'friends', most = 20, id?: string) => rows<Social>(sql`
  select * from (select p as id, sum(friends)::int as friends, sum(asked)::int as asked, sum(refused)::int as refused, sum(blocked)::int as blocked from (
    select from_id as p, (state = 'friends')::int as friends, 0 as asked, (state = 'no')::int as refused, (state = 'blocked')::int as blocked from mates
    union all select to_id, 1, 0, 0, 0 from mates where state = 'friends'
    union all select from_id, 0, 1, 0, 0 from mate_asks) b ${id ? sql`where p = ${id}` : sql``} group by p) s
  where ${sql.raw(id ? 'true' : `${ORDERS.includes(by) ? by : 'friends'} > 0`)} order by ${sql.raw(ORDERS.includes(by) ? by : 'friends')} desc, friends desc, asked desc, id limit ${most}`);

/** One player. since: when they became friends. by: who has blocked them, and blocks: whom they have. Null: they have never had to do with it. */
export type Ties = Omit<Social, 'id' | 'friends' | 'blocked'> & { friends: { id: string; since: number; city: string }[]; by: string[]; blocks: string[]; shy: boolean };
export async function ties(id: string): Promise<Ties | null> {
  const [[s], l, [p]] = await Promise.all([
    social('friends', 1, id),
    rows<{ state: string; other: string; mine: boolean; city: string; since: number }>(sql`select state, case when from_id = ${id} then to_id else from_id end as other, to_id = ${id} as mine, city, (extract(epoch from coalesce(since, at)) * 1000)::float8 as since
      from mates where (from_id = ${id} or to_id = ${id}) and state in ('friends', 'blocked') order by coalesce(since, at) desc`),
    rows<{ shy: boolean }>(sql`select shy from players where id = ${id}`),
  ]);
  if (!s && !l.length && !p?.shy) return null;
  const blocked = l.filter((r) => r.state === 'blocked');
  return { asked: s?.asked || 0, refused: s?.refused || 0, shy: !!p?.shy, friends: l.filter((r) => r.state === 'friends').map((r) => ({ id: r.other, since: r.since, city: r.city })), by: blocked.filter((r) => !r.mine).map((r) => r.other), blocks: blocked.filter((r) => r.mine).map((r) => r.other) };
}
