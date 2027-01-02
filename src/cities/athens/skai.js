// What stands round the building of ΣΚΑΪ on Εθνάρχου Μακαρίου: a wall of pale slabs with a railing on it, and behind it, towards the avenue, a hedge of cypresses as high as a house.
// Like hsap.js it goes into the props and the walls of the piece it stands in. All places in world metres, from photographs. The building itself is tools/moschato.mjs.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { HEDGE, here, layer, meets } from '../../world/grounds.js';

const PLAIN = 0, BARS = 1, KERB = 0.14, PALM = 4, hyp = Math.hypot, UP = [0, 1, 0];
/** The wall, from the back of the yard on Φαληρέως round the corner to the yard on the side of the Kifisos. The yard is on the left of whoever walks along it. */
export const WALL = [-5571.1, 3361.3, -5577.6, 3361.3, -5577.6, 3400.1, -5564, 3399.8, -5545, 3399.2, -5533, 3398, -5519, 3397.9, -5511.6, 3397.5, -5511.6, 3380.2, -5513.7, 3380.1];
/** Where the cypresses begin and end, along the middle of their row; and bushes on the side of Φαληρέως. */
export const ROWS = [{ line: [-5558, 3398.3, -5545, 3397.9, -5533.4, 3396.9, -5519, 3396.8, -5513, 3396.5], half: 0.75, high: 4.6 }, { line: [-5576.5, 3363, -5576.5, 3391], half: 0.7, high: 2.9 }];
const PALMS = [[-5520.5, 3396], [-5512.6, 3395.2]], BRICK = [-5577.6, 3392, -5567, 3401]; // the foot of the wall is brick round the corner
const BOX = [-5580, 3360, -5508, 3402];

/** Every stretch of a line that is in the piece, none longer than `most`: calls back with its ends, its length and which way it goes. */
function stretches(l, ox, oz, most, f) {
  for (let q = 0; q + 3 < l.length; q += 2) {
    const [ax, az, bx, bz] = l.slice(q, q + 4), long = hyp(bx - ax, bz - az), n = Math.ceil(long / most), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
    for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1); if (here((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ox, oz)) f(a, b, long / n, [(bx - ax) / long, (bz - az) / long]); }
  }
}
export function tend(c) {
  if (!meets(BOX, c.ox, c.oz)) return;
  const add = PALMS.filter(([x, z]) => here(x, z, c.ox, c.oz)).flatMap(([x, z]) => [Math.round((x - c.ox) * 50), Math.round((z - c.oz) * 50), PALM, 118]);
  if (add.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...add]);
}
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (meets(BOX, ox, oz)) stretches(WALL, ox, oz, 20, (a, b) => out.push([...a, ...b]));
  return out;
}
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, none = { glows: [], spots: [] }, GREEN = layer(HEDGE, fine);
  if (!meets(BOX, ox, oz)) return none;
  const frame = (a, b, d) => { const n = [d[1], 0, -d[0]], at = (p, o, h) => [p[0] - ox + n[0] * o, H(...p) + KERB + h, p[1] - oz + n[2] * o]; return { n, back: [-n[0], 0, -n[2]], strip: (o0, h0, o1, h1, N, pic, col, u = 1) => P.quad(at(b, o0, h0), at(a, o0, h0), at(a, o1, h1), at(b, o1, h1), N, pic, col, u, 1) }; };
  stretches(WALL, ox, oz, 4, (a, b, l, d) => {
    const { n, back, strip } = frame(a, b, d), brick = a[0] < BRICK[2] && b[0] < BRICK[2] && a[1] > BRICK[1] && b[1] > BRICK[1];
    strip(0.12, -0.4, 0.12, 2.1, n, PLAIN, 0xe3dfd3), strip(-0.12, 2.1, -0.12, -0.4, back, PLAIN, 0xd6d2c6), strip(0.18, 2.1, -0.18, 2.1, UP, PLAIN, 0xc4c1b6), strip(0.18, 2, 0.18, 2.1, n, PLAIN, 0xc4c1b6);
    if (brick) strip(0.14, -0.4, 0.14, 1.05, n, PLAIN, 0xa98a63);
    if (fine) for (const h of [0.7, 1.4]) if (!brick || h > 1) strip(0.13, h, 0.13, h + 0.03, n, PLAIN, 0xb9b5a8);
    if (fine) P.box([a[0] - ox + n[0] * 0.125, H(...a) + KERB - 0.4, a[1] - oz + n[2] * 0.125], d, [n[0], n[2]], 0.02, 0.01, 2.5, PLAIN, 0xb9b5a8);
    strip(0, 2.12, 0, 2.95, n, BARS, 0xdedbd0, l / 1.3);
  });
  // each cypress a little higher or lower than the next, and those that stand back make a front that is not flat
  for (const [r, { line, half, high }] of ROWS.entries()) stretches(line, ox, oz, fine ? 1.6 : 4, (a, b, l, d) => {
    const dice = (p, k) => rnd(Math.round(p[0] * 4), Math.round(p[1] * 4), 400 + k + r), { n, back, strip } = frame(a, b, d), top = high * (0.86 + 0.2 * dice(a, 0)), w = half * (0.85 + 0.3 * dice(a, 1)), tint = [0xb9c4a6, 0xa9b898, 0xc4ccb0][Math.floor(dice(a, 2) * 3)];
    strip(w, -0.1, w * 0.75, top, [n[0], 0.25, n[2]], GREEN, tint, l / 2.2), strip(-w * 0.75, top, -w, -0.1, [back[0], 0.25, back[2]], GREEN, tint, l / 2.2), strip(w * 0.75, top - 0.05, -w * 0.75, top - 0.05, UP, GREEN, tint, l / 2.2);
    for (const [p, s] of [[a, -1], [b, 1]]) {
      const q = (o, h) => [p[0] - ox + n[0] * o, H(...p) + KERB + h, p[1] - oz + n[2] * o];
      P.quad(q(w * s, -0.1), q(-w * s, -0.1), q(-w * 0.75 * s, top), q(w * 0.75 * s, top), [d[0] * s, 0.2, d[1] * s], GREEN, tint, 0.7, 1);
    }
  });
  return none;
}
