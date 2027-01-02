// The square of the Μεταμόρφωση του Σωτήρος in Μοσχάτο, before its church and on the north of it: slabs where the map has a lawn and bare earth, and jets that spring out of the ground by the street.
// Like hsap.js it goes into the props and the grounds of the piece it stands in. All places in world metres. The church itself is tools/moschato.mjs.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { here, lay, meets } from '../../world/grounds.js';

const PLAIN = 0, GLOBE = 14, KERB = 0.14, hyp = Math.hypot, UP = [0, 1, 0];
/** From the corner of the church between its front and its north side: w metres towards the street and n metres to the north. */
const W = [-0.9675, -0.2527], N = [0.2527, -0.9675];
export const at = (w, n) => [-4869.5 + W[0] * w + N[0] * n, 2579.3 + W[1] * w + N[1] * n];
const oblong = (w0, n0, w1, n1) => [at(w0, n0), at(w1, n0), at(w1, n1), at(w0, n1)].flat();
/** Where the slabs lie, in convex pieces: the strip with trees along the church stays green, and so do the playground behind it and the far half of the lawn. */
export const PAVED = [oblong(-4, -41.5, 17.5, 6), oblong(-14, 6, 17.5, 38), oblong(-42.5, -31, -4, 1.6), oblong(-17, -41.5, -4, -31)];
/** The jets: the middle of a pad of brown slabs, half its side, and how far apart they spring. */
export const JETS = { w: 9.7, n: 5.1, half: 3.6, apart: 1.7 };
/** Houses that the map has before the church, where there are none. The last number takes away their walls as well, for a cab may drive there. */
export const GONE = { '-2_37': [[6286, 0.5, 1], [14205, 0.5, 1]] };
const BOX = [-4900, 2535, -4810, 2640], POOL = at(JETS.w, JETS.n);

export function tend(c, i, j) {
  if (!meets(BOX, c.ox, c.oz)) return;
  if (GONE[`${i}_${j}`]) c.gone = [...GONE[`${i}_${j}`], ...(c.gone || [])];
  for (const poly of PAVED) lay(c, c.ox, c.oz, 'stone', ['grass', 'ground'], poly);
  for (const kind of ['trees', 'stuff', 'lamps']) {
    const S = c.s[kind];
    if (S) c.s[kind] = S.filter((_, k) => { const q = k - (k % 4); return hyp(c.ox + S[q] / 50 - POOL[0], c.oz + S[q + 1] / 50 - POOL[1]) > JETS.half * 1.5; });
  }
}

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  if (!here(...POOL, ox, oz)) return { glows, spots };
  const { w, n, half, apart } = JETS, p = (a, b, h) => { const [x, z] = at(w + a, n + b); return [x - ox, H(x, z) + KERB + h, z - oz]; };
  // the pad, in squares, for the ground is not level
  for (let a = -half; a < half - 0.1; a += half / 2) for (let b = -half; b < half - 0.1; b += half / 2) P.quad(p(a, b, 0.03), p(a + half / 2, b, 0.03), p(a + half / 2, b + half / 2, 0.03), p(a, b + half / 2, 0.03), UP, PLAIN, 0x8a6f5c);
  // each jet is a thin stem of two crossed ribbons, and at its top the water parts and falls; those in the middle are the tallest
  const water = 0xe2d8ff, SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let a = -1.5; a < 2; a++) for (let b = -1.5; b < 2; b++) {
    const high = 2.3 - 0.4 * hyp(a, b), A = a * apart, B = b * apart;
    P.quad(p(A - 0.16, B - 0.16, 0.035), p(A + 0.16, B - 0.16, 0.035), p(A + 0.16, B + 0.16, 0.035), p(A - 0.16, B + 0.16, 0.035), UP, PLAIN, 0x3d3a37);
    for (const [u, v] of SIDES) {
      P.quad(p(A - u * 0.05, B - v * 0.05, 0.03), p(A + u * 0.05, B + v * 0.05, 0.03), p(A + u * 0.03, B + v * 0.03, high), p(A - u * 0.03, B - v * 0.03, high), UP, GLOBE, water);
      if (fine) for (const [o0, h0, o1, h1] of [[0, 1, 0.13, 0.95], [0.13, 0.95, 0.25, 0.68]]) for (const s of [1, -1]) {
        const w0 = s * (0.02 + o0 * 0.12), w1 = s * (0.02 + o1 * 0.12);
        P.quad(p(A + u * o0 - v * w0, B + v * o0 + u * w0, high * h0), p(A + u * o0 + v * w0, B + v * o0 - u * w0, high * h0), p(A + u * o1 + v * w1, B + v * o1 - u * w1, high * h1), p(A + u * o1 - v * w1, B + v * o1 + u * w1, high * h1), UP, GLOBE, water);
      }
    }
  }
  const [x, z] = POOL;
  glows.push(x - ox, H(x, z), z - oz, 6.5, 2.6, 1.2, 5.4); // lit purple after dark
  return { glows, spots };
}
