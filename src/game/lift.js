// A removal with a lift: a small lorry at the kerb, its ladder against a block of flats, and a sofa on the way to the fourth floor.
// Where and when follows from the city's clock and the map alone, so everybody sees the same and nobody has to be told. The lorry stands where cars are parked and no lane goes, so the city server need not know of it.
import { rnd } from '../../tools/grid.mjs';
import { HIS } from './cast.js';
import { dayAt, hourAt } from './clock.js';
import { called, ours, SELDOM } from './seldom.js';

const FIRST = 8, LAST = 20, LONG = 4; // the hours of the city in which people move, and how many of them one removal takes: ten real minutes
const MET = 1.5; // so often in a real hour would a driver pass one if every square of the map that has a place for it had one all day long. Few have: 33 of 191 in the centre and round it, and 24 km through them came by two
export const SHARE = SELDOM.lift / MET;

/** Which removals there are now: a number that is another one for the next, or -1 at night. */
export const turn = (ms) => {
  const h = hourAt(ms);
  return called('lift') ? 0 : h < FIRST || h >= LAST ? -1 : dayAt(ms) * 6 + Math.floor((h - FIRST) / LONG);
};
/** Is there one in this square of the map? */
export const due = (i, j, n) => n >= 0 && ours() && (called('lift') || rnd(i * 7919 + j, n, 41) < SHARE);

const UP = 30, HANDS = 11, DOWN = 22, LOADS = 13; // seconds
export const ROUND = UP + HANDS + DOWN + LOADS;
/** What goes up, one after the other: every second time it is a sofa. */
export const GOODS = ['sofa', 'cartons', 'sofa', 'fridge'];
const ease = (t) => t * t * (3 - 2 * t), part = (t, from, long) => ease(Math.min(1, Math.max(0, (t - from) / long)));
/** The lift at this moment. what: the thing, up: how far up the ladder the tray is, on: how far the thing has come from the lorry onto the tray, in: and from there over the railing into the flat, 0 to 1 each. */
export function does(ms) {
  const n = Math.floor(ms / 1000 / ROUND), t = ms / 1000 - n * ROUND;
  return { n, what: GOODS[n % GOODS.length], on: part(t, 0, LOADS - 3), up: part(t, LOADS, UP) - part(t, LOADS + UP + HANDS, DOWN), in: part(t, LOADS + UP + 2, HANDS - 4), moves: t > LOADS && t < LOADS + UP };
}

export const VOICES = HIS;
/** He who stands below, to those upstairs: [Greek, English]. */
export const SAY = [
  ['Σιγά τον καναπέ!', 'Easy with the sofa!'],
  ['Πιο δεξιά! Το άλλο δεξιά!', 'More to the right! The other right!'],
  ['Χωράει, χωράει! Ωχ. Δεν χωράει.', 'It fits, it fits! Uh-oh. It doesn’t fit.'],
];
