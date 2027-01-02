// What a live voice has read before: directions with the names of streets in them, and what passengers say about something odd. The same comes again and again, and each reading costs money.
// So the first one is kept, and whoever says it next, in the same voice, says it for nothing, and at once.
import { createHash } from 'node:crypto';
import { eq, lt, sql } from 'drizzle-orm';
import { takes } from '../db/schema';
import { db } from './db';
import { natural } from './talk/natural';
import { ACCENT, CAREFUL, RATE, SPEAKS, VOICE } from './talk/voices';
import { why } from './why';

const DAY = 86400e3, KEPT = 30 * DAY; // how long one stays that nobody has said again
const MOST = 60_000; // of about 140 KB each, so about 8 GB. The least used go first. 20,000 until 29 Dec 2026: with three cities the store was full, and lines that had been thrown out were paid for again
const LETTERS = 240; // longer ones hardly ever come twice
const SECOND = RATE * 2; // bytes

/** Other words, another voice or another model: another name. So is what is said in another way than it used to be. */
export const named = (who: string, english: boolean, text: string) => createHash('sha256').update(`${SPEAKS} ${VOICE[who]} ${ACCENT[who] ?? ''}${english ? `en ${text}` : `el ${natural(text, CAREFUL.has(who))}`}`).digest('hex').slice(0, 32);

/** What there is of it, in pieces of base64 as the voice service sends them. Without the database a live voice reads it. */
export async function take(id: string, now = Date.now()): Promise<string[] | null> {
  try {
    const d = await db(), [had] = await d.select({ sound: takes.sound, at: takes.usedAt }).from(takes).where(eq(takes.id, id));
    if (!had) return null;
    if (+had.at < now - DAY) await d.update(takes).set({ usedAt: new Date(now) }).where(eq(takes.id, id));
    return Array.from({ length: Math.ceil(had.sound.length / SECOND) }, (_, i) => had.sound.subarray(i * SECOND, (i + 1) * SECOND).toString('base64'));
  } catch (e) {
    console.warn('[talk] takes:', why(e));
    return null;
  }
}

let tidied = 0;
/** Now and then the voice stops too early or goes on after the last word: that is heard once, and never again. */
export async function keep(id: string, pieces: string[], letters: number, now = Date.now()) {
  const sound = Buffer.concat(pieces.map((p) => Buffer.from(p, 'base64'))), secs = sound.length / SECOND;
  if (letters > LETTERS || secs < letters / 40 || secs > 3 + letters * 0.2) return;
  try {
    const d = await db();
    await d.insert(takes).values({ id, sound, usedAt: new Date(now) }).onConflictDoNothing();
    if (now - tidied < 3600e3) return;
    tidied = now;
    await d.delete(takes).where(lt(takes.usedAt, new Date(now - KEPT)));
    await d.delete(takes).where(sql`${takes.id} in (select id from takes order by used_at desc offset ${MOST})`);
  } catch (e) {
    console.warn('[talk] takes:', why(e));
  }
}
