// Somebody says that a player is theirs whose browser is gone. What they say is held against what we have before there is a code for it (lib/moves.ts), and who made which code for whom is written down.
// Their taxi, their city and what they earned today others see as well: on the street, in the leaderboard, on the wireless, in a stream. So that proves nothing, and something has to fit that only they know, and their address too or much more of it.
import { sql } from 'drizzle-orm';
import { changes } from '../db/schema';
import { GIVES } from '../src/game/bought.js';
import { close } from './bans';
import { type Id, everywhere } from './city';
import { db, rows } from './db';
import { handed } from './left';
import { HANDED, ask, holds } from './moves';
import { things } from './saves';
import { settled } from './settings';

/** What they said, in their own words made into numbers. Whatever they do not know stays out. Days as 2026-12-31, by the calendar of Athens. */
export type Claim = { old: string; mine: string; city: Id; last: string; first?: string; rides?: number; euros?: number; things?: string[] };
export const TRIES = 3, WEEK = 7; // claims on one player, or from one browser, in so many days
export const ONCE = 30; // days until the same progress, or the same person, can have another code from us that is used
export const AWAY = 48; // hours that the old one has not been seen for, where the address says nothing: whoever still plays there would have come back
const WHAT = 'progress code';
export const FAR = 3; // things only they know that have to fit where the address says nothing. Otherwise one
export const KNOWS = { rides: 'οι κούρσες', euros: 'τα λεφτά', first: 'η πρώτη μέρα', things: 'όσα έχει στο ταξί' } as const;
type Fact = keyof typeof KNOWS;
export type Given = { at: number; old: string; mine: string; by: string; ok: boolean; home: boolean; fits: Fact[]; used: boolean };
export type Claimed = { ok?: string; error?: string; code?: string; fits?: Fact[]; home?: boolean };

const days = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86400e3, near = (said: number, is: number, least: number) => Math.abs(said - is) <= Math.max(least, is / 5);
/** This number and all that it came from, or that went for it. */
const line = (player: string) => sql`(with recursive l (id) as (select ${player}::uuid union select u.id from moves m join l on m.to_id = l.id cross join lateral (values (m.from_id), (m.gone_id)) u (id) where u.id is not null) select id from l)`;
const used = sql`select m.from_id, m.gone_id, m.to_id from changes c join moves m on m.id = (c."to"->>'move')::uuid where c.what = ${WHAT} and m.used_at > now() - ${ONCE}::int * interval '1 day'`;

/** Makes the code if what they say fits, for the browser `mine` and no other. by: the admin. Every claim is written down, also one that does not fit. */
export async function claim({ old, mine, city, last, first, rides, euros, things: named = [] }: Claim, by: string): Promise<Claimed> {
  if (old === mine) return { error: 'Είναι ο ίδιος παίκτης. Χρειάζεται και ο καινούργιος, από τον browser που έχει τώρα.' };
  const [[was], [is], has, cab, { banned, quiet }, towns] = await Promise.all([
    rows<{ first: string; last: string; seen: number; cities: string[] }>(sql`
      select to_char(min(s.started_at) at time zone 'Europe/Athens', 'YYYY-MM-DD') as first, to_char(max(coalesce(s.drove_at, s.seen_at)) at time zone 'Europe/Athens', 'YYYY-MM-DD') as last, (extract(epoch from greatest(max(s.seen_at), max(p.seen_at))) * 1000)::float8 as seen, array_agg(distinct s.city) as cities
      from sessions s join players p on p.id = s.player_id where s.player_id = ${old} having count(*) > 0`),
    rows<{ began: number }>(sql`select (extract(epoch from created_at) * 1000)::float8 as began from players where id = ${mine}`),
    holds(old), things(old), settled(), everywhere(),
  ]);
  const now = Date.now();
  if (!was || !has) return { error: 'Δεν έχουμε πρόοδο αυτού του παίκτη, ή έχει πάει ήδη σε άλλη συσκευή.' };
  if (!is) return { error: 'Δεν βρέθηκε ο καινούργιος παίκτης. Ας ξεκινήσει πρώτα μια βάρδια στον browser που έχει τώρα.' };
  if (towns.some(({ now: n }) => n.drivers.some((d) => d.id === old))) return { error: 'Οδηγεί τώρα, άρα ο browser του υπάρχει. Ας βγάλει κωδικό εκεί, στο «Συνέχεια σε άλλη συσκευή».' };
  const list = (ids: string[]) => sql`select unnest(${sql.param(`{${ids.join(',')}}`)}::uuid[])`;
  const shutOut = Object.keys(banned).filter((id) => banned[id] > now), silent = Object.keys(quiet).filter((id) => id !== old && id !== mine && quiet[id] > Math.max(now, quiet[old] || 0, quiet[mine] || 0));
  if (shutOut.includes(old) || shutOut.includes(mine) || (await close(mine, list(shutOut)))) return { error: 'Αυτός, ή κάποιος από τη διεύθυνσή του, έχει αποκλειστεί από την πόλη. Ως τότε δεν βγαίνει κωδικός.' };
  if (await close(mine, list(silent))) return { error: 'Σε κάποιον από τη διεύθυνσή του έχει κοπεί ο ασύρματος. Ως τότε δεν βγαίνει κωδικός, για να μην τον αποφύγει έτσι.' };
  const [[{ n }], [again]] = await Promise.all([
    rows<{ n: number }>(sql`select greatest(count(*) filter (where "to"->>'old' = ${old}), count(*) filter (where "to"->>'mine' = ${mine}))::int as n from changes where what = ${WHAT} and at > now() - ${WEEK}::int * interval '1 day'`),
    rows(sql`select 1 from (${used}) u where u.from_id in ${line(old)} or u.to_id in ${line(old)} or u.gone_id in ${line(mine)} or u.to_id in ${line(mine)} limit 1`),
  ]);
  if (n >= TRIES) return { error: `Έγιναν ήδη ${TRIES} αιτήσεις μέσα σε ${WEEK} μέρες γι’ αυτόν τον παίκτη ή από αυτόν τον browser.` };
  if (again || (await close(mine, sql`select u.to_id from (${used}) u`))) return { error: `Έχει πάρει ήδη πρόοδο με κωδικό από εμάς μέσα στις τελευταίες ${ONCE} μέρες.` };

  const home = is.began > was.seen && ((await handed(mine)).some((h) => h.from === old) || (await close(mine, sql`select ${old}::uuid`))); // somebody who has lost a browser begins in the next one afterwards
  const fits = ([
    ['rides', rides !== undefined && near(rides, has.done, 3)], ['euros', euros !== undefined && near(euros, has.money, 20)],
    ['first', first !== undefined && days(was.first, was.last) > 2 && days(first, was.first) <= 1], // or it is the same as the last one
    ['things', new Set(named).size > 1 && named.every((t) => GIVES.includes(t) && cab?.includes(t))],
  ] as [Fact, boolean][]).filter(([, yes]) => yes).map(([f]) => f);
  const note = (ok: boolean, move?: string) => db().then((d) => d.insert(changes).values({ what: WHAT, city: null, from: null, to: { old, mine, by, ok, home, fits, ...(move && { move }) } }));
  const seen = { fits, home };
  if (!was.cities.includes(city) || days(last, was.last) > 1) return await note(false), { ...seen, error: 'Η πόλη ή η τελευταία βάρδια δεν ταιριάζει. Δεν βγήκε κωδικός.' };
  if (fits.length < (home ? 1 : FAR)) return await note(false), { ...seen, error: home ? 'Δεν ταιριάζει τίποτα από όσα ξέρει μόνο ο ίδιος. Δεν βγήκε κωδικός.' : `Η διεύθυνση δεν δείχνει ότι είναι ο ίδιος, και ταιριάζουν μόνο ${fits.length} από όσα ξέρει μόνο εκείνος. Χρειάζονται ${FAR}.` };
  if (!home && was.seen > now - AWAY * 3600e3) return { ...seen, error: `Η διεύθυνση δεν δείχνει ότι είναι ο ίδιος, και ο παλιός παίκτης μπήκε πριν από λιγότερο από ${AWAY} ώρες. Ξαναδοκιμάστε όταν περάσουν.` };
  const a = await ask(old, { life: HANDED, only: mine });
  if (a.is !== 'ok') return { ...seen, error: a.is === 'wait' ? 'Η πρόοδός του άλλαξε συσκευή πολλές φορές σήμερα. Δοκιμάστε αύριο.' : 'Δεν έχουμε πρόοδο αυτού του παίκτη, ή έχει αποκλειστεί από την πόλη.' };
  await note(true, a.move);
  return { ...seen, ok: `Ισχύει ως ${new Date(now + a.left).toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })}, για μία φορά και μόνο στον browser που έχει τώρα. Τον γράφει στην αρχική σελίδα, στο «Έχω κωδικό».`, code: a.code };
}
/** The codes that were made or refused, the newest first: all of them, or those about one player. */
export const claims = (player?: string, most = 100) => rows<Given>(sql`
  select (extract(epoch from c.at) * 1000)::float8 as at, c."to"->>'old' as old, c."to"->>'mine' as mine, c."to"->>'by' as by, (c."to"->>'ok')::bool as ok, (c."to"->>'home')::bool as home, c."to"->'fits' as fits, m.used_at is not null as used
  from changes c left join moves m on m.id = (c."to"->>'move')::uuid where c.what = ${WHAT} ${player ? sql`and (c."to"->>'old' = ${player} or c."to"->>'mine' = ${player} or m.to_id = ${player})` : sql``} order by c.id desc limit ${most}`);
/** Everything about this player is to go: that there was a code stays, and no longer for whom. */
export const forgetClaims = (player: string) => rows(sql`update changes set "to" = "to" || jsonb_build_object(case when "to"->>'old' = ${player} then 'old' else 'mine' end, gen_random_uuid()) where what = ${WHAT} and ${player} in ("to"->>'old', "to"->>'mine')`);
