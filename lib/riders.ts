// Followers as passengers. A streamer whom an admin has approved opens a list, whoever follows them on Twitch comes to it by a link, and the streamer picks up one of those who wait: whom they like, or by lot.
// Here is who waits, who was picked and who may not come back. What happens once they are in the city, and how the two of them talk, is in server/riders.ts. That somebody follows the streamer is what Twitch says (app/twitch).
import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { players, riders, streamers } from '../db/schema';
import { db, rows } from './db';
import { seal, signed } from './guard';
import { settled } from './settings';

export const MOST = 500; // who can wait for one streamer
const NAMED = 100; // and how many of them the streamer reads by name
export const CALL = 15; // seconds to say that they come, or somebody else is picked
const GRACE = 3; // seconds more until we believe it: their page asks only now and then
export const SEEN = 45; // seconds after which whoever has not asked is no longer there
const WATCHED = 90; // the same for the page of the streamer: then the list is closed
export const PLACES = 5; // they choose between so many
const PASS = 60 * 60e3; // milliseconds that they can come back to the cab with the same pass, if their line is cut
export const KEPT = 365; // days that it is kept who was thrown out

/** The name of a channel on Twitch, from whatever somebody types or pastes, or null. */
export function channel(text: string) {
  const name = text.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.|m\.)?twitch\.tv\//, '').replace(/^@/, '').replace(/[/?#].*$/, '');
  return /^[a-z0-9]\w{2,24}$/.test(name) ? name : null;
}
/** What their name may look like above a head: no marks that change how the text beside it is read, and not too long. */
export const shown = (name: string) => name.replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim().slice(0, 25);

/** Whether any of this is there at all: the switch, and the wireless with its check, because nobody is heard live whom nobody checks. */
export async function running() {
  const s = await settled();
  return s.riders === 'on' && s.radio > 0 && s.moderate;
}

/** A place that they may choose, and how many kilometres away it is as the crow flies. */
export type Choice = { name: string; km: number };
const live = sql`seen_at > now() - make_interval(secs => ${SEEN}::int)`, opened = sql`(s.open_at is not null and s.looked_at > now() - make_interval(secs => ${WATCHED}::int))`;

// ---- for /admin
export type Streamer = { login: string; name: string | null; twitchId: string | null; ready: boolean; open: boolean; waiting: number; rode: number; out: number; addedAt: number };
export const list = () => rows<Streamer>(sql`
  select s.login, s.name, s.twitch_id as "twitchId", s.player_id is not null as ready, ${opened} as open, (extract(epoch from s.added_at) * 1000)::float8 as "addedAt",
    (select count(*)::int from riders r where r.login = s.login and state = 'wait' and not blocked and ${live}) as waiting,
    (select count(*)::int from riders r where r.login = s.login and rode_at > now() - interval '1 day') as rode, (select count(*)::int from riders r where r.login = s.login and blocked) as out
  from streamers s order by s.added_at, s.login`);
/** False: they are there already. */
export const approve = async (login: string) => !!(await (await db()).insert(streamers).values({ login }).onConflictDoNothing().returning({ login: streamers.login })).length;
/** Their list goes with them, and whom they have blocked. */
export const remove = async (login: string) => !!(await (await db()).delete(streamers).where(eq(streamers.login, login)).returning({ login: streamers.login })).length;

// ---- the streamer
/** They have logged in with their own channel: from now on it is this browser that picks up. */
export async function claim(login: string, twitch: { id: string; name: string }, player: string) {
  const d = await db();
  await d.insert(players).values({ id: player }).onConflictDoNothing();
  await rows(sql`update streamers set player_id = null where player_id = ${player} and login <> ${login} returning login`);
  await d.update(streamers).set({ twitchId: twitch.id, name: shown(twitch.name) || login, playerId: player }).where(eq(streamers.login, login));
}
export type Mine = { login: string; name: string; twitchId: string; open: boolean };
/** The channel of this player, if they are one of the streamers and all of it is switched on. */
export async function streams(player: string): Promise<Mine | null> {
  const [s] = await rows<Mine>(sql`select s.login, coalesce(s.name, s.login) as name, s.twitch_id as "twitchId", ${opened} as open from streamers s where s.player_id = ${player} and s.twitch_id is not null`);
  return s && (await running()) ? s : null;
}
/** names: who waits, as [id, name], whoever has not been in the cab first, and then whoever came first. */
export type Look = { open: boolean; waiting: number; names: [string, string][]; picked?: { ride: string; name: string; state: 'called' | 'comes' | 'missed'; secs: number } };
/** What their page shows. It asks again and again, and that keeps the list open. ride: the one they have picked. */
export async function look(login: string, ride?: string): Promise<Look> {
  const [s] = await rows<{ open: boolean }>(sql`update streamers s set looked_at = now() where login = ${login} returning open_at is not null as open`);
  const [{ n }] = await rows<{ n: number }>(sql`select count(*)::int as n from riders where login = ${login} and state = 'wait' and not blocked and ${live}`);
  const [r] = ride ? await rows<{ name: string; state: 'called' | 'comes' | 'missed'; secs: number }>(sql`
    select name, case when state = 'called' and until < now() - make_interval(secs => ${GRACE}::int) then 'missed' else state end as state, greatest(0, ceil(extract(epoch from until - now())))::int as secs from riders where login = ${login} and ride = ${ride}`) : [];
  const names = n ? await rows<{ id: string; name: string }>(sql`select id, name from riders where login = ${login} and state = 'wait' and not blocked and ${live} order by rode_at nulls first, joined_at, id limit ${NAMED}::int`) : [];
  return { open: !!s?.open, waiting: n, names: names.map((r) => [r.id, r.name]), ...(r && ride && { picked: { ride, ...r } }) };
}
export const open = (login: string, yes: boolean) => rows(sql`update streamers set open_at = ${yes ? sql`coalesce(open_at, now())` : sql`null`}, looked_at = now() where login = ${login} returning login`);
/** One of those who wait. who: the one that the streamer wants. Otherwise by lot: first among those who have not been in the cab, and then whoever was there longest ago. Null if nobody waits, or that one no longer does. */
export async function draw(login: string, city: string, places: Choice[], who?: string): Promise<{ ride: string; name: string } | null> {
  const ride = randomUUID();
  await rows(sql`update riders set state = 'missed' where login = ${login} and state = 'called' returning id`); // whoever was asked before is not waited for any longer
  const [r] = await rows<{ name: string }>(sql`
    update riders set state = 'called', ride = ${ride}, until = now() + make_interval(secs => ${CALL}::int), city = ${city}, places = ${JSON.stringify(places)}::jsonb, place = null
    where id = (select id from riders where login = ${login} and state = 'wait' and not blocked and ${live} ${who ? sql`and id = ${who}::uuid` : sql``} order by rode_at nulls first, random() limit 1 for update skip locked) returning name`);
  return r ? { ride, name: r.name } : null;
}

// ---- the follower
export type Refused = 'off' | 'closed' | 'full' | 'kept' | 'thrown';
/** Whether this player, or anybody who came here with the same account of Twitch, is off the wireless or kept out of the game. */
async function kept(player: string, twitchId = '') {
  const { quiet, banned } = await settled(), now = Date.now();
  const all = await rows<{ id: string }>(sql`select distinct player_id as id from riders where player_id is not null and twitch_id in (${twitchId}, (select twitch_id from riders where player_id = ${player} limit 1))`);
  return [player, ...all.map((r) => r.id)].some((id) => quiet[id] > now || banned[id] > now);
}
/** They follow the channel, says Twitch, and have read what the page says. They wait as soon as their page has heard them speak (`again`). */
export async function enter(login: string, twitch: { id: string; name: string }, player: string): Promise<Refused | null> {
  if (!(await running())) return 'off';
  if (await kept(player, twitch.id)) return 'kept';
  const [s] = await rows<{ open: boolean; out: boolean; n: number }>(sql`
    select ${opened} as open, exists (select from riders where login = s.login and twitch_id = ${twitch.id} and blocked) as out,
      (select count(*)::int from riders where login = s.login and state = 'wait' and twitch_id <> ${twitch.id} and ${live}) as n from streamers s where login = ${login}`);
  if (s?.out) return 'thrown';
  if (!s?.open) return 'closed';
  if (s.n >= MOST) return 'full';
  await rows(sql`update riders set player_id = null where player_id = ${player} and login = ${login} and twitch_id <> ${twitch.id} and not blocked returning id`); // somebody else has logged in here
  const name = shown(twitch.name) || 'follower';
  await (await db()).insert(players).values({ id: player }).onConflictDoNothing(); // they may never have played, and what somebody says is only written down and checked if there is such a player (lib/moderate.ts)
  await rows(sql`
    insert into riders (login, twitch_id, name, player_id, state) values (${login}, ${twitch.id}, ${name}, ${player}, 'mic')
    on conflict (login, twitch_id) do update set name = excluded.name, player_id = excluded.player_id, seen_at = now(), joined_at = now(), state = case when riders.state in ('called', 'comes') and riders.until > now() then riders.state else 'mic' end returning id`);
  return null;
}
export type Waiting = { is: 'out'; why?: Refused } | { is: 'mic' | 'wait' | 'missed' | 'rode'; waiting: number; name: string } | { is: 'called'; secs: number; places: Choice[]; name: string } | { is: 'comes'; city: string; pass: string; to: string; name: string };
type Row = { id: string; name: string; state: (typeof riders.$inferSelect)['state']; blocked: boolean; open: boolean; secs: number; old: boolean; late: boolean; ride: string | null; city: string | null; places: Choice[] | null; place: number | null; driver: string | null; waiting: number };
const mine = (login: string, player: string) => rows<Row>(sql`
  select r.id, r.name, r.state, r.blocked, ${opened} as open, greatest(0, ceil(extract(epoch from r.until - now())))::int as secs, r.seen_at < now() - interval '15 seconds' as old, r.until < now() - make_interval(secs => ${GRACE}::int) as late, r.ride, r.city, r.places, r.place, s.player_id as driver,
    (select count(*)::int from riders where login = s.login and state = 'wait' and not blocked and ${live}) as waiting
  from riders r join streamers s on s.login = r.login where r.login = ${login} and r.player_id = ${player} order by r.joined_at desc limit 1`).then((l) => l[0]);
/** What the page of a follower shows. It asks every few seconds, and is only written down now and then: there may be hundreds. heard: this page has tried their microphone. One that was loaded anew has not, and nobody is picked from it until it has. */
export async function waits(login: string, player: string, heard = true): Promise<Waiting> {
  const r = await mine(login, player);
  if (!r) return { is: 'out' };
  if (r.blocked) return { is: 'out', why: 'thrown' };
  if (!(await running())) return { is: 'out', why: 'off' };
  const { quiet, banned } = await settled();
  if (Math.max(quiet[player] || 0, banned[player] || 0) > Date.now()) return { is: 'out', why: 'kept' };
  if (r.old) await rows(sql`update riders set seen_at = now() where id = ${r.id} returning id`);
  if (r.state === 'comes' && r.driver && r.city && r.ride && r.place !== null) return { is: 'comes', city: r.city, name: r.name, to: r.places?.[r.place]?.name ?? '', pass: pass({ ride: r.ride, driver: r.driver, rider: player, name: r.name, place: r.place, until: Date.now() + PASS }) };
  if (r.state === 'called' && !r.late) return { is: 'called', secs: r.secs, places: r.places || [], name: r.name };
  if (!r.open) return { is: 'out', why: 'closed' };
  if (r.state === 'wait' && !heard && (await rows(sql`update riders set state = 'mic' where id = ${r.id} and state = 'wait' returning id`)).length) r.state = 'mic', r.waiting--;
  return { is: r.state === 'wait' || r.state === 'rode' || r.state === 'mic' ? r.state : r.state === 'out' ? 'rode' : 'missed', waiting: r.waiting, name: r.name };
}
/** «Έρχομαι», and where to. False: it was too late. */
export const come = async (login: string, player: string, place: number) => !!(await rows(sql`
  update riders set state = 'comes', place = ${place}::int, rode_at = now(), seen_at = now() where login = ${login} and player_id = ${player} and state = 'called' and not blocked and until > now() - make_interval(secs => ${GRACE}::int) and ${place}::int < jsonb_array_length(places) returning id`)).length;
/** Into the list, once their page has heard them, and once more after a ride or a call that they have missed. */
export const again = (login: string, player: string) => rows(sql`update riders set state = 'wait', seen_at = now() where login = ${login} and player_id = ${player} and not blocked and (state in ('mic', 'missed', 'rode', 'out') or (state = 'called' and until < now() - make_interval(secs => ${GRACE}::int))) returning id`);
/** They do not want to any more. Nothing is left of them, unless they are blocked, or were just put out: then the streamer may still want to. */
export const leave = (login: string, player: string) => rows(sql`delete from riders where login = ${login} and player_id = ${player} and not blocked and state <> 'out' returning id`);

/** What the city lets them in with. place: which of the places they have chosen. */
export type Pass = { ride: string; driver: string; rider: string; name: string; place: number; until: number };
export const pass = (p: Pass) => seal(Buffer.from(JSON.stringify(p)).toString('base64url'), 'rider ');
export function passed(what: unknown, now = Date.now()): Pass | null {
  const said = typeof what === 'string' ? signed(what, 'rider ') : null;
  if (!said) return null;
  const p = JSON.parse(Buffer.from(said, 'base64url').toString()) as Pass;
  return p.until > now ? p : null;
}
/** The city says so: it is over. thrown: the streamer has put them out. They may come back, unless the streamer says otherwise (`ban`). */
export const ended = (ride: string, thrown: boolean) => rows(sql`update riders set state = ${thrown ? 'out' : 'rode'} where ride = ${ride} and state = 'comes' returning id`);
/** The streamer does not want whoever was in this ride any more. */
export const ban = async (login: string, ride: string) => !!(await rows(sql`update riders set blocked = true where login = ${login} and ride = ${ride} returning id`)).length;
export const unban = async (login: string, id: string) => !!(await rows(sql`update riders set blocked = false where login = ${login} and id = ${id} returning id`)).length;
/** Whom they have blocked, as [id, name], the last one first. The name is empty once somebody has had everything deleted. */
export const bans = async (login: string) => (await rows<{ id: string; name: string }>(sql`select id, name from riders where login = ${login} and blocked order by seen_at desc limit ${NAMED}::int`)).map((r): [string, string] => [r.id, r.name]);

// ---- what is kept
/** A player wants everything deleted. Whoever is blocked stays so: of them we keep only the number that Twitch has for them. */
export async function forget(player: string) {
  await rows(sql`delete from riders where player_id = ${player} and not blocked returning id`);
  await rows(sql`update riders set player_id = null, name = '' where player_id = ${player} returning id`);
}
/** Whoever was last here a day ago goes. Not whom a streamer has blocked, nor who is off the wireless or kept out of the game: they would be back with another browser. */
export async function tidy() {
  const { quiet, banned } = await settled(), now = Date.now(), out = [quiet, banned].flatMap((l) => Object.keys(l).filter((id) => l[id] > now && /^[\da-f-]{36}$/.test(id)));
  await rows(sql`delete from riders where seen_at < now() - interval '1 day' and (not blocked or seen_at < now() - ${KEPT}::int * interval '1 day') and not (player_id is not null and player_id = any (${`{${out.join(',')}}`}::uuid[])) returning id`);
}
