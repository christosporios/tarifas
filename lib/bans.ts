// Who is kept out of the city, and the addresses by which somebody is known who comes back in another browser. Reads neither lib/panel.ts nor lib/moderate.ts, which both need it.
// An address is kept for 30 days after it was last seen, and of whoever is kept out for as long as that lasts. The page /aporrito says so. They are in no copy of the database (deploy/backup.sh), and nobody but an admin sees them.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { home } from './guard';
import { hold, settled } from './settings';

export const DAYS = 30;
const MOST = 12, LAST = 5; // others, and addresses, that a player's card has room for

/** Keeps one player out of the city until then, whatever they have paid, or with 0 lets them in again. Who is driving is out at once. A player is a browser: with another one, or without the cookie, they are somebody else. */
export const ban = (who: string, until: number) => hold('banned', who, until);
/** Until when this player is kept out, or 0. */
export async function banned(who: string | null, now = Date.now()) {
  const until = (who && (await settled()).banned[who]) || 0;
  return until > now ? until : 0;
}

/** Whoever comes to the city came from here. from: what Caddy says in X-Forwarded-For. At home nobody does. Of the long addresses only the half that belongs to a household is kept. */
export async function seen(player: string, from: string | undefined) {
  const ip = home((from || '').split(',')[0].trim());
  if (ip) await rows(sql`insert into addresses (player_id, ip) values (${player}, ${ip}) on conflict (player_id, ip) do update set last_at = now() where addresses.last_at < now() - interval '10 minutes'`);
}
const kept = async (now: number) => Object.entries((await settled()).banned).flatMap(([id, until]) => (until > now ? [id] : []));
/** Drops those whose time is over. */
export async function tidy(now = Date.now()) {
  await rows(sql`delete from addresses where last_at < now() - ${DAYS}::int * interval '1 day' and not player_id::text = any (${sql.param(`{${(await kept(now)).join(',')}}`)}::text[])`);
}
/** Everything about this player is to go. That does not end a ban. */
export async function forget(player: string) {
  if (!(await banned(player))) await rows(sql`delete from addresses where player_id = ${player}`);
}

export type Near = { id: string; last: number; banned: boolean };
/** Where somebody came from, the last first, and who else came from there: often the same person, but also a family, a café, or strangers on a mobile network. of: how many those are in all. */
export async function around(player: string, now = Date.now()): Promise<{ addresses: { ip: string; last: number }[]; near: Near[]; of: number }> {
  const [addresses, others, out] = await Promise.all([
    rows<{ ip: string; last: number }>(sql`select ip, (extract(epoch from last_at) * 1000)::float8 as last from addresses where player_id = ${player} order by last_at desc limit ${LAST}`),
    rows<{ id: string; last: number; n: number }>(sql`
      select b.player_id as id, (extract(epoch from max(b.last_at)) * 1000)::float8 as last, (count(*) over ())::int as n
      from addresses a join addresses b on b.ip = a.ip and b.player_id <> a.player_id where a.player_id = ${player} group by b.player_id order by last desc limit ${MOST}`),
    kept(now),
  ]);
  return { addresses, near: others.map(({ id, last }) => ({ id, last, banned: out.includes(id) })), of: others[0]?.n || 0 };
}
/** How many people one address stands for: the addresses that are kept, those of one player alone, of two to four, and of more. Whoever wants to shut one should know whom else that would hit. */
export async function sharing() {
  const [r] = await rows<{ addresses: number; one: number; few: number; many: number }>(sql`
    select count(*)::int as addresses, (count(*) filter (where n = 1))::int as one, (count(*) filter (where n between 2 and 4))::int as few, (count(*) filter (where n > 4))::int as many
    from (select count(*) as n from addresses group by ip) as l`);
  return r;
}
