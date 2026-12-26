// Cars with two wheels up on the pavement, in streets too narrow for them and along avenues, on one side or on both. Where they stand is worked out by tools/halfup.mjs, and they come with the other parked cars of the map.
import { rnd } from '../../tools/grid.mjs';

export const UP = 2000, LEFT = 3000; // added to the number that says which make and colour a parked car is: its right-hand wheels are up, or those on the left
export const GONE = 5000; // and this one no longer stands there: others have come in its place, half up on the pavement
export const HALF = 0.89; // and from there, its middle, to its side
// Metres of the road that they take, and from the edge of the pavement to the middle of the car, over the road: the second place where the houses leave no room for the first.
// The more of the road a street can spare, the more of it they take, and so stand clear of its trees and lamps.
export const STANDS = new Map([[1.3, [0.35, 0.6]], [1.5, [0.6]], [1.7, [0.8]]]);
export const FOOT = 0.9; // metres from the edge of the pavement to the middle of whoever walks past them, on the side of the houses
const TRACK = 1.58, KERB = 0.14; // from the wheels on one side to those on the other, and how much higher the pavement is

/** Does this one stand like that? 1: the wheels on its right are up, -1: those on its left. The police cars of grounds.js have a far larger number. */
export const up = (v) => (v >= UP && v < UP + 1000 ? 1 : v >= LEFT && v < LEFT + 1000 ? -1 : 0);
export const gone = (v) => v >= GONE && v < GONE + 1000;
/** Do the cars along that side of a street stand like that? takes: metres of the road, `kerbside` or `kerbleft` of nav.js. */
export const half = (takes) => STANDS.has(takes);
/** How it leans. h: where it looks, n: which way is up from the ground there, side: as `up` says. Its middle is half a kerb higher, see `RISE`. */
export function leaning(h, n, side = 1) {
  const k = (side * KERB) / TRACK, v = [n[0] + Math.sin(h) * k, n[1], n[2] - Math.cos(h) * k], l = Math.hypot(...v);
  return v.map((q) => q / l);
}
export const RISE = KERB / 2;

// In every row of them there is a gap now and then, or nobody could stop: whoever waits for a cab does so there (fares.js).
const EVERY = 60, SHORT = 45, CORNER = 9; // metres from one gap to the next, a street with a single one at its corner, and how far from the corner that is
/** How long a gap is: a cab gets in and out of it where there is more than a lane to do so, elsewhere it stops beside it. */
export const wide = (e) => (e.cls <= 2 || e.fwd.length > 1 ? 11 : 7.5);
/** Where the gaps of a street are: metres from its beginning to their middle. side: 1 the right one, -1 the left one. */
export function gaps(e, side) {
  if (e.len < SHORT) return [side > 0 ? CORNER : Math.max(CORNER, e.len - CORNER)];
  const n = Math.max(1, Math.round(e.len / EVERY)), shift = ((side > 0 ? 0.35 : 0.65) + 0.2 * (rnd(e.i, side, 91) - 0.5)) / n;
  return Array.from({ length: n }, (_, k) => e.len * (k / n + shift));
}
/** The one nearest to a place. */
export const gapBy = (e, side, s) => gaps(e, side).reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
