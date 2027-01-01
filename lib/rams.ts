// What comes of driving into other players again and again. server/rams.ts sees it, and here it is written down and decided for how long: whoever does it has no cab for ten minutes, the second time within a week for an hour, and from the third on for a day (Christos, 30 December 2026: «it should not let you drive for some time the first time etc.»).
// It is no ban (lib/bans.ts): it ends soon and by itself, no pass is paid back for it, and a pass is no way around it. It holds in every city. An admin sees each one with its crashes on /admin/players/barred, and can take it back.
import { sql } from 'drizzle-orm';
import { early, rows } from './db';
import { both } from './bans';
import { hold, settled } from './settings';

export const STEPS = [{ mins: 10, is: '10 λεπτά' }, { mins: 60, is: '1 ώρα' }, { mins: 24 * 60, is: '1 μέρα' }];
export const SPAN = 7, DAYS = 30; // days for which one counts, and for which it is kept
/** For how many seconds the n-th one is, from 1 on. */
export const secs = (n: number) => STEPS[Math.min(Math.max(n, 1), STEPS.length) - 1].mins * 60;
export type Hit = { at: number; licence: number; why: string; force: number };
export type Kind = 'same' | 'many';
type What = { id: string; licence: number; kind: Kind; hits: Hit[]; mild: boolean };

const COUNTS = sql`counts and at > now() - make_interval(days => ${SPAN})`;
/** Writes it down, and unless it is only being watched takes their cab. Returns which one of theirs it was, or 0. */
export async function park({ id, licence, kind, hits, mild }: What, city: string, now = Date.now()): Promise<number> {
  const [{ n }] = mild ? [{ n: -1 }] : await rows<{ n: number }>(sql`select count(*)::int as n from rammings where player_id = ${id} and ${COUNTS}`), until = mild ? null : now + secs(n + 1) * 1000;
  await rows(sql`insert into rammings (city, player_id, licence, kind, hits, until, counts) values (${city}, ${id}, ${licence}::int, ${kind}, ${JSON.stringify(hits)}::jsonb, ${until && new Date(until).toISOString()}::timestamptz, ${!mild}) returning id`);
  if (until) for (const one of await both(id)) await hold('parked', one, until);
  return n + 1;
}
/** How often each has had it in the last days, of those who have. */
export const times = async () => new Map((await rows<{ id: string; n: number }>(sql`select player_id as id, count(*)::int as n from rammings where ${COUNTS} group by 1`).catch((e) => { if (early(e)) return []; throw e; })).map((r) => [r.id, r.n]));

export type Ramming = { id: string; city: string; player: string; licence: number; at: number; kind: Kind; hits: Hit[]; until: number | null; counts: boolean };
/** The last ones, the newest first, or those of one player. until: null where it was only watched. */
export const rammings = (player?: string, most = 50) => rows<Ramming>(sql`
  select id, city, player_id as player, licence, (extract(epoch from at) * 1000)::float8 as at, kind, hits, (extract(epoch from until) * 1000)::float8 as until, counts
  from rammings ${player ? sql`where player_id = ${player}` : sql``} order by rammings.at desc limit ${most}`).catch((e) => { if (early(e)) return []; throw e; });
/** An admin takes one back: it does not count any more, and if they have no cab because of it they get one again. False: there is none, or it does not count anyway. */
export async function unpark(id: string) {
  const [r] = await rows<{ player: string }>(sql`update rammings set counts = false where id = ${id}::uuid and counts returning player_id as player`);
  if (r) for (const one of await both(r.player)) await hold('parked', one, 0);
  return !!r;
}
export const tidy = () => rows(sql`delete from rammings where at < now() - make_interval(days => ${DAYS}) returning id`);
/** Everything about this player is to go. It does not end what they have now: that stands in the settings, and until it is over this stays as well. */
export async function forget(player: string, now = Date.now()) {
  if (!((await settled()).parked[player] > now)) await rows(sql`delete from rammings where player_id = ${player} returning id`);
}
