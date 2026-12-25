// What is new in the game, in our own words. The page /nea has all of it, the menu names the last one, and whoever is driving hears of it within half a minute, once the cab is empty (src/game/updates.js).
// Not the news of the day, which passengers bring up: those are in lib/news.ts.
import { randomBytes } from 'node:crypto';
import { desc, eq, sql } from 'drizzle-orm';
import { updates } from '../db/schema';
import { moment } from './crowd';
import { db } from './db';
import { handy } from './handy';

export type Update = typeof updates.$inferSelect;
export const LONGEST = { title: 60, text: 500 }; // letters. The title has one line in the menu and in the game, and the text is a few short sentences: this is no blog
const NEW = 7 * 86400e3; // after that nobody is told any more that it is new
const LAST = 3; // and never of more than these

/** For the admin: also the drafts, which come first. */
export const everyUpdate = async (): Promise<Update[]> => (await db()).select().from(updates).orderBy(sql`${updates.at} desc nulls first`, desc(updates.createdAt));
/** Those that are out, the last one first. */
export const out = async (most = 200): Promise<Update[]> => (await db()).select().from(updates).where(sql`${updates.at} <= now()`).orderBy(desc(updates.at), desc(updates.createdAt)).limit(most);

const last = handy('updates', () => out(LAST), []);
/** The last one, for the menu. fresh: it is still new. Null: there has never been one. */
export async function latest(): Promise<{ title: string; fresh: boolean } | null> {
  const [u] = await last();
  return u ? { title: u.title, fresh: Date.now() - +u.at! < NEW } : null;
}
/** What whoever is driving hears of. ago: milliseconds since it went out, because no two clocks agree. */
export const told = async () => (await last()).flatMap(({ id, title, reload, at }) => { const ago = Date.now() - +at!; return ago < NEW ? [{ id, title, reload, ago }] : []; });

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
  const is = (t?: Date | null) => (!t ? 'draft' : +t > Date.now() ? 'later' : 'out'), now = is(goes);
  return { id: made, ok: now === 'draft' ? (is(was?.at) === 'draft' ? 'Αποθηκεύτηκε, πρόχειρο.' : 'Βγήκε από τα νέα.') : now === 'later' ? 'Αποθηκεύτηκε. Θα βγει στην ώρα του.' : is(was?.at) === 'out' ? 'Αποθηκεύτηκε.' : 'Δημοσιεύτηκε.' };
}
/** Says whether there was one. */
export const dropUpdate = async (id: string) => (await (await db()).delete(updates).where(eq(updates.id, id)).returning({ id: updates.id })).length > 0;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const link = (to: string, words: string) => `<a href="${to}"${to.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${words}</a>`;
/** The text as HTML. An empty line begins a paragraph, [words](https://…) or [words](/page) is a link, and so is an address that stands there by itself. Nothing else means anything. */
export const html = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())
  .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)])/g, (_, words, to, bare) => (bare ? link(bare, bare.replace(/^https?:\/\/(www\.)?|\/$/g, '')) : link(to, words)))
  .replace(/\n/g, '<br>')}</p>`).join('');
/** Its day, as the page says it: 25 Δεκεμβρίου 2026. */
export const day = (at: Date) => at.toLocaleDateString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' });
