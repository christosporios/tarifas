// What we have about a player: how long it stays, and all of it for themselves. What /aporrito says comes from here.
import { and, asc, eq, getTableColumns, inArray, isNotNull, or, sql } from 'drizzle-orm';
import { addresses, answers, deeds, hearings, invited, invites, likes, logs, meetings, moves, openings, passes, players, riders, rides, saves, sessions, shares, stories, talks, trials } from '../db/schema';
import { db, rows } from './db';
import { KEEP } from './webs';
import { own } from './mates';
import { tidy as tidyRiders } from './riders';
import { tidyLeft } from './left';
import { former } from './moves';
import { rammings } from './rams';

/** Days: for the notes on how the game went for them (lib/log.ts), for everything else after they were last here, and for what they had before a new game (lib/saves.ts). */
export const NOTES = 90, GONE = 365, BACK = 14;
/** And the notebook of the storyteller, after their last ride (lib/story.ts). */
export const STORY = 30;
const EVERY = 3600e3;
let last = 0;
/** Drops what is older than that. Payments stay on the books. */
export async function prune(now = Date.now()) {
  if (now - last < EVERY) return;
  last = now;
  const before = (days: number) => sql`now() - ${days}::int * interval '1 day'`;
  await rows(sql`delete from logs where created_at < ${before(NOTES)}`);
  await rows(sql`delete from events where at < ${before(NOTES)}`);
  await rows(sql`update sessions set system = null where started_at < ${before(NOTES)} and system is not null`); // /aporrito says that it goes with the notes
  await rows(sql`update saves set before = null, before_at = null where before_at < ${before(BACK)}`);
  await rows(sql`delete from webs where at < ${before(KEEP)}`);
  await rows(sql`delete from changes where at < ${before(GONE)}`);
  await rows(sql`delete from stories where at < ${before(STORY)}`);
  await rows(sql`delete from moves where created_at < ${before(GONE)} or (used_at is null and until < ${before(1)})`);
  await tidyLeft();
  await tidyRiders();
  await rows(sql`delete from players where seen_at < ${before(GONE)}`); // their shifts, rides, words and what they have go with them
  await rows(sql`delete from invites v where created_at < ${before(GONE)} and not exists (select 1 from players where id = v.player_id)`);
  await rows(sql`delete from trials t where at < ${before(GONE)} and not exists (select 1 from players where id = t.player_id)`);
  await rows(sql`delete from invited i where at < ${before(GONE)} and counted_at is null and not exists (select 1 from players where id = i.player_id)`);
}

/** Everything about one player, also under the numbers that they gave up when something came here from another device. Without the code of a pass and the key of the page with their friends, so that nobody gives them away with the file: they stand in the menu and on that page. Of the wireless it says which lines were recorded; the sound we send to whoever writes to us, as /aporrito says. */
export async function copy(player: string) {
  const d = await db(), all = [player, ...(await former(player))], { kind, cents, back, hours, createdAt, until, refundedAt } = passes, { carried, ...words } = getTableColumns(talks); // carried: with the id of a pass one could take it
  const visits = d.select({ visit: sql<string>`${sessions.visit}` }).from(sessions).where(and(inArray(sessions.playerId, all), isNotNull(sessions.visit)));
  const [who, shifts, trips, said, receipts, heard, opened, sponsored, wireless, liked, ips, paid, link, friend, notes, has, moved, drawn, met, rams, story, deed, waited] = await Promise.all([
    d.select().from(players).where(eq(players.id, player)),
    d.select().from(sessions).where(inArray(sessions.playerId, all)).orderBy(asc(sessions.startedAt)),
    d.select().from(rides).where(inArray(rides.playerId, all)).orderBy(asc(rides.startedAt)),
    d.select().from(answers).where(inArray(answers.playerId, all)).orderBy(asc(answers.createdAt)),
    d.select(getTableColumns(shares)).from(shares).innerJoin(rides, eq(rides.id, shares.rideId)).where(inArray(rides.playerId, all)),
    d.select().from(hearings).where(inArray(hearings.playerId, all)),
    d.select().from(openings).where(inArray(openings.playerId, all)),
    d.select({ at: meetings.at, passenger: meetings.guest, city: meetings.city, done: meetings.done, opened: meetings.opened }).from(meetings).where(inArray(meetings.playerId, all)).orderBy(asc(meetings.at)),
    d.select({ ...words, recorded: sql<boolean>`exists (select 1 from tapes where tapes.talk_id = talks.id)` }).from(talks).where(inArray(talks.playerId, all)).orderBy(asc(talks.at)),
    d.select({ news: likes.updateId, at: likes.at }).from(likes).where(inArray(likes.playerId, all)).orderBy(asc(likes.at)),
    d.select().from(addresses).where(inArray(addresses.playerId, all)),
    d.select({ kind, cents, back, hours, createdAt, until, refundedAt }).from(passes).where(eq(passes.playerId, player)),
    d.select({ code: invites.code, device: invites.device, createdAt: invites.createdAt, opened: invites.opened }).from(invites).where(eq(invites.playerId, player)),
    d.select().from(invited).where(eq(invited.playerId, player)),
    d.select({ visit: logs.visit, at: logs.createdAt, items: logs.items }).from(logs).where(inArray(logs.visit, visits)).orderBy(asc(logs.createdAt)),
    d.select({ savedAt: saves.savedAt, items: saves.items, streets: saves.streets, before: saves.before }).from(saves).where(eq(saves.playerId, player)),
    d.select({ at: moves.usedAt }).from(moves).where(and(isNotNull(moves.usedAt), or(eq(moves.from, player), eq(moves.to, player)))).orderBy(asc(moves.usedAt)),
    d.select({ name: trials.name, half: trials.arm, at: trials.at }).from(trials).where(inArray(trials.playerId, all)),
    own(player), rammings(player, 1000),
    d.select({ notebook: stories.notebook, passengersMayMention: stories.beats, lastRide: stories.at }).from(stories).where(inArray(stories.playerId, all)),
    d.select({ plate: deeds.plate, onTheDoors: deeds.text, city: deeds.city, boughtAt: deeds.at }).from(deeds).where(eq(deeds.playerId, player)),
    d.select({ streamer: riders.login, twitch: riders.twitchId, name: riders.name, joinedAt: riders.joinedAt, seenAt: riders.seenAt, rodeAt: riders.rodeAt, thrownOut: riders.blocked }).from(riders).where(inArray(riders.playerId, all)),
  ]);
  return { player: who[0] ?? null, progress: has[0] ?? null, ownTaxi: deed[0] ?? null, moved: moved.map((m) => m.at), shifts, rides: trips, answers: said, receipts, adverts: { heard, opened, passengers: sponsored }, wireless, liked, addresses: ips, passes: paid, friends: { link: link[0] ?? null, cameBy: friend[0] ?? null, inTheGame: met }, story: story[0] ?? null, trials: drawn, crashes: rams, streamers: waited, notes };
}
