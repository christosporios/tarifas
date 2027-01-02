// How the drivers' wireless sounded in the last 48 hours, while an admin has it recorded (tape in lib/settings.ts). It needs the check (lib/moderate.ts): the sound of a line hangs on what was written down of it, and is as fine as what that was written from.
// Only drivers whose page has shown them that it is recorded, and who have agreed, are (TAPED in src/game/wire.js). An admin at the base is not: they have not been asked.
// Only an admin hears it, in the panel (app/admin/tape/route.ts). A reader does not, no tool for Claude plays it, and it is in no copy of the database (deploy/backup.sh).
// What the police may want an admin can keep for longer, a stretch at a time: `held`. That is a copy, so what deletes the rest knows no exceptions.
import { randomBytes } from 'node:crypto';
import { type SQL, eq, sql } from 'drizzle-orm';
import { held, tapes } from '../db/schema';
import { SIGNS } from '../src/cities/signs.js';
import { FINE, RATE, decode, isFine } from '../src/game/adpcm.js';
import { ROOM } from '../server/turns';
import { BASE } from '../src/game/wire.js';
import { db, rows } from './db';

export const KEEP = 48; // hours that the words are kept, and the sound with them
/** Whether something from that moment is not older than that. */
export const young = (at: SQL) => sql`${at} > now() - make_interval(hours => ${KEEP})`;

// ---- sound
const FULL = 0.7, FAINT = 0.02; // how loud the loudest moment is made, and the faintest that is taken for a voice
/** As a file that anybody can read. */
export const wav = (pieces: Uint8Array[]) => sheet(pieces.filter((p) => p.length > 4).map((p) => decode(p) as Float32Array), pieces.some(isFine) ? FINE : RATE);
const FLAT = 3, NEAR = 0.1; // a voice, a tune or a beat is louder than the quietest of itself by more than so many times, and whoever hums one note without a breath is at least so loud
/** Whether there is nothing in it but the noise of a room. Not by loudness alone: the browser gives us the microphone as it is, and the voice in one is fainter than the fan in another. But a room is as loud all the time. In the thin copy a quiet microphone has been made louder already, so there a room counts as something: better that than to stop whoever hums. */
export function silent(pieces: Uint8Array[]) {
  const loud = pieces.filter((p) => p.length > 4).map((p) => (decode(p) as Float32Array).reduce((most, x) => Math.max(most, Math.abs(x)), 0)).sort((a, b) => a - b), at = (share: number) => loud[Math.floor(share * (loud.length - 1))] ?? 0;
  return at(0.95) < NEAR && at(0.95) <= Math.max(FLAT * at(0.05), 0.001);
}
/** The same from samples between -1 and 1. Some microphones are very quiet: all of it is made louder at once, so that nothing jumps in the middle of a word. */
export function sheet(sound: Float32Array[], rate: number) {
  let peak = FAINT;
  for (const s of sound) for (const x of s) peak = Math.max(peak, Math.abs(x));
  const gain = FULL / peak, n = sound.reduce((sum, s) => sum + s.length, 0), out = new Uint8Array(44 + n * 2), v = new DataView(out.buffer);
  const word = (at: number, text: string) => [...text].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF'), v.setUint32(4, 36 + n * 2, true), word(8, 'WAVEfmt '), v.setUint32(16, 16, true), v.setUint16(20, 1, true), v.setUint16(22, 1, true);
  v.setUint32(24, rate, true), v.setUint32(28, rate * 2, true), v.setUint16(32, 2, true), v.setUint16(34, 16, true), word(36, 'data'), v.setUint32(40, n * 2, true);
  let at = 44;
  for (const s of sound) for (const x of s) v.setInt16(at, Math.round(x * gain * 32767), true), (at += 2);
  return { file: out, secs: n / rate };
}
/** Pieces as one, each with its length in two bytes before it. */
export function pack(pieces: Uint8Array[]) {
  return Buffer.concat(pieces.flatMap((p) => [Buffer.from([p.length >> 8, p.length & 255]), p]));
}
export function unpack(b: Uint8Array) {
  const out: Uint8Array[] = [];
  for (let i = 0, n = 0; i + 2 <= b.length; i += 2 + n) (n = (b[i] << 8) | b[i + 1]), out.push(b.subarray(i + 2, i + 2 + n));
  return out;
}

// ---- what is recorded
/** Keeps how a line sounded. at: when it was said. agreed: to which rules they had. */
export const tape = async (talk: string, at: number, agreed: number, pieces: Uint8Array[]) => void (await (await db()).insert(tapes).values({ talkId: talk, at: new Date(at), agreed, sound: pack(pieces) }));
/** Deletes what is old. The city servers do it every ten minutes, and when they start. */
export const drop = () => rows(sql`delete from tapes where not ${young(sql`at`)} returning talk_id`);
/** One line as a file that anybody can play, or null: it was not recorded, or is gone. */
export async function listen(talk: string) {
  const [t] = await rows<{ sound: Uint8Array }>(sql`select sound from tapes where talk_id = ${talk} and ${young(sql`at`)}`);
  return t ? wav(unpack(t.sound)).file : null;
}
/** How much there is. oldest: when the first of it was said, which is never longer ago than KEEP and the ten minutes until somebody looks. */
export const taped = async () =>
  (await rows<{ n: number; secs: number; bytes: number; oldest: number | null }>(sql`
    select count(*)::int as n, coalesce(sum(t.secs), 0)::float8 as secs, coalesce(sum(octet_length(p.sound)), 0)::float8 as bytes, (extract(epoch from min(p.at)) * 1000)::float8 as oldest from tapes p join talks t on t.id = p.talk_id`))[0];

// ---- what is kept for longer
export const MOST = 3; // hours: how long such a stretch can be
const WORDS = 200; // letters of the reason
/** lines: how much was said in it. taped: of how much of that there is sound. secs: how long that is. */
export type Held = { id: string; city: string; since: number; till: number; why: string; at: number; lines: number; taped: number; secs: number };
const ms = (what: SQL) => sql`(extract(epoch from ${what}) * 1000)::float8`;
export const allHeld = (id?: string) =>
  rows<Held>(sql`
    select h.id, h.city, ${ms(sql`h.since`)} as since, ${ms(sql`h.till`)} as till, h.why, ${ms(sql`h.created_at`)} as at, count(l.talk_id)::int as lines, count(l.sound)::int as taped, coalesce(sum(l.secs) filter (where l.sound is not null), 0)::float8 as secs
    from held h left join held_lines l on l.held_id = h.id ${id === undefined ? sql`` : sql`where h.id = ${id}`} group by h.id order by h.created_at desc`);
/** Keeps what was said in a city between two moments, the words and the sound, until somebody lets go of it. Says what is wrong, or which one it is. */
export async function hold(city: string, since: number, till: number, why: string): Promise<{ error: string } | Held> {
  const reason = why.replace(/\s+/g, ' ').trim().slice(0, WORDS), now = Date.now(), edge = now - KEEP * 3600e3;
  if (!(since < till) || till - since > MOST * 3600e3) return { error: `Το κομμάτι τελειώνει μετά την αρχή του, και κρατάει ως ${MOST} ώρες.` };
  if (till < edge) return { error: `Ό,τι ειπώθηκε πριν από ${KEEP} ώρες έχει σβηστεί.` };
  if (since > now) return { error: 'Αυτή η ώρα δεν ήρθε ακόμα.' };
  (since = Math.max(since, edge)), (till = Math.min(till, now)); // what it says of itself is what is in it
  if (!reason) return { error: 'Γράψτε γιατί το κρατάτε.' };
  const id = randomBytes(6).toString('hex'), d = await db();
  const none = await d.transaction(async (t) => {
    await t.insert(held).values({ id, city, since: new Date(since), till: new Date(till), why: reason });
    const said = await rows(sql`
      insert into held_lines (held_id, talk_id, player_id, licence, at, secs, text, strike, channel, sound) select ${id}, t.id, t.player_id, t.licence, t.at, t.secs, t.text, t.strike, t.channel, p.sound from talks t left join tapes p on p.talk_id = t.id
      where t.city = ${city} and t.at between ${new Date(since).toISOString()}::timestamptz and ${new Date(till).toISOString()}::timestamptz and ${young(sql`t.at`)} returning talk_id`, t);
    if (!said.length) await t.delete(held).where(eq(held.id, id));
    return !said.length;
  });
  return none ? { error: 'Τότε δεν ειπώθηκε τίποτα.' } : (await allHeld(id))[0];
}
/** Deletes such a stretch for good. False: there is none. */
export const release = async (id: string) => !!(await (await db()).delete(held).where(eq(held.id, id)).returning({ id: held.id })).length;

export type HeldLine = { id: string; player: string | null; licence: number | null; at: number; secs: number; text: string; strike: string | null; channel: number; taped: boolean };
export const heldWords = (id: string) => rows<HeldLine>(sql`select talk_id as id, player_id as player, licence, ${ms(sql`at`)} as at, secs, text, strike, channel, sound is not null as taped from held_lines where held_id = ${id} order by held_lines.at, talk_id`);
const GAP = 0.6; // seconds of silence between two lines, where all of them are one file
const BYTES = 2 * FINE; // of a second in it
const size = (secs: number) => Math.round(secs * FINE) * 2;
/** All that was recorded in such a stretch as one file, a line after the other, and where in it each of them begins, in seconds. Read while it is sent: it may be a hundred megabytes. */
export async function reel(id: string) {
  const those = (await heldWords(id)).filter((l) => l.taped), starts = new Map<string, number>();
  let all = 0;
  for (const l of those) starts.set(l.id, all / BYTES), (all += size(l.secs) + size(GAP));
  const from = those[Symbol.iterator](), head = sheet([], FINE).file, v = new DataView(head.buffer);
  v.setUint32(4, 36 + all, true), v.setUint32(40, all, true);
  const body = new ReadableStream<Uint8Array>({
    start: (c) => c.enqueue(head),
    async pull(c) {
      const { value: l, done } = from.next();
      if (done) return c.close();
      const [{ sound } = { sound: null }] = await rows<{ sound: Uint8Array | null }>(sql`select sound from held_lines where held_id = ${id} and talk_id = ${l.id}`), piece = new Uint8Array(size(l.secs) + size(GAP));
      if (sound) piece.set(sheet(unpack(sound).map(even), FINE).file.subarray(44, 44 + size(l.secs)));
      c.enqueue(piece);
    },
  });
  return { body, bytes: head.length + all, starts };
}
/** A piece at 16 kHz, whichever copy it is of. */
function even(piece: Uint8Array) {
  const x = decode(piece) as Float32Array;
  return isFine(piece) ? x : Float32Array.from({ length: x.length * 2 }, (_, i) => (i & 1 ? (x[i >> 1] + (x[(i >> 1) + 1] ?? x[i >> 1])) / 2 : x[i >> 1]));
}
const clock = (t: number) => new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }), short = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
/** The words of it, to go with that file. */
export async function script(id: string) {
  const [h] = await allHeld(id);
  if (!h) return null;
  const lines = await heldWords(id), { starts } = await reel(id), who = [...new Set(lines.flatMap((l) => l.player ?? []))];
  return [
    `Ασύρματος, ${SIGNS[h.city as keyof typeof SIGNS]?.is ?? h.city}, ${clock(h.since)} ως ${clock(h.till)} (ώρα Ελλάδας)`, `Λόγος: ${h.why}`, 'Το κείμενο το έγραψε αναγνώριση ομιλίας και μπορεί να έχει λάθη. Μπροστά είναι το σημείο στο αρχείο ήχου, αν υπάρχει ήχος.', '',
    ...lines.map((l) => [(starts.has(l.id) ? short(starts.get(l.id)!) : '-').padStart(6), clock(l.at), `${l.player ? `${l.licence ? `ταξί ${l.licence}` : 'επιβάτης'} (παίκτης ${l.player.slice(0, 8)})` : BASE}${l.channel > 1 ? l.channel >= ROOM ? `, κανάλι παρέας ${l.channel}` : `, κανάλι ${l.channel}` : ''}`, l.text || '(χωρίς λόγια)'].join('  ')),
    '', 'Παίκτες:', ...who.map((p) => `${p.slice(0, 8)} = ${p}`), '',
  ].join('\n');
}
