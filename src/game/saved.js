// Under which names the browser keeps what a driver has, and what of it goes to our server: lib/saves.ts has the copy that counts, save.js brings it there. Read by both, so nothing else belongs in here.
import { FIRST, SIGNS, mapOf } from '../cities/signs.js';

const each = (name) => Object.keys(SIGNS).filter((id) => mapOf(id) === id).map((id) => (id === FIRST ? name : `${name}-${id}`)); // as kept() in kept.js, which knows the city of the page
/** Money, rides and stars; what is in the cab; which guests they have met; their best stories, and what they were asked and told lately; who is at the wheel; what they have done on the road; whether they have read that the third channel of the wireless is theirs; where the last passengers went; which cabs they own and what is on them; which places they have found. New ones go to the end: a browser remembers how many of them its page knew (save.js). */
export const ITEMS = ['tarifas', 'tarifas-bought', 'tarifas-guests', 'tarifas-tales', 'tarifas-opened', 'tarifas-heard', 'tarifas-driver', 'tarifas-deeds', 'tarifas-third', ...each('tarifas-lately'), 'tarifas-car', 'tarifas-visits'];
/** The streets they know, city by city: up to 180,000 letters. */
export const STREETS = each('tarifas-streets');
/** Where the cab stopped, with whom in it, and for how long they have driven (last.js). It belongs to them as well, but it stays in the browser. */
export const LAST = [...each('tarifas-last'), 'tarifas-played'];
/** So many good rides, of three stars or more, make the last rank (RANKS in fares.js), and open the third channel of the wireless (lib/veterans.ts). */
export const VETERAN = 15;
/** Longer than any of them ever gets. */
export const LONGEST = { item: 40_000, streets: 400_000 };

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
/** What it says about money, rides and stars, whatever it is. */
export function purse(text) {
  const { money, done, good, stars } = parse(text) || {}, rides = whole(done);
  return {
    money: Number.isFinite(money) && money > 0 ? money : 0, done: rides, good: good === undefined ? rides : whole(good), stars: (Array.isArray(stars) ? stars : []).filter((n) => Number.isFinite(n) && n >= 0 && n <= 5).slice(-30),
  };
}
/** Whether there is anything in it that somebody would miss. all: by name, as above. */
export function worth(all) {
  const { money, done } = purse(all.tarifas), { has = [], cups = 0 } = parse(all['tarifas-bought']) || {};
  return !!(money || done || has.length || cups || STREETS.some((k) => (parse(all[k])?.on || '').length));
}
