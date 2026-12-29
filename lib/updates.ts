// What is new in the game, in our own words. The page /nea has all of it, the menu names the last one, and whoever is in a city, at the wheel or in the queue, hears of it at once (server/city.ts, src/game/updates.js).
// One that is for a single city is told only to those who drive or wait there, and to those who have driven there in the last week, wherever they are now; or only to whoever had driven there before it went out (past). The menu does not have it, and /nea only for them.
// Not the news of the day, which passengers bring up: those are in lib/news.ts.
import { randomBytes } from 'node:crypto';
import { type SQL, and, desc, eq, inArray, isNotNull, isNull, max, min, or, sql } from 'drizzle-orm';
import { likes, players, sessions, updates } from '../db/schema';
import { SIGNS, mapOf } from '../src/cities/signs.js';
import { IDS, type Id } from './city';
import { moment } from './crowd';
import { db, rows } from './db';
import { handy } from './handy';

export type Update = typeof updates.$inferSelect;
/** What a city tells its people of one of them. at: when it went out. city: the only one that it is for. past: and there only for whoever had driven before that. */
export type News = { id: string; title: string; reload: boolean; at: number; city?: Id; past?: true };
/** When somebody first drove in a city, and when they were last seen there. */
export type Been = Partial<Record<Id, { first: number; last: number }>>;
export const LONGEST = { title: 60, text: 500 }; // letters. The title has one line in the menu and in the game, and the text is a few short sentences: this is no blog
const NEW = 7 * 86400e3; // after that nobody is told any more that it is new
const LAST = 3; // and never of more than these, for everybody or for one city
const DAY = 86400e3, MANY = 40; // the menu counts those of the last day

/** For the admin: also the drafts, which come first. */
export const everyUpdate = async (): Promise<Update[]> => (await db()).select().from(updates).orderBy(sql`${updates.at} desc nulls first`, desc(updates.createdAt));
const gone = async (which: SQL | undefined, most = 200, ...first: SQL[]): Promise<Update[]> => (await db()).select().from(updates).where(and(sql`${updates.at} <= now()`, which)).orderBy(...first, desc(updates.at), desc(updates.createdAt)).limit(most);
const FOR_ALL = isNull(updates.city);
/** Those for everybody that are out, the last one first. */
export const out = (most?: number) => gone(FOR_ALL, most);
/** The same as the page has them: the pinned one before the others. cities: with those that are only for these. */
export const shown = (most?: number, cities: Id[] = []) => gone(cities.length ? or(FOR_ALL, inArray(updates.city, cities)) : FOR_ALL, most, desc(updates.pinned));

const last = handy('updates', async () => ({ list: await out(MANY), pin: (await shown(1)).find((u) => u.pinned) }), { list: [], pin: undefined });
/** Those for everybody that are out, the last one first and no more than MANY, and the pinned one. A few seconds old at most. */
export const board = () => last();
/** The one that the menu names: the pinned one for as long as it is pinned, otherwise the last one. fresh: it is still new, or pinned. more: how many others came out in the last 24 hours. Null: there has never been one. */
export async function latest(): Promise<{ title: string; fresh: boolean; more: number } | null> {
  const { list, pin } = await last(), u = pin || list[0];
  return u ? { title: u.title, fresh: !!pin || Date.now() - +u.at! < NEW, more: list.filter((o) => o.id !== u.id && Date.now() - +o.at! < DAY).length } : null;
}
const still = (list: Update[]): News[] => list.flatMap(({ id, title, reload, at, city, past }) => (Date.now() - +at! < NEW ? [{ id, title, reload, at: +at!, ...(city && { city: city as Id, ...(past && { past }) }) }] : []));
/** What whoever is in a city hears of, the last one first, with what is for one city only. For the city servers, which look every few seconds and whenever they are called. */
export async function recent(): Promise<News[]> {
  const [all, some] = await Promise.all([out(LAST), gone(isNotNull(updates.city), MANY)]);
  return still([...all, ...IDS.flatMap((id) => some.filter((u) => u.city === id).slice(0, LAST))]).sort((a, b) => b.at - a.at);
}
/** Who of these people has driven in which of these cities. */
export async function drove(people: string[], cities: Id[]): Promise<Map<string, Been>> {
  const been = new Map<string, Been>();
  if (!people.length || !cities.length) return been;
  const list = await (await db()).select({ id: sessions.playerId, city: sessions.city, first: min(sessions.startedAt), last: max(sessions.seenAt) }).from(sessions).where(and(inArray(sessions.playerId, people), inArray(sessions.city, cities))).groupBy(sessions.playerId, sessions.city);
  for (const { id, city, first, last } of list) been.set(id, { ...been.get(id), [city]: { first: +first!, last: +last! } });
  return been;
}
/** Whether one of them is for somebody. here: the city that they are in. */
export function isFor({ city, past, at }: { city?: string | null; past?: boolean; at: number }, been?: Been, here?: unknown) {
  if (!city) return true;
  const { first, last } = been?.[city as Id] || { first: Infinity, last: 0 };
  return past ? first < at : city === here || city === mapOf(here as string) || last > Date.now() - NEW;
}
/** What is for everybody, for pages from before the cities told them (app/play). ago: milliseconds since it went out. */
export const told = async () => still((await last()).list.slice(0, LAST)).map(({ at, ...n }) => ({ ...n, ago: Date.now() - at }));
const call = () => rows(sql`select pg_notify('city', '')`);

/** out: true lets it go, false takes it back. at: when it went out or will, in Athens; an empty one is no answer. city: the only one that it is for, null for all of them. past: only for whoever had driven there before it goes out. What is left out stays as it is. */
export type Change = { id?: string; title?: string; text?: string; reload?: boolean; out?: boolean; at?: string; city?: Id | null; past?: boolean };
export async function saveUpdate({ id, title, text, reload, out, at, city, past }: Change): Promise<{ error: string } | { ok: string; id: string }> {
  const d = await db(), [was] = id ? await d.select().from(updates).where(eq(updates.id, id)) : [];
  if (id && !was) return { error: 'Δεν υπάρχει πια.' };
  const set = { title: (title ?? was?.title ?? '').replace(/\s+/g, ' ').trim(), text: (text ?? was?.text ?? '').replace(/\r\n?/g, '\n').trim(), reload: reload ?? was?.reload ?? false, city: city === undefined ? was?.city ?? null : city, past: city === null ? !!past : past ?? was?.past ?? false }, then = at ? moment(at) : undefined;
  if (!set.title) return { error: 'Γράψτε έναν τίτλο.' };
  if (set.title.length > LONGEST.title) return { error: `Ο τίτλος έχει ${set.title.length} γράμματα. Χωράνε ${LONGEST.title}.` };
  if (set.text.length > LONGEST.text) return { error: `Το κείμενο έχει ${set.text.length} γράμματα. Χωράνε ${LONGEST.text}.` };
  if (set.past && !set.city) return { error: 'Για όσους έχουν ήδη οδηγήσει εκεί: πείτε και σε ποια πόλη.' };
  if (then === null) return { error: 'Η ώρα γράφεται έτσι: 2026-12-25 12:00' };
  const goes = out === false ? null : then !== undefined ? new Date(then) : out && !(was?.at && +was.at <= Date.now()) ? new Date() : was?.at ?? null;
  const row = { ...set, ...(set.city && { pinned: false }), at: goes, updatedAt: sql`now()` }, made = id ?? 'u' + randomBytes(5).toString('hex');
  if (id) await d.update(updates).set(row).where(eq(updates.id, id));
  else await d.insert(updates).values({ id: made, ...row });
  await call();
  const is = (t?: Date | null) => (!t ? 'draft' : +t > Date.now() ? 'later' : 'out'), now = is(goes);
  return { id: made, ok: now === 'draft' ? (is(was?.at) === 'draft' ? 'Αποθηκεύτηκε, πρόχειρο.' : 'Βγήκε από τα νέα.') : now === 'later' ? 'Αποθηκεύτηκε. Θα βγει στην ώρα του.' : is(was?.at) === 'out' ? 'Αποθηκεύτηκε.' : set.city ? `Δημοσιεύτηκε, μόνο για μία πόλη: ${SIGNS[set.city as Id].is}${set.past ? ', και μόνο για όσους έχουν ήδη οδηγήσει εκεί' : ''}.` : 'Δημοσιεύτηκε.' };
}
/** One at a time: whichever was pinned before is no longer. A draft can be pinned as well, and counts once it is out. One for a single city cannot: it does not stand in the menu. */
export async function pinUpdate(id: string, pinned = true): Promise<{ error: string } | { ok: string }> {
  const d = await db(), [is] = await d.select({ city: updates.city }).from(updates).where(eq(updates.id, id));
  if (!is) return { error: 'Δεν υπάρχει πια.' };
  if (pinned && is.city) return { error: 'Είναι μόνο για μία πόλη, και αυτά δεν μπαίνουν στην αρχική.' };
  await d.update(updates).set({ pinned: pinned ? sql`${updates.id} = ${id}` : false }).where(pinned ? sql`${updates.pinned} or ${updates.id} = ${id}` : eq(updates.id, id));
  return { ok: pinned ? 'Καρφιτσώθηκε στην αρχική.' : 'Ξεκαρφιτσώθηκε.' };
}
/** Says whether there was one. */
export async function dropUpdate(id: string) {
  const [was] = await (await db()).delete(updates).where(eq(updates.id, id)).returning({ id: updates.id });
  if (was) await call();
  return !!was;
}

/** How many like it, and whether whoever asks does. */
export type Liked = { likes: number; mine: boolean };
/** All of them that somebody likes. player: whoever asks. */
export async function liked(player?: string | null): Promise<Map<string, Liked>> {
  const list = await rows<Liked & { id: string }>(sql`select update_id as id, count(*)::int as likes, coalesce(bool_or(player_id = ${player ?? null}::uuid), false) as mine from likes group by update_id`);
  return new Map(list.map(({ id, ...is }) => [id, is]));
}
/** Somebody likes it, once, or no longer does. Says how it stands then, or null: it is not out. They need not have played yet. */
export async function like(id: string, player: string, on: boolean): Promise<Liked | null> {
  const d = await db(), [is] = await d.select({ id: updates.id }).from(updates).where(and(eq(updates.id, id), sql`${updates.at} <= now()`));
  if (!is) return null;
  if (on) await d.insert(players).values({ id: player }).onConflictDoNothing(), await d.insert(likes).values({ updateId: id, playerId: player }).onConflictDoNothing();
  else await d.delete(likes).where(and(eq(likes.updateId, id), eq(likes.playerId, player)));
  return { likes: await d.$count(likes, eq(likes.updateId, id)), mine: on };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const link = (to: string, words: string) => `<a href="${to}"${to.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${words}</a>`;
/** The text as HTML. An empty line begins a paragraph, [words](https://…) or [words](/page) is a link, and so is an address that stands there by itself, also one for mail. Nothing else means anything. */
export const html = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())
  .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g, (_, words, to, bare, mail) => (mail ? `<a href="mailto:${mail}">${mail}</a>` : bare ? link(bare, bare.replace(/^https?:\/\/(www\.)?|\/$/g, '')) : link(to, words)))
  .replace(/\n/g, '<br>')}</p>`).join('');
/** When it went out, as the page says it: 25 Δεκεμβρίου 2026, 10:30. */
export const when = ({ at }: Update) => `${at!.toLocaleDateString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' })}, ${at!.toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: false })}`;
