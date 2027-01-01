// The way into /admin, and who somebody is in there: a signed cookie for two weeks, for a link that came by email (lib/accounts.ts). The one password, ADMIN_PASSWORD, lets in only the first who comes: see opens().
// An admin may do everything. A reader sees the same pages and changes nothing. That is decided here and in lib/mcp.ts, on the server: what the pages leave out for a reader is only so that nobody presses in vain.
import { createHash, timingSafeEqual } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { DESK, stamp } from './city';
import { rows } from './db';
import { PLAYER, cookie, enough, seal, sign, signed, where } from './guard';
import { key, secret } from './keys';

const NAME = 'tarifas_admin', DAYS = 14, TRIES = 8, QUARTER = 900_000;
export type Role = 'admin' | 'reader';
/** Somebody who is in. id: of their account, or null for whoever came with the password while it opened, who is an admin. */
export type Me = { id: string | null; email: string | null; role: Role };
const hash = (s: string) => createHash('sha256').update(s).digest();
/** The cookies are tied to the password: a new one signs everybody out. */
const purpose = () => 'admin' + hash(key('ADMIN_PASSWORD')).toString('hex');

/** What Claude was let in with is tied to it in the same way (lib/connect.ts), and to one address of ours. */
export const lock = (what: string) => sign(`lock ${what} ${purpose()}`);

/** Without a password of a decent length nobody gets in at all. */
export const closed = () => key('ADMIN_PASSWORD').length < 10 || !secret();
/** Whether the password still lets anybody in: until an admin has come with a link, which shows that letters arrive. From then on it only signs, and whoever is in with it is out. */
export const opens = async () => !closed() && !(await rows(sql`select from accounts where role = 'admin' and seen_at is not null limit 1`)).length;

/** What the cookie of somebody who is in says. id: of their account, or none for the password. what: which cookie it is. */
export const pass = (id?: string | null, { days = DAYS, what = purpose() } = {}) => seal(`${Date.now() + days * 86400e3}${id ? `-${id}` : ''}`, what);
/** Whose it is, or null. The account is looked up every time, so whoever loses it, or gets another role, feels it with the next click. */
export const whose = (cookie: string | undefined) => bearer(cookie, purpose());
/** The same for any cookie that pass() has made. */
export async function bearer(cookie: string | undefined, what: string): Promise<Me | null> {
  if (closed()) return null;
  const [until, id] = signed(cookie, what)?.split('-') || [];
  if (!until || !(+until > Date.now())) return null;
  if (id === undefined) return (await opens()) ? { id: null, email: null, role: 'admin' } : null;
  return (await rows<Me>(sql`select id, email, role from accounts where id = ${id}`))[0] || null;
}
/** Who asks. For one request it is found out once. */
export const me = cache(async () => whose((await cookies()).get(NAME)?.value)); // the cookies are read first: a build without the password would otherwise freeze these pages as closed
export const isAdmin = async () => (await me())?.role === 'admin';
/** At the top of every action, and of a page that is only for admins. */
export async function requireAdmin() {
  const who = await me();
  if (who?.role !== 'admin') redirect(who ? '/admin' : '/admin/login');
}
/** At the top of every other page: whoever is in may look. */
export async function requireReader(): Promise<Me> {
  return (await me()) || redirect('/admin/login');
}
/** The key under which something about the way in is counted for a quarter of an hour. They all begin like this, and sweep() in lib/guard.ts drops them. */
export const quarterly = (what: string) => `login:${what}:${Math.floor(Date.now() / QUARTER)}`;
export const SLOWLY = 'Πολλές προσπάθειες. Δοκιμάστε ξανά σε ένα τέταρτο.';
/** Whether somebody tries too often to come in, by whichever way. */
export const eager = (from: Headers) => enough(quarterly(where(from)), TRIES);
const HERE = { ...cookie, sameSite: 'strict', path: '/admin' } as const, KNOWN = 'tarifas_known', TO = 'tarifas_to', YEAR = 365;
/** They are in, and stay so for two weeks. That they once came in here from this browser it knows for longer: see known(). */
export async function welcome(id?: string) {
  const jar = await cookies();
  jar.set(NAME, pass(id), { ...HERE, maxAge: DAYS * 86400 });
  if (id) jar.set(KNOWN, pass(id, { days: YEAR, what: lock('known') }), { ...HERE, maxAge: YEAR * 86400 });
}
/** The account that has come in from this browser before, or null. It opens nothing. But what strangers ask for in somebody's name does not count against them (lib/accounts.ts). */
export const known = async () => (await bearer((await cookies()).get(KNOWN)?.value, lock('known')))?.id || null;
/** Remembers where somebody was on their way to when they asked for a link. It stays in their browser and does not go along with the letter: anybody can ask for one in the name of an admin, who would then come from our own letter to the question of a stranger's program. */
export async function heading(to: unknown) {
  const jar = await cookies(), at = onward(to);
  if (at === HOME) jar.delete({ name: TO, path: HERE.path });
  else jar.set(TO, at, { ...HERE, maxAge: QUARTER / 1000 });
}
/** And there they go, once. */
export async function headed() {
  const jar = await cookies(), at = onward(jar.get(TO)?.value);
  jar.delete({ name: TO, path: HERE.path });
  return at;
}
export async function signIn(password: string): Promise<string | null> {
  if (closed()) return 'Λείπει ο κωδικός ADMIN_PASSWORD.';
  if (!(await opens())) return 'Με κωδικό δεν μπαίνει πια κανείς. Ζητήστε σύνδεσμο με το email σας.';
  if (await eager(await headers())) return SLOWLY;
  if (!timingSafeEqual(hash(password), hash(key('ADMIN_PASSWORD')))) return 'Λάθος κωδικός.';
  await welcome();
  return null;
}
/** Goes into a form and comes back with it: made from the cookie of whoever is signed in, so that no other page can have written that form for them. */
export const slip = async (what: string) => sign(`slip ${(await cookies()).get(NAME)?.value} ${what}`);
const HOME = '/admin';
/** Where to after the login: at most back to the page on which a program waits for an answer. */
export const onward = (to: unknown) => (typeof to === 'string' && /^\/admin\/connect\?ask=[\w.-]+$/.test(to) ? to : HOME);
/** With this the city lets a page of /admin speak to all drivers. For the next few seconds: it is asked for each time that the button is pressed. */
export const voice = () => stamp(DESK);
export async function signOut() {
  (await cookies()).delete({ name: NAME, path: '/admin' });
}
/** Which player this very browser is in the game, for an admin who tries something alone. */
export const plays = async () => signed((await cookies()).get(PLAYER)?.value, 'player');
