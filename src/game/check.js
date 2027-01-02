// Alcohol tests. At night the police close a street here and there: everybody queues, one after another blows into the little machine, and drives on.
// Where and when follows from the city's clock alone, as in shut.js, so that the city server and every page agree without a word. What the other cars do there is in flow.js.
// No picture in here: the police are in src/street/check.js.
import { ROADS } from '#here';
import { momentOf, nightAt } from './clock.js';

export { QUEUE, SAY, VOICES } from './breath.js';
export const { checks: SPOTS } = ROADS; // where

const FROM = 20, TILL = 24 + 5; // from which hour of the day until which one of the next
const STAY = 150_000, SET = 7500, LEAVE = 10_000; // milliseconds: about how long they are in one place, however long the night is, from when on they stop cars there, and how long before the end they no longer do
const MANY = [3, 4], APART = 350, OFTEN = 1.5; // so many at once, by turns (7 until 1 Jan 2027: Christos wanted them half as often), so many metres from each other, and how much more often in the first places of the list
const LONG = 45, SHORT = 3, ALMOST = 2.2; // seconds that one of the others stands there: alone, with a long queue behind, and how much faster it goes for each one in it. Whoever is alone is kept for long, so that there nearly always is a queue
export const CAB = 3; // a cab in the queue counts for so many: somebody sits in it for whom this is a long time
export const FINE = 10, SHARE = 0.3; // euros of the game, and how many of those who blow have to pay them, whatever the machine says
/** The same for a meter that runs too fast (RIGGED in bought.js), with a passenger in the cab: without one it does not run, and nobody sees it. A small gamble that pays in the long run: one test in some fifty rides (twenty-six with twice as many tests) against a euro or so more on each. To drive through the test, which costs FINE for certain, is no cheaper. */
export const DEAR = 20, SEEN = 0.4;
/** Whoever has no POS, and knows by now that passengers ask for one (pos.js), is fined FINE for that at so many of the tests. */
export const CASH = 0.1;
export const SPILL = 15; // metres past the line: whoever has stopped by then is tested there, and whoever has not pays the fine for certain

/** The same number between 0 and 1 for the same a and b, on every computer. */
function chance(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Which places, in one spell of the night, the k-th from 0 on. Nowhere twice in a row: each spell used to know nothing of the one before, a third of them stayed where they were, and on 29 December five cabs stood on Εγνατία for seven minutes. */
export function plan(spell, k = 0) {
  const out = [], had = k ? plan(spell - 1, k - 1) : [];
  if (SPOTS.length) for (let q = 0; q < 90 && out.length < MANY[spell & 1]; q++) {
    const n = Math.floor(chance(spell, q) ** OFTEN * SPOTS.length), [, x, z] = SPOTS[n];
    if (!had.includes(n) && !out.some((m) => Math.hypot(SPOTS[m][1] - x, SPOTS[m][2] - z) < APART)) out.push(n);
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
    const night = nightAt(ms), from = momentOf(night, FROM), long = momentOf(night, TILL) - from, spells = Math.round(long / STAY), SPELL = long / spells, k = Math.floor((ms - from) / SPELL), start = from + k * SPELL, over = start + SPELL - LEAVE;
    const spell = k < 0 || k >= spells ? null : night * spells + k;
    if (spell !== this.spell) (this.spell = spell), (this.on = spell === null ? [] : plan(spell, k).map((n) => this.place(spell * SPOTS.length + n, n, start + SET, over)).filter(Boolean));
    this.lines = new Map(ms >= start + SET && ms < over ? this.on.map((c) => [c.dir > 0 ? c.e.i : -1 - c.e.i, c]) : []);
    this.turn++;
    this.next = spell === null ? momentOf(k < 0 ? night : night + 1, FROM) : [start + SET, over, start + SPELL].find((t) => t > ms);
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
/** What a fine takes from a driver who has so much: whole euros, and never more than half of it. 0: there is nothing to take. */
export const fine = (money, most = FINE) => Math.min(most, Math.floor(money / 2));
