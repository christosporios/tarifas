// Who is kept out of the city, and the addresses by which somebody is known who comes back in another browser. Reads neither lib/panel.ts nor lib/moderate.ts, which both need it.
// An address is kept for 30 days after it was last seen, and of whoever is kept out for as long as that lasts. Whoever is off the wireless cannot get rid of it by having everything deleted: it goes when they may speak again, and after the 30 days at the latest. The page /aporrito says so. They are in no copy of the database (deploy/backup.sh), and nobody but an admin sees them.
import { type SQL, sql } from 'drizzle-orm';
import { type Db, early, rows } from './db';
import { home } from './guard';
import { owe } from './owed';
import { type Settings, hold, settled } from './settings';

export const DAYS = 30;
const MOST = 12, LAST = 5; // others, and addresses, that a player's card has room for
export const CROWD = 5; // so many players with a finished ride: then strangers share this address, as on a mobile network, and it is shut to nobody
export const LATER = 7; // days that somebody new waits for the wireless at most, because somebody else at their address has been cut off: as long as the longest silence that ends (CUTS in lib/moderate.ts), and not for good with whoever is off it for good. It was an hour until 29 December 2026

/** This number, and those under which they went on if they have gone to another device within the last hour, or to one after the other (lib/moves.ts): what is decided about them now may be for what they did before. */
export const both = async (player: string) => (await rows<{ id: string }>(sql`with recursive l (id) as (select ${player}::uuid union select to_id from moves join l on from_id = l.id where used_at > now() - interval '1 hour') select id from l`)).map((l) => l.id);
/** Keeps one player out of the city until then, whatever they have paid, or with 0 lets them in again. Who is driving is out at once. A player is a browser: with another one, or without its cookie and its memory, they are somebody else. If they have just gone to another device, it is meant for them there as well. */
export async function ban(who: string, until: number) {
  const all = await both(who);
  for (const one of all) await hold('banned', one, until);
  await owe('banned', all, until);
}
/** Until when this player is kept out, or 0. */
export async function banned(who: string | null, now = Date.now()) {
  const until = (who && (await settled()).banned[who]) || 0;
  return until > now ? until : 0;
}

/** from: what Caddy says in X-Forwarded-For, or nothing at home. Of the long addresses only the half that belongs to a household counts. */
export const came = (from: string | undefined) => home((from || '').split(',')[0].trim());
/** Whoever comes to the city came from here. */
export async function seen(player: string, from: string | undefined) {
  const ip = came(from);
  if (ip) await rows(sql`insert into addresses (player_id, ip) values (${player}, ${ip}) on conflict (player_id, ip) do update set last_at = now() where addresses.last_at < now() - interval '10 minutes'`);
}
const still = (list: Record<string, number>, now: number) => Object.keys(list).filter((id) => list[id] > now), ids = (l: string[]) => sql.param(`{${l.join(',')}}`);
const kept = async (now: number) => still((await settled()).banned, now);
/** Drops those whose time is over. Of somebody who is off the air for good they stay no longer than anybody else's. */
export async function tidy(now = Date.now()) {
  const { banned: out, quiet } = await settled(), kept = still(out, now);
  await rows(sql`delete from addresses where last_at < now() - ${DAYS}::int * interval '1 day' and not player_id = any (${ids(kept)}::uuid[]) or erased and not player_id = any (${ids([...kept, ...still(quiet, now)])}::uuid[])`);
}
/** Everything about this player is to go. That ends neither a ban nor a silence: until then the address stays, and tidy() deletes it afterwards. */
export async function forget(player: string, now = Date.now()) {
  const { banned: out, quiet } = await settled(), off = quiet[player] > now;
  if (!off && !(out[player] > now)) return void (await rows(sql`delete from addresses where player_id = ${player}`));
  await rows(sql`update addresses set erased = true, cut_at = case when ${off} and last_at > now() - interval '1 day' then coalesce(cut_at, now()) else cut_at end where player_id = ${player}`); // also where they only went to after they were cut off: they are about to begin anew from there
}

/** How many others with a finished ride came from the address `a.ip`. ids: whom not to count, because it is about them. */
const strangers = (ids: ReturnType<typeof sql.param>) => sql`(select count(*) from addresses o where o.ip = a.ip and not o.player_id = any (${ids}::uuid[]) and exists (select 1 from rides r where r.player_id = o.player_id and r.outcome = 'paid'))`;
/** Whether one of these players was at an address where this one was, unless strangers share it. those: a query for their numbers. */
export const close = async (player: string, those: SQL, on?: Pick<Db, 'execute'>) => (await rows(sql`select 1 from addresses a join addresses b on b.ip = a.ip where b.player_id = ${player} and a.player_id <> b.player_id and a.player_id in (${those}) and ${CROWD}::int > ${strangers(ids([player]))} limit 1`, on)).length > 0;
/** The addresses that let nobody new into the city, because somebody who is kept out was there in the last 30 days, and until when each of them does. */
export async function shut(now = Date.now()): Promise<Map<string, number>> {
  const { banned, parked } = await settled(), list = Object.fromEntries([...new Set([...Object.keys(banned), ...Object.keys(parked)])].map((id) => [id, Math.max(banned[id] || 0, parked[id] || 0)])), out = still(list, now), who = ids(out); // also of whoever has no cab for ten minutes (lib/rams.ts): in another browser they would be back at once
  if (!out.length) return new Map();
  const l = await rows<{ ip: string; id: string; last: number }>(sql`
    select a.ip, a.player_id as id, (extract(epoch from a.last_at) * 1000)::float8 as last from addresses a
    where a.player_id = any (${who}::uuid[]) and a.last_at > now() - ${DAYS}::int * interval '1 day' and ${CROWD}::int > ${strangers(who)}`);
  const until = new Map<string, number>();
  for (const a of l) until.set(a.ip, Math.max(until.get(a.ip) || 0, Math.min(list[a.id], a.last + DAYS * 86400e3)));
  return until;
}
/** Whether they have ever brought a ride to its end, also if all that has gone to another device since (lib/moves.ts). Then they are not new, and an address that is shut does not concern them. */
export const played = async (player: string) => (await rows(sql`select 1 as yes from rides where player_id = ${player} and outcome = 'paid' union all select 1 from moves where from_id = ${player} and used_at is not null limit 1`)).length > 0;

/** Who has come here for the first time after somebody at the same address was taken off the wireless, by a strike or by hand, and until when they only listen: for as long as that lasts, LATER at most. It is often the same person in another browser, or after they have had everything deleted, but it may be anybody in the house, so they have no strike and are told nothing about it.
 * quiet: who is off the air at this moment. It is worked out anew each time and written down nowhere: when somebody may speak again, so may they. Not where strangers share the address (CROWD). A pass changes nothing: the first one whom this was made for had a second code. Whoever has come from another device (lib/moves.ts), or has lost their cookie and still has their progress (lib/saves.ts), is as old as they were. */
export async function newcomers(quiet: Settings['quiet'], now = Date.now()): Promise<Map<string, number>> {
  const off = still(quiet, now), until = new Map<string, number>();
  if (!off.length) return until;
  // all cities ask this every few seconds. So first whoever came to such an address after the cut, which are few, and only of these how long they have been here and with whom they share it
  const l = await rows<{ id: string; by: string; first: number }>(sql`
    with cut as materialized (select player_id, ip, cut_at from addresses where player_id = any (${ids(off)}::uuid[]) and cut_at is not null),
      after as materialized (select b.player_id, b.ip, cut.player_id as by, cut.cut_at from cut join addresses b on b.ip = cut.ip where b.first_at > cut.cut_at),
      few as materialized (select a.ip from (select distinct ip from after) a where ${CROWD}::int > ${strangers(ids(off))})
    select distinct b.player_id as id, b.by, (extract(epoch from f.first) * 1000)::float8 as first
    from after b join few on few.ip = b.ip
    cross join lateral (select least(min(first_at), (select created_at from players where id = b.player_id), (select created_at from saves where player_id = b.player_id)) as first from addresses where player_id = b.player_id) f
    where f.first > b.cut_at`).catch((e) => { if (early(e)) return []; throw e; }); // nobody waits until the main machine has brought the column
  for (const p of l) until.set(p.id, Math.max(until.get(p.id) || 0, Math.min(quiet[p.by], p.first + LATER * 86400e3)));
  return new Map([...until].filter(([, t]) => t > now));
}

export const HOT = 10; // minutes after somebody was cut off in which whoever talks from the same address is pointed out
export type Beside = { player: string; licence: number | null; at: number };
/** Which of these lines of the wireless somebody said within HOT minutes after another player at an address of theirs was cut off, whom, as which taxi, and when. For an admin, who decides: it may be the same person in a browser that they had before, for whom newcomers() does not hold, but as well somebody else in the house. Only while that one is still off the air, not where strangers share the address, and like newcomers() worked out anew each time and written down nowhere. */
export async function beside(lines: string[], quiet: Settings['quiet'], now = Date.now()): Promise<Map<string, Beside>> {
  const off = still(quiet, now);
  if (!off.length || !lines.length) return new Map();
  const l = await rows<Beside & { id: string }>(sql`
    select distinct on (t.id) t.id, a.player_id as player, (extract(epoch from a.cut_at) * 1000)::float8 as at, (select licence from talks where player_id = a.player_id order by at desc limit 1) as licence
    from talks t join addresses b on b.player_id = t.player_id join addresses a on a.ip = b.ip and a.player_id <> b.player_id
    where t.id = any (${ids(lines)}::uuid[]) and a.player_id = any (${ids(off)}::uuid[]) and t.at > a.cut_at and t.at < a.cut_at + ${HOT}::int * interval '1 minute' and ${CROWD}::int > ${strangers(ids(off))}
    order by t.id, a.cut_at desc`).catch((e) => { if (early(e)) return []; throw e; });
  return new Map(l.map(({ id, ...who }) => [id, who]));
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
/** How many people one address stands for: the addresses that are kept, those of one player alone, of two to four, and of more. turned: how often one that is shut has turned somebody away in these days, each try counted. */
export async function sharing() {
  const [r] = await rows<{ addresses: number; one: number; few: number; many: number; turned: number }>(sql`
    select count(*)::int as addresses, (count(*) filter (where n = 1))::int as one, (count(*) filter (where n between 2 and 4))::int as few, (count(*) filter (where n > 4))::int as many,
      (select coalesce(sum(n), 0) from usage where key = 'turned' and day > current_date - ${DAYS}::int)::int as turned
    from (select count(*) as n from addresses group by ip) as l`);
  return r;
}
