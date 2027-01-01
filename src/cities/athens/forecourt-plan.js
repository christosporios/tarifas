// The forecourt of Athens' airport, measured: u is metres along the front of the terminal from its northern corner, v metres away from it. Traffic goes towards smaller u, with the terminal on its right.
// From OpenStreetMap: the front, the doors, the zebras, the barriers, the stops. From photographs (docs/airport.md): how many lanes there are and what is beside them.
export const A = [18730.7, 4203.4], ALONG = [-0.6042, 0.7968]; // the corner, and which way the front goes
export const place = (u, v) => [A[0] + ALONG[0] * u - ALONG[1] * v, A[1] + ALONG[1] * u + ALONG[0] * v];
const LONG = ALONG[0] ** 2 + ALONG[1] ** 2; // not quite 1: without it a board by a bar ended up inside its own back
export const uv = (x, z) => [((x - A[0]) * ALONG[0] + (z - A[1]) * ALONG[1]) / LONG, ((z - A[1]) * ALONG[0] - (x - A[0]) * ALONG[1]) / LONG];
export const UP = 5.2; // metres: the road to the departures over the ground
export const ENDS = [-45, 395]; // u: so far all roads run straight beside each other
/** mid: v of its middle, hw: half as wide. In both, to the left is away from the terminal: lines and lanes are [metres from the middle, away from the terminal]. drive: where the middle of the lanes is, to the right of travel, and how wide one is. */
export const DEPARTURES = {
  inner: { key: 'upIn', up: true, outer: false, mid: 24.3, hw: 5.5, lanes: 1, drive: [0.85, 3], lines: [[-2.35, 'solid'], [0.65, 'dash'], [3.6, 'dash']] }, // from the terminal: cabs, a lane, a lane, bays
  outer: { key: 'upOut', up: true, outer: true, mid: 37.8, hw: 5.5, lanes: 2, drive: [0.3, 3], lines: [[-3.4, 'dash'], [-0.3, 'dash'], [2.7, 'thin'], [3.3, 'thin'], [3.3, 'bays']] }, // bays beside the island, two lanes, a path, bays with numbers
};
export const ARRIVALS = {
  inner: { key: 'downIn', up: false, outer: false, mid: 21.7, hw: 4.9, lanes: 1, drive: [-3, 3], before: -2.3, lines: [[-2.3, 'dash'], [0.9, 'solid']] }, // cabs wait two abreast, and one lane to pass. before: where that lane is before the front, where the road is not so wide yet
  outer: { key: 'downOut', up: false, outer: true, mid: 33.9, hw: 5.2, lanes: 2, drive: [0, 3.05], lines: [[-3.05, 'dash'], [0, 'dash'], [3.05, 'thin'], [3.05, 'bays']] },
};
/** The four doors, from the south: 1 is the one that one reaches first. */
export const DOORS = [265.7, 199.5, 133.6, 67.6];
export const CROSSINGS = [67.6, 133.6, 199.5, 265.7];
/** Where one takes a ticket and where one leaves, at OpenStreetMap's four barriers, and where cabs go in on both floors (on the airport's own photograph of the departures, beside the others): where the middle of the road is, which way one drives, how high it is over the ground, its lanes (metres to the right of the middle) and half of its width. */
export const GATES = [
  { id: 'in up', out: false, at: [18452.6, 4509.4], way: [0.528, -0.849], deck: UP, lanes: [-1.2, 1.8], hw: 5.5 },
  { id: 'in down', out: false, at: [18456.2, 4511.1], way: [0.533, -0.846], deck: 0, lanes: [-1.525, 1.525], hw: 5.2 },
  { id: 'cabs up', taxi: true, out: false, at: place(391, 24.3), way: [-ALONG[0], -ALONG[1]], deck: UP, lanes: [-1.2, 1.8], hw: 5.5, pass: [0, 1] }, // a lane of its own for cabs, beside that for everybody: the plate is read, and nobody has to stop
  { id: 'cabs down', taxi: true, out: false, at: place(404, 21.6), way: [0.591, -0.807], deck: 0, lanes: [-1.525, 1.525], hw: 4.3, pass: [0, 1] },
  { id: 'out up', out: true, at: [18744.8, 4122.7], way: [0.612, -0.791], deck: UP, lanes: [-1.8, 1.8], hw: 4.3 },
  { id: 'out down', out: true, at: [18739.3, 4136.3], way: [0.617, -0.787], deck: 0, lanes: [-1.525, 1.525], hw: 5.2 },
];
/** Words on the road: [u, metres from its middle, text]. */
export const WORDS = { upIn: [330, 290, 232, 166, 100, 30].flatMap((u) => [[u, -3.95, 'ΤΑΞΙ'], [u - 5, -3.95, 'TAXI']]), downIn: [300, 180, 110].flatMap((u) => [[u, -3.5, 'ΤΑΞΙ'], [u - 5, -3.5, 'TAXI']]) };
/** The pavement between the inner and the outer road: v from, to, and where its middle is. */
export const ISLAND = { up: [29.8, 32.3, 31.05], down: [26.6, 28.7, 27.65] };
const around = (u, m) => CROSSINGS.every((c) => Math.abs(c - u) > m);
const range = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, k) => a + k * step);
/** What stands on the upper island: lamps with two arms every 33 m, half way between the zebras and beside them, and planters with a small olive tree. */
export const LAMPS = range(-26, 390, 33).map((u) => (around(u, 5) ? u : u + 8));
export const PLANTERS = range(-36, 392, 11).filter((u) => around(u, 7) && LAMPS.every((l) => Math.abs(l - u) > 2.4));
/** Cubes of concrete along the kerb of the departures, so that nobody drives to the doors. */
export const CUBES = range(-40, 392, 2.9).filter((u) => around(u, 3.4));
const pick = (k, n) => (((k * 2654435761) >>> 0) >>> 7) % n;
/** Who stands at the kerb: [u, v, paint and kind as in `cars` of a piece, up]. Some bays are free, and everything beside a zebra. Cabs before the departures come from the city and leave at once, those below wait for a fare two abreast. */
export const PARKED = [
  ...range(-38, 380, 6.1).filter((u, k) => around(u, 8) && pick(k + 3, 10) < 6).map((u, k) => [u, 28.55, pick(k, 90) * 10 + pick(k + 9, 9), true]),
  ...range(-36, 388, 6.1).filter((u, k) => around(u, 8) && pick(k + 31, 10) < 4).map((u, k) => [u, 33.45, pick(k + 5, 90) * 10 + pick(k + 2, 9), true]),
  ...range(-36, 388, 5.6).filter((u, k) => around(u, 7) && pick(k + 57, 10) < 6).map((u, k) => [u + 2.3, 42.2, pick(k + 11, 90) * 10 + pick(k + 4, 9), true]),
  ...range(-34, 384, 5.6).filter((u, k) => around(u, 7) && pick(k + 77, 10) < 5).map((u, k) => [u + 2.3, 38, pick(k + 17, 90) * 10 + pick(k + 6, 9), false]),
];
/** The taxi rank of the arrivals, as its real one: the inner road is for cabs and buses alone, with a pavement between it and that of everybody else. Along the kerb of the terminal is the row that players stand in, the first at the sign
    of OpenStreetMap, and beside it the game's own cabs (src/street/ranks.js). */
const ROW = range(214, 370, 6.4).filter((u) => around(u, 5.6)), row = (v) => ROW.map((u) => place(u, v));
const LOOKS = Math.round(Math.atan2(-ALONG[1], -ALONG[0]) * 1000);
export const RANK = [2, ...row(17.82).flatMap(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10, LOOKS])];
export const CABS = { at: place(300, 21), spots: row(21), h: LOOKS / 1000 };
/** What stands still at a barrier, as walls: [ax, az, bx, bz]: both sides of the island between its lanes, and the low walls beside them. */
export const ISLE = 0.26;
export function blocks({ at: [x, z], way: [c, s], lanes, hw }) {
  const m = (lanes[0] + lanes[1]) / 2, to = (u, v) => [x + c * u - s * v, z + s * u + c * v], line = (v) => [...to(-5.6, v), ...to(2, v)];
  return [line(m - ISLE), line(m + ISLE), ...[[-hw, m - 3.3], [m + 3.3, hw]].filter(([a, b]) => b - a > 0.3).map(([a, b]) => line(a < m ? b : a))];
}
/** For ROADS: the barriers, and on the deck their walls as well, which the map cannot have there. */
export const BARRIERS = GATES.map((g) => ({ ...g, ...(g.deck && { walls: [...blocks(g), ...(g.out ? [] : kerbside())] }) }));
/** The cars in the bays up there: one side and both ends of each. */
function kerbside() {
  return PARKED.filter((p) => p[3]).flatMap(([u, v]) => { const q = [[-2.1, -0.85], [2.1, -0.85], [2.1, 0.85], [-2.1, 0.85]].map(([a, b]) => place(u + a, v + b)); return q.map((p, k) => [...p, ...q[(k + 1) % 4]]); });
}

const way = (up, both, pts) => ({ at: place(...pts[pts.length >> 1]), up: up ? UP : 0, both, pts: pts.map(([u, v, over]) => [...place(u, v), !!over]) });
/** The ways of those who travel: both: some go the other way. Their points are [x, z, whether one crosses a road to get there]. */
export const WALKS = [
  ...CROSSINGS.flatMap((c) => [way(true, true, [[c, 44.4], [c, 32.1, true], [c, 30], [c, 18.5, true], [c, 3]]), way(true, false, [[c + 17, 31], [c, 31], [c, 30], [c, 18.5, true], [c, 3]])]),
  ...CROSSINGS.flatMap((c) => [way(false, true, [[c, 3], [c, 16.5], [c, 26.9, true], [c, 28.4], [c, 39.4, true], [c, 41]])]),
  way(false, false, [[199.5, 3], [199.5, 12], [212, 14]]), way(false, false, [[265.7, 3], [265.7, 12], [214, 14]]), way(false, false, [[67.6, 3], [67.6, 11], [46, 13.5]]), way(false, false, [[67.6, 3], [67.6, 11], [93, 13.5]]),
];
/** Those in line at the sign of the cabs, and the buses at their stops. */
export const QUEUE = { at: place(209, 14), up: 0, spots: [0, 1, 2, 3, 4, 5].map((k) => [...place(207 - k * 1.15, 14.6 - (k % 2) * 0.3), Math.atan2(-ALONG[1] * -1, -ALONG[0] * -1)]) };
export const COACHES = { at: place(60, 18.3), h: Math.atan2(-ALONG[1], -ALONG[0]), all: [27, 44, 91].map((u) => place(u, 18.4)) };
