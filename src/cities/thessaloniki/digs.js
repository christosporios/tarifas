// The two great digs of the middle of Thessaloniki: the palace of Galerius below Πλατεία Ναυαρίνου and the Roman Agora. Their floors lie metres under the streets round them, and the heights of
// the map know nothing of it. One of the `sites` in ground.js: it cuts the ground out; walls, ruins and what stops a car are in tools/cities/thessaloniki-more.mjs, which reads the same places.
// How deep they are is judged from photographs taken over the railings: nobody has published the heights.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { bound, lay, meets } from '../../world/grounds.js';

const FROM = ['forest', 'grass', 'ped', 'ground'], Q = 1 / 50;
/** rim: the corners of the edge. floors: convex pieces of it, [sort of ground, x, z, x, z, ...], and how high above the sea each sort lies. */
export const DIGS = {
  palace: {
    deep: { pit: 11.8 },
    rim: [[726, 201], [788, 243], [764, 271], [759, 290], [751, 303], [749, 296], [748, 285.3], [716, 266], [684, 267], [678, 258], [677, 245], [700, 241]],
    floors: [['pit', 726, 201, 788, 243, 764, 271, 716, 266, 700, 241], ['pit', 700, 241, 716, 266, 684, 267, 678, 258, 677, 245], ['pit', 716, 266, 764, 271, 759, 290, 748, 285.3], ['pit', 748, 285.3, 759, 290, 751, 303, 749, 296]],
  },
  agora: {
    deep: { pit: 13.6, dell: 17.6 },
    rim: [[356, -578.5], [384, -613], [431, -613], [437, -640], [508, -594], [512, -580], [501, -543], [472, -522], [460, -503]],
    // the lower strip along Φιλίππου is 12 m wide; at its east end, 100 m on, the ground is as high as the square again
    floors: [['pit', 356, -578.5, 437.1, -520, 444.1, -529.7, 363, -588.2], ['dell', 437.1, -520, 460, -503, 472, -522, 444.1, -529.7], ['dell', 363, -588.2, 444.1, -529.7, 472, -522, 501, -543, 512, -580, 431, -613, 384, -613], ['dell', 431, -613, 512, -580, 508, -594, 437, -640]],
  },
};

const within = (ring, x, z) => ring.reduce((odd, a, i) => { const b = ring[(i + 1) % ring.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);

export function tend(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const { deep, rim, floors } of Object.values(DIGS)) {
    if (!meets(bound(rim.flat()), ox, oz)) continue;
    c.sunk = deep;
    for (const [name, ...poly] of floors) lay(c, ox, oz, name, FROM, poly);
    for (const l of ['trees', 'stuff', 'lamps']) { // four numbers each, the place first
      const T = c.s[l];
      if (T) c.s[l] = T.filter((_, k) => { const n = k - (k % 4); return !within(rim, ox + T[n] * Q, oz + T[n + 1] * Q); });
    }
  }
}
export const walls = () => [];
export const build = () => ({ glows: [], spots: [] });
