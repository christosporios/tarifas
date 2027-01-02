// Small things that happen on the road: children with carols, an alcohol test, a street market in the way. The notes of a shift tell of them (lib/log.ts).
// Here each gets a row of its own as the notes come in, so that /admin can say how many met them without reading any notes again.
import { type SQL, sql } from 'drizzle-orm';
import { events, type Note } from '../db/schema';
import { PRICES } from '../src/game/bought.js';
import { type Db, db, rows } from './db';
import { today } from './guard';
import { TODAY, period } from './period';

/** What there is to meet. Each: what /admin calls it, what get_stats calls it, and what people made of it, as far as that is worth telling. */
export const KINDS = {
  kalanta: ['Κάλαντα στο παράθυρο', 'carols', { coin: 'έδωσαν κέρμα', free: 'δεν είχαν ψιλά', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν στη μέση', gone: 'έφυγαν πριν απαντήσουν' }],
  seller: ['Πλανόδιος στο φανάρι', 'street_seller', { tree: 'πήραν δεντράκι', magnet: 'πήραν μαγνητάκι', dog: 'πήραν σκυλάκι', fringe: 'πήραν κρόσσια', leopard: 'πήραν τιμόνι λεοπάρ', lights: 'πήραν μπλε φωτάκια', fan: 'πήραν ανεμιστηράκι', doily: 'πήραν σεμεδάκι', nuts: 'πήραν κάστανα', souvlaki: 'πήραν σουβλάκι', bougatsa: 'πήραν μπουγάτσα', coffee: 'πήραν φρέντο', cigar: 'πήραν πούρα', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν πριν απαντήσουν' }],
  washer: ['Τζαμάς στο φανάρι', 'windscreen_washer', { paid: 'έδωσαν το ευρώ', no: 'είπαν όχι ή τίποτα', left: 'έφυγαν με τους αφρούς' }],
  repair: ['Πελάτης με συνεργείο', 'mechanic', { brakes: 'έφτιαξαν φρένα', tyres: 'έβαλαν λάστιχα', yes: 'είπαν ναι', no: 'είπαν όχι ή τίποτα' }],
  gps: ['Πελάτης που πουλάει GPS', 'gps_dealer', { yes: 'το αγόρασαν', no: 'είπαν όχι ή τίποτα', soon: 'δεν είχαν αρκετά, το άκουσαν μόνο' }],
  atlas: ['Αναλυτικός χάρτης', 'detailed_map', { yes: 'τον αγόρασαν' }],
  garage: ['Γκαράζ', 'garage', { car: 'πήραν ταξί', looks: 'άλλαξαν κάτι στην εμφάνιση', brakes: 'έβαλαν φρένα', tyres: 'έβαλαν λάστιχα βροχής', engine: 'έβαλαν δυνατό κινητήρα', gps: 'πήραν GPS', meter: 'πήραν πειραγμένο ταξίμετρο', pos: 'πήραν POS', fan: 'πήραν ανεμιστηράκι', wheezy: 'έβαλαν βραχνή κόρνα', limo: 'έβαλαν κόρνα λιμουζίνας', truck: 'έβαλαν κόρνα νταλίκας', melody: 'έβαλαν την Κουκαράτσα', panel: 'πήγαν στον φανοποιό' }],
  salon: ['Νυχάδικο', 'nail_salon', { painted: 'έβαψαν τα νύχια τους', off: 'τα ξέβαψαν' }],
  petrol: ['Βενζινάδικο', 'petrol', { petrol: 'έβαλαν απλή', premium: 'έβαλαν premium', can: 'έμειναν στον δρόμο, πλήρωσαν διπλά', no: 'δεν έβαλαν', left: 'έφυγαν πριν απαντήσουν' }],
  check: ['Αλκοτέστ', 'alcohol_test', { blew: 'φύσηξαν', fined: 'φύσηξαν και πήραν πρόστιμο', meter: 'πρόστιμο για πειραγμένο ταξίμετρο', pos: 'πρόστιμο γιατί δεν είχαν POS', again: 'πέρασαν με ένα νεύμα', left: 'έφυγαν στη μέση', ran: 'δεν σταμάτησαν', crash: 'τράκαραν μπροστά σε περιπολικό' }],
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
  pita: ['Βασιλόπιτα στο ταξί', 'new_year_cake', { coin: 'βρήκαν το φλουρί', piece: 'πήραν κομμάτι χωρίς φλουρί', no: 'είπαν όχι ή τίποτα' }],
  card: ['Πελάτης που πληρώνει με κάρτα', 'card_passenger', { card: 'πλήρωσε με κάρτα', none: 'δεν υπήρχε POS, δεν έδωσε τιπ', fooled: 'πίστεψε ότι χάλασε το μηχάνημα', caught: 'δεν το πίστεψε, δεν έδωσε τιπ' }],
  fireworks: ['Πυροτεχνήματα της Πρωτοχρονιάς', 'fireworks', {}],
} as const satisfies Record<string, readonly [string, string, Record<string, string>]>;
export type Kind = keyof typeof KINDS;
/** The same for whoever reads get_stats. */
export const DID = {
  carols: 'coin: let them sing and paid. free: let them sing and had no money yet. no: said no, or nothing. left: let them sing and drove off in the middle. gone: drove off while they asked; until 24 Dec 2026, 20:30 a few of these are under left', alcohol_test: 'blew: took it, and paid nothing. fined: took it, and got a fine for something else, about 3 in 10 since 27 Dec 2026. meter: took it, and the police saw that their meter is one of those from the garage that show too much: up to 20 €. pos: took it, and got a fine for having no POS, 1 in 10 of those who have none and have been asked for one, since January 2027. again: waved through, they had just been at another one. left: drove off in the middle. ran: did not stop. Since then these two are fined for certain. A fine is 10 € of the game, or half of what they have if that is less',
  street_seller: 'comes at a red light once the driver can pay for something they do not have. tree, magnet, dog, and since 25 Dec 2026 fringe, leopard (a cover for the wheel), lights and doily (over the dashboard), and since January 2027 fan (a small iron one at the window of the front passenger, which garages sell too): bought it, with the money of the game. nuts: chestnuts, from somebody with a fire on the pavement beside whom they stopped. souvlaki: from a grill with its spit outside, beside which they stopped. bougatsa: since 27 Dec 2026, from a shop whose sign says so, before which they stopped. coffee: a new freddo, brought out of a café before which they stopped. cigar: a box of three cigars, since 26 Dec 2026, from him or out of a kiosk beside which they stopped, and until the last one is lit the driver smokes those. no: said no, or nothing. left: drove off while he asked',
  windscreen_washer: 'comes at a red light and washes in any case. paid: gave him a euro of the game. no: said no, or nothing. left: drove off before he was done, with foam on the glass',
  petrol: 'somebody comes to a cab that has stopped at the pumps. petrol: bought the plain one, premium: the finer one. can: ran dry on the road, and paid double or all they had. no: said no or nothing, had no money, or the tank was full. left: drove off while they were asked',
  mechanic: 'a passenger who owns a workshop. yes, no: what the driver said to the offer; no is also nothing. brakes and tyres, both only until the garages opened: paid for at the end of that ride, so each of these is one of the yes',
  garage: 'drove to a garage and bought something there, with the money of the game. car: another cab, looks: rims, a sign, stickers, seats or a dashboard. brakes, tyres (for the rain), engine (a better pull and a higher top speed, 500 €), gps: the GPS passengers sell too, the others they did until then. meter: one that shows a quarter more than the ride costs, for which the police may fine them. pos: takes cards, and keeps 5% of each ride that is paid with one. fan: the iron one that the street seller has too, and only decorates the cab. wheezy, limo (of an old limousine), truck, melody (La cucaracha): a horn, which players nearby hear too. panel: had scratches or dents put right',
  gps_dealer: 'a passenger who sells a GPS for 90 € of the game, to whoever has them. yes: bought it. no: said no, or nothing. soon: had less, and only heard that there is one',
  detailed_map: 'yes: bought the map with every shop, on the map itself (M), for 15 € of the game. Whoever has Ταρίφας Excellence has it from the start and is not counted here',
  new_year_cake: 'in January a passenger with a vasilopita offers the driver a piece. coin: had one, and found the coin: for their next 10 rides, in January, the police fine them half as often at a check and the rare passengers come twice as often. piece: had one without it. no: said no, or nothing',
  card_passenger: 'one passenger in five wants to pay by card, once the driver has had five rides. card: did, and the POS kept 5%. none: the driver has no POS, so no tip. fooled: the driver said that the machine was broken and the passenger believed it. caught: did not believe it, and gave no tip',
  ride_refused: 'left: the driver would not go there and the passenger got out. star: of those, everyone after the first in a row, who left one star, since the evening of 26 Dec 2026. deal: they promised more and the driver took them',
  put_out: 'told a passenger to get out far from where they wanted to go, with the key, the button or in words, and they did. star: and got one star for it, which is always so since the evening of 26 Dec 2026, except on the first ride of all',
  thanked_on_wireless: 'saw the message because they had talked like real cabbies. star: and got half a star on the worst of their last 30 rides. full: all of these had five already',
  asked_for_news: 'the button of the wireless lit up after they had come by something that others would want to know, at most once in 20 minutes: check, closed, jam, or rank, passengers at a taxi rank who find no cab (since 26 Dec 2026, and only 40 minutes after the last time). told_the_news of these with asked: told it',
  told_the_news: 'were the first to tell of it on the wireless, it was true, and it brought them a star. asked: within two minutes of the button lighting up; those are under check, closed, jam or rank as well',
  taxi_rank: 'the queue of one. came: got into it, found: the same, and a passenger stood there already. Then got: a passenger, or left: drove off without one. Whoever closed the page meanwhile has neither, and times counts all of these. More of it, city by city, in get_city',
  street_market: 'near: came by. in: and drove into it', march: 'near: came by. in: and drove into it', strange_sights: 'players and times of the whole are of all twelve kinds together. By the theme of the story that they prove; only aliens are flying saucers, or three lights at night',
};
const MOST = 40; // rows from one report. Half a minute of driving has two or three
const COIN = 1, DEAR = 100, DEAREST = 500; // euros of the game: for carols and for a clean windscreen, and more than anything costs, on the road and in a garage
/** What the driver paid, in euros of the game, by what they did. */
const COST: Partial<Record<Kind, Record<string, number>>> = { kalanta: { coin: COIN }, washer: { paid: COIN }, gps: { yes: PRICES.gps }, atlas: { yes: PRICES.atlas }, repair: PRICES, seller: PRICES };
/** What a passenger kept of the money for a ride: its name in the note `paid`, and in the rows. Those are of the kind `cut`, which nobody meets on the road: only lib/economy.ts reads them. */
const CUTS = { cut: 'asked', bumps: 'crash', dents: 'dents', half: 'arrow', swap: 'swap', short: 'nocard', fee: 'fee' };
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
    else if (what === 'garage') typeof m.euros === 'number' && add('garage', m.buy ? 'car' : m.fit ? 'looks' : m.panel ? 'panel' : word(m.part), undefined, undefined, Math.min(Math.max(m.euros, 0), DEAREST) || undefined); // the other notes of that name are of somebody who has bought nothing
    else if (what === 'salon') typeof m.euros === 'number' && add('salon', m.nails ? 'painted' : 'off', undefined, undefined, money(m.euros) || undefined);
    else if (what === 'paid') m.card && add('card', word(m.card)), typeof m.fare === 'number' && Object.entries(CUTS).forEach(([of, how]) => money(m[of]) && add('cut', how, undefined, undefined, money(m[of]))); // the till where a pass is paid has a note of that name as well
    else if (what === 'check') add('check', m.crash ? 'crash' : m.ran ? 'ran' : m.left ? 'left' : m.again ? 'again' : m.meter ? 'meter' : m.pos ? 'pos' : m.fine ? 'fined' : 'blew', took(m.secs), undefined, money(m.fine) || undefined);
    else if (what === 'closed') add(m.kind === 'march' ? 'march' : 'market', m.in ? 'in' : 'near');
    else if (what === 'omen') add('omen', word(m.theme));
    else if (what === 'tutorial') add('host', word(m.line), undefined, typeof m.ride === 'string' && /^[\da-f-]{36}$/.test(m.ride) ? m.ride : undefined); // what the first passenger has said of the game, only for lib/firsttime.ts
    else if (what === 'pita') add('pita', !m.yes ? 'no' : m.coin ? 'coin' : 'piece');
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

const LONGEST = 60_000; // milliseconds that one question of these may take, waiting for its turn included. Nobody waits for most of them, they are counted ahead (lib/counts.ts): with 15 seconds the one about the wireless never came to its end any more on 1 January 2027, and was begun again and again
/** For questions that go through all of these notes: one at a time, also from the other copies of the web. */
const heavy = async <T>(work: (t: Pick<Db, 'execute'>) => Promise<T>): Promise<T> => (await db()).transaction(async (t) => {
  await t.execute(sql`set local statement_timeout = ${sql.raw(String(LONGEST))}`);
  await t.execute(sql`select pg_advisory_xact_lock(hashtext('events'))`);
  // without this it sorts and counts on the disk. Without helpers, because those would keep their tables in the shared memory of the container, which is small
  await t.execute(sql`set local work_mem = '64MB'`);
  await t.execute(sql`set local max_parallel_workers_per_gather = 0`);
  return work(t);
});
/** Who it was, once for each visit, and only then joined: Postgres cannot guess how many a 'limit 1' for each note brings, and went through all of them again for every driver. */
const VISITS = sql`v as materialized (select distinct on (visit) visit, player_id as who from sessions where visit is not null)`;

/** What only drivers of the tests and the trial meet is not among them. */
const SHOWN = sql`e.what not in ('cut', 'host')`;
export type Met = { what: Kind; players: number; times: number; yesterday: number; wait: number | null; since: number; how: { how: string; players: number; times: number }[]; days: { day: string; players: number; times: number }[] };
/** How many met each of them in the last days, today included, or in the last 24 hours (lib/period.ts). since: the first time in those days. yesterday: how many players until this time of day, 0 for the last 24 hours. wait: seconds, for half of them it was less. */
export async function met(days: number): Promise<Met[]> {
  const { of, name, start } = period(days), early = { from: sql`(${today} - 1)::timestamp at time zone 'Europe/Athens'`, to: sql`(now() at time zone 'Europe/Athens' - interval '1 day') at time zone 'Europe/Athens'` }; // each in its own select, or it is worked out again for every note
  const list = await heavy((t) => rows<{ what: Kind; how: string | null; day: string | null; players: number; times: number; yesterday: number; wait: number | null; since: number }>(sql`
    with e as materialized (
      select e.what, e.how, ${of('e.at')} as slot, s.player_id as who, count(*) as n, bool_or(e.at >= (select ${early.from}) and e.at < (select ${early.to})) as early, min(e.at) as first
      from events e join sessions s on s.visit = e.visit where e.at >= (select ${start}) and ${SHOWN} group by 1, 2, 3, 4),
    w as materialized (select e.what, percentile_cont(0.5) within group (order by e.secs) as wait from events e join sessions s on s.visit = e.visit where e.secs is not null and e.at >= ${start} and ${SHOWN} group by 1)
    select what, how, case when grouping(slot) = 0 then ${name('slot')} end as day, count(distinct who)::int as players, sum(n)::int as times, count(distinct who) filter (where early)::int as yesterday, (select wait from w where w.what = e.what)::float as wait, (extract(epoch from min(first)) * 1000)::float8 as since
    from e group by grouping sets ((what), (what, how), (what, slot))
    order by day desc, players desc`, t));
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
  const { each, hourly, name, of, start } = period(days), { from, to } = period(TODAY), here = of('t');
  const then = (back: number) => sql`(e.at >= (select ${from(back)}) and e.at < (select ${to(back)}))`; // as `inside` in lib/period.ts. Each end in its own select, or it is worked out again for every note
  // All of these notes are read once, and first put together by who it was and by stretches of five minutes: no day and no hour of Athens begins within one. What begins or ends at this very minute is told apart before that
  const [r] = await heavy((t) => rows<Omit<Talk, 'yesterday' | 'week' | 'days'> & { by_day: Talk['days']; before: (Until & { ago: number })[] }>(sql`
    with v as (select distinct on (visit) visit, dense_rank() over (order by player_id)::int as who from sessions where visit is not null), c as materialized (
           select e.visit, e.how = 'spoke' as spoke, floor(extract(epoch from e.at) / 300)::int as five, e.at >= (select ${start}) as mine, e.at > (select now() - interval '25 hours') as late, ${then(1)} as ago1, ${then(7)} as ago7, count(*)::int as n
           from events e where e.what = 'air' and e.how in ('spoke', 'heard') group by 1, 2, 3, 4, 5, 6, 7),
         a as materialized (select v.who, c.* from c join v using (visit)),
         f as materialized (select five, t, ${here} as slot, (t at time zone 'Europe/Athens')::date as day from (select distinct five, to_timestamp(five * 300.0) as t from a where spoke) x),
         s as materialized (select a.*, f.t, f.slot, f.day from a join f using (five) where spoke),
         first as materialized (select who, min(slot) as slot, min(day) as day from s group by who),
         each as materialized (select who, slot, sum(n) as times from s where mine group by 1, 2),
         sums as (select e.slot, count(*) as people, count(*) filter (where first.slot < e.slot) as back, sum(times) as times from each e join first using (who) group by 1),
         five as (select slot, count(*) * 5 as minutes from (select slot, five from s where mine group by 1, 2 having min(who) < max(who)) x group by 1),
         hour as (select date_trunc('hour', t) as h, count(distinct who) as people, sum(n) as times from s where late group by 1),
         p as (select who, bool_or(not spoke and mine) as heard, bool_or(spoke and mine) as spoke from a group by who),
         often as (select who from s ${hourly ? sql`` : sql`where mine`} group by who having min(day) < max(day)),
         past as (select ago, s.* from s, (values (1), (7)) x(ago) where case ago when 1 then ago1 else ago7 end),
         began as (select min(at) as at from events where what = 'air')
    select (select (extract(epoch from at) * 1000)::float8 from began) as since,
           (select count(*) from p where spoke)::int as people, (select count(*) from p where heard)::int as heard, (select count(*) from p where spoke and who in (select who from often))::int as again,
           (select jsonb_agg(jsonb_build_object('day', ${name('g.at')}, 'people', coalesce(people, 0), 'back', coalesce(back, 0), 'times', coalesce(times, 0), 'minutes', coalesce(minutes, 0)) order by g.at) from ${each} g left join sums on sums.slot = g.at left join five on five.slot = g.at) as by_day,
           (select jsonb_agg(jsonb_build_object('at', (extract(epoch from h) * 1000)::float8, 'people', coalesce(people, 0), 'times', coalesce(times, 0)) order by h) from generate_series(date_trunc('hour', now()) - interval '23 hours', date_trunc('hour', now()), interval '1 hour') h left join hour using (h)) as hours,
           (select coalesce(jsonb_agg(jsonb_build_object('ago', x.ago,
                     'people', (select count(distinct who) from past where ago = x.ago), 'back', (select count(distinct who) from past join first using (who) where ago = x.ago and first.day < past.day),
                     'minutes', (select count(*) * 5 from (select five from past where ago = x.ago group by five having min(who) < max(who)) m))), '[]')
              from (values (1), (7)) x(ago) where ${!hourly} and (select at from began) < (${today} - x.ago)::timestamp at time zone 'Europe/Athens') as before`, t));
  const { by_day, before, ...all } = r;
  const until = (ago: number) => { const r = before.find((d) => d.ago === ago); return r ? { people: r.people, back: r.back, minutes: r.minutes } : null; };
  return { ...all, days: by_day, yesterday: until(1), week: until(7) };
}
