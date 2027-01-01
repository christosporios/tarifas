// What a package of adverts has brought, in words. The same ones for the admin and for the advertiser, who will talk about it with each other. Everybody who is counted is a player, and a link is counted by how often it was opened: so a number is the same wherever it stands.
import type { OnAir } from './city';
import type { Break, Results, Times } from './results';

export type Figure = [n: number, what: string];
export type Place = { is: 'radio' | 'guests' | 'posters'; title: string; figures: Figure[]; note?: string };

const of = (n: number, one: string, many: string): Figure => [n, n === 1 ? one : many], opened = (n: number) => of(n, 'φορά άνοιξε ο σύνδεσμος', 'φορές άνοιξε ο σύνδεσμος');
const HANG: Record<Results['state'], string> = { wait: 'στάσεις θα έχουν τις αφίσες', runs: 'στάσεις έχουν τώρα τις αφίσες', off: 'στάσεις είναι για τις αφίσες', over: 'στάσεις είχαν τις αφίσες' };

/** Where it stands for the advertiser. One that is still switched off has not begun for them, as long as its first moment is to come. */
export const phase = ({ state, starts, at }: Pick<Results, 'state' | 'starts' | 'at'>): Results['state'] => (state === 'off' && starts !== null && starts > at ? 'wait' : state);
/** The three places where somebody can meet it. */
export function places(r: Results): Place[] {
  const { link, radio, guests, posters } = r;
  return [
    { is: 'radio', title: 'Ραδιόφωνο', figures: [of(radio.people, 'παίκτης άκουσε το σποτ', 'παίκτες άκουσαν το σποτ'), of(radio.heard, 'φορά ακούστηκε συνολικά', 'φορές ακούστηκε συνολικά'), ...(!radio.spots.length || radio.spots.some((s) => s.link || s.opened) ? [opened(radio.opened)] : [])], note: 'Μετράμε μόνο όσους το άκουσαν ολόκληρο. Ο ίδιος παίκτης μπορεί να το ακούσει πολλές φορές.' },
    { is: 'guests', title: 'Ειδικός επιβάτης', figures: [of(guests.people, 'παίκτης τον πήρε στο ταξί του', 'παίκτες τον πήραν στο ταξί τους'), of(guests.list.reduce((n, g) => n + g.done, 0), 'τον πήγε ως τον προορισμό του', 'τον πήγαν ως τον προορισμό του'), ...(!guests.list.length || link || guests.opened ? [opened(guests.opened)] : [])], note: 'Είναι σπάνιος: τον συναντούν λίγοι παίκτες, και ο καθένας μία φορά το πολύ.' },
    { is: 'posters', title: 'Στάσεις λεωφορείων', figures: posters.shelters ? [[posters.shelters, HANG[phase(r)]], [posters.percent!, '% όλων των στάσεων']] : [], note: posters.shelters ? 'Πόσοι είδαν τις αφίσες δεν το μετράμε.' : 'Οι αφίσες παίρνουν σειρά με τις άλλες στις στάσεις. Πόσοι τις είδαν δεν το μετράμε.' },
  ];
}
/** Over the days, in the order of their columns: how many times each. */
export const DAILY = { heard: 'Ακούστηκε το σποτ', met: 'Μπήκε ο επιβάτης', opened: 'Άνοιξε ο σύνδεσμος' } as const;

const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
/** How long that is, in its two largest units: minutes matter only on the last day. */
export function length(ms: number): string {
  const m = Math.max(1, Math.ceil(ms / 60_000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), day = many(d, 'ημέρα', 'ημέρες'), hour = many(h, 'ώρα', 'ώρες'), min = many(m % 60, 'λεπτό', 'λεπτά');
  return (d ? [day, h && hour] : [h && hour, m % 60 && min]).filter(Boolean).join(' και ');
}
/** Whether it plays, and how long until that changes. */
export function standing({ state, starts, ends, at }: Pick<Results, 'state' | 'starts' | 'ends' | 'at'>): { is: string; left: string } {
  if (state === 'runs') return { is: 'Παίζει τώρα', left: ends ? `Τελειώνει σε ${length(ends - at)}` : 'Δεν έχει οριστεί τέλος' };
  if (state === 'wait') return { is: 'Δεν έχει αρχίσει ακόμα', left: `Αρχίζει σε ${length(starts! - at)}` };
  if (phase({ state, starts, at }) === 'wait') return { is: 'Δεν έχει αρχίσει ακόμα', left: 'Προγραμματισμένη' }; // switched off: nobody can promise the moment
  return state === 'over' ? { is: 'Τελείωσε', left: '' } : { is: 'Δεν παίζει τώρα', left: 'Είναι κλειστή' };
}

const HOUR = 3600e3, DAY = 24 * HOUR, date = (t: number) => new Date(t).toLocaleDateString('sv', { timeZone: 'Europe/Athens' });
/** Every day of the campaign, also those on which nothing has happened: all of them before it begins, and the ones so far while it plays. */
export function calendar(r: Pick<Results, 'state' | 'starts' | 'ends' | 'at' | 'days'>): Results['days'] {
  const { starts, ends, at, days } = r, last = phase(r) === 'wait' ? (ends ?? starts) : Math.min(at, ends ?? at);
  if (starts === null || last === null) return days;
  const from = Date.parse(date(starts)), to = Date.parse(date(Math.max(starts, last - 1))), all = new Map(days.map((d) => [d.day, d])); // one that ends at midnight has nothing of the day after
  if (to - from > 62 * DAY) return days;
  for (let t = from; t <= to; t += DAY) { const day = new Date(t).toISOString().slice(0, 10); if (!all.has(day)) all.set(day, { day, heard: 0, met: 0, opened: 0 }); }
  return [...all.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}
/** The hours put together to days of Athens. */
export function byDay(hours: Results['hours']): Results['days'] {
  const all = new Map<string, Times>();
  for (const { at, heard, met, opened } of hours) {
    const day = date(at), d = all.get(day);
    if (d) (d.heard += heard), (d.met += met), (d.opened += opened);
    else all.set(day, { heard, met, opened });
  }
  return [...all].map(([day, d]) => ({ day, ...d })).sort((a, b) => (a.day < b.day ? -1 : 1));
}
/** For the chart: a short campaign hour by hour from its first to its last, also those still to come, and any other one day by day. */
export function timeline(r: Results): { by: 'hour' | 'day'; slots: ({ at: number } & Times)[] } {
  const { starts, ends, hours } = r;
  if (starts === null || ends === null || ends - starts > 5 * DAY) return { by: 'day', slots: calendar(r).map(({ day, ...d }) => ({ at: Date.parse(day + 'T10:00Z'), ...d })) }; // at noon or so, which is that day in Athens too
  const had = new Map(hours.map((h) => [h.at, h])), slots = [];
  for (let at = Math.floor(starts / HOUR) * HOUR; at < ends; at += HOUR) slots.push(had.get(at) ?? { at, heard: 0, met: 0, opened: 0 });
  return { by: 'hour', slots };
}

const FETCH = 6000; // LEAD in server/adverts.ts: the city says when the pages are told, and the first word comes that much later
type Without<T> = T extends unknown ? Omit<T, 'city'> : never;
/** What a city says about its radio, for an advertiser. Whoever looks is told no moment that has passed: a break waits until somebody has the radio on. */
export function nextBreak(air: OnAir | null, now: number, ends: number | null): Without<Break> {
  if (air?.air) return { is: 'now' };
  if (!air?.next) return { is: 'silent' };
  if (air.next.at <= now + 1000) return { is: 'late' };
  const at = air.next.at + FETCH;
  return ends !== null && at >= ends ? { is: 'over' } : { is: 'at', at };
}
const clock = (t: number) => new Date(t).toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: false });
/** The same in words: the time, and what stands beside it. */
export function told(b: Break, now: number): [time: string, more: string] {
  if (b.is === 'at') return [clock(b.at), b.at - now < 60_000 ? 'σε λιγότερο από 1 λεπτό' : `σε ${length(b.at - now)}`];
  return { now: ['Τώρα', 'γίνεται διάλειμμα'], late: ['Σε αναμονή', 'δεν ακούει κανείς τώρα'], over: ['–', 'η καμπάνια τελειώνει πριν'], silent: ['–', 'δεν απαντά η πόλη'] }[b.is] as [string, string];
}
