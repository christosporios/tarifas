// The airport and the meter. Where a city has ROADS.air, a ride between its airport and its centre has one price by law, whatever the way and the traffic, and every other ride from or to the airport costs a few euros more than the meter's kilometres.
import { ROADS } from '#here';

const KERB = 30; // metres: whoever gets in or out in a street of the ring itself is inside it, on both pavements
export const NIGHT = 5; // from midnight until this hour

/** Is this place at the airport? */
export const field = ({ x, z }, air = ROADS.air) => !!air && Math.hypot(x - air.at[0], z - air.at[1]) < air.at[2];
/** Is it in the centre, as the law draws it? */
export function inner({ x, z }, air = ROADS.air) {
  if (!air) return false;
  let inside = false, near = Infinity;
  for (let k = 0, j = air.ring.length - 1; k < air.ring.length; j = k++) {
    const [ax, az] = air.ring[k], [bx, bz] = air.ring[j], u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    near = Math.min(near, Math.hypot(ax + (bx - ax) * u - x, az + (bz - az) * u - z));
  }
  return inside || near < KERB;
}
/** What holds for a ride from here to there: 'flat', 'extra', or null for the meter alone. */
export function rule(from, to, air = ROADS.air) {
  const [a, b] = [field(from, air), field(to, air)];
  if (a === b) return null;
  return inner(a ? to : from, air) ? 'flat' : 'extra';
}
/** The one price at this hour. The hour of arrival counts, so it may change on the way. */
export const flat = (hour, air = ROADS.air) => (hour < NIGHT ? air.night : air.day);
