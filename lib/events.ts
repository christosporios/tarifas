// Small things that happen on the road: children with carols, an alcohol test, a street market in the way. The notes of a shift tell of them (lib/log.ts).
// Here each gets a row of its own as the notes come in, so that /admin can say how many met them without reading any notes again.
import { sql } from 'drizzle-orm';
import { events, type Note } from '../db/schema';
import { db, rows } from './db';
import { today } from './guard';

/** What there is to meet. Each: what /admin calls it, what get_stats calls it, and what people made of it, as far as that is worth telling. */
export const KINDS = {
  kalanta: ['Κάλαντα στο παράθυρο', 'carols', { coin: 'έδωσαν κέρμα', free: 'δεν είχαν ψιλά', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν στη μέση' }],
  check: ['Αλκοτέστ', 'alcohol_test', { blew: 'φύσηξαν', again: 'πέρασαν με ένα νεύμα', left: 'έφυγαν στη μέση', ran: 'δεν σταμάτησαν' }],
  market: ['Λαϊκή', 'street_market', { in: 'μπήκαν μέσα' }],
  march: ['Πορεία', 'march', { in: 'μπήκαν μέσα' }],
  omen: ['Παράξενα στον δρόμο', 'strange_sights', { aliens: 'είδαν ιπτάμενο δίσκο' }],
  air: ['Ασύρματος', 'wireless', { spoke: 'μίλησαν', heard: 'άκουσαν' }],
  smoke: ['Τσιγάρο', 'cigarette', {}],
  cross: ['Σταυρός έξω από εκκλησία', 'crossed_themselves', {}],
  fireworks: ['Πυροτεχνήματα της Πρωτοχρονιάς', 'fireworks', {}],
} as const satisfies Record<string, readonly [string, string, Record<string, string>]>;
export type Kind = keyof typeof KINDS;
/** The same for whoever reads get_stats. */
export const DID = {
  carols: 'coin: let them sing and paid. free: let them sing and had no money yet. no: said no, or nothing. left: drove off in the middle', alcohol_test: 'blew: took it. again: waved through, they had just been at another one. left: drove off in the middle. ran: did not stop',
  street_market: 'near: came by. in: and drove into it', march: 'near: came by. in: and drove into it', strange_sights: 'by the theme of the story that they prove; aliens are flying saucers',
};
const MOST = 40; // rows from one report. Half a minute of driving has two or three
const word = (v: unknown) => (typeof v === 'string' && /^[a-z]{1,20}$/.test(v) ? v : 'other');

type Row = { t: number; what: Kind; how: string; secs?: number };
/** What a report tells of them. 0023_events.sql did the same for the notes from before. */
export function found(items: Note[]): Row[] {
  const out: Row[] = [];
  for (const [t, what, more] of items) {
    const m = (more && typeof more === 'object' ? more : {}) as Record<string, unknown>, add = (kind: Kind, how: string, secs?: number) => out.push({ t: Math.min(Math.max(t, 0), 1e6), what: kind, how, ...(secs !== undefined && { secs }) });
    if (what === 'kalanta') add('kalanta', m.left ? 'left' : !m.yes ? 'no' : Number(m.coin) > 0 ? 'coin' : 'free');
    else if (what === 'check') add('check', m.ran ? 'ran' : m.left ? 'left' : m.again ? 'again' : 'blew', typeof m.secs === 'number' ? Math.round(Math.min(Math.max(m.secs, 0), 3600)) : undefined);
    else if (what === 'closed') add(m.kind === 'march' ? 'march' : 'market', m.in ? 'in' : 'near');
    else if (what === 'omen') add('omen', word(m.theme));
    else if (what === 'fireworks') add('fireworks', 'saw');
    else if (what === 'air') add('air', 'spoke');
    else if (what === 'used') {
      if (m['air heard']) add('air', 'heard');
      if (m.smoke) add('smoke', 'lit');
      if (m.cross) add('cross', 'made');
    }
  }
  return out.slice(0, MOST);
}
export async function note(visit: string, items: Note[]) {
  const list = found(items);
  if (list.length) await (await db()).insert(events).values(list.map((e) => ({ visit, ...e }))).onConflictDoNothing(); // the same report may come twice
}

export type Met = { what: Kind; players: number; times: number; wait: number | null; since: number; how: { how: string; players: number; times: number }[]; days: { day: string; players: number; times: number }[] };
/** How many met each of them in the last days, today included. since: the first time in those days. wait: seconds, for half of them it was less. */
export async function met(days: number): Promise<Met[]> {
  const list = await rows<{ what: Kind; how: string | null; day: string | null; players: number; times: number; wait: number | null; since: number }>(sql`
    with e as (
      select e.what, e.how, e.secs, e.at, s.player_id as who, to_char(e.at at time zone 'Europe/Athens', 'YYYY-MM-DD') as day from events e join sessions s on s.visit = e.visit
      where e.at >= ((${today} - ${days - 1}::int)::timestamp at time zone 'Europe/Athens'))
    select what, how, day, count(distinct who)::int as players, count(*)::int as times, (percentile_cont(0.5) within group (order by secs))::float as wait, (extract(epoch from min(at)) * 1000)::float8 as since
    from e group by grouping sets ((what), (what, how), (what, day)) order by day desc, players desc`);
  return (Object.keys(KINDS) as Kind[]).flatMap((what) => {
    const mine = list.filter((r) => r.what === what), all = mine.find((r) => r.how === null && r.day === null);
    if (!all) return [];
    const { players, times, wait, since } = all, few = (r: { players: number; times: number }) => ({ players: r.players, times: r.times });
    return [{ what, players, times, wait, since, how: mine.flatMap((r) => (r.how === null ? [] : [{ how: r.how, ...few(r) }])), days: mine.flatMap((r) => (r.day === null ? [] : [{ day: r.day, ...few(r) }])) }];
  });
}
