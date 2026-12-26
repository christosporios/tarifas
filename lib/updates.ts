// What is new in the game, in our own words. The page /nea has all of it, the menu names the last one, and whoever is in a city, at the wheel or in the queue, hears of it at once (server/city.ts, src/game/updates.js).
// Not the news of the day, which passengers bring up: those are in lib/news.ts.
import { randomBytes } from 'node:crypto';
import { type SQL, desc, eq, sql } from 'drizzle-orm';
import { updates } from '../db/schema';
import { moment } from './crowd';
import { db, rows } from './db';
import { handy } from './handy';

export type Update = typeof updates.$inferSelect;
/** What a city tells everybody of one of them. at: when it went out. */
export type News = { id: string; title: string; reload: boolean; at: number };
export const LONGEST = { title: 60, text: 500 }; // letters. The title has one line in the menu and in the game, and the text is a few short sentences: this is no blog
const NEW = 7 * 86400e3; // after that nobody is told any more that it is new
const LAST = 3; // and never of more than these
const DAY = 86400e3, MANY = 40; // the menu counts those of the last day

/** For the admin: also the drafts, which come first. */
export const everyUpdate = async (): Promise<Update[]> => (await db()).select().from(updates).orderBy(sql`${updates.at} desc nulls first`, desc(updates.createdAt));
/** Those that are out, the last one first. */
export const out = async (most = 200, ...first: SQL[]): Promise<Update[]> => (await db()).select().from(updates).where(sql`${updates.at} <= now()`).orderBy(...first, desc(updates.at), desc(updates.createdAt)).limit(most);
/** The same as the page has them: the pinned one before the others. */
export const shown = (most?: number) => out(most, desc(updates.pinned));

const last = handy('updates', async () => ({ list: await out(MANY), pin: (await shown(1)).find((u) => u.pinned) }), { list: [], pin: undefined });
/** The one that the menu names: the pinned one for as long as it is pinned, otherwise the last one. fresh: it is still new, or pinned. more: how many others came out in the last 24 hours. Null: there has never been one. */
export async function latest(): Promise<{ title: string; fresh: boolean; more: number } | null> {
  const { list, pin } = await last(), u = pin || list[0];
  return u ? { title: u.title, fresh: !!pin || Date.now() - +u.at! < NEW, more: list.filter((o) => o.id !== u.id && Date.now() - +o.at! < DAY).length } : null;
}
const still = (list: Update[]): News[] => list.slice(0, LAST).flatMap(({ id, title, reload, at }) => (Date.now() - +at! < NEW ? [{ id, title, reload, at: +at! }] : []));
/** What whoever is in a city hears of. For the city servers, which look every few seconds and whenever they are called. */
export const recent = async () => still(await out(LAST));
/** The same for pages from before the cities told them (app/play). ago: milliseconds since it went out. */
export const told = async () => still((await last()).list).map(({ at, ...n }) => ({ ...n, ago: Date.now() - at }));
const call = () => rows(sql`select pg_notify('city', '')`);

/** out: true lets it go, false takes it back. at: when it went out or will, in Athens; an empty one is no answer. What is left out stays as it is. */
export type Change = { id?: string; title?: string; text?: string; reload?: boolean; out?: boolean; at?: string };
export async function saveUpdate({ id, title, text, reload, out, at }: Change): Promise<{ error: string } | { ok: string; id: string }> {
  const d = await db(), [was] = id ? await d.select().from(updates).where(eq(updates.id, id)) : [];
  if (id && !was) return { error: 'Δεν υπάρχει πια.' };
  const set = { title: (title ?? was?.title ?? '').replace(/\s+/g, ' ').trim(), text: (text ?? was?.text ?? '').replace(/\r\n?/g, '\n').trim(), reload: reload ?? was?.reload ?? false }, then = at ? moment(at) : undefined;
  if (!set.title) return { error: 'Γράψτε έναν τίτλο.' };
  if (set.title.length > LONGEST.title) return { error: `Ο τίτλος έχει ${set.title.length} γράμματα. Χωράνε ${LONGEST.title}.` };
  if (set.text.length > LONGEST.text) return { error: `Το κείμενο έχει ${set.text.length} γράμματα. Χωράνε ${LONGEST.text}.` };
  if (then === null) return { error: 'Η ώρα γράφεται έτσι: 2026-12-25 12:00' };
  const goes = out === false ? null : then !== undefined ? new Date(then) : out && !(was?.at && +was.at <= Date.now()) ? new Date() : was?.at ?? null;
  const row = { ...set, at: goes, updatedAt: sql`now()` }, made = id ?? 'u' + randomBytes(5).toString('hex');
  if (id) await d.update(updates).set(row).where(eq(updates.id, id));
  else await d.insert(updates).values({ id: made, ...row });
  await call();
  const is = (t?: Date | null) => (!t ? 'draft' : +t > Date.now() ? 'later' : 'out'), now = is(goes);
  return { id: made, ok: now === 'draft' ? (is(was?.at) === 'draft' ? 'Αποθηκεύτηκε, πρόχειρο.' : 'Βγήκε από τα νέα.') : now === 'later' ? 'Αποθηκεύτηκε. Θα βγει στην ώρα του.' : is(was?.at) === 'out' ? 'Αποθηκεύτηκε.' : 'Δημοσιεύτηκε.' };
}
/** One at a time: whichever was pinned before is no longer. A draft can be pinned as well, and counts once it is out. Says whether there is one. */
export async function pinUpdate(id: string, pinned = true): Promise<boolean> {
  const d = await db(), [is] = await d.select({ id: updates.id }).from(updates).where(eq(updates.id, id));
  if (is) await d.update(updates).set({ pinned: pinned ? sql`${updates.id} = ${id}` : false }).where(pinned ? sql`${updates.pinned} or ${updates.id} = ${id}` : eq(updates.id, id));
  return !!is;
}
/** Says whether there was one. */
export async function dropUpdate(id: string) {
  const [was] = await (await db()).delete(updates).where(eq(updates.id, id)).returning({ id: updates.id });
  if (was) await call();
  return !!was;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const link = (to: string, words: string) => `<a href="${to}"${to.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${words}</a>`;
/** The text as HTML. An empty line begins a paragraph, [words](https://…) or [words](/page) is a link, and so is an address that stands there by itself. Nothing else means anything. */
export const html = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())
  .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)])/g, (_, words, to, bare) => (bare ? link(bare, bare.replace(/^https?:\/\/(www\.)?|\/$/g, '')) : link(to, words)))
  .replace(/\n/g, '<br>')}</p>`).join('');
/** When it went out, as the page says it: 25 Δεκεμβρίου 2026, 10:30. */
export const when = ({ at }: Update) => `${at!.toLocaleDateString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' })}, ${at!.toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: false })}`;
