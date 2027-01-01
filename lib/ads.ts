// What hangs in the bus shelters: the game's own twelve, drawn by src/world/posters.js, and pictures uploaded in /admin. Those live in the database, the only thing that outlasts a deployment.
import { createHash, randomBytes } from 'node:crypto';
import { and, asc, eq, isNotNull, sql } from 'drizzle-orm';
import { ads, packs } from '../db/schema';
import { H, LIMIT, MOST, POSTERS, W } from '../src/world/posters.js';
import { db, rows } from './db';
import { type Span, reserved, runs } from './runs';

export const KEPT = 60; // uploaded pictures at most, on or off
export const TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export type Ad = { id: string; name: string; on: boolean; share: number | null; hash: string | null; pack: (Span & { id: string; name: string; share: number | null }) | null }; // no hash: drawn by the game. pack: the package of an advertiser that it belongs to (lib/packs.ts)

/** What a file is and how large the picture in it, by its own bytes and not by what it says it is. */
export function look(b: Buffer): { type: string; w: number; h: number } | null {
  if (b.length < 30) return null;
  if (b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a && b.toString('latin1', 12, 16) === 'IHDR') return { type: 'image/png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16), of = (w: number, h: number) => ({ type: 'image/webp', w, h });
    if (kind === 'VP8 ' && b.readUIntBE(23, 3) === 0x9d012a) return of(b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff);
    if (kind === 'VP8L' && b[20] === 0x2f) return of((b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1);
    if (kind === 'VP8X') return of(b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1);
    return null;
  }
  if (b.readUIntBE(0, 3) !== 0xffd8ff) return null;
  for (let i = 2; i + 9 < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return { type: 'image/jpeg', w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
  return null;
}
/** Why a picture cannot hang, or null. The page in /admin has already made it the right size, but anybody can send anything. */
export function wrong(b: Buffer): string | null {
  if (b.length > LIMIT) return `Η εικόνα είναι πολύ βαριά: ως ${LIMIT / 1000} KB.`;
  const p = look(b);
  return !p ? 'Μόνο εικόνες PNG, JPEG ή WebP.' : p.w !== W || p.h !== H ? `Η εικόνα πρέπει να είναι ${W} × ${H}.` : null;
}

/** All of them, the game's first, then the others as they came. */
export async function adverts(): Promise<Ad[]> {
  const { id, name, on, starts, ends, share } = packs, at = (d: Date | null) => d && +d;
  const l = (await (await db()).select({ id: ads.id, name: ads.name, on: ads.on, share: ads.share, hash: ads.hash, pack: { id, name, on, starts, ends, share } }).from(ads).leftJoin(packs, eq(packs.id, ads.packId)).orderBy(asc(ads.createdAt), asc(ads.id)))
    .map((a) => ({ ...a, pack: a.pack && { ...a.pack, starts: at(a.pack.starts), ends: at(a.pack.ends) } })), kept = new Map(l.map((a) => [a.id, a]));
  return [...POSTERS.map(({ id, name }) => ({ id, name, on: kept.get(id)?.on ?? true, share: kept.get(id)?.share ?? null, hash: null, pack: null })), ...l.filter((a) => a.hash)];
}
const TURN = 3600e3; // milliseconds: after so long the posters of a package change places
/** What hangs at a moment, at most MOST of them, and which percentage each has. Those of packages come first, so that whoever has paid is never the one for whom there is no room. The posters of one share what it has and hang in another order every hour: whoever drives past the same shelter again finds the next one there. */
export function hanging(all: Ad[], t = Date.now()): (Ad & { part: number | null })[] {
  const up = all.filter((a) => a.on && (!a.pack || runs(a.pack, t))), by = new Map<string, Ad[]>();
  for (const a of up) if (a.pack) by.set(a.pack.id, [...(by.get(a.pack.id) || []), a]);
  const turned = [...by.values()].map((l) => l.map((_, i) => l[(i + Math.floor(t / TURN)) % l.length])), places = turned.map(() => 0);
  for (let i = 0, left = MOST; left > 0 && turned.some((l) => l.length > i); i++) turned.forEach((l, k) => l.length > i && left > 0 && (places[k]++, left--)); // one each, and then the next: with too many for all, every package still has what it was promised, on fewer posters
  const theirs = turned.flatMap((l, k) => l.slice(0, places[k]).map((a) => ({ ...a, part: a.pack!.share && a.pack!.share / places[k] })));
  const alone = up.filter((a) => !a.pack), first = [...alone].sort((a, b) => +!!b.share - +!!a.share || +!!b.hash - +!!a.hash), stay = new Set(first.slice(0, MOST - theirs.length)); // when a package begins and there is no room for all, the game's own go first, and last of all what has a percentage
  return [...theirs, ...alone.filter((a) => stay.has(a)).map((a) => ({ ...a, part: a.share }))];
}
/** What stands on one of the game's own. The player's browser draws those, so here is a canvas that only listens. */
export function words(id: string): string[] {
  const said: string[] = [], deaf: object = new Proxy({}, { get: (_, what) => (what === 'fillText' ? (text: string) => void said.push(text) : what === 'measureText' ? () => ({ width: 0 }) : () => deaf), set: () => true });
  POSTERS.find((p) => p.id === id)?.draw(deaf);
  return said;
}
/** For the game: its own by name, the others by the address of the picture. parts: who has a percentage of the shelters. */
export async function showing() {
  const l = hanging(await adverts()), name = (a: Ad) => a.hash || a.id, parts: Record<string, number> = {};
  for (const a of l) if (a.part) parts[name(a)] = (parts[name(a)] || 0) + a.part;
  return { on: [...new Set(l.map(name))], parts }; // the same picture may have been uploaded twice: it hangs once, with what both have
}
export async function picture(hash: string) {
  const [p] = await (await db()).select({ type: ads.type, picture: ads.picture }).from(ads).where(eq(ads.hash, hash)).limit(1);
  return p?.picture && p.type && TYPES.includes(p.type) ? { type: p.type, picture: p.picture } : null;
}

const FULL = `Ως ${MOST} διαφημίσεις μαζί. Βγάλτε πρώτα μία.`;
const sum = (l: { share: number | null }[]) => l.reduce((n, a) => n + (a.share || 0), 0), loose = (l: Ad[]) => l.filter((a) => a.on && !a.pack);
/** The percentage that those in no package have together. */
export const divided = async () => sum(loose(await adverts()));
/** And that the packages have, at the moment when it is most. */
const promised = async () => reserved((await rows<Span & { share: number | null }>(sql`select running as on, (extract(epoch from starts) * 1000)::float8 as starts, (extract(epoch from ends) * 1000)::float8 as ends, share from packs`)));
/** Who gets which percentage of the shelters, all at once: null takes turns with the others. Whoever is not named keeps what they have. */
export async function divide(shares: Map<string, number | null>): Promise<string | null> {
  if ([...shares.values()].some((n) => n !== null && !(Number.isInteger(n) && n >= 1 && n <= 100))) return 'Τα ποσοστά είναι ακέραιοι, από 1 ως 100.';
  const all = (await adverts()).map((a) => ({ ...a, share: shares.has(a.id) ? shares.get(a.id)! : a.share })), theirs = await promised(), total = sum(loose(all)) + theirs, changed = all.filter((a) => shares.has(a.id));
  if (changed.some((a) => a.pack)) return 'Μια αφίσα σε πακέτο έχει το μερίδιό της από το ποσοστό του πακέτου.';
  if (total > 100) return `Μαζί κάνουν ${total}%${theirs ? `, με ${theirs}% για τα πακέτα` : ''}. Το πολύ 100%.`;
  if (changed.length) await (await db()).insert(ads).values(changed.map(({ id, on, share }) => ({ id, on, share }))).onConflictDoUpdate({ target: ads.id, set: { share: sql`excluded.share`, updatedAt: sql`now()` } });
  return null;
}
/** Whether one more in no package would hang. */
const room = (all: Ad[]) => hanging(all).length < MOST;
/** Each of these returns what is wrong, or null. */
export async function light(id: string, on: boolean): Promise<string | null> {
  const all = await adverts(), a = all.find((x) => x.id === id);
  if (!a) return 'Δεν υπάρχει πια.';
  if (on && !a.on && !a.pack && !room(all)) return FULL;
  const others = on && a.share && !a.pack ? sum(loose(all).filter((x) => x.id !== id)) + (await promised()) : 0;
  if (others + (a.share || 0) > 100) return `Έχει ${a.share}% και οι άλλες μαζί ${others}%. Λιγοστέψτε πρώτα κάποιο ποσοστό.`;
  const set = { on, updatedAt: sql`now()` };
  await (await db()).insert(ads).values({ id, on }).onConflictDoUpdate({ target: ads.id, set });
  return null;
}
/** A new one, or with an id a new name and, if there is one, a new picture. A new one starts switched off when there is no room for it. pack: where a new one belongs. */
export async function hangUp({ id, name, picture, pack = null }: { id?: string; name: string; picture?: Buffer; pack?: string | null }): Promise<{ error: string } | { id: string; on: boolean }> {
  const error = !name ? 'Γράψτε ένα όνομα.' : !id && !picture ? 'Διαλέξτε μια εικόνα.' : picture && wrong(picture);
  if (error) return { error };
  const d = await db(), all = await adverts(), file = picture && { picture, type: look(picture)!.type, hash: createHash('sha256').update(picture).digest('hex').slice(0, 24) };
  if (id) {
    const [r] = await d.update(ads).set({ name, ...file, updatedAt: sql`now()` }).where(and(eq(ads.id, id), isNotNull(ads.hash))).returning({ id: ads.id, on: ads.on });
    return r || { error: 'Δεν υπάρχει πια.' };
  }
  if (all.filter((a) => a.hash).length >= KEPT) return { error: `Χωράνε ως ${KEPT} δικές σας εικόνες. Σβήστε πρώτα μία.` };
  const made = { id: 'a' + randomBytes(6).toString('hex'), on: !!pack || room(all) };
  if (pack && !(await d.$count(packs, eq(packs.id, pack)))) return { error: 'Δεν υπάρχει πια τέτοιο πακέτο.' };
  await d.insert(ads).values({ ...made, name, packId: pack, ...file });
  return made;
}
/** The game's own can only be switched off. Says whether there was one. */
export const takeDown = async (id: string) => (await (await db()).delete(ads).where(and(eq(ads.id, id), isNotNull(ads.hash))).returning({ id: ads.id })).length > 0;
