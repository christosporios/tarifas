// What the page for advertisers says about the game, app/(text)/diafimistite: how many drive, and how the adverts on the cars' radios do.
// Everybody can read it, so there are only sums here, and no advert has a name.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { handy } from './handy';
import { HERE } from './live';
import { drove } from './period';
import { daily } from './stats';

const DAYS = 7; // so many bars
const ENOUGH = 20; // breaks, about five hours of them: before that the numbers of an advert say nothing yet
const SHOWN = 8; // adverts, the newest ones
const FRESH = 60_000;

export type Heard = { n: number; heard: number; people: number; opened: number | null }; // n: what it is called there. people: who heard it to the end. opened: and how many opened its link, null if it has none
export type Reach = {
  at: number; // when this was counted
  now: number; // driving at that moment, in all cities together, as everything here
  day: { players: number; hours: number; most: number }; // the last 24 hours. most: at the same time
  days: { day: string; players: number }[]; // of Athens, from the first one on which somebody played
  ads: Heard[];
  curious: number | null; // of those who heard an advert with a link to the end, the part that opened it, 0 to 1
};

/** Each advert in the last 24 hours that it was on, which is what one buys: for one that is still on those up to now, for one that is over its own. Without what an admin has played by hand. */
export async function radio(): Promise<Pick<Reach, 'ads' | 'curious'>> {
  const l = await rows<{ link: boolean; heard: number; people: number; opened: number; both: number }>(sql`
    with r as (select at, ad_id, max(at) over (partition by ad_id) as last from airings where not by_hand),
         w as (select at, ad_id from r where at > last - interval '24 hours'),
         h as (select ad_id, player_id, count(*) as n from w join hearings using (at) group by 1, 2),
         o as (select distinct ad_id, player_id from w join openings using (at))
    select a.link <> '' as link, coalesce((select sum(n) from h where ad_id = a.id), 0)::int as heard, (select count(*) from h where ad_id = a.id)::int as people,
           (select count(*) from o where ad_id = a.id)::int as opened, (select count(*) from h join o using (ad_id, player_id) where ad_id = a.id)::int as both
    from radio_ads a where (select count(*) from w where ad_id = a.id) >= ${ENOUGH} order by a.created_at, a.id`);
  const linked = l.filter((a) => a.link), people = linked.reduce((n, a) => n + a.people, 0);
  return {
    ads: l.map((a, i): Heard => ({ n: i + 1, heard: a.heard, people: a.people, opened: a.link ? a.opened : null })).slice(-SHOWN),
    curious: people ? linked.reduce((n, a) => n + a.both, 0) / people : null,
  };
}

export async function measure(): Promise<Reach> {
  const [[{ n }], [day], days, ads] = await Promise.all([
    rows<{ n: number }>(sql`select count(distinct player_id)::int as n from sessions where ${HERE}`),
    rows<Reach['day']>(sql`
      select count(distinct player_id)::int as players, coalesce(sum(seconds) filter (where started_at > now() - interval '24 hours'), 0)::float8 / 3600 as hours, coalesce((select max(n) from (select sum(free + paid) as n from (select at, free, paid from crowd union all select at, free, paid from towns) c where at > now() - interval '24 hours' group by at) m), 0)::int as most
      from sessions where ${drove(sql`now() - interval '24 hours'`)}`),
    daily(DAYS),
    radio(),
  ]), first = days.findIndex((d) => d.players);
  return { at: Date.now(), now: n, day, days: first < 0 ? [] : days.slice(first).map(({ day, players }) => ({ day, players })), ...ads };
}
/** Null as long as the database has not said anything: the page can do without. */
export const reach = handy<Reach | null>('reach', measure, null, FRESH);
