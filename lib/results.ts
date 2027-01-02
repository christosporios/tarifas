// What an advertiser sees of their package (lib/packs.ts), at an address that only they were given: app/(text)/apotelesmata. Whoever has that address can read it, so there are only sums here:
// nothing about any one player, nothing that somebody said, and nothing of other advertisers.
import { sql } from 'drizzle-orm';
import { SIGNS, mapOf } from '../src/cities/signs.js';
import { ALL } from '../src/world/posters.js';
import { adverts } from './ads';
import { running } from './cities';
import { type OnAir, onAir } from './city';
import { rows } from './db';
import { byDay, nextBreak } from './figures';
import { handy } from './handy';
import { type Pack, allPacks, called } from './packs';
import { type State, runs, state } from './runs';
import { settled } from './settings';

const FRESH = 10_000; // milliseconds: however many look at one, the database is asked no more often

type Clicks = { opened: number; openers: number }; // how often the link was opened, and by how many different players
export type Times = { heard: number; met: number; opened: number };
export type Spot = Clicks & { name: string; hash: string; gain: number; link: boolean; secs: number; times: number; heard: number; people: number }; // times: it went out. heard: from beginning to end, by so many different people
export type Guest = Clicks & { name: string; met: number; people: number; done: number }; // met: got into a cab. done: were driven all the way
/** The next break of one city that has one of their adverts. at: its first word, for which somebody has to have the radio on. now: one is on the air. late: it is due, and waits for somebody who listens. over: the campaign ends before it. silent: the city does not answer. */
export type Break = { city: string; is: 'at'; at: number } | { city: string; is: 'now' | 'late' | 'over' | 'silent' };
export type Results = {
  at: number; name: string; state: State; starts: number | null; ends: number | null; link: boolean; // link: whether their passengers have one
  radio: { spots: Spot[]; heard: number; people: number } & Clicks;
  guests: { list: Guest[]; met: number; people: number } & Clicks;
  posters: { pictures: { name: string; hash: string }[]; percent: number | null; shelters: number | null }; // null: they take turns with others, and nobody has counted
  hours: ({ at: number } & Times)[]; // when each began, those in which there was anything
  days: ({ day: string } & Times)[]; // the same by the days of Athens
};

/** every: minutes of music between two. */
export type Breaks = { every: number; next: Break[] };
/** When the cities that everybody may drive in have their next break, of those in which an advert of this package plays. Null: it does not play now, or has no advert that is on. Only for the advertiser's page: the cities are asked. */
export async function breaks(p: Pack, ask: (city: string) => Promise<OnAir | null> = onAir): Promise<Breaks | null> {
  if (!runs(p)) return null;
  const on = await rows<{ city: string | null }>(sql`select distinct only_in as city from radio_ads where pack_id = ${p.id} and playing`);
  if (!on.length) return null;
  const [open, { breaks: every }] = await Promise.all([running(), settled()]), theirs = open.filter((id) => on.some(({ city }) => !city || city === id || city === mapOf(id)));
  return { every, next: await Promise.all(theirs.map(async (id) => { const air = await ask(id); return { city: SIGNS[id].is, ...nextBreak(air, Date.now(), p.ends) }; })) };
}

/** Without what an admin has played by hand, and without what a radio advert did while it was in no package or in another one. */
export async function results(p: Pack): Promise<Results> {
  const out = sql`w as (select at, ad_id from airings where pack_id = ${p.id} and not by_hand)`; // what went out for this package, wherever the advert was before and is now
  const [spots, [air], guests, [all], hours, posters] = await Promise.all([
    rows<Spot>(sql`
      with ${out}, h as (select ad_id, count(*)::int as heard, count(distinct player_id)::int as people from w join hearings using (at) group by 1), o as (select ad_id, sum(times)::int as opened, count(distinct player_id)::int as openers from w join openings using (at) group by 1)
      select a.name, a.hash, a.gain::float8 as gain, a.link <> '' as link, a.secs::float8 as secs, (select count(*) from w where ad_id = a.id)::int as times, coalesce(h.heard, 0) as heard, coalesce(h.people, 0) as people, coalesce(o.opened, 0) as opened, coalesce(o.openers, 0) as openers
      from radio_ads a left join h on h.ad_id = a.id left join o on o.ad_id = a.id where a.pack_id = ${p.id} or a.id in (select ad_id from w) order by a.created_at, a.id`),
    rows<{ people: number; openers: number }>(sql`with ${out} select (select count(distinct player_id) from w join hearings using (at))::int as people, (select count(distinct player_id) from w join openings using (at))::int as openers`),
    rows<Omit<Guest, 'name'> & { guest: string }>(sql`
      select guest, count(m.ride)::int as met, count(distinct player_id)::int as people, (count(*) filter (where done))::int as done, coalesce(sum(opened), 0)::int as opened, (count(distinct player_id) filter (where opened > 0))::int as openers
      from (select guest from pack_guests where pack_id = ${p.id} union select guest from meetings where pack_id = ${p.id}) g left join (select * from meetings where pack_id = ${p.id}) m using (guest) group by guest order by guest`),
    rows<{ people: number; openers: number }>(sql`select count(distinct player_id)::int as people, (count(distinct player_id) filter (where opened > 0))::int as openers from meetings where pack_id = ${p.id}`),
    rows<Results['hours'][number]>(sql`
      with ${out}, e as (
        select at, 1 as heard, 0 as met, 0 as opened from w join hearings using (at) union all select at, 0, 0, times from w join openings using (at) union all select at, 0, 1, opened from meetings where pack_id = ${p.id})
      select (extract(epoch from date_trunc('hour', at)) * 1000)::float8 as at, sum(heard)::int as heard, sum(met)::int as met, sum(opened)::int as opened from e group by 1 order by 1`),
    adverts(),
  ]);
  const sum = <K extends string>(l: Record<K, number>[], k: K) => l.reduce((n, x) => n + x[k], 0), pictures = posters.filter((a) => a.on && a.hash && a.pack?.id === p.id).map((a) => ({ name: a.name, hash: a.hash! })), percent = pictures.length ? p.share : null;
  return {
    at: Date.now(), name: p.name, state: state(p), starts: p.starts, ends: p.ends, link: !!p.link,
    radio: { spots, heard: sum(spots, 'heard'), people: air.people, opened: sum(spots, 'opened'), openers: air.openers },
    guests: { list: guests.map(({ guest, ...g }) => ({ name: called(guest), ...g })), met: sum(guests, 'met'), people: all.people, opened: sum(guests, 'opened'), openers: all.openers },
    posters: { pictures, percent, shelters: percent && Math.round((ALL * percent) / 100) }, hours, days: byDay(hours),
  };
}

export type Seen = Results & { breaks: Breaks | null };
const all = async (p: Pack): Promise<Seen> => { const [r, next] = await Promise.all([results(p), breaks(p)]); return { ...r, breaks: next }; };
const known = new Map<string, () => Promise<Seen | null>>();
/** The package behind such an address, asked each time so that one that was closed is closed at once. Null: there is none, or its page is switched off. */
export async function behind(key: string): Promise<Seen | null> {
  const p = /^[\w-]{24}$/.test(key) && (await allPacks()).find((x) => x.key === key && x.shared);
  if (!p) return null;
  const what = JSON.stringify(p); // changed in the panel: counted anew
  if (!known.has(what)) {
    if (known.size > 200) known.clear();
    known.set(what, handy<Seen | null>('results', () => all(p), null, FRESH));
  }
  return known.get(what)!().then((r) => r || all(p));
}
