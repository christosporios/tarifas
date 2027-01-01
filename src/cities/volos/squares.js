// The squares and parks of Volos and the streets round them where nobody drives. The map knows most of them as grass with a path across, and all its paving alike. One of the `sites` in ground.js: what is paved goes into the ground of
// the pieces and all else into their props. Where everything is: squares-plan.js; how it is made: squares-build.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { bound, lay, meets } from '../../world/grounds.js';
import { PAVING, SQUARES } from './squares-plan.js';
import { band, legs, site } from './squares-build.js';

const { tend: squares, walls, build, ...rest } = site(SQUARES);
export const { BENCHES, BINS, LAMPS, TREES, basins } = rest;
export { build, walls };

const ROADS = PAVING.flatMap(([stone, ...line]) => legs(line).map(({ a, b, r }) => {
  const [whole] = band(5.5, [...a, ...b]);
  return { stone, whole, b: bound(whole), bands: stone === 'stone' ? [-1.9, 1.9].map((o) => { const m = [-r[1] * o, r[0] * o]; return band(0.16, [a[0] + m[0], a[1] + m[1], b[0] + m[0], b[1] + m[1]])[0]; }) : [] };
}));
/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const { stone, whole, b, bands } of ROADS) if (meets(b, ox, oz)) {
    lay(c, ox, oz, stone, ['ped', 'ground'], whole);
    for (const p of bands) lay(c, ox, oz, 'marble', ['stone'], p);
  }
  squares(c, i, j, fine);
}
