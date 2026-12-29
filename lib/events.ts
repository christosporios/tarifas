// Small things that happen on the road: children with carols, an alcohol test, a street market in the way. The notes of a shift tell of them (lib/log.ts).
// Here each gets a row of its own as the notes come in, so that /admin can say how many met them without reading any notes again.
import { sql } from 'drizzle-orm';
import { events, type Note } from '../db/schema';
import { PRICES } from '../src/game/bought.js';
import { db, rows } from './db';
import { today } from './guard';
import { TODAY, period } from './period';

/** What there is to meet. Each: what /admin calls it, what get_stats calls it, and what people made of it, as far as that is worth telling. */
export const KINDS = {
  kalanta: ['Κάλαντα στο παράθυρο', 'carols', { coin: 'έδωσαν κέρμα', free: 'δεν είχαν ψιλά', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν στη μέση', gone: 'έφυγαν πριν απαντήσουν' }],
  seller: ['Πλανόδιος στο φανάρι', 'street_seller', { tree: 'πήραν δεντράκι', magnet: 'πήραν μαγνητάκι', dog: 'πήραν σκυλάκι', fringe: 'πήραν κρόσσια', leopard: 'πήραν τιμόνι λεοπάρ', lights: 'πήραν μπλε φωτάκια', doily: 'πήραν σεμεδάκι', nuts: 'πήραν κάστανα', souvlaki: 'πήραν σουβλάκι', bougatsa: 'πήραν μπουγάτσα', coffee: 'πήραν φρέντο', cigar: 'πήραν πούρα', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν πριν απαντήσουν' }],
  washer: ['Τζαμάς στο φανάρι', 'windscreen_washer', { paid: 'έδωσαν το ευρώ', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν με τους αφρούς' }],
  repair: ['Πελάτης με συνεργείο', 'mechanic', { brakes: 'έφτιαξαν φρένα', tyres: 'έβαλαν λάστιχα', yes: 'είπαν ναι', no: 'είπαν όχι ή τίποτα' }],
  gps: ['Πελάτης που πουλάει GPS', 'gps_dealer', { yes: 'το αγόρασαν', no: 'είπαν όχι ή τίποτα', soon: 'δεν είχαν αρκετά, το άκουσαν μόνο' }],
  atlas: ['Αναλυτικός χάρτης', 'detailed_map', { yes: 'τον αγόρασαν' }],
  garage: ['Γκαράζ', 'garage', { car: 'πήραν ταξί', looks: 'άλλαξαν κάτι στην εμφάνιση', brakes: 'έβαλαν φρένα', tyres: 'έβαλαν λάστιχα βροχής', gps: 'πήραν GPS', wheezy: 'έβαλαν βραχνή κόρνα', limo: 'έβαλαν κόρνα λιμουζίνας', truck: 'έβαλαν κόρνα νταλίκας', melody: 'έβαλαν την Κουκαράτσα' }],
  petrol: ['Βενζινάδικο', 'petrol', { petrol: 'έβαλαν απλή', premium: 'έβαλαν premium', can: 'έμειναν στον δρόμο, πλήρωσαν διπλά', no: 'δεν έβαλαν', left: 'έφυγαν πριν απαντήσουν' }],
  check: ['Αλκοτέστ', 'alcohol_test', { blew: 'φύσηξαν', fined: 'φύσηξαν και πήραν πρόστιμο', again: 'πέρασαν με ένα νεύμα', left: 'έφυγαν στη μέση', ran: 'δεν σταμάτησαν' }],
  market: ['Λαϊκή', 'street_market', { in: 'μπήκαν μέσα' }],
  march: ['Πορεία', 'march', { in: 'μπήκαν μέσα' }],
  // all of them by name: with one alone under it, the number of the row was read as the number of that one
  omen: ['Παράξενα στον δρόμο, 12 είδη μαζί', 'strange_sights', {
    aliens: 'ιπτάμενος δίσκος ή τρία φώτα', ghosts: 'φαντάσματα', agents: 'πράκτορες', moustache: 'ο μουστάκιας με την εφημερίδα', cats: 'γάτες', birds: 'περιστέρια', under: 'κάτι στο φρεάτιο', phones: 'πιάτα και καρτοτηλέφωνα',
    power: 'λάμπες και διακόπτης', money: 'λεφτά στον δρόμο', football: 'διαιτητής', spray: 'αεροπλάνα',
  }],
  air: ['Ασύρματος', 'wireless', { spoke: 'μίλησαν', heard: 'άκουσαν' }],
  thanks: ['Ευχαριστώ για τον ασύρματο', 'thanked_on_wireless', { star: 'πήραν μισό αστέρι', full: 'είχαν παντού πέντε' }],
  nudge: ['Το κουμπί του ασυρμάτου ζήτησε νέα του δρόμου', 'asked_for_news', { check: 'για μπλόκο', closed: 'για κλειστό δρόμο', jam: 'για κίνηση', rank: 'για κόσμο σε πιάτσα' }],
  told: ['Είπαν πρώτοι νέα του δρόμου', 'told_the_news', { asked: 'αφού το ζήτησε το κουμπί', check: 'μπλόκο', closed: 'κλειστό δρόμο', jam: 'κίνηση', rank: 'κόσμο σε πιάτσα' }],
  stand: ['Πιάτσα ταξί', 'taxi_rank', { found: 'βρήκαν κάποιον εκεί', got: 'πήραν πελάτη', left: 'έφυγαν χωρίς κανέναν' }],
  refuse: ['«Δεν πάω»', 'ride_refused', { left: 'ο πελάτης κατέβηκε', star: 'δεύτερος στη σειρά, άφησε ένα αστέρι', deal: 'έδωσε παραπάνω και πήγαν' }],
  putout: ['Κατέβασαν τον πελάτη στη μέση', 'put_out', { star: 'πήραν ένα αστέρι' }],
  smoke: ['Τσιγάρο', 'cigarette', {}],
  freddo: ['Φρέντο', 'freddo', {}],
  palm: ['Μούντζα', 'open_palm', {}],
  cross: ['Σταυρός έξω από εκκλησία', 'crossed_themselves', {}],
  fireworks: ['Πυροτεχνήματα της Πρωτοχρονιάς', 'fireworks', {}],
} as const satisfies Record<string, readonly [string, string, Record<string, string>]>;
export type Kind = keyof typeof KINDS;
/** The same for whoever reads get_stats. */
export const DID = {
  carols: 'coin: let them sing and paid. free: let them sing and had no money yet. no: said no, or nothing. left: let them sing and drove off in the middle. gone: drove off while they asked; until 24 Dec 2026, 20:30 a few of these are under left', alcohol_test: 'blew: took it, and paid nothing. fined: took it, and got a fine for something else, about 3 in 10 since 27 Dec 2026. again: waved through, they had just been at another one. left: drove off in the middle. ran: did not stop. Since then these two are fined for certain. A fine is 10 € of the game, or half of what they have if that is less',
  street_seller: 'comes at a red light once the driver can pay for something they do not have. tree, magnet, dog, and since 25 Dec 2026 fringe, leopard (a cover for the wheel), lights and doily (over the dashboard): bought it, with the money of the game. nuts: chestnuts, from somebody with a fire on the pavement beside whom they stopped. souvlaki: from a grill with its spit outside, beside which they stopped. bougatsa: since 27 Dec 2026, from a shop whose sign says so, before which they stopped. coffee: a new freddo, brought out of a café before which they stopped. cigar: a box of three cigars, since 26 Dec 2026, from him or out of a kiosk beside which they stopped, and until the last one is lit the driver smokes those. no: said no, or nothing. left: drove off while he asked',
  windscreen_washer: 'comes at a red light and washes in any case. paid: gave him a euro of the game. no: said no, or nothing. left: drove off before he was done, with foam on the glass',
  petrol: 'somebody comes to a cab that has stopped at the pumps. petrol: bought the plain one, premium: the finer one. can: ran dry on the road, and paid double or all they had. no: said no or nothing, had no money, or the tank was full. left: drove off while they were asked',
  mechanic: 'a passenger who owns a workshop. yes, no: what the driver said to the offer; no is also nothing. brakes and tyres, both only until the garages opened: paid for at the end of that ride, so each of these is one of the yes',
  garage: 'drove to a garage and bought something there, with the money of the game. car: another cab, looks: rims, a sign, stickers, seats or a dashboard. brakes, tyres (for the rain), gps: the GPS passengers sell too, the others they did until then. wheezy, limo (of an old limousine), truck, melody (La cucaracha): a horn, which players nearby hear too',
  gps_dealer: 'a passenger who sells a GPS for 90 € of the game, to whoever has them. yes: bought it. no: said no, or nothing. soon: had less, and only heard that there is one',
  detailed_map: 'yes: bought the map with every shop, on the map itself (M), for 15 € of the game. Whoever has Ταρίφας Excellence has it from the start and is not counted here',
  ride_refused: 'left: the driver would not go there and the passenger got out. star: of those, everyone after the first in a row, who left one star, since the evening of 26 Dec 2026. deal: they promised more and the driver took them',
  put_out: 'told a passenger to get out far from where they wanted to go, with the key, the button or in words, and they did. star: and got one star for it, which is always so since the evening of 26 Dec 2026, except on the first ride of all',
  thanked_on_wireless: 'saw the message because they had talked like real cabbies. star: and got half a star on the worst of their last 30 rides. full: all of these had five already',
  asked_for_news: 'the button of the wireless lit up after they had come by something that others would want to know, at most once in 20 minutes: check, closed, jam, or rank, passengers at a taxi rank who find no cab (since 26 Dec 2026, and only 40 minutes after the last time). told_the_news of these with asked: told it',
  told_the_news: 'were the first to tell of it on the wireless, it was true, and it brought them a star. asked: within two minutes of the button lighting up; those are under check, closed, jam or rank as well',
  taxi_rank: 'the queue of one. came: got into it, found: the same, and a passenger stood there already. Then got: a passenger, or left: drove off without one. Whoever closed the page meanwhile has neither, and times counts all of these. More of it, city by city, in get_city',
  street_market: 'near: came by. in: and drove into it', march: 'near: came by. in: and drove into it', strange_sights: 'players and times of the whole are of all twelve kinds together. By the theme of the story that they prove; only aliens are flying saucers, or three lights at night',
};
const MOST = 40; // rows from one report. Half a minute of driving has two or three
const COIN = 1, DEAR = 100, DEAREST = 400; // euros of the game: for carols and for a clean windscreen, and more than anything costs, on the road and in a garage
/** What the driver paid, in euros of the game, by what they did. */
const COST: Partial<Record<Kind, Record<string, number>>> = { kalanta: { coin: COIN }, washer: { paid: COIN }, gps: { yes: PRICES.gps }, atlas: { yes: PRICES.atlas }, repair: PRICES, seller: PRICES };
/** What a passenger kept of the money for a ride: its name in the note `paid`, and in the rows. Those are of the kind `cut`, which nobody meets on the road: only lib/economy.ts reads them. */
const CUTS = { cut: 'asked', bumps: 'crash', half: 'arrow', swap: 'swap' };
const word = (v: unknown) => (typeof v === 'string' && /^[a-z]{1,20}$/.test(v) ? v : 'other');

const money = (v: unknown) => (typeof v === 'number' ? Math.min(Math.max(v, 0), DEAR) : 0);

type Row = { t: number; what: Kind | 'cut' | 'host'; how: string; secs?: number; place?: string; euros?: number };
/** What a report tells of them. 0023_events.sql did the same for the notes from before, and 0045_euros.sql for what they cost. */
export function found(items: Note[]): Row[] {
  const out: Row[] = [];
  for (const [t, what, more] of items) {
    const m = (more && typeof more === 'object' ? more : {}) as Record<string, unknown>, add = (kind: Kind | 'cut' | 'host', how: string, secs?: number, place?: string, euros = kind === 'cut' ? 0 : money(COST[kind as Kind]?.[how])) => out.push({ t: Math.min(Math.max(t, 0), 1e6), what: kind, how, ...(secs !== undefined && { secs }), ...(place && { place }), ...(euros > 0 && { euros }) });
    const took = (v: unknown) => (typeof v === 'number' ? Math.round(Math.min(Math.max(v, 0), 3600)) : undefined), at = typeof m.at === 'string' && /^-?\d{1,5} -?\d{1,5}$/.test(m.at) ? m.at : '';
    if (what === 'kalanta') add('kalanta', m.left ? (m.yes ? 'left' : 'gone') : !m.yes ? 'no' : Number(m.coin) > 0 ? 'coin' : 'free');
    else if (what === 'seller') add('seller', m.left ? 'left' : m.yes ? word(m.ware) : 'no', undefined, undefined, (!!m.yes && !m.left && money(m.euros)) || undefined); // coffee says what it was: each is dearer than the one before
    else if (what === 'washer') m.missed || add('washer', m.left ? 'left' : m.yes ? 'paid' : 'no');
    else if (what === 'petrol') 'low' in m || m.missed || add('petrol', m.dry ? 'can' : m.filled ? (m.finer ? 'premium' : 'petrol') : m.left ? 'left' : 'no', undefined, undefined, money(m.euros) || undefined);
    else if (what === 'mechanic') add('repair', m.yes ? 'yes' : 'no');
    else if (what === 'repaired') add('repair', word(m.part));
    else if (what === 'dealer') add('gps', m.soon ? 'soon' : m.yes ? 'yes' : 'no');
    else if (what === 'atlas') add('atlas', 'yes');
    else if (what === 'garage') typeof m.euros === 'number' && add('garage', m.buy ? 'car' : m.fit ? 'looks' : word(m.part), undefined, undefined, Math.min(Math.max(m.euros, 0), DEAREST) || undefined); // the other notes of that name are of somebody who has bought nothing
    else if (what === 'paid') typeof m.fare === 'number' && Object.entries(CUTS).forEach(([of, how]) => money(m[of]) && add('cut', how, undefined, undefined, money(m[of]))); // the till where a pass is paid has a note of that name as well
    else if (what === 'check') add('check', m.ran ? 'ran' : m.left ? 'left' : m.again ? 'again' : m.fine ? 'fined' : 'blew', took(m.secs), undefined, money(m.fine) || undefined);
    else if (what === 'closed') add(m.kind === 'march' ? 'march' : 'market', m.in ? 'in' : 'near');
    else if (what === 'omen') add('omen', word(m.theme));
    else if (what === 'tutorial') add('host', word(m.line), undefined, typeof m.ride === 'string' && /^[\da-f-]{36}$/.test(m.ride) ? m.ride : undefined); // what the first passenger has said of the game, only for lib/firsttime.ts
    else if (what === 'fireworks') add('fireworks', 'saw');
    else if (what === 'air') add('air', 'spoke');
    else if (what === 'thanks') add('thanks', m.stars ? 'star' : 'full');
    else if (what === 'nudge') add('nudge', word(m.what));
    else if (what === 'told') add('told', word(m.what)), m.asked && add('told', 'asked');
    else if (what === 'stand') at && add('stand', Number(m.there) > 0 ? 'found' : 'came', undefined, at);
    else if (what === 'board') at && add('stand', 'got', took(m.queue), at);
    else if (what === 'rank') at && add('stand', 'left', undefined, at);
    else if (what === 'refused' || what === 'deal') add('refuse', what === 'deal' ? 'deal' : 'left'), m.stars && add('refuse', 'star');
    else if (what === 'put out') add('putout', m.stars ? 'star' : 'out');
    else if (what === 'used') {
      if (m['air heard']) add('air', 'heard');
      if (m.smoke) add('smoke', 'lit');
      if (m.freddo) add('freddo', 'sipped');
      if (m.palm) add('palm', 'given');
      if (m.cross) add('cross', 'made');
    }
  }
  return out.slice(0, MOST);
}
export async function note(visit: string, items: Note[]) {
  const list = found(items);
  if (list.length) await (await db()).insert(events).values(list.map((e) => ({ visit, ...e }))).onConflictDoNothing(); // the same report may come twice
}

export type Met = { what: Kind; players: number; times: number; yesterday: number; wait: number | null; since: number; how: { how: string; players: number; times: number }[]; days: { day: string; players: number; times: number }[] };
/** How many met each of them in the last days, today included, or in the last 24 hours (lib/period.ts). since: the first time in those days. yesterday: how many players until this time of day, 0 for the last 24 hours. wait: seconds, for half of them it was less. */
export async function met(days: number): Promise<Met[]> {
  const { of, name, start } = period(days), list = await rows<{ what: Kind; how: string | null; day: string | null; players: number; times: number; yesterday: number; wait: number | null; since: number }>(sql`
    with e as (
      select what, how, secs, at, who, early, ${name('slot')} as day from (
        select e.what, e.how, e.secs, e.at, s.player_id as who, ${period(TODAY).inside('e.at', 1)} as early, ${of('e.at')} as slot from events e join sessions s on s.visit = e.visit where e.at >= ${start} and e.what not in ('cut', 'host')) m)
    select what, how, day, count(distinct who)::int as players, count(*)::int as times, count(distinct who) filter (where early)::int as yesterday, (percentile_cont(0.5) within group (order by secs))::float as wait, (extract(epoch from min(at)) * 1000)::float8 as since
    from e group by grouping sets ((what), (what, how), (what, day)) order by day desc, players desc`);
  return (Object.keys(KINDS) as Kind[]).flatMap((what) => {
    const mine = list.filter((r) => r.what === what), all = mine.find((r) => r.how === null && r.day === null);
    if (!all) return [];
    const { players, times, yesterday, wait, since } = all, few = (r: { players: number; times: number }) => ({ players: r.players, times: r.times });
    return [{ what, players, times, yesterday, wait, since, how: mine.flatMap((r) => (r.how === null ? [] : [{ how: r.how, ...few(r) }])), days: mine.flatMap((r) => (r.day === null ? [] : [{ day: r.day, ...few(r) }])) }];
  });
}

/** Who speaks on the wireless. people: different ones, times: how often somebody pressed the key, minutes: of the five-minute stretches in which two or more spoke, so that somebody was answered. back: of the people of a day, those who had spoken on a day before it. since: when the first of all was noted. again: how many of `people` spoke on more than one of these days, or for the last 24 hours on more than one ever. */
export type Talk = { since: number | null; yesterday: Until | null; week: Until | null; people: number; heard: number; again: number; days: { day: string; people: number; back: number; times: number; minutes: number }[]; hours: { at: number; people: number; times: number }[] };
/** Yesterday, or this day a week ago, until this time of day: only that may stand beside a day that is not over. Null for the last 24 hours, and where nobody has counted the whole of that day. */
export type Until = { people: number; back: number; minutes: number };
/** The last days, today included, and the last 24 hours one by one; for 1 those are in `days` too, up to this minute (lib/period.ts). A report brings what was said in the half minute before it, so the times are that exact. */
export async function talk(days: number): Promise<Talk> {
  const said = sql`select e.how, e.at, e.at at time zone 'Europe/Athens' as t, s.who from events e join lateral (select player_id as who from sessions where visit = e.visit limit 1) s on true where e.what = 'air'`, { each, hourly, name, of, start } = period(days);
  const { inside } = period(TODAY), [byDay, hours, [all], [first], then] = await Promise.all([
    rows<Talk['days'][number]>(sql`
      with e as (${said} and e.how = 'spoke' and e.at >= ${start}), five as (select ${of('at')} as d, floor(extract(epoch from at) / 300) as n from e group by 1, 2 having count(distinct who) > 1),
           f as (select who, min(${of('at')}) as d from (${said} and e.how = 'spoke') a group by 1)
      select ${name('g.at')} as day, count(distinct e.who)::int as people, count(distinct e.who) filter (where f.d < g.at)::int as back, count(e.who)::int as times, (select count(*) * 5 from five where five.d = g.at)::int as minutes
      from ${each} g left join e on ${of('e.at')} = g.at left join f on f.who = e.who group by g.at order by g.at`),
    rows<Talk['hours'][number]>(sql`
      with e as (${said} and e.how = 'spoke' and e.at > now() - interval '25 hours')
      select (extract(epoch from h) * 1000)::float8 as at, count(distinct who)::int as people, count(who)::int as times
      from generate_series(date_trunc('hour', now()) - interval '23 hours', date_trunc('hour', now()), interval '1 hour') h left join e on date_trunc('hour', e.at) = h group by h order by h`),
    rows<{ people: number; heard: number; again: number }>(sql`
      with e as (${said} and e.at >= ${start}), p as (select who, bool_or(how = 'heard') as heard, bool_or(how = 'spoke') as spoke from e group by who),
           d as (select who, count(distinct t::date) as days from ${hourly ? sql`(${said})` : sql`e`} a where how = 'spoke' group by who)
      select count(*) filter (where spoke)::int as people, count(*) filter (where heard)::int as heard, count(*) filter (where spoke and days > 1)::int as again from p left join d using (who)`),
    rows<{ since: number | null }>(sql`select (extract(epoch from min(at)) * 1000)::float8 as since from events where what = 'air'`),
    hourly ? [] : rows<Until & { ago: number }>(sql`
      with s as (${said} and e.how = 'spoke'), f as (select who, min(t::date) as d from s group by 1), e as (select 1 as ago, * from s where ${inside('at', 1)} union all select 7, * from s where ${inside('at', 7)}),
           five as (select ago, floor(extract(epoch from at) / 300) as n from e group by 1, 2 having count(distinct who) > 1)
      select a.ago, count(distinct e.who)::int as people, count(distinct e.who) filter (where f.d < e.t::date)::int as back, (select count(*) * 5 from five where five.ago = a.ago)::int as minutes
      from (values (1), (7)) a(ago) left join e using (ago) left join f using (who)
      where (select min(at) from events where what = 'air') < (${today} - a.ago)::timestamp at time zone 'Europe/Athens' group by 1`),
  ]);
  const until = (ago: number) => { const r = then.find((d) => d.ago === ago); return r ? { people: r.people, back: r.back, minutes: r.minutes } : null; };
  return { ...first, ...all, days: byDay, hours, yesterday: until(1), week: until(7) };
}
