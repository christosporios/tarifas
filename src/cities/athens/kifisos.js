// The motorway on both sides of the Kifisos in Ρέντης and Μοσχάτο, and its viaduct beside ΣΚΑΪ: bare concrete between its guard rails and the river, and on the lid where the river is covered, grass towards the streets beside it,
// green boards over the lanes, and posts with glass between them where the viaduct passes the houses. From photographs of somebody who lives there.
// One of the `sites` in ground.js, after rivers.js. Where everything is: tools/kifisos.mjs, which writes kifisos-map.js. How boards look: src/world/gantry.js. Guard rails: src/world/median.js. The river itself: rivers.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { overhead } from '../../world/gantry.js';
import { bound, here, lay, meets } from '../../world/grounds.js';
import { wayside } from '../../world/wayside.js';
import { GANTRIES, GLASS, INNER, NOSES, VERGES } from './kifisos-map.js';
import { project, RIVERS, spot } from './rivers.js';

const PLAIN = 0, Q = 1 / 50, GREEN = '#0d6b4a', { ceil, hypot, max, min } = Math;
const WALL = 0.85, HIGH = 2.5, APART = 2, STEEL = 0x6d757a; // metres: the wall of the viaduct, how high the posts on it are, and from one to the next
const RIVER = RIVERS.find((r) => r.name === 'Κηφισός'), MOST = 25; // metres from the middle of the river to its lanes, nowhere more
const signs = overhead(GANTRIES, NOSES, 78, 340, GREEN), CROWN = 500;
/** This only takes away the trees that hide a board, those too that stand CROWN / 2 cm beside what it takes for its width, and reach over the lanes. */
const view = wayside([], GANTRIES.map((g) => [...g.slice(0, 6), g[6].map(([at, wide, ...more]) => [at, wide + CROWN, ...more])]));
export const { walls, boards } = signs;

/** How far it is from the middle of the river to the lanes, s metres down it, on the left (0) and on the right (1). 0 where there is no river. */
export function lanes(s, side) {
  const k = INNER.findIndex(([at]) => at > s);
  if (k < 1) return 0;
  const [a, b] = [INNER[k - 1], INNER[k]], t = (s - a[0]) / (b[0] - a[0]);
  return (a[1 + side] + (b[1 + side] - a[1 + side]) * t) / 10;
}
/** Whether a place is between the lanes of the two sides, m metres from them. */
export function between(x, z, m = 0) {
  if (!meets(RIVER.box, x - CHUNK / 2, z - CHUNK / 2)) return false;
  const [s, d, [u, v]] = project(RIVER, x, z);
  if (d > MOST) return false;
  const [cx, cz] = spot(RIVER, s, 0), o = (z - cz) * u - (x - cx) * v;
  return d < lanes(s, +(o > 0)) + m;
}
export function tend(c, i, j, fine) {
  const { ox, oz } = c, river = meets(RIVER.box, ox, oz, MOST);
  view.tend(c, i, j, fine);
  for (const p of VERGES) for (let k = 0; k + 7 < p.length; k += 4) {
    const q = [p[k], p[k + 1], p[k + 2], p[k + 3], p[k + 6], p[k + 7], p[k + 4], p[k + 5]].map((v) => v / 10);
    if (meets(bound(q), ox, oz)) lay(c, ox, oz, 'grass', ['walk', 'ped', 'ground'], q);
  }
  if (!river) return;
  for (let k = 1; k < INNER.length; k++) {
    const [[s, a, b], [t, d, e]] = [INNER[k - 1], INNER[k]], q = [spot(RIVER, s, -a / 10), spot(RIVER, t, -d / 10), spot(RIVER, t, e / 10), spot(RIVER, s, b / 10)].flat();
    if (meets(bound(q), ox, oz)) lay(c, ox, oz, 'ledge', ['walk', 'ped', 'ground', 'grass', 'forest'], q);
  }
  // no trees, no scooters and no bins on the concrete. The lamps stay
  for (const kind of ['trees', 'stuff', 'cars']) {
    const S = c.s[kind];
    if (S) c.s[kind] = S.filter((_, k) => { const q = k - (k % 4); return !between(ox + S[q] * Q, oz + S[q + 1] * Q, 0.4); });
  }
}

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const g of GLASS) for (let k = 0; k + 5 < g.length; k += 3) {
    const [a, b] = [g.slice(k, k + 3), g.slice(k + 3, k + 6)].map(([x, z, up]) => [x / 10, z / 10, up / 100]), l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], r = [-d[1], d[0]], n = max(1, ceil(l / (fine ? APART : APART * 3)));
    const at = (t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, H(x, z) + a[2] + (b[2] - a[2]) * t + WALL, z]; };
    for (let q = 0; q < n; q++) {
      const [x, y, z] = at(q / n), e = at((q + 1) / n), m = at((q + 0.5) / n), thick = fine ? 0.045 : 0.09;
      if (!here(m[0], m[2], ox, oz)) continue;
      P.box([x - ox, y, z - oz], d, r, thick, 0.07, HIGH, PLAIN, STEEL);
      // one sees the glass by its edges only
      for (const h of fine ? [0.06, HIGH - 0.05] : [HIGH - 0.05]) P.thin([x - ox, y + h, z - oz], [e[0] - ox, e[1] + h, e[2] - oz], 0.05, [r[0], 0, r[1]], [0, 1, 0], 0x8f999c);
    }
  }
  return signs.build(P, i, j, H, fine);
}
