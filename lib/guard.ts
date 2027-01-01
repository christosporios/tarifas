// Who is asking, and how much they may still ask for. Every conversation costs money, so nothing here is open to the world.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { or, sql } from 'drizzle-orm';
import { usage } from '../db/schema';
import { answers } from '../src/game/lasts.js';
import { db, rows } from './db';
import { type Tx, alone, longer } from './hours';
import { secret } from './keys';

export const today = sql`(now() at time zone 'Europe/Athens')::date`;

/** Whether two texts are the same, in a time that does not say how much of them is. */
export function same(one: string, other: string) {
  const a = Buffer.from(one), b = Buffer.from(other);
  return a.length === b.length && timingSafeEqual(a, b);
}
export const sign = (what: string) => createHmac('sha256', secret()).update(what).digest('base64url');
/** «value.signature», if we signed it ourselves. */
export function signed(cookie: string | undefined, purpose: string) {
  if (!cookie || !secret()) return null;
  const i = cookie.lastIndexOf('.'), value = cookie.slice(0, i);
  return i > 0 && same(cookie.slice(i + 1), sign(purpose + value)) ? value : null;
}
export const seal = (value: string, purpose: string) => `${value}.${sign(purpose + value)}`;

export const PLAYER = 'tarifas';
export const cookie = { httpOnly: true, secure: !!process.env.VERCEL || !!process.env.SITE_URL?.startsWith('https:'), sameSite: 'lax', path: '/' } as const;

/** Only our own pages may ask. Browsers send one of these two headers and scripts cannot change them. */
export function ours(req: Request) {
  const site = req.headers.get('sec-fetch-site'), origin = req.headers.get('origin');
  if (site) return site === 'same-origin';
  return !!origin && URL.canParse(origin) && new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'));
}
/** Whoever has one of the long addresses has all those that begin like it, more than anybody could count: so the first half is the address. */
export function home(ip: string) {
  if (!ip.includes(':') || ip.includes('.')) return ip.replace(/^.*:/, '');
  const [a, b] = ip.split('::').map((s) => (s ? s.split(':') : [])), all = b ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return all.slice(0, 4).map((n) => parseInt(n, 16).toString(16)).join(':');
}
/** An address nobody can read back: it changes every day and is dropped after two. */
export function where(headers: Headers) {
  const ip = (headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  return sign('ip' + new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' }) + home(ip)).slice(0, 16);
}

const HOURLY = /^(open$|friends:|mates:)/;
/** Adds to today's counts. What nothing else in the database has the time of is counted by the hour as well, as hour:19:open, for the last 24 hours in /admin (lib/period.ts). */
export async function count(entries: Record<string, number>) {
  const some = Object.entries(entries).filter(([, n]) => n > 0).map(([key, n]) => ({ day: today as never, key, n: Math.round(n) }));
  const values = [...some, ...some.filter((v) => HOURLY.test(v.key)).map((v) => ({ ...v, key: sql`'hour:' || to_char(now() at time zone 'Europe/Athens', 'HH24:') || ${v.key}::text` as never }))];
  if (values.length) await (await db()).insert(usage).values(values).onConflictDoUpdate({ target: [usage.day, usage.key], set: { n: sql`${usage.n} + excluded.n` } });
}

/** Counts one more. How many there are now. */
export async function tally(name: string) {
  const [r] = await rows<{ n: number }>(sql`insert into usage (day, key, n) values (${today}, ${name}, 1) on conflict (day, key) do update set n = usage.n + 1 returning n`);
  return r.n;
}
/** The same, and whether that is too many. */
export const enough = async (name: string, most: number) => (await tally(name)) > most;

// per day: one player, and one address (a family, a café, and on mobile networks a few hundred strangers)
const LIMITS = {
  turn: [150, 900], ear: [250, 1500], speak: [150, 900], judge: [100, 600], ride: [400, 2400],
} as const;
export type Kind = keyof typeof LIMITS;
/** The same for somebody new, whom their first passenger answers without a pass (lib/taste.ts). More passes for the microphone than answers: some of what is said nobody understands. Nothing else is read out for them live. */
export const TASTE = { turn: [6, 300], ear: [14, 700], judge: [6, 300] } as const;
/** And from the passenger who says how things are done (lib/tutorial.ts): they ask to be asked, so there is a little more of it, in a count of its own. */
export const HOSTED = { turn: [8, 400], ear: [18, 900], judge: [8, 400] } as const;
const POTS = { taste: TASTE, tutorial: HOSTED, trying: HOSTED }; // trying: the same for the owner, who only looks (lib/trying.ts)
/** Which of the two somebody new has. */
export type Free = keyof typeof POTS;
const tasted = (kind: Kind, as: Free) => (kind in POTS[as] ? POTS[as][kind as keyof typeof TASTE] : null);
/** Where the answers of one pass are counted. day: when it was made. hours: how long one that was paid for lasts, which says how many answers it has. free: nobody paid for it. It lets them in just the same, but it may be good for a year, so its conversations are counted by the day. once: but not those of one that friends have brought (lib/friends.ts): it is for a day or a few, and what it costs is known. */
export type Pot = { id: string; day: string; free: boolean; hours?: number; once?: true };
/** Somebody with a pass, or with several (lib/hours.ts). id, code: of the one that stands for all of them. until: when the last of them is over. fine: until when they have the extras of the finer one, or 0. free: nobody paid for any of them. pots: one for each, in the order in which they are good. at: when the books said so.
    rider: all they have is what a passenger has left them. waits: and its hours begin with their first word (lib/hours.ts).
    talk: until when passengers answer, if that is not for all of it: 0 with nothing but codes that only lead past the queue. Those have no pot. */
export type Paid = { id: string; code: string | null; until: number; talk?: number; fine?: number; free: boolean; rider?: true; waits?: true; pots: Pot[]; at: number };
/** What a pass is good for, in shares of one player for a day: one that was paid for 20 altogether, or more if it is a long one (answers() in src/game/lasts.js), a free one 10 every day, and one that friends have brought 10 altogether. Whoever has one can always play, so nobody is meant to get there:
    3000 answers are a whole day of talking without a break. It is for a program that talks, or a pass that is passed around. What is counted is what they had, so a change here is for the passes that were sold before it as well. */
const share = (kind: Kind, free: boolean, hours = 0) => (free ? LIMITS[kind][0] * 10 : Math.round((LIMITS[kind][0] * answers(hours)) / LIMITS.turn[0]));
/** How many answers there are for a short one that was paid for, and in a day for one that was given. */
export const PAYING = share('turn', false), GIVEN = share('turn', true);

/** The same pass, if passengers answer for it. Whoever only gets past the queue talks as somebody without one. */
export const heard = (paid: Paid | null) => (paid?.pots.length ? paid : null);

/** Where the next answer is counted, under which day, and how many there may be: in the first of their passes that has some left, or else the last. */
async function purse(paid: Paid, kind: Kind) {
  const all = paid.pots.map((p) => ({ key: `${p.free ? 'friend' : 'paid'}:${p.id}:${kind}`, day: p.free && !p.once ? today : sql`${p.day}::date`, most: share(kind, p.free, p.hours) }));
  if (all.length < 2) return all[0];
  const full = await rows<{ key: string }>(sql`select key from usage where ${or(...all.map((p) => sql`(day = ${p.day} and key = ${p.key} and n >= ${p.most}::int)`))}`);
  return all.find((p) => !full.some((f) => f.key === p.key)) || all.at(-1)!;
}

/** Counts one more. 'you': this player has had enough. 'off': passengers only talk to those with a pass or keys of their own. What is refused is not counted. A ride is written down for anybody.
    own: with keys of their own they may go on for ten times as long. paid: their pass, which has a share of its own. taste: without either of them, how many answers there are in a day for all who are new. as: from which of their passengers. */
export async function limited(kind: Kind, player: string, headers: Headers, { own = false, paid = null, taste = 0, as = 'taste' }: { own?: boolean; paid?: Paid | null; taste?: number; as?: Free }): Promise<'you' | 'off' | null> {
  paid = heard(paid);
  const some = !own && !paid && taste ? tasted(kind, as) : null;
  if (!own && !paid && !some && kind !== 'ride') return 'off';
  const [one, address] = some || LIMITS[kind].map((n) => (own || paid ? n * 10 : n)), what = own ? `own-${kind}` : paid ? `paid-${kind}` : some ? `${as}-${kind}` : kind;
  const each = paid && !own ? 2e9 : one; // their passes have limits of their own: whoever has used one up and pays again goes on at once
  let pot = `all:${what}`, most = some && kind === 'turn' ? taste : 2e9, when = today; // the others are only counted
  if (paid && !own) ({ key: pot, day: when, most } = await purse(paid, kind)); // for as long as it is good, also past midnight
  const add = (k: string, max: number, after = sql`true`, day = today) => sql`insert into usage (day, key, n) select ${day}, ${k}, 1 where ${after} on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${max}::int returning 1`;
  const [r] = await rows<{ you: number; pot: number }>(sql`
    with a as (${add(`player:${player}:${what}`, each)}), b as (${add(`ip:${where(headers)}:${what}`, address, sql`exists (select from a)`)}), c as (${add(pot, most, sql`exists (select from b)`, when)})
    select (select count(*) from b)::int as you, (select count(*) from c)::int as pot`);
  if (!r.you) return 'you';
  if (r.pot) return null;
  if (paid && !own && (await purse(paid, kind)).key !== pot) return limited(kind, player, headers, { paid }); // somebody took the last one of that pass in the same moment, and there is another
  return 'you';
}
/** An account of ours has nothing left. Nobody asks it again for a while, and then somebody finds out whether it has been filled (lib/dry.ts). For that while nobody is answered, so whoever has a pass gets as much on top of it. */
export const REST = 10; // minutes
let dryAt = 0;
export const dry = () => Date.now() - dryAt < REST * 60e3;
/** Their lines of today and yesterday, by name: asked for by how they begin, all that was counted in those days was read, some fifty thousand lines, and that before every answer. */
const ran = sql`day in (${today}, ${today} - 1) and key in ('dry:claude', 'dry:voice')`;
/** Which of them had nothing left the last time, and in which minute since 1970 that was. */
export const emptied = async (t?: Tx) => (await rows<{ account: 'claude' | 'voice'; n: number }>(sql`select substr(key, 5) as account, n from usage where ${ran} order by n desc limit 1`, t))[0];
let told = 0;
/** Once a minute, for the city, which tells those who drive (server/index.ts). True, once: the pause is over, for everybody who knew of it. */
export async function reopened(now = Date.now()) {
  const n = (await emptied())?.n || 0, ago = now / 60e3 - n;
  if (n === told || ago < REST + 1) return false; // it was written down in whole minutes
  told = n;
  return ago < 2 * REST; // what was long ago every page knows by now
}
export async function ranDry(account: 'claude' | 'voice', now = Date.now()) {
  dryAt = now;
  const minute = Math.floor(now / 60e3);
  await alone(async (t, at) => {
    const last = await emptied(t);
    await rows(sql`insert into usage (day, key, n) values (${today}, ${'dry:' + account}, ${minute}) on conflict (day, key) do update set n = greatest(usage.n, excluded.n) returning n`, t);
    const more = Math.min(REST, minute - (last?.n || 0)); // several find out at once, and what they had back already they do not get twice
    if (more > 0) await longer(t, more, at);
  });
}
/** Why somebody cannot talk now, if that is so, without counting: they have used up their pass, an account of ours is empty, or they have no pass. */
export async function closed(paid: Paid | null): Promise<'you' | 'dry' | 'off' | null> {
  paid = heard(paid);
  const pot = paid && (await purse(paid, 'turn'));
  const [r] = await rows<{ pass: number | null; dry: number | null }>(sql`
    select (select n from usage where day = ${pot ? pot.day : sql`null`} and key = ${pot && pot.key}) as pass, (select max(n) from usage where ${ran}) as dry`);
  if (pot) return (r.pass || 0) >= pot.most ? 'you' : empty(r.dry);
  return empty(r.dry) || 'off';
}
const empty = (since: number | null) => (Date.now() / 60e3 - (since || 0) < REST ? 'dry' : null);
/** Too much from one address in a day to be people: shifts, new players on their way to the city, letters of notes, visits to the till, tills opened there, codes that do not exist, stories that we pass on to be written down, copies of all that we have about somebody, programs that want to be let into /admin or register for it (lib/connect.ts), likes, looks at «Η καριέρα σας», requests to be friends, and codes sent to another email address. */
const CROWD = { start: 3000, join: 3000, log: 8e6, keys: 60, pay: 3000, till: 150, code: 150, hear: 3000, connect: 200, register: 30, copy: 60, like: 3000, career: 3000, mates: 600, letter: 10, door: 100 };
export async function crowded(headers: Headers, what: keyof typeof CROWD = 'start', n = 1) {
  const [r] = await rows<{ n: number }>(sql`insert into usage (day, key, n) values (${today}, ${`ip:${where(headers)}:${what}`}, ${n}) on conflict (day, key) do update set n = usage.n + excluded.n returning n`);
  return r.n > CROWD[what];
}
/** One more try of a player at `what`, up to `most` in a day. False: they have had them all. */
export const again = async (player: string, what: string, most: number) => !!(await rows(sql`insert into usage (day, key, n) values (${today}, ${`player:${player}:${what}`}, 1) on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${most}::int returning 1`)).length;
/** Drops what was only counted for the limits. */
export const sweep = () => rows(sql`delete from usage where day < ${today} - 2 and (key like 'player:%' or key like 'ip:%' or key like 'login:%' or key like 'hour:%')`).then(() => {}, () => {});
