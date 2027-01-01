// Packages of adverts: everything of one advertiser together, from one moment to another. Posters in the bus shelters (lib/ads.ts), adverts on the cars' radios (lib/radio.ts) and passengers of theirs, who are written in the code
// (`sponsor` in src/game/guests.js) and are put into a package here. Of each kind there may be several, and they take turns. What an advertiser sees of all this is in lib/results.ts.
import { randomBytes } from 'node:crypto';
import { and, eq, isNotNull, sql } from 'drizzle-orm';
import { ads, packGuests, packs, radioAds } from '../db/schema';
import { GUESTS } from '../src/game/guests.js';
import { divided } from './ads';
import { db, rows } from './db';
import { address } from './radio';
import { RUNS, type Span, reserved, state } from './runs';
import { settled } from './settings';
import { child } from './terms';

export const KEPT = 60; // packages at most, also those that are over
export type Pack = Span & { id: string; name: string; link: string; small: string; adults: boolean; share: number | null; key: string; shared: boolean; guests: string[] };

const book = GUESTS as Record<string, { sponsor?: true; person: { name: string } }>;
/** The passengers that can be put into one. Left out of a release, one no longer comes, whatever stands in the database. */
export const sponsored = () => Object.entries(book).flatMap(([id, g]) => (g.sponsor ? [{ id, name: g.person.name }] : []));
/** What a passenger is called, also one who has left the code since. */
export const called = (guest: string) => book[guest]?.person.name ?? guest;

const ms = (what: string) => sql.raw(`(extract(epoch from p.${what}) * 1000)::float8`);
/** All of them, the newest first. */
export const allPacks = () => rows<Pack>(sql`
  select p.id, p.name, p.link, p.small, p.adults, p.running as on, ${ms('starts')} as starts, ${ms('ends')} as ends, p.share, p.key, p.shared,
    coalesce((select json_agg(g.guest order by g.guest) from pack_guests g where g.pack_id = p.id), '[]'::json) as guests
  from packs p order by p.created_at desc, p.id`);

/** A moment as somebody in Athens writes it: 2027-01-08T10:00. Null: that is none. Of the hour that comes twice in October it is the first. */
export function instant(s: string): number | null {
  const [, day, time] = s.trim().match(/^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)(?::\d\d)?$/) || [], want = Date.parse(`${day}T${time}:00Z`);
  if (!want || new Date(want).toISOString().slice(0, 16) !== `${day}T${time}`) return null; // the 31st of February
  for (const ahead of [3, 2]) if (typed(want - ahead * 3600e3) === `${day}T${time}`) return want - ahead * 3600e3;
  return null; // the hour that is left out in March
}
/** And back, as a field for a moment wants it. */
export const typed = (t: number) => new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16).replace(' ', 'T');

/** What is left out stays as it is. starts, ends: null for none. */
export type Change = { id?: string; name?: string; link?: string; small?: string; adults?: boolean; on?: boolean; starts?: number | null; ends?: number | null; share?: number | null; shared?: boolean };
/** A new one, switched off, or with an id other settings. */
export async function keepPack({ id, ...sent }: Change): Promise<{ error: string } | { id: string }> {
  const to: Omit<Change, 'id'> = Object.fromEntries(Object.entries(sent).filter(([, v]) => v !== undefined));
  const all = await allPacks(), was = all.find((p) => p.id === id);
  if (id && !was) return { error: 'Δεν υπάρχει πια.' };
  if (!id && all.length >= KEPT) return { error: `Χωράνε ως ${KEPT} πακέτα. Σβήστε πρώτα ένα.` };
  const now = { name: '', link: '', small: '', adults: false, on: false, starts: null, ends: null, share: null, shared: true, ...was, ...to }, link = address(now.link);
  if (!now.name) return { error: 'Γράψτε ένα όνομα.' };
  if (link === null) return { error: 'Ο σύνδεσμος δεν ανοίγει. Γράψτε τον όπως στον browser, π.χ. althyna.com.' };
  if (now.starts !== null && now.ends !== null && now.ends <= now.starts) return { error: 'Τελειώνει πριν αρχίσει.' };
  if (now.share !== null && !(Number.isInteger(now.share) && now.share >= 1 && now.share <= 100)) return { error: 'Το ποσοστό είναι ακέραιος, από 1 ως 100.' };
  if (to.on && state(now) === 'over') return { error: 'Έχει τελειώσει. Αλλάξτε πρώτα το τέλος.' };
  const others = all.filter((p) => p.id !== id), most = reserved([...others, now]), loose = await divided();
  if (now.on && now.share && most + loose > 100) return { error: `Μαζί με τα άλλα πακέτα και τις αφίσες με δικό τους ποσοστό κάνουν ${most + loose}% των στάσεων. Το πολύ 100%.` };
  const set = { name: now.name, link, small: now.small, adults: now.adults, on: now.on, starts: now.starts === null ? null : new Date(now.starts), ends: now.ends === null ? null : new Date(now.ends), share: now.share, shared: now.shared }, d = await db();
  if (id) return (await d.update(packs).set({ ...set, updatedAt: sql`now()` }).where(eq(packs.id, id)).returning({ id: packs.id }))[0] || { error: 'Δεν υπάρχει πια.' };
  const made = 'p' + randomBytes(6).toString('hex');
  await d.insert(packs).values({ id: made, ...set, key: secret() });
  return { id: made };
}
const secret = () => randomBytes(18).toString('base64url'); // 144 bits: nobody guesses it
/** Another address for the advertiser's page: whoever has the old one finds nothing there. */
export async function newKey(id: string): Promise<string | null> {
  const [r] = await (await db()).update(packs).set({ key: secret(), shared: true, updatedAt: sql`now()` }).where(eq(packs.id, id)).returning({ key: packs.key });
  return r?.key ?? null;
}
/** Its posters and radio adverts stay, switched off and in no package. What was counted for the passengers goes, and so does the advertiser's page. */
export async function dropPack(id: string): Promise<boolean> {
  return (await db()).transaction(async (t) => {
    await t.update(ads).set({ on: false, packId: null }).where(eq(ads.packId, id));
    await t.update(radioAds).set({ on: false, packId: null }).where(eq(radioAds.packId, id));
    return (await t.delete(packs).where(eq(packs.id, id)).returning({ id: packs.id })).length > 0;
  });
}

export type What = 'poster' | 'radio' | 'guest';
/** Puts something into a package, or with null takes it out of the one it is in. What comes out is switched off: outside it would go on for ever. A poster has no percentage of its own in there. Says what is wrong, or null. */
export async function putIn(what: What, id: string, pack: string | null): Promise<string | null> {
  const d = await db(), gone = 'Δεν υπάρχει πια.';
  if (pack && !(await d.$count(packs, eq(packs.id, pack)))) return gone;
  if (what === 'guest') {
    if (pack && !sponsored().some((g) => g.id === id)) return 'Δεν υπάρχει τέτοιος ειδικός επιβάτης στο παιχνίδι.';
    if (pack) await d.insert(packGuests).values({ guest: id, packId: pack }).onConflictDoUpdate({ target: packGuests.guest, set: { packId: pack } });
    else await d.delete(packGuests).where(eq(packGuests.guest, id));
    return null;
  }
  const out = pack ? {} : { on: false }, set = { packId: pack, ...out, updatedAt: sql`now()` };
  const done = what === 'poster'
    ? await d.update(ads).set({ ...set, share: null }).where(and(eq(ads.id, id), isNotNull(ads.hash), ...(pack ? [] : [isNotNull(ads.packId)]))).returning({ id: ads.id }) // the game's own stay where they are
    : await d.update(radioAds).set(set).where(and(eq(radioAds.id, id), ...(pack ? [] : [isNotNull(radioAds.packId)]))).returning({ id: radioAds.id });
  return done.length ? null : gone;
}

// ---- for the game
export type Sponsor = { guest: string; pack: string; name: string; link: string; small?: string; adults?: true; until?: number };
/** Whether any package that runs has a passenger: every page asks every half a minute, and on most days there is none. */
const some = () => rows(sql`select 1 from pack_guests g join packs p on p.id = g.pack_id where ${RUNS} limit 1`).then((l) => l.length > 0);
/** Which passengers of advertisers may come to this player now: those of the packages that run, without whom they have met in the same one. */
export async function sponsors(player: string): Promise<Sponsor[]> {
  const known = new Set(sponsored().map((g) => g.id));
  if (!known.size || !(await some())) return [];
  const minor = child((await settled()).quiet[player] || 0); // they have said so on the wireless. What their browser says of their age no longer counts
  const l = await rows<{ guest: string; pack: string; name: string; link: string; small: string; adults: boolean; ends: number | null }>(sql`
    select g.guest, p.id as pack, p.name, p.link, p.small, p.adults, ${ms('ends')} as ends from pack_guests g join packs p on p.id = g.pack_id
    where ${RUNS} and not exists (select 1 from meetings m where m.pack_id = p.id and m.guest = g.guest and m.player_id = ${player}::uuid) order by g.guest`);
  return l.filter((g) => known.has(g.guest) && !(g.adults && minor)).map(({ small, adults, ends, ...g }) => ({ ...g, ...(small && { small }), ...(adults && { adults }), ...(ends !== null && { until: ends }) }));
}
/** The same for an admin who tries the ride with one of them, whether the package runs or not and as often as they like. */
export const tried = async (guest: string): Promise<Sponsor[]> => (await allPacks()).filter((p) => book[guest]?.sponsor && p.guests.includes(guest)).map(({ id, name, link, small }) => ({ guest, pack: id, name, link, ...(small && { small }) }));
/** One of them has got in. pack: whose they were when they waved, and that is what the driver sees. It may be over by then, or have lost them to another one, but not for longer than somebody stands at the kerb.
    Whoever opens the page anew on the way tells us again, under another name for the ride: that is the same meeting. */
export async function gotIn(player: string, ride: string, guest: string, pack: string) {
  if (!book[guest]?.sponsor) return;
  const its = sql`r.id = ${ride}::uuid and r.player_id = ${player}::uuid`;
  if ((await rows(sql`update meetings m set ride = r.id from rides r where ${its} and m.pack_id = ${pack} and m.guest = ${guest} and m.player_id = r.player_id returning 1`)).length) return;
  await rows(sql`
    insert into meetings (ride, pack_id, guest, player_id, city) select r.id, p.id, ${guest}, r.player_id, s.city from rides r join sessions s on s.id = r.session_id, packs p
    where ${its} and p.id = ${pack} and (p.starts is null or p.starts <= now()) and (p.ends is null or p.ends > now() - interval '1 hour') and (p.running or p.updated_at > now() - interval '1 hour') on conflict do nothing`);
}
/** They have paid. */
export const droveThem = async (player: string, ride: string) => void (await rows(sql`update meetings set done = true where ride = ${ride}::uuid and player_id = ${player}::uuid and not done`));
/** The driver has opened the link. Every time counts, up to twenty, as on the radio. */
export const openedTheirs = async (player: string, ride: string) => void (await rows(sql`update meetings set opened = least(opened + 1, 20) where ride = ${ride}::uuid and player_id = ${player}::uuid`));
