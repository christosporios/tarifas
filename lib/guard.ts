// Who is asking, and how much they may still ask for. Every conversation costs money, so nothing here is open to the world.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { type SQL, or, sql } from 'drizzle-orm';
import { usage } from '../db/schema';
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

/** Adds to today's counts. */
export async function count(entries: Record<string, number>) {
  const values = Object.entries(entries).filter(([, n]) => n > 0).map(([k, n]) => ({ day: today as never, key: k, n: Math.round(n) }));
  if (values.length) await (await db()).insert(usage).values(values).onConflictDoUpdate({ target: [usage.day, usage.key], set: { n: sql`${usage.n} + excluded.n` } });
}

// per day: one player, and one address (a family, a café, and on mobile networks a few hundred strangers)
const LIMITS = {
  turn: [150, 900], ear: [250, 1500], speak: [150, 900], judge: [100, 600], ride: [400, 2400],
} as const;
export type Kind = keyof typeof LIMITS;
/** Where the answers of one pass are counted, or those that were bought on top. day: when it was made. free: nobody paid for it. It lets them in just the same, but it may be good for a year, so its conversations are counted by the day. answers: how many it is good for. null: for PAYING. */
export type Pot = { id: string; day: string; free: boolean; answers: number | null };
/** Somebody with a pass, or with several (lib/hours.ts). id, code: of the one that stands for all of them. until: when the last of them is over. fine: until when they have the extras of the finer one, or 0. free: nobody paid for any of them. pots: one for each, in the order in which they are good, and last what was bought on top, which is never over. at: when the books said so. took: where the last thing was counted, for undo(). */
export type Paid = { id: string; code: string | null; until: number; fine?: number; free: boolean; pots: Pot[]; at: number; took?: { day: SQL; key: string } };
/** What a pass is good for that was sold before one bought answers by number, in shares of one player for a day, and every day one that was given. Nobody was meant to get there:
    1500 answers are twelve hours of talking without a break. It is for a program that talks, or a pass that is passed around. */
const PAYER = 10;
export const PAYING = LIMITS.turn[0] * PAYER;
const MORE = 300;
/** How often a pass is good for the other things, with so many answers. They cost less and nobody has bought them by number, so they must not run out while there are answers: hence as many for each as ever, and MORE. Rides are only written down. */
const share = (kind: Kind, answers: number) => (kind === 'turn' ? answers : kind === 'ride' ? LIMITS.ride[0] * PAYER : Math.round((LIMITS[kind][0] / LIMITS.turn[0]) * answers) + MORE);

/** Where they are counted, in that order: under which day, how many there have been and how many there can be. */
async function counts(paid: Paid, kind: Kind) {
  const all = paid.pots.map((p) => ({ key: `${p.free ? 'friend' : 'paid'}:${p.id}:${kind}`, day: p.free ? today : sql`${p.day}::date`, most: share(kind, p.answers ?? PAYING) }));
  const used = new Map((await rows<{ key: string; n: number }>(sql`select key, n from usage where ${or(...all.map((p) => sql`(day = ${p.day} and key = ${p.key})`))}`)).map((u) => [u.key, u.n]));
  return all.map((p) => ({ ...p, n: used.get(p.key) || 0 }));
}
/** Where the next one is counted: in the first of their passes that has some left, or else the last. */
async function purse(paid: Paid, kind: Kind) {
  const all = await counts(paid, kind);
  return all.find((p) => p.n < p.most) || all.at(-1)!;
}
/** How many answers somebody has left, in all that they have. */
export const left = async (paid: Paid) => (await counts(paid, 'turn')).reduce((sum, p) => sum + Math.max(0, p.most - p.n), 0);
/** Whoever has it has heard nothing for the last one: it does not count. */
export async function undo({ took }: Paid) {
  if (took) await rows(sql`update usage set n = n - 1 where day = ${took.day} and key = ${took.key} and n > 0 returning n`);
}

/** Counts one more. 'you': this player has had enough. 'off': passengers only talk to those with a pass or keys of their own. What is refused is not counted. A ride is written down for anybody.
    own: with keys of their own they may go on for ten times as long. paid: their pass, which has a share of its own. */
export async function limited(kind: Kind, player: string, headers: Headers, { own = false, paid = null }: { own?: boolean; paid?: Paid | null }): Promise<'you' | 'off' | null> {
  if (!own && !paid && kind !== 'ride') return 'off';
  const [one, address] = LIMITS[kind].map((n) => (own ? n * 10 : paid ? n * PAYER : n)), what = own ? `own-${kind}` : paid ? `paid-${kind}` : kind;
  const each = paid && !own ? 2e9 : one; // their passes have limits of their own: whoever has used one up and pays again goes on at once
  let pot = `all:${what}`, most = 2e9, when = today; // these are only counted
  if (paid && !own) ({ key: pot, day: when, most } = await purse(paid, kind)); // for as long as it is good, also past midnight
  const add = (k: string, max: number, after = sql`true`, day = today) => sql`insert into usage (day, key, n) select ${day}, ${k}, 1 where ${after} on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${max}::int returning 1`;
  const [r] = await rows<{ you: number; pot: number }>(sql`
    with a as (${add(`player:${player}:${what}`, each)}), b as (${add(`ip:${where(headers)}:${what}`, address, sql`exists (select from a)`)}), c as (${add(pot, most, sql`exists (select from b)`, when)})
    select (select count(*) from b)::int as you, (select count(*) from c)::int as pot`);
  if (!r.you) return 'you';
  if (paid) paid.took = { day: when, key: pot };
  if (r.pot) return null;
  if (paid && !own && (await purse(paid, kind)).key !== pot) return limited(kind, player, headers, { paid }); // somebody took the last one of that pass in the same moment, and there is another
  return 'you';
}
/** An account of ours has nothing left. Nobody asks it again for a while, and then somebody finds out whether it has been filled (lib/dry.ts). For that while nobody is answered, so whoever has a pass gets as much on top of it. */
export const REST = 10; // minutes
let dryAt = 0;
export const dry = () => Date.now() - dryAt < REST * 60e3;
/** Which of them had nothing left the last time, and in which minute since 1970 that was. */
export const emptied = async (t?: Tx) => (await rows<{ account: 'claude' | 'voice'; n: number }>(sql`select substr(key, 5) as account, n from usage where day >= ${today} - 1 and key like 'dry:%' order by n desc limit 1`, t))[0];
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
/** Why somebody cannot talk now, if that is so, without counting: they have used up their pass, an account of ours is empty, or they have no pass. has: how many answers they have left, for whoever has asked already. */
export async function closed(paid: Paid | null, has?: number): Promise<'you' | 'dry' | 'off' | null> {
  if (paid && !(has ?? (await left(paid)))) return 'you';
  const [{ since }] = await rows<{ since: number | null }>(sql`select max(n) as since from usage where day >= ${today} - 1 and key like 'dry:%'`);
  return Date.now() / 60e3 - (since || 0) < REST ? 'dry' : paid ? null : 'off';
}
/** Too much from one address in a day to be people: shifts, new players on their way to the city, letters of notes, visits to the till, tills opened there, codes that do not exist, stories that we pass on to be written down, and programs that want to be let into /admin or register for it (lib/connect.ts). */
const CROWD = { start: 3000, join: 3000, log: 8e6, keys: 60, pay: 3000, till: 150, code: 150, hear: 3000, connect: 200, register: 30 };
export async function crowded(headers: Headers, what: keyof typeof CROWD = 'start', n = 1) {
  const [r] = await rows<{ n: number }>(sql`insert into usage (day, key, n) values (${today}, ${`ip:${where(headers)}:${what}`}, ${n}) on conflict (day, key) do update set n = usage.n + excluded.n returning n`);
  return r.n > CROWD[what];
}
/** Drops what was only counted for the limits. */
export const sweep = () => rows(sql`delete from usage where day < ${today} - 2 and (key like 'player:%' or key like 'ip:%' or key like 'login:%')`).then(() => {}, () => {});
