// What passengers bring up is recorded once, when it is written, in each voice that may say it, and played from then on. Nobody pays for it again, and those who cannot answer hear it too.
// What the game came with is in public/voices (tools/talk-voices.mjs). These are the others: today's news, and what was written or changed in /admin/questions. They live in the database.
import { createHash } from 'node:crypto';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import { settings, spoken } from '../db/schema';
import BOOK from '../public/voices/voices.json';
import LARISSA from '../src/cities/larissa/said.json';
import LONDON from '../src/cities/london/said.json';
import VOLOS from '../src/cities/volos/said.json';
import THESSALONIKI from '../src/cities/thessaloniki/said.json';
import PATRA from '../src/cities/patra/said.json';
import GUESTS from '../src/game/guests-said.json';
import STREET from '../src/game/scenes-said.json';
import PAIRS from '../src/game/pairs-said.json';
import SAID_AGAIN from './again-said.json';
import { key as same, voices } from '../src/game/cast.js';
import { db, rows } from './db';
import { count } from './guard';
import { key } from './keys';
import { late } from './talk/answer';
import { natural } from './talk/natural';
import { services } from './talk/services';
import { CAREFUL, VOICE } from './talk/voices';

/** aloud: what the voice is given to read, where the words alone would be misread. */
export type Line = { el: string; en: string; tourist: boolean; old: boolean; by?: string[]; aloud?: string };
const FORMAT = 'mp3_44100_64', SECOND = 8000; // bytes
const LONGEST = (letters: number) => 3 + letters * 0.2; // seconds. Now and then the voice service goes on after the last word
const AGAIN = 3600e3; // what failed is not tried again, and not paid for again, any sooner
const KEPT = 2 * 86400e3; // how long a recording stays that nobody plays any more: open pages may still ask for it, and what was switched off may be switched on again

/** The game's own files, by voice and words. */
const shipped = new Map<string, string>();
for (const [who, sets] of Object.entries(BOOK.secs)) for (const [set, secs] of Object.entries(sets as Record<string, number[]>)) secs.forEach((s, i) => s && shipped.set(`${who} ${same((BOOK.lines as Record<string, string[]>)[set][i])}`, `voices/${who}/${set}${i}.mp3`));
/** Whether the game itself came with a line, in a passenger's voice. */
export const came = (el: string) => shipped.has(`anna ${same(el)}`);
/** What tourists say in the recordings that came with the game. */
export const ENGLISH: string[] = [...BOOK.lines.en, ...BOOK.lines.ten];
/** What is said in one city only, recorded before it opened, by the rare passengers and by two who get in together, in the rare scenes of the street, and what the servers had recorded in another way before (tools/said.ts): the seconds of each, by its name in public/spoken. A page is told of those that it needs. */
export const BROUGHT: Record<string, number> = { ...THESSALONIKI, ...PATRA, ...LARISSA, ...VOLOS, ...LONDON, ...GUESTS, ...PAIRS, ...STREET, ...SAID_AGAIN };
/** What has been worked out once: how each line is said takes long rules, and there are thousands of them. Every copy of the web did it anew for all of them every ten minutes, and while it did nobody's passenger spoke. */
const known = new Map<string, Way[]>();
const MOST = 20_000; // lines. The game has about 6,000
/** Every way in which a line may be heard. file: the game has it. If not, id is the name of our recording, whether there is one or not: other words, another voice or said in another way, another name. aloud: what the voice is given, if that is not the text itself. */
export function ways(l: Line): Way[] {
  const line = JSON.stringify([l.el, l.en, l.tourist, l.old, l.by, l.aloud]), had = known.get(line);
  if (had) return had;
  if (known.size >= MOST) known.clear();
  const all = workedOut(l);
  known.set(line, all);
  return all;
}
const workedOut = (l: Line) => voices(l).map((who: string) => {
  const text = l.tourist ? l.en : l.el, said = l.tourist ? l.aloud : natural(l.aloud ?? text, CAREFUL.has(who)), aloud = said === text ? undefined : said;
  const name = `${who} ${same(text)}`, id = createHash('sha256').update(`${VOICE[who]} ${name}${aloud ? ' ' + aloud : ''}`).digest('hex').slice(0, 24);
  return { who, text, aloud, english: l.tourist, file: shipped.get(name) ?? (BROUGHT[id] ? `spoken/${id}.mp3` : undefined), id };
});
type Way = Readonly<ReturnType<typeof workedOut>[number]>;

/** What there is of each of these lines that a page does not know by itself: for a voice, the name of the recording and its seconds. */
export async function recordings(lines: Line[]): Promise<Record<string, [string, number]>[]> {
  const secs = new Map((await (await db()).select({ id: spoken.id, secs: spoken.secs }).from(spoken)).map((r) => [r.id, r.secs]));
  return lines.map((l) => Object.fromEntries(ways(l).flatMap((w): [string, [string, number]][] => (BROUGHT[w.id] ? [[w.who, [w.id + '.mp3', BROUGHT[w.id]]]] : secs.has(w.id) ? [[w.who, [w.id, secs.get(w.id)!]]] : []))));
}
/** Where to listen to them, in every voice that there is. raw: not yet as loud as the others. */
export async function heard(lines: Line[]) {
  const made = await recordings(lines);
  return lines.map((l, i) => ways(l).filter((w) => w.file || made[i][w.who]).map((w) => ({ who: w.who, url: w.file ? '/' + w.file : '/spoken/' + w.id, raw: !w.file })));
}
export async function sound(id: string) {
  return (await (await db()).select({ sound: spoken.sound }).from(spoken).where(eq(spoken.id, id)))[0]?.sound;
}

/** One line, as the voice service sends it. */
async function read({ who, text, aloud, english }: Way): Promise<Buffer> {
  const parts: Buffer[] = [], voice = services(key, (what, n) => void count({ ['used:' + what]: n }).catch(() => {})).voice(who, english, { format: FORMAT, what: 'recorded' });
  voice.onaudio = (a) => parts.push(Buffer.from(a, 'base64'));
  await voice.write(aloud ?? text);
  await voice.end();
  await Promise.race([voice.over, late(30_000)]);
  voice.close();
  if (!voice.whole || !parts.length) throw new Error(voice.error || 'cut short');
  return Buffer.concat(parts);
}
const tried = new Map<string, number>();
/** Records what is missing, one after another, and drops what nobody has played for days. lines: asked again before each one, for they may have changed.
    For an hour after an update two servers are up. Should both record the same line, that is half a cent. */
async function work(lines: () => Promise<Line[]>, by: typeof read | null, now: number) {
  const d = await db();
  for (let error = ''; ; ) {
    const all = (await lines()).flatMap(ways).filter((w) => !w.file), had = await d.select({ id: spoken.id, at: spoken.wantedAt }).from(spoken), there = new Set(had.map((r) => r.id));
    const missing = all.filter((w) => !there.has(w.id)), next = by && missing.find((w) => !(tried.get(w.id)! > now - AGAIN));
    if (!next) {
      const mine = new Set(all.map((w) => w.id)), gone = had.filter((r) => +r.at < now - KEPT && !mine.has(r.id)).map((r) => r.id);
      if (gone.length) await d.delete(spoken).where(inArray(spoken.id, gone));
      if (all.length) await d.update(spoken).set({ wantedAt: new Date(now) }).where(and(inArray(spoken.id, all.map((w) => w.id)), lt(spoken.wantedAt, new Date(now - 3600e3))));
      if (error || !missing.length) await d.insert(settings).values({ key: 'spoken', value: { error } }).onConflictDoUpdate({ target: settings.key, set: { value: { error }, updatedAt: sql`now()` } });
      return;
    }
    tried.set(next.id, now);
    try {
      const sound = await by!(next), secs = Math.round((sound.length / SECOND) * 100) / 100;
      if (secs > LONGEST(next.text.length)) throw new Error(`${secs} s for «${next.text}»`);
      await d.insert(spoken).values({ id: next.id, sound, secs }).onConflictDoNothing();
    } catch (e) {
      error = `${next.who}: ${(e as Error).message}`.slice(0, 300);
      console.warn('[spoken]', error);
    }
  }
}
let last: Promise<void> = Promise.resolve();
/** The same, once whoever came before is done. Never a reason for anything else to fail. */
export function record(lines: () => Promise<Line[]>, { by = key('ELEVENLABS_API_KEY') ? read : null, now = Date.now() }: { by?: typeof read | null; now?: number } = {}) {
  return (last = last.then(() => work(lines, by, now)).catch((e) => console.warn('[spoken]', (e as Error).message)));
}
/** What went wrong with those that are still missing, if anything did. */
export const trouble = async () => (await rows<{ error: string | null }>(sql`select value->>'error' as error from settings where key = 'spoken'`))[0]?.error || '';
