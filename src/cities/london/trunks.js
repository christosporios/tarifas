// The large roads of London: solid white lines along the edges of those that are like a motorway, limits, yellow cameras, and green boards where one turns off. One of the `sites` in ground.js.
// What is where: tools/london-trunks.mjs. And which lamps are of bare zinc: in the old middle of the city they are black, and along the large roads outside of it they are not.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { BOARDS, CAMERAS, EDGES, LIMITS } from './trunks-map.js';

const Q = 1 / 50, KERB = 0.14, PLAIN = 0, WHITE = 0, WIDE = 15, SPEED = 7, BOARD = 10, GREY = 0x8d9294, YELLOW = 0xe0b010, DARK = 0x1a1c1e;
const here = (list, i, j) => { const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK; return list.map(([x, z, ...more]) => [x / 10 - ox, z / 10 - oz, ...more]).filter(([x, z]) => x >= 0 && x < CHUNK && z >= 0 && z < CHUNK); };

/** The lines and the signs, with those of the piece of the map as it comes in. */
export function tend(c, i, j) {
  const L = EDGES[`${i}_${j}`], low = [], high = [];
  for (let k = 0; L && k < L.length; k += 6) {
    const at = L.slice(k, k + 4), up = L.slice(k + 4, k + 6);
    up.some((v) => Math.abs(v) > 2) ? high.push(...at, WIDE, WHITE, ...up) : low.push(...at, WIDE, WHITE);
  }
  if (low.length) c.s.mark = Int16Array.from([...(c.s.mark || []), ...low]);
  if (high.length) c.s.markHigh = Int16Array.from([...(c.s.markHigh || []), ...high]);
  for (const [x, z, a, v] of here(LIMITS, i, j)) (c.traffic ||= []).push([Math.round(x / Q), Math.round(z / Q), a, [[SPEED, v]]]);
  for (const [x, z, a, lines] of here(BOARDS, i, j)) (c.traffic ||= []).push([Math.round(x / Q), Math.round(z / Q), a, [[BOARD, lines]]]);
}

/** What a car runs into. */
export const walls = (i, j) => here(CAMERAS, i, j).map(([x, z]) => { const a = X0 + i * CHUNK + x, b = Z0 + j * CHUNK + z; return [a - 0.08, b, a + 0.08, b]; });

/** A yellow box on a grey post: it looks after those who have passed it. */
export function build(P, i, j, H, fine) {
  const spots = [];
  for (const [x, z, a] of here(CAMERAS, i, j)) {
    const wx = X0 + i * CHUNK + x, wz = Z0 + j * CHUNK + z, y = H(wx, wz) + KERB, f = [Math.cos(a / 1000), Math.sin(a / 1000)], r = [-f[1], f[0]];
    P.box([x, y - 0.1, z], r, f, 0.075, 0.075, 2.5, PLAIN, GREY), P.box([x, y + 2.4, z], r, f, 0.24, 0.36, 0.72, PLAIN, YELLOW);
    if (fine) for (const s of [1, -1]) P.box([x + f[0] * 0.355 * s, y + 2.5, z + f[1] * 0.355 * s], r, f, 0.17, 0.012, 0.2, PLAIN, DARK), P.box([x + f[0] * 0.355 * s, y + 2.8, z + f[1] * 0.355 * s], r, f, 0.17, 0.012, 0.2, PLAIN, DARK);
    spots.push(wx, wz, 0.4);
  }
  return { glows: [], spots };
}

/** Is the large lamp at this place of zinc? high: it stands on a bridge. west, east, north, south: the old middle, in metres. */
const [WEST, EAST, NORTH, SOUTH] = [3300, -5700, -2300, 2300];
export const zinc = (x, z, high) => high || !(x < WEST && x > EAST && z > NORTH && z < SOUTH);
