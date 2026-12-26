// Which street is closed on which day of a city, and at what time: see shut.js. The web reads it too, so each of these is told the city: its ROADS, src/cities/<id>/roads.js.
import { momentOf } from './clock.js';

// Hours of the day. shut: no car goes in any more, and those inside have until `set` to leave. thru: until then those may still drive through who have no other way, see `drains`. The market is put up until `full` and packed up from `pack` on, the march walks from `go` to `done`.
// open: the cars are back. clean: the last leaf has been swept up.
export const HOURS = {
  market: { shut: 7.3, thru: 7.6, set: 8.3, full: 8.9, pack: 14.2, open: 15.1, clean: 16.3 },
  march: { shut: 8.6, thru: 9.9, set: 11.6, go: 11.9, done: 14.9, open: 15.3, clean: 15.3 },
};
const FREE = 3; // one day in so many has no march
export const ROUND = 30; // on the map a closed street is as long as so many open ones: only whoever starts or ends in it drives there

/** What is on, on one day of the city: [kind, number of the street, number of the cause]. Never the same cause twice in a row, however many there are from three on. */
export function plan(day, { week, marches, causes }) {
  const at = (n, m) => ((n % m) + m) % m, out = week.length ? [['market', week[at(day, week.length)], 0]] : [];
  if (marches.length && at(day, FREE)) { const n = day - Math.floor(day / FREE); out.push(['march', at(n * 2, marches.length), at(-n - Math.floor(n / causes.length), causes.length)]); }
  return out;
}
/** What it is called. */
export const head = (kind, cause, { causes }) => (kind === 'march' ? `Πορεία ${causes[cause]}` : 'Λαϊκή αγορά');
/** The same in words, for whoever has no map: what, where, and from when until when no car gets through. */
export const agenda = (day, city) => plan(day, city).map(([kind, n, cause]) => ({ title: head(kind, cause, city), where: (kind === 'march' ? city.marches : city.markets)[n][1], shut: momentOf(day, HOURS[kind].shut), open: momentOf(day, HOURS[kind].open) }));
