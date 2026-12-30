// Who of those who sell something at the kerb is there today.
const OUT = 2 / 3; // of the days: with one at every place on every day one heard «Κουλούρια!» all the time

/** Is this one at their place on this day of the city (game/clock.js)? The same for everybody. Only those with koulouria stay at home now and then. */
export function out(kind, x, z, day) {
  if (kind !== 'koulouri') return true;
  let h = Math.imul(x ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(z + 1, 0xc2b2ae35) ^ Math.imul(day + 1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296 < OUT;
}
