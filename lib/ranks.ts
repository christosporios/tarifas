// The taxi ranks of a city, for /admin: how many got a passenger there and how many in the street, how long they waited, and at which ranks. Out of the notes that events.ts keeps of them. Days are Athens days.
import { sql } from 'drizzle-orm';
import { NAMES as athens } from '../src/cities/athens/stands-names.js';
import { NAMES as patra } from '../src/cities/patra/stands-names.js';
import { NAMES as larissa } from '../src/cities/larissa/stands-names.js';
import { NAMES as volos } from '../src/cities/volos/stands-names.js';
import { NAMES as london } from '../src/cities/london/stands-names.js';
import { NAMES as thessaloniki } from '../src/cities/thessaloniki/stands-names.js';
import type { Id } from './city';
import { rows } from './db';
import { today } from './guard';

const NAMES = { athens, athens2: athens, patra, thessaloniki, thessaloniki2: thessaloniki, larissa, volos, london } as unknown as Record<Id, [x: number, z: number, name: string][]>;
const NEAR = 60; // metres that a rank moves at the most when the streets are made anew
/** What a rank is called. key: its x and z, as in src/game/stands.js, also from before it was moved. */
export function named(city: Id, key: string) {
  const [x, z] = key.split(' ').map(Number), off = (n: [number, number, string]) => Math.hypot(n[0] - x, n[1] - z), [best] = [...(NAMES[city] || [])].sort((a, b) => off(a) - off(b));
  return best && off(best) < NEAR ? best[2] : key;
}

/** came: into the queue, found: of these, where a passenger stood there already. got, left: with a passenger, and without. wait: the seconds that half of those with a passenger had waited at the most, bare: the same for those who had come to a rank where nobody stood. */
export type Queued = { came: number; found: number; got: number; left: number; wait: number | null; bare: number | null };
/** all: rides that began in the city, wherever the passenger got in. */
export type RankDay = Queued & { day: string; all: number };
export type Ranks = { since: number | null; days: RankDay[]; places: (Queued & { name: string })[] };

const SUMS = sql`count(*) filter (where e.how in ('came', 'found'))::int as came, count(*) filter (where e.how = 'found')::int as found, count(*) filter (where e.how = 'got')::int as got, count(*) filter (where e.how = 'left')::int as "left",
  (percentile_cont(0.5) within group (order by e.secs) filter (where e.how = 'got'))::float as wait, (percentile_cont(0.5) within group (order by e.secs) filter (where e.how = 'got' and e.prior = 'came'))::float as bare`;
/** The last days, today last, and the ranks where the most got a passenger, the busiest first. since: when somebody first queued in this city. */
export async function ranks(city: Id, days: number): Promise<Ranks> {
  const from = sql`((${today} - ${days - 1}::int)::timestamp at time zone 'Europe/Athens')`, day = (col: string) => sql`to_char(${sql.raw(col)} at time zone 'Europe/Athens', 'YYYY-MM-DD')`;
  const known = JSON.stringify(NAMES[city].map(([x, z], n) => ({ n, x, z }))), noted = sql`events e where e.what = 'stand' and exists (select 1 from sessions s where s.visit = e.visit and s.city = ${city})`;
  const mine = sql`(select e.*, lag(e.how) over (partition by e.visit order by e.t, e.how in ('got', 'left')) as prior from ${noted} and e.at >= ${from} - interval '1 hour') e where e.at >= ${from}`; // prior: how it had begun, for whoever got a passenger
  const [list, all, places, [{ since }]] = await Promise.all([
    rows<Queued & { day: string }>(sql`select ${day('e.at')} as day, ${SUMS} from ${mine} group by 1`),
    rows<{ day: string; n: number }>(sql`select ${day('r.started_at')} as day, count(*)::int as n from rides r join sessions s on s.id = r.session_id where s.city = ${city} and r.started_at >= ${from} group by 1`),
    rows<Queued & { n: number | null }>(sql`
      with k as (select * from jsonb_to_recordset(${known}::jsonb) as k(n int, x float, z float)),
           e as (select e.*, split_part(e.place, ' ', 1)::float as x, split_part(e.place, ' ', 2)::float as z from ${mine} and e.place is not null)
      select (select k.n from k where abs(k.x - e.x) < ${NEAR} and abs(k.z - e.z) < ${NEAR} order by (k.x - e.x) ^ 2 + (k.z - e.z) ^ 2 limit 1) as n, ${SUMS} from e group by 1 order by got desc, came desc`),
    rows<{ since: number | null }>(sql`select (extract(epoch from min(e.at)) * 1000)::float8 as since from ${noted}`),
  ]);
  const [{ to }] = await rows<{ to: string }>(sql`select ${today}::text as to`), first = since === null ? to : new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Athens' }).format(since);
  const none: Queued = { came: 0, found: 0, got: 0, left: 0, wait: null, bare: null };
  return {
    since,
    days: Array.from({ length: days }, (_, i) => new Date(Date.parse(to) - (days - 1 - i) * 86400e3).toISOString().slice(0, 10)).filter((d) => d >= first).map((d) => ({ ...none, ...list.find((r) => r.day === d), day: d, all: all.find((r) => r.day === d)?.n || 0 })),
    places: places.map(({ n, ...q }) => ({ ...q, name: n === null ? 'Κάπου αλλού' : NAMES[city][n][2] })),
  };
}
