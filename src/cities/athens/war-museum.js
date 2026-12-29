// The lawns of the War Museum, of which the map knows nothing. One of the `sites` of Athens (ground.js); the building and what stands in its yard are in tools/war-museum.mjs.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { bound, here, inside, lay, meets } from '../../world/grounds.js';

const Q = 1 / 50, OLIVE = 0, PINE = 2, BUSH = 6, PALM = 8;
/** x, z of the corners: along the avenue, down Ριζάρη to the path, and south of that path. `lay` wants them without a corner that points inwards. */
export const LAWNS = [[881.4, -12.7, 955.3, -34, 950.9, -21.4, 900.6, -7.7, 885.4, -7], [955.3, -34, 958.5, -33.5, 960.4, -31.6, 969.4, -1.2, 956.9, 1.2, 950.9, -21.4], [963.1, 12.8, 973, 10.4, 978.8, 31, 969, 33]];
/** The paved yard, which lies above the ground of the map. */
const YARD = [872.5, -8, 886, -13, 902, -2, 914.5, 38, 887, 45];
/** x, z, kind (treeKinds in src/world/props.js) and size. The first row is measured in panoramas from the avenue; of those towards Ριζάρη the photographs show only that there are some, and fan palms by the terrace. */
export const TREES = [[897.2, -13, PINE, 0.95], [901.4, -14.2, PINE, 0.85], [905.7, -15.3, PINE, 0.9], [911, -16.8, PINE, 0.82], [924.5, -20.5, PINE, 0.95], [931.5, -22.4, PINE, 0.85], [938.5, -24.3, PINE, 0.9], [946, -26.4, PINE, 0.82], [961.6, -14.6, PINE, 0.8], [965.2, -7.6, OLIVE, 0.9], [972.3, 17.6, OLIVE, 0.85], [967.5, 27, PALM, 0.3], [972.5, 28.6, PALM, 0.36],
  [963.4, -3.6, BUSH, 0.8], [960.4, -4.4, BUSH, 0.7], [968.6, 14.4, BUSH, 0.8], [970.9, 23.8, BUSH, 0.75]];

export function tend(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const p of LAWNS) if (meets(bound(p), ox, oz)) lay(c, ox, oz, 'grass', ['ground', 'ped'], p); // the map has a terrace six metres wide where photographs show grass
  // the map's own benches and lamps there would be sunk into the paving, or stand in an exhibit
  for (const l of ['stuff', 'lamps']) {
    const S = c.s[l], free = (k) => !inside(YARD, ox + S[k] * Q, oz + S[k + 1] * Q);
    if (S && meets(bound(YARD), ox, oz)) c.s[l] = S.filter((_, k) => free(k - (k % 4)));
  }
  const own = TREES.filter(([x, z]) => here(x, z, ox, oz)).flatMap(([x, z, kind, size]) => [Math.round((x - ox) / Q), Math.round((z - oz) / Q), kind, Math.round(size * 100)]);
  if (own.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...own]);
}
