// Barriers across a road that open for whoever has a ticket or has paid: those before the terminal of Athens' airport, and the toll stations of the motorway. What holds there, without a picture: src/street/barriers.js moves the bars.
// The airport (from 7 June 2023, https://www.aia.gr/en/traveller/transportation-airport/drop-off-pick-up): ten minutes are free, from the 11th to the 20th it is 5 euros, then one euro for every minute.
// Αττική Οδός: 2.60 euros for a car from 1 January 2027, the same at every station, paid once on the way in.
export const FREE = 10, FIRST = 5, UNTIL = 20, EACH = 1; // minutes, euros, minutes, euros a minute
/** What so many milliseconds before the terminal cost. */
export function stay(ms) {
  const m = Math.ceil(ms / 60000 - 1e-6);
  return m <= FREE ? 0 : m <= UNTIL ? FIRST : FIRST + (m - UNTIL) * EACH;
}
export const REACH = 7, STANDS = 0.9, THINKS = 0.6; // metres before the bar within which one stands at the machine, m/s that count as standing, and seconds until it lets go of the ticket
export const SEES = 26, CREEPS = 12; // metres at which the bar of a lane for those with a transponder opens, and m/s up to which it does
/** Where somebody is as the barrier sees it: u metres past the bar, v to the right of the middle of the road. */
export function beside(g, x, z) { const dx = x - g.at[0], dz = z - g.at[1], [c, s] = g.way; return [dx * c + dz * s, dz * c - dx * s]; }
/** Which of its lanes that is, or -1. */
export const laneAt = (g, v) => g.lanes.findIndex((l) => Math.abs(v - l) < (g.wide || 3) / 2 + 0.1);
const PAYS = 3.4; // metres from where the nose of somebody who pays by hand stands to the bar, and a little more
/** Does the bar of lane k rise for one of the others? They have their ticket before they come, so that nobody has to queue behind it. */
export const comes = (g, k, c, apart, pays) => { if (apart) return false; const [u, v] = beside(g, c.x, c.z); if (pays && u < 0 && ((c.v || 0) < 0.35 || u + (c.len || 4) / 2 < -PAYS)) return false; // whoever pays by hand stands there first
  return u > -Math.max(15, (c.v || 0) * 1.3) - (c.len || 4) / 2 && u < (c.len || 4) / 2 + 1 && laneAt(g, v) === k; };
/** Does the bar of lane k rise for any of these cars? own: how far past the bar the player's own cab is, if it stands in that lane and has not paid: it does not open for somebody behind it, or the cab would get through on their account. */
export const lifts = (g, k, cars, apart, pays, own = null) => cars.some((c) => (own === null || own > 0 || beside(g, c.x, c.z)[0] > own) && comes(g, k, c, apart(c), pays));
