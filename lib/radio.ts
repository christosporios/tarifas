// Adverts on the cars' radios: what /admin/radio sets up, what the city server reads and writes down (server/adverts.ts), and how many heard them.
import { FIRST, isCity, mapOf } from '../src/cities/signs.js';
import { createHash, randomBytes } from 'node:crypto';
import { type SQL, eq, sql } from 'drizzle-orm';
import { airings, packs, radioAds } from '../db/schema';
import { type Airing, type Spot, due } from '../server/adverts';
import { LIMIT, LONGEST } from '../src/game/onair.js';
import type { OnAir } from './city';
import { db, early, rows } from './db';
import { RUNS, type Span, runs } from './runs';

export const KEPT = 40;

const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] } as Record<number, number[]>; // by the version
const KBITS = { 3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] } as Record<number, number[]>;
/** One frame of an MP3: its bytes and its seconds. Null if none begins here. */
function frame(b: Buffer, i: number) {
  if (i + 4 > b.length || b[i] !== 0xff || (b[i + 1] & 0xe6) !== 0xe2) return null; // eleven bits that are always set, and layer three
  const v = (b[i + 1] >> 3) & 3, rate = RATES[v]?.[(b[i + 2] >> 2) & 3], kbit = KBITS[v === 3 ? 3 : 2][b[i + 2] >> 4], samples = v === 3 ? 1152 : 576;
  return rate && kbit ? { bytes: Math.floor((samples * 125 * kbit) / rate) + ((b[i + 2] >> 1) & 1), secs: samples / rate } : null;
}
/** How long an MP3 plays, counted by its frames and not by what it says. Null if it is something else. */
export function length(b: Buffer): number | null {
  let i = 0, secs = 0, heard = 0;
  while (b.toString('latin1', i, i + 3) === 'ID3' && i + 10 <= b.length) i += 10 + ((b[i + 6] & 127) << 21) + ((b[i + 7] & 127) << 14) + ((b[i + 8] & 127) << 7) + (b[i + 9] & 127); // title, cover and so on
  const from = i;
  while (i < b.length) {
    const f = frame(b, i);
    if (!f || (i + f.bytes < b.length - 128 && !frame(b, i + f.bytes))) i++; // two bytes that look like a frame are not one yet: another has to follow
    else (secs += f.secs), (heard += f.bytes), (i += f.bytes);
  }
  return secs > 0.2 && heard > (b.length - from) * 0.7 ? secs : null;
}

export type RadioAd = { id: string; name: string; link: string; city: string | null; on: boolean; secs: number; gain: number; hash: string; times: number; heard: number; people: number; opened: number; openers: number; last: number | null; pack: (Span & { id: string; name: string }) | null }; // pack: the package of an advertiser that it belongs to (lib/packs.ts)
/** All of them, with how often each went out, how often it was heard to the end, how often its link was opened, and by how many different people. */
export const radioAdverts = () => rows<RadioAd>(sql`
  select a.id, a.name, a.link, a.only_in as city, a.playing as on, a.secs::float8 as secs, a.gain::float8 as gain, a.hash, r.times, r.last, h.heard, h.people, o.opened, o.openers,
    case when p.id is not null then json_build_object('id', p.id, 'name', p.name, 'on', p.running, 'starts', extract(epoch from p.starts) * 1000, 'ends', extract(epoch from p.ends) * 1000) end as pack
  from radio_ads a left join packs p on p.id = a.pack_id
  cross join lateral (select count(*)::int as times, (extract(epoch from max(at)) * 1000)::float8 as last from airings where ad_id = a.id) r
  cross join lateral (select count(*)::int as heard, count(distinct player_id)::int as people from hearings join airings using (at) where ad_id = a.id) h
  cross join lateral (select coalesce(sum(o.times), 0)::int as opened, count(distinct player_id)::int as openers from openings o join airings using (at) where ad_id = a.id) o
  order by a.created_at, a.id`);
export type Aired = { at: number; name: string; city: string; pack: string | null; byHand: boolean; radios: number; heard: number; opened: number };
/** The last ones that went out. pack: the name of the package for which it did, also if the advert is in another one by now. */
export const aired = (n = 20) => rows<Aired>(sql`
  select (extract(epoch from r.at) * 1000)::float8 as at, a.name, r.city, p.name as pack, r.by_hand as "byHand", r.radios, (select count(*) from hearings where at = r.at)::int as heard, (select coalesce(sum(times), 0) from openings where at = r.at)::int as opened
  from airings r join radio_ads a on a.id = r.ad_id left join packs p on p.id = r.pack_id order by r.at desc limit ${n}`);
export type Day = { day: string; id: string; name: string; pack: string | null; times: number; heard: number; people: number; opened: number };
/** The same by day in Athens, for the last two weeks. */
export const daily = () => rows<Day>(sql`
  select (r.at at time zone 'Europe/Athens')::date::text as day, a.id, a.name, string_agg(distinct p.name, ', ') as pack, count(distinct r.at)::int as times, count(h.player_id)::int as heard, count(distinct h.player_id)::int as people,
    coalesce(sum(h.times), 0)::int as opened
  from airings r join radio_ads a on a.id = r.ad_id left join packs p on p.id = r.pack_id left join (select at, player_id, 0 as times from hearings union all select at, null, sum(times) from openings group by at) h on h.at = r.at
  where r.at > now() - interval '14 days' group by 1, a.id order by 1 desc, a.created_at, a.id`);
export async function recording(hash: string) {
  return (await (await db()).select({ sound: radioAds.sound }).from(radioAds).where(eq(radioAds.hash, hash)).limit(1))[0]?.sound;
}

/** What an admin has typed as a link, in full. Null if a browser could not open it. */
export function address(s: string): string | null {
  if (!s) return '';
  const full = /^https?:\/\//i.test(s) ? s : 'https://' + s;
  try {
    const { hostname, username } = new URL(full);
    return /[^.]\.[^.]/.test(hostname) && !username && !/\s/.test(s) ? full : null;
  } catch {
    return null;
  }
}
export type Change = { id?: string; name: string; link?: string; city?: string | null; sound?: Buffer; gain?: number; pack?: string | null }; // pack: where a new one belongs. city: the only one that hears it, null for all of them. Left out it stays as it is, and a new one is for all
/** A new one, or with an id a new name, another link and, if there is one, another recording. A new one is switched off. Says what is wrong, or null. gain: measured by the page in /admin. */
export async function keep({ id, name, link: typed = '', city, sound, gain = 1, pack = null }: Change): Promise<string | null> {
  const link = address(typed);
  if (!name) return 'Γράψτε ένα όνομα.';
  if (city && !isCity(city)) return 'Δεν υπάρχει τέτοια πόλη.';
  if (link === null) return 'Ο σύνδεσμος δεν ανοίγει. Γράψτε τον όπως στον browser, π.χ. althyna.com.';
  if (!id && !sound) return 'Διαλέξτε ένα αρχείο.';
  if (sound && sound.length > LIMIT) return `Το αρχείο είναι πολύ βαρύ: ως ${LIMIT / 1e6} MB.`;
  const secs = sound && length(sound);
  if (sound && !secs) return 'Μόνο αρχεία MP3.';
  if (secs && (secs < 1 || secs > LONGEST + 0.5)) return `Από 1 ως ${LONGEST} δευτερόλεπτα. Αυτή κρατάει ${Math.round(secs)}.`;
  const d = await db(), file = sound && { sound, secs: secs!, gain: Math.min(8, Math.max(0.2, gain || 1)), hash: createHash('sha256').update(sound).digest('hex').slice(0, 24) };
  if (id) return (await d.update(radioAds).set({ name, link, city, ...file, updatedAt: sql`now()` }).where(eq(radioAds.id, id)).returning({ id: radioAds.id })).length ? null : 'Δεν υπάρχει πια.';
  if ((await d.$count(radioAds)) >= KEPT) return `Χωράνε ως ${KEPT}. Σβήστε πρώτα μία.`;
  if (pack && !(await d.$count(packs, eq(packs.id, pack)))) return 'Δεν υπάρχει πια τέτοιο πακέτο.';
  await d.insert(radioAds).values({ id: 'r' + randomBytes(6).toString('hex'), name, link, city, packId: pack, ...file! });
  return null;
}
/** These say whether there was one. */
export const turnOn = async (id: string, on: boolean) => (await (await db()).update(radioAds).set({ on, updatedAt: sql`now()` }).where(eq(radioAds.id, id)).returning({ id: radioAds.id })).length > 0;
/** Together with everything that was counted for it. */
export const drop = async (id: string) => (await (await db()).delete(radioAds).where(eq(radioAds.id, id)).returning({ id: radioAds.id })).length > 0;

// ---- for the city servers: each has breaks of its own
/** Everything that can go out there, also what is switched off: an admin may play that by hand. on: also that the package runs in which it is. */
export async function spots(city: string = FIRST): Promise<Spot[]> {
  const ask = (on: SQL, of: SQL, from: SQL) => rows<Spot>(sql`
    select a.id, a.name, a.link, a.hash, a.secs::float8 as secs, a.gain::float8 as gain, ${on} as on, ${of} as pack, coalesce((select extract(epoch from max(at)) * 1000 from airings where ad_id = a.id and city = ${city}), 0)::float8 as last
    from radio_ads a ${from} where a.only_in is null or a.only_in in (${city}, ${mapOf(city)}) order by a.created_at, a.id`);
  const l = await ask(sql`(a.playing and (p.id is null or ${RUNS}))`, sql`p.id`, sql`left join packs p on p.id = a.pack_id`)
    .catch((e) => (early(e) ? ask(sql`a.playing`, sql`null::text`, sql``) : Promise.reject(e))); // a city on a machine of its own can be there before the packages are in the database
  return l.map((s) => ({ ...s, last: Math.round(s.last) }));
}
/** What a city hears next, or what is on there. all: radioAdverts(). It goes by what will run by then: a package may begin before the next break. */
export async function coming(all: RadioAd[], now: OnAir | null, city: string = FIRST): Promise<RadioAd[]> {
  if (now?.air) return all.filter((a) => a.id === now.air!.id);
  if (!now?.next) return [];
  const at = Math.max(Date.now(), now.next.at), of = new Map(all.map((a) => [a.id, a]));
  return due((await spots(city)).flatMap(({ id, last }) => { const a = of.get(id); return a ? [{ id, last, on: a.on && (!a.pack || runs(a.pack, at)), pack: a.pack?.id }] : []; })).map(({ id }) => of.get(id)!);
}
/** When the last break was over, without those that an admin has started. 0 if there was none. */
export async function lastBreak(city: string = FIRST): Promise<number> {
  const [r] = await rows<{ t: number | null }>(sql`select (extract(epoch from max(at + secs * interval '1 second')) * 1000)::float8 as t from airings join radio_ads a on a.id = ad_id where not by_hand and city = ${city}`);
  return Math.round(r.t || 0);
}
export async function wentOut({ id, at, byHand, radios }: Airing, city: string = FIRST) {
  const put = (what: SQL, pack: SQL) => rows(sql`insert into airings (at, ad_id, city, by_hand, radios${what}) select ${new Date(at).toISOString()}::timestamptz, a.id, ${city}, ${byHand}, ${radios}::int${pack} from radio_ads a where a.id = ${id} on conflict do nothing`);
  await put(sql`, pack_id`, sql`, a.pack_id`).catch((e) => (early(e) ? put(sql``, sql``) : Promise.reject(e))); // see spots
}
/** Somebody heard it to the end. Once is enough, and somebody we do not know has no row to belong to. */
export async function wasHeard(at: number, player: string) {
  await rows(sql`insert into hearings (at, player_id) select ${new Date(at).toISOString()}::timestamptz, id from players where id = ${player}::uuid on conflict do nothing`);
}
/** Somebody opened its link. Every time counts, up to twenty: a key that is held or a page that lies fills no table. */
export async function wasOpened(at: number, player: string) {
  await rows(sql`insert into openings (at, player_id) select ${new Date(at).toISOString()}::timestamptz, id from players where id = ${player}::uuid
    on conflict (at, player_id) do update set times = least(openings.times + 1, 20)`);
}
