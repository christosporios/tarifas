// How many were driving and how many were waiting, for /admin. The city server notes both every minute (server/past.ts).
// Before it did, the shifts say who was driving, and `waits` who was in the queue: only those who got in at the end.
import { sql } from 'drizzle-orm';
import { FIRST } from '../src/cities/signs.js';
import { rows } from './db';

/** online, waiting: the most of each, not always in the same minute. full: both of them in the minute that had the most of the two together, and paid: how many of those who drove then did so with a code. */
export type Moment = { from: number; to: number; online: number; waiting: number; full: { online: number; waiting: number; paid: number } };
export type Span = [from: number, to: number];
const MIN = 60_000;
/** Days to look back, and minutes to a column. */
export const RANGES = { 1: 15, 7: 120, 30: 360 } as const;
export type Range = keyof typeof RANGES;

/** The most at any one moment, for each of n stretches of time. */
export function most(spans: Span[], start: number, step: number, n: number): number[] {
  const out = new Array<number>(n).fill(0), turns = spans.flatMap(([a, b]) => (b > start ? [[Math.max(a, start), 1], [b, -1]] : [])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let now = 0, k = 0;
  for (let i = 0; i < n; i++) {
    const end = start + (i + 1) * step;
    out[i] = now; // those who were already there
    for (; k < turns.length && turns[k][0] < end; k++) out[i] = Math.max(out[i], (now += turns[k][1]));
  }
  return out;
}
/** Milliseconds that Athens is ahead, so that columns begin on its hours. */
const ahead = (t: number) => Date.parse(new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }).replace(' ', 'T') + 'Z') - Math.floor(t / 1000) * 1000;
/** The moment that somebody means with a day and an hour of Athens, as 2026-12-25 01:20 or with a T between them. Null: that is none. */
export function moment(text: string): number | null {
  const [, day, hour] = text.match(/^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d(?::\d\d)?)$/) || [], t = Date.parse(`${day}T${hour}Z`);
  return t ? t - ahead(t - ahead(t)) : null;
}

/** The columns of so many days up to now: where the first one begins, how long each is, and how many there are. minutes: to a column. */
export function stretch(days: Range, minutes: number = RANGES[days]) {
  const step = minutes * MIN, now = Date.now(), off = ahead(now), n = (days * 1440) / minutes;
  return { start: (Math.floor((now + off) / step) - n + 1) * step - off, step, n };
}

/** Where that is written down for a city: the first one has tables of its own (db/schema.ts). */
export const about = (what: 'crowd' | 'afar' | 'box', city: string) => (city === FIRST ? sql.raw(what) : sql`(select * from towns where town = ${city}) as ${sql.raw(what)}`);

/** since: when the city began to note it. Null: not yet. */
export async function history(days: Range, city: string = FIRST): Promise<{ list: Moment[]; since: number | null }> {
  const { start, step, n } = stretch(days), from = new Date(start).toISOString();
  const [noted, driving, waited, first] = await Promise.all([
    rows<{ i: number; online: number; waiting: number; both: number; drove: number; paid: number }>(sql`
      select floor((extract(epoch from at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, max(free + paid)::int as online, max(waiting)::int as waiting,
        (max(array[free + paid + waiting, free + paid, paid]))[1]::int as both, (max(array[free + paid + waiting, free + paid, paid]))[2]::int as drove, (max(array[free + paid + waiting, free + paid, paid]))[3]::int as paid from ${about('crowd', city)} where at >= ${from}::timestamptz group by 1`),
    rows<{ a: number; b: number }>(sql`
      select (extract(epoch from started_at) * 1000)::float8 as a, (extract(epoch from seen_at) * 1000)::float8 as b from sessions
      where city = ${city} and seen_at > ${from}::timestamptz and started_at < coalesce((select min(at) from ${about('crowd', city)}), now()) + interval '6 hours'`),
    rows<{ a: number; b: number }>(sql`
      select (extract(epoch from created_at) * 1000 - minutes * 60000)::float8 as a, (extract(epoch from created_at) * 1000)::float8 as b from waits where city = ${city} and created_at > ${from}::timestamptz`),
    rows<{ at: number | null }>(sql`select (extract(epoch from min(at)) * 1000)::float8 as at from ${about('crowd', city)}`),
  ]);
  const spans = (l: { a: number; b: number }[]) => most(l.map((s): Span => [s.a, s.b]), start, step, n), online = spans(driving), waiting = spans(waited), seen = new Map(noted.map((r) => [r.i, r]));
  return {
    since: first[0]?.at ?? null,
    list: online.map((o, i) => {
      const s = seen.get(i), most = { online: s?.online ?? o, waiting: s?.waiting ?? waiting[i] };
      return { from: start + i * step, to: start + (i + 1) * step, ...most, full: s ? { online: s.drove, waiting: s.both - s.drove, paid: s.paid } : { ...most, paid: 0 } };
    }),
  };
}
