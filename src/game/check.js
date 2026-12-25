// Alcohol tests. At night the police close a street here and there: everybody queues, one after another blows into the little machine, and drives on.
// Where and when follows from the city's clock alone, as in shut.js, so that the city server and every page agree without a word. What the other cars do there is in flow.js.
// No picture in here: the police are in src/street/check.js.
import { ROADS } from '#here';
import { dayAt, momentOf } from './clock.js';

export { QUEUE, SAY, VOICES } from './breath.js';
export const { checks: SPOTS } = ROADS; // where

const HOUR = momentOf(0, 1) - momentOf(0, 0), NOON = 12 * HOUR;
const FROM = 20, SPELL = 3 * HOUR, SPELLS = 3; // from which hour of the day, how long in one place, and in how many a night
const SET = 0.15 * HOUR, OVER = 2.8 * HOUR; // from when on they stop cars there, and until when
const MANY = 7, APART = 350, OFTEN = 1.5; // so many at once, so many metres from each other, and how much more often in the first places of the list
const LONG = 14, SHORT = 1.6, ALMOST = 1.7; // seconds that one of the others stands there: alone, with a long queue behind, and how much faster it goes for each one in it

/** The same number between 0 and 1 for the same a and b, on every computer. */
function chance(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Which places, in one spell of the night. */
export function plan(spell) {
  const out = [];
  if (SPOTS.length) for (let k = 0; k < 90 && out.length < MANY; k++) {
    const n = Math.floor(chance(spell, k) ** OFTEN * SPOTS.length), [, x, z] = SPOTS[n];
    if (!out.some((m) => Math.hypot(SPOTS[m][1] - x, SPOTS[m][2] - z) < APART)) out.push(n);
  }
  return out;
}

/** Where they are at the moment. One for a map: `nav.checks`. */
export class Checks {
  constructor(nav) {
    this.nav = nav;
    this.on = []; // { id, name, e, dir, s: how far along the street for whoever drives there, x, z, dx, dz, from, to }
    this.lines = new Map(); // the same by street and direction, as in `id` of flow.js, while cars are stopped there
    this.turn = 0; // goes up whenever they begin or stop
    this.spell = this.now = this.next = NaN;
  }
  /** Says what time it is, in milliseconds of the city's clock. Costs nothing unless something changes. */
  set(ms) {
    const back = ms < this.now;
    this.now = ms;
    if (!back && ms < this.next) return;
    const day = dayAt(ms - NOON), from = momentOf(day, FROM), k = Math.floor((ms - from) / SPELL), start = from + k * SPELL; // a night belongs to the day on which it began
    const spell = k < 0 || k >= SPELLS ? null : day * SPELLS + k;
    if (spell !== this.spell) (this.spell = spell), (this.on = spell === null ? [] : plan(spell).map((n) => this.place(spell * SPOTS.length + n, n, start + SET, start + OVER)).filter(Boolean));
    this.lines = new Map(ms >= start + SET && ms < start + OVER ? this.on.map((c) => [c.dir > 0 ? c.e.i : -1 - c.e.i, c]) : []);
    this.turn++;
    this.next = spell === null ? momentOf(k < 0 ? day : day + 1, FROM) : [start + SET, start + OVER, start + SPELL].find((t) => t > ms);
  }
  place(id, n, from, to) {
    const { nav } = this, [name, x, z, deg] = SPOTS[n], hit = nav.nearest(x, z, 12, (e) => e.main && nav.names[e.name]?.[0] === name);
    if (!hit) return null; // the map has changed
    const [, , ex, ez] = nav.at(hit.e, hit.s, 1), dir = hit.e.one || ex * Math.cos((deg * Math.PI) / 180) + ez * Math.sin((deg * Math.PI) / 180) > 0 ? 1 : -1, s = dir > 0 ? hit.s : hit.e.len - hit.s, [px, pz, dx, dz] = nav.at(hit.e, s, dir);
    return { id, n, name, e: hit.e, dir, s, x: px, z: pz, dx, dz, from, to };
  }
  /** Are cars stopped somewhere in this street? */
  has(e) {
    return this.lines.has(e.i) || this.lines.has(-1 - e.i);
  }
}
/** How long one of the others stands there: whoever is alone has to stay until the next one comes, or nearly. queue: how many wait behind it, n: any number of its own. */
export const takes = (queue, n) => Math.max(SHORT, LONG / ALMOST ** queue) + (n % 8 ? 0 : 3); // now and then somebody has something to explain
