// The money inside the game: what the rides bring, what the passengers keep of it, what the drivers buy and what stays in their pockets. None of it is real: what the players pay us is in lib/money.ts.
// What somebody has in their pocket stands in `saves` since 27 December 2026, as their browser says it (lib/saves.ts). Here it is, for all of the time before as well, what their rides brought less what they were seen to pay, of as many days as those notes are kept.
import { sql } from 'drizzle-orm';
import { PRICES } from '../src/game/bought.js';
import { rows } from './db';
import { NOTES } from './kept';
import { HERE } from './live';
import { period } from './period';

/** What money goes for, on six shelves. The names are those of PRICES, of the cabs and of all that one sees on them (src/game/cars.js), of what goes into the tank (can: on the road, at twice the price), of the children with carols and whoever washes the windscreen, who both get a euro, of the nail salons, of the panel beater in the garage, of the alcohol test with its fines, and of the fine for a crash before the eyes of a patrol car (patrol: the notes have both as check). */
export const SHELVES = { gps: ['gps', 'atlas'], garage: ['car', 'looks', 'engine', 'tyres', 'brakes', 'meter', 'pos', 'melody', 'truck', 'limo', 'wheezy', 'panel'], petrol: ['petrol', 'premium', 'can'], cab: ['doily', 'fan', 'lights', 'leopard', 'fringe', 'dog', 'magnet', 'tree', 'salon'], food: ['cigar', 'coffee', 'souvlaki', 'bougatsa', 'nuts'], street: ['kalanta', 'washer', 'check', 'patrol'] } as const;
export type Shelf = keyof typeof SHELVES;
export type Ware = (typeof SHELVES)[Shelf][number];
export const LOSSES = ['crash', 'dents', 'arrow', 'asked', 'swap', 'nocard', 'fee'] as const;
export type Loss = (typeof LOSSES)[number];
/** Euros: what a pocket is sorted by. The middle ones are the prices of the brakes, the tyres and the GPS. */
export const EDGES = [10, 20, PRICES.brakes, PRICES.tyres, PRICES.gps, 200];
/** Good rides from which on a driver has each rank (RANKS in src/game/fares.js), and what it is called. */
export const RANKS: [from: number, name: string][] = [[0, 'Πρωτάρης'], [4, 'Του κέντρου'], [9, 'Παλιός'], [15, 'Ταρίφας']];
const PURSE = 100, SHORT = 15, SHIFT = 60; // euros and seconds: a page can say what it likes, and no ride brings more or is over sooner. Seconds that a shift has at least, to count for what an hour brings
export const price = (ware: Exclude<Ware, 'car' | 'looks' | 'panel' | 'salon' | 'check' | 'patrol' | 'petrol' | 'premium' | 'can'>) => (ware === 'kalanta' || ware === 'washer' ? 1 : PRICES[ware]);

const there = (city?: string) => (city ? sql`and s.city = ${city}` : sql``);
/** Which of the rides `r` count here, and what the passenger kept of one. */
export const FAIR = sql.raw(`(r.outcome = 'paid' and r.fare + r.tip + r.story <= ${PURSE} and coalesce(extract(epoch from r.ended_at - r.started_at) >= ${SHORT}, true))`), CUT = sql.raw('least(coalesce(r.cut, 0), r.fare + r.tip + r.story)');
/** Rides that were paid: who, at, city, shift, stars, fare, tip, story, and cut, which is what the passenger kept. */
const rides = (city?: string) => sql`(
  select r.player_id as who, r.started_at as at, s.city, r.session_id as shift, r.stars, r.fare, r.tip, r.story, ${CUT} as cut from rides r join sessions s on s.id = r.session_id
  where ${FAIR} ${there(city)})`;
/** What was paid for something: who, at, ware, euros. */
const buys = (city?: string) => sql`(
  select s.who, e.at, case when e.what in ('seller', 'repair', 'garage', 'petrol') then e.how when e.what = 'check' and e.how = 'crash' then 'patrol' else e.what end as ware, e.euros from events e join lateral (select player_id as who, city from sessions where visit = e.visit limit 1) s on true
  where e.euros > 0 and e.what <> 'cut' ${there(city)})`;

/** Of some days. brought: by the rides, before the passengers kept anything of it, and what that was made of. lost: what they kept. spent: on what there is to buy. each: what an hour at the wheel put into the pocket. */
export type Sums = { rides: number; drivers: number; brought: number; fare: number; tip: number; story: number; lost: number; spent: number; each: number | null };
async function sums({ inside, secs }: ReturnType<typeof period>, back: 0 | 1, city?: string): Promise<Sums> {
  const within = (c: string) => inside(c, back);
  const [r] = await rows<Omit<Sums, 'brought' | 'each'> & { hours: number }>(sql`
    select count(*)::int as rides, count(distinct who)::int as drivers, coalesce(sum(fare), 0)::float as fare, coalesce(sum(tip), 0)::float as tip, coalesce(sum(story), 0)::float as story, coalesce(sum(cut), 0)::float as lost,
           (select coalesce(sum(euros), 0) from ${buys(city)} b where ${within('b.at')})::float as spent, (select coalesce(sum(${secs(back)}), 0) from sessions s where ${within('s.started_at')} ${there(city)})::float / 3600 as hours
    from ${rides(city)} r where ${within('r.at')}`);
  const { hours, ...of } = r, brought = of.fare + of.tip + of.story;
  return { ...of, brought, each: hours ? (brought - of.lost) / hours : null };
}

export type Sale = { ware: Ware; times: number; euros: number; drivers: number };
export type Economy = {
  now: Sums; before: Sums; days: { day: string; brought: number; lost: number; spent: number }[];
  /** What was bought, that for which the most went first. */
  sales: Sale[];
  /** Why the passengers kept what they did: crashes, a cab that had dents, the arrow that shows the way, questions about it, or they paid with something that is no money. Together as much as `lost`. */
  losses: { why: Loss; euros: number }[];
  /** Of everybody who was paid for a ride in these days, in all cities: what half of them have more than, what one in ten has more than, and how many have as much as lies between two of EDGES. */
  pockets: { drivers: number; median: number; long: number; bins: number[] };
  /** The same of everybody who is at the wheel at this moment, together, in each city: what goes round in the streets. */
  round: { city: string; drivers: number; euros: number }[];
  /** What an hour at the wheel brings, by the rank that somebody had when the shift began. */
  ranks: { from: number; name: string; drivers: number; hours: number; each: number | null }[];
};
/** The last days, today included, or 1 for the last 24 hours (lib/period.ts), and the same time before, up to this time of day. With a city: what was driven and bought there. */
export async function economy(days: number, city?: string): Promise<Economy> {
  const p = period(days), kept = sql`now() - ${NOTES}::int * interval '1 day'`;
  const [now, before, list, sold, why, [{ round, ...purse }], ranks] = await Promise.all([
    sums(p, 0, city), sums(p, 1, city),
    rows<Economy['days'][number]>(sql`
      with r as (select ${p.of('r.at')} as d, sum(fare + tip + story) as brought, sum(cut) as lost from ${rides(city)} r where ${p.inside('r.at')} group by 1), b as (select ${p.of('b.at')} as d, sum(euros) as spent from ${buys(city)} b where ${p.inside('b.at')} group by 1)
      select ${p.name('g.at')} as day, coalesce(brought, 0)::float as brought, coalesce(lost, 0)::float as lost, coalesce(spent, 0)::float as spent from ${p.each} g left join r on r.d = g.at left join b on b.d = g.at order by g.at`),
    rows<Sale>(sql`select ware, count(*)::int as times, sum(euros)::float as euros, count(distinct who)::int as drivers from ${buys(city)} b where ${p.inside('b.at')} group by 1 order by 3 desc, 1`),
    rows<{ why: Loss; euros: number }>(sql`select e.how as why, sum(e.euros)::float as euros from events e join lateral (select city from sessions where visit = e.visit limit 1) s on true where e.what = 'cut' and ${p.inside('e.at')} ${there(city)} group by 1`),
    rows<{ drivers: number; median: number; long: number; bins: Record<string, number>; round: Economy['round'] }>(sql`
      with all_of as (select who, fare + tip + story - cut as n, ${p.inside('at')} ${city ? sql`and city = ${city}` : sql``} as mine from ${rides()} r where at >= ${kept} union all select who, -euros, false from ${buys()} b where at >= ${kept}),
           each as (select who, greatest(sum(n), 0)::float8 as n, bool_or(mine) as mine from all_of group by who), has as (select n from each where mine),
           here as (select distinct on (player_id) player_id as who, city from sessions where ${HERE} order by player_id, seen_at desc), street as (select city, count(*)::int as drivers, coalesce(sum(n), 0) as euros from here left join each using (who) group by city),
           bin as (select width_bucket(n, array[${sql.join(EDGES.map((e) => sql`${e}::float8`), sql`, `)}]) as b, count(*) as n from has group by 1)
      select count(*)::int as drivers, coalesce(percentile_cont(0.5) within group (order by n), 0)::float as median, coalesce(percentile_cont(0.9) within group (order by n), 0)::float as long, (select coalesce(jsonb_object_agg(b, n), '{}') from bin) as bins,
             (select coalesce(jsonb_agg(street order by euros desc, city), '[]') from street) as round from has`),
    rows<{ rank: number; drivers: number; hours: number; net: number }>(sql`
      with all_of as (select s.id as shift, s.player_id as who, s.started_at as at, s.seconds, 0 as net, 0 as good, true as mine from sessions s where ${p.inside('s.started_at')} and s.seconds >= ${SHIFT} ${there(city)}
                      union all select shift, who, at, 0, fare + tip + story - cut, (stars >= 3)::int, false from ${rides()} r),
           so_far as (select shift, who, seconds, net, mine, sum(good) over (partition by who order by at) as good from all_of), s as (select who, min(good) as good, sum(seconds) as seconds, sum(net) as net from so_far group by shift, who having bool_or(mine))
      select width_bucket(good::float8, array[${sql.join(RANKS.map(([from]) => sql`${from}::float8`), sql`, `)}]) - 1 as rank, count(distinct who)::int as drivers, sum(seconds)::float / 3600 as hours, sum(net)::float as net from s group by 1`),
  ]);
  const told = why.reduce((n, l) => n + l.euros, 0); // whoever keeps the notes to themselves is in `lost` and not in here
  return {
    now, before, days: list, sales: sold,
    losses: LOSSES.flatMap((of) => { const n = why.find((l) => l.why === of)?.euros; return n ? [{ why: of, euros: (n / told) * now.lost }] : []; }),
    round: round.filter((r) => !city || r.city === city),
    pockets: { ...purse, bins: Array.from({ length: EDGES.length + 1 }, (_, i) => Number(purse.bins[i] || 0)) },
    ranks: RANKS.map(([from, name], i) => { const r = ranks.find((x) => x.rank === i); return { from, name, drivers: r?.drivers || 0, hours: r?.hours || 0, each: r?.hours ? r.net / r.hours : null }; }),
  };
}
