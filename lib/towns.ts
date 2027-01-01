// All cities side by side, as they are at this moment, for the first page of /admin. Everything else there that is about one city is about the one that the panel is in.
import { sql } from 'drizzle-orm';
import { FIRST, SIGNS } from '../src/cities/signs.js';
import { type Headcount, type Id, built, count, everywhere } from './city';
import { rows } from './db';
import type { Jam } from '../server/jam';
import { type Doors, doors } from './doors';
import { today } from './guard';
import { kept } from './minute';
import { TODAY } from './period';
import { settled } from './settings';
import { shifts } from './shifts';
import { byCity } from './stats';

/** now: null when its city server does not answer, or there is none yet. jams: only if there are any. players, rides: of today. */
export type Town = { id: Id; is: string; doors: Doors; now: (Pick<Headcount, 'free' | 'paid' | 'licences' | 'waiting'> & { jams?: Jam[] }) | null; players: number; rides: number };
/** players: of today in all of them, everybody once. both: of those, in more than one. */
export type Towns = { list: Town[]; players: number; both: number };

/** Goes through all of today's rides and shifts, and every open page of /admin asks for it twice a minute. */
const apart = kept(byCity);
/** running: what the city servers say, where somebody has just asked them. */
export async function towns(running?: Awaited<ReturnType<typeof everywhere>>): Promise<Towns> {
  const ids = built(), [run, today, set] = await Promise.all([running || everywhere(), apart(TODAY), Promise.all(ids.map((id) => settled(id)))]);
  return {
    players: today.players, both: today.both,
    list: ids.map((id, i) => {
      const s = run.find((r) => r.city === id)?.now, { free, paid, licences, waiting } = s ? count(s) : ({} as Headcount), day = today.list.find((d) => d.city === id);
      return { id, is: SIGNS[id].is, doors: doors(id, set[i]), now: s ? { free, paid, licences, waiting, ...(s.traffic?.jams?.length && { jams: s.traffic.jams }) } : null, players: day?.players || 0, rides: day?.rides || 0 };
    }),
  };
}

/** One city's day so far. fresh: of its players, those on the first day of their game. also: those who drove in another city today as well. shift: minutes of the middle one. Then the queue: how many got in from it, the minutes that the middle one and the longest of them waited, and for how many the time they were told came true. */
export type Day = { players: number; fresh: number; also: number; hours: number; rides: number; shift: number; waited: number; wait: number | null; longest: number | null; right: number };
export async function day(city: string = FIRST): Promise<Day> {
  const on = (col: string) => sql`(${sql.raw(col)} at time zone 'Europe/Athens')::date = ${today}`;
  const [r] = await rows<Day>(sql`
    with s as (select id, player_id, seconds from sessions where city = ${city} and ${on('started_at')}), one as (${shifts(sql`city = ${city} and ${on('started_at')}`)}), m as (select distinct player_id from sessions where city = ${city} and (${on('started_at')} or ${on('drove_at')})), w as (select minutes, minutes between told_from and told_to as right from waits where city = ${city} and ${on('created_at')})
    select (select count(*) from m)::int as players,
           (select count(*) from players p where ${on('p.created_at')} and id in (select player_id from s))::int as fresh,
           (select count(distinct player_id) from sessions o where o.city <> ${city} and (${on('o.started_at')} or ${on('o.drove_at')}) and o.player_id in (select player_id from m))::int as also,
           (select coalesce(sum(seconds), 0) from s)::float / 3600 as hours, (select count(*) from rides where outcome = 'paid' and session_id in (select id from s))::int as rides,
           (select coalesce(percentile_cont(0.5) within group (order by seconds), 0) from one)::float / 60 as shift,
           (select count(*) from w)::int as waited, (select percentile_cont(0.5) within group (order by minutes) from w)::float as wait, (select max(minutes) from w)::float as longest, (select count(*) from w where "right")::int as "right"`);
  return r;
}
