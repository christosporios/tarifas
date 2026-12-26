// Which street is closed on which day of a city, and at what time: see shut.js. The web reads it too, so each of these is told the city: its ROADS, src/cities/<id>/roads.js.
import { momentOf } from './clock.js';

// shut: no car goes in any more, and those inside have until `set` to leave. thru: until then those may still drive through who have no other way, see `drains`. The market is put up until `full` and packed up from `pack` on, the march walks from `go` to `done`.
// open: the cars are back. clean: the last leaf has been swept up.
const MARKET = { shut: 7.3, thru: 7.6, set: 8.3, full: 8.9, pack: 14.2, open: 15.1, clean: 16.3 }; // hours of the day
// People walk no slower because the day is long, so a march is in seconds from when its street closes. In a longer day there is time for another one after it, in another street: as many as fit between these two hours.
const MARCH = { shut: 0, thru: 65, set: 150, go: 165, done: 315, open: 335, clean: 335 }, LIGHT = [8.6, 15.3];
const room = (day) => momentOf(day, LIGHT[1]) - momentOf(day, LIGHT[0]), many = (day) => Math.max(1, Math.floor(room(day) / (MARCH.open * 1000) + 0.01));
/** The moments of what plan() says. */
export function times(day, [kind, , , k = 0]) {
  const from = momentOf(day, LIGHT[0]) + (k * room(day)) / many(day);
  return Object.fromEntries(Object.entries(kind === 'march' ? MARCH : MARKET).map(([what, t]) => [what, kind === 'march' ? from + t * 1000 : momentOf(day, t)]));
}
const FREE = 3; // one day in so many has no march
export const ROUND = 30; // on the map a closed street is as long as so many open ones: only whoever starts or ends in it drives there

/** What is on, on one day of the city: [kind, number of the street, number of the cause, which march of the day]. Never the same cause twice in a row, however many there are from three on. */
export function plan(day, { week, marches, causes }) {
  const at = (n, m) => ((n % m) + m) % m, out = week.length ? [['market', week[at(day, week.length)], 0]] : [];
  if (marches.length && at(day, FREE)) for (let k = 0; k < many(day); k++) { const n = (day - Math.floor(day / FREE)) * many(day) + k; out.push(['march', at(n * 2, marches.length), at(-n - Math.floor(n / causes.length), causes.length), k]); }
  return out;
}
/** What it is called. */
export const head = (kind, cause, { causes }) => (kind === 'march' ? `Πορεία ${causes[cause]}` : 'Λαϊκή αγορά');
/** The same in words, for whoever has no map: what, where, and from when until when no car gets through. */
export const agenda = (day, city) => plan(day, city).map((p) => { const [kind, n, cause] = p, { shut, open } = times(day, p); return { title: head(kind, cause, city), where: (kind === 'march' ? city.marches : city.markets)[n][1], shut, open }; });
