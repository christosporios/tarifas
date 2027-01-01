// Where the petrol stations are and how each is laid out: for the page, for the workers that build them (world/station.js) and for tests. No streets, no pictures. The places: tools/fuel.mjs.

export const PUMPS = 6, PAVED = 0.95; // metres from the middle of the pumps to the kerb: on a plot, and on the pavement before a house. As in tools/fuel.mjs
const LANE = 4.8, SHOP = 4, HUT = 2.3; // metres from the middle of the pumps to the shop: a cab fits between; how deep that is at most; and how large a hut is, where there is no room for one
/** What they are called, all of them, what they promise, and their colour. Nobody's brand. */
export const BRAND = { name: 'ΓΚΑΖ', says: 'ΤΩΡΑ ΜΕ ΛΙΓΟΤΕΡΟ ΝΕΡΟ', paint: 0x11515a };
/** The garages (garages.js here, mechanic.js in world/): their name, their two colours and their sign, a spanner on a page of 24 by 24 made of straight lines only, so that whoever paints without a Path2D can follow it. Orange, as yellow is what cabs are, and drivers took the one for the other (January 2027): also apart for who sees no red or no green. */
export const WORKSHOP = { name: 'ΓΚΑΡΑΖ', orange: 0xf26a10, black: 0x17181b, spanner: 'M16.3 9.5L18.5 7.3L18.7 8.3L18.6 9.3L18.1 10.2L17.4 10.9L16.5 11.4L15.5 11.5L14.5 11.3L11.3 14.5L11.5 15.5L11.4 16.5L10.9 17.4L10.2 18.1L9.3 18.6L8.3 18.7L7.3 18.5L9.5 16.3L7.7 14.5L5.5 16.7L5.3 15.7L5.4 14.7L5.9 13.8L6.6 13.1L7.5 12.6L8.5 12.5L9.5 12.7L12.7 9.5L12.5 8.5L12.6 7.5L13.1 6.6L13.8 5.9L14.7 5.4L15.7 5.3L16.7 5.5L14.5 7.7z' };
/** The nail salons (salons.js here, salon.js in world/): what the tall sign says, their two colours and their sign, a bottle of polish, as the spanner is. What each is called: src/game/salons.js. */
export const SALON = { name: 'ΝΥΧΙΑ', pink: 0xf06ba8, plum: 0x3b1030, bottle: 'M10.2 3.6L13.8 3.6L14.3 10.4L16.4 11.7L17.6 13.8L17.6 19.9L6.4 19.9L6.4 13.8L7.6 11.7L9.7 10.4z' };
const NARROW = 4.6, LONG = 7; // metres from the middle of the pumps, across and along the street, within which a cab stands at them
const PULLED = 2.9, ALONG = 7; // the same for those on the pavement: from the kerb to the middle of a cab that has pulled in, not of one that drives past. Whoever drives up to the pumps on the pavement stands at them as well, as far as the house

/**
 * Everything that follows from a row in fuel-map.js. at(u, v): a place u metres along the street from the middle of the pumps and v away from the kerb. shop: its box, [u, u, v, v]. post: that with the prices.
 * front: one of the small ones in the middle of the city, two pumps on the pavement and the rest on the ground floor of the house behind (world/garage.js). `deep` is how wide the pavement is there.
 *   A 2 there: a station that a photographed house has already (src/cities/<id>/portraits), pumps, sign and all. Nothing is built, but whoever stops before it gets petrol.
 */
export function plan([x, z, h, long, deep, front = 0]) {
  const a = h / 1000, c = Math.cos(a), s = Math.sin(a), kerb = front ? PAVED : PUMPS, back = deep - kerb, room = Math.min(SHOP, back - LANE - 0.2);
  const shop = front ? [-1, 1, back, back + 1] : room > 1.9 ? [-5.6, 5.6, back - 0.2 - room, back - 0.2] : [long / 2 - 0.5 - HUT, long / 2 - 0.5, back - 0.2 - HUT, back - 0.2];
  return { x, z, a, long, deep, back, kerb, front: !!front, there: front === 2, pumps: front === 2 ? [] : front ? [-1.5, 1.5] : [-2.35, 2.35], shop, hut: !front && room <= 1.9, post: front ? [long / 2 - 0.4, 1.15 - kerb] : [long / 2 - 1.1, -5], at: (u, v) => [x + u * c - v * s, z + u * s + v * c], of: (px, pz) => [(px - x) * c + (pz - z) * s, (pz - z) * c - (px - x) * s] };
}
/** Does a cab stand at the pumps? */
export const beside = (s, x, z) => { const [u, v] = s.of(x, z); return s.front ? Math.abs(u) < ALONG && v < s.back && v > -s.kerb - PULLED : Math.abs(u) < LONG && Math.abs(v) < NARROW; };
/** The nearest one: { s, metres }. */
export const nearest = (list, x, z) => list.map((s) => ({ s, metres: Math.hypot(s.x - x, s.z - z) })).sort((a, b) => a.metres - b.metres)[0];
