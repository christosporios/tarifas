// The ground before the tolls of the bridge in Αντίρριο, as a player described it to us: white lines straight across the road, and before every island a white V that parts the lanes.
// One of the `sites` (ground.js). What stands there is `tolls` in tools/cities/patra-landmarks.mjs, and both go by these places.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';

const O = [2702.5, -9723.6], E = [0.9209, -0.3899], N = [0.3899, 0.9209];
/** Metres from the middle of the roof, east and north along its sides: where the lanes run on either side, the islands between them, the columns, and the masts. long: half of an island. */
export const TOLLS = {
  lanes: [[-8.1, -11.3, -14.5, -17.7, -20.9], [7.2, 10.4, 13.6, 16.8, 20]],
  islands: [-19.3, -16.1, -12.9, -9.7, 8.8, 12, 15.2, 18.4], columns: [-23.7, -16.1, -9.7, -0.5, 8.8, 15.2, 22.7], masts: [-34, 38], wide: 0.5, long: 6.5,
};
export const on = (u, v) => [O[0] + E[0] * u + N[0] * v, O[1] + E[1] * u + N[1] * v];

/** [from, to, width] of every line. They come from the south on the west side. */
export const LINES = [-1, 1].flatMap((side) => {
  const way = -side, far = TOLLS.lanes[side < 0 ? 0 : 1], ends = [Math.min(...far) - 1.4, Math.max(...far) + 1.4], before = (d) => -way * (TOLLS.long + d);
  return [
    ...[24, 27, 30, 44, 48, 52].map((d) => [[ends[0], before(d)], [ends[1], before(d)], 0.4]),
    ...TOLLS.islands.filter((u) => u * side > 0).flatMap((u) => [1.2, 2.8, 4.4, 6].flatMap((d) => [-1, 1].map((s) => [[u, before(d + 1.6)], [u + s * 0.55, before(d)], 0.22]))),
  ];
}).map(([a, b, w]) => [...on(...a), ...on(...b), w]);

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j) {
  const mine = LINES.filter(([x, z, u, w]) => Math.floor(((x + u) / 2 - X0) / CHUNK) === i && Math.floor(((z + w) / 2 - Z0) / CHUNK) === j);
  if (mine.length) c.s.mark = Int16Array.from([...(c.s.mark || []), ...mine.flatMap(([x, z, u, w, wide]) => [...[x - c.ox, z - c.oz, u - c.ox, w - c.oz].map((v) => Math.round(v * 50)), Math.round(wide * 100), 0])]);
}
