// How tall a house is that no map says anything about: most of Athens. For build-map.mjs, and for those that unmapped.mjs brings.
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';

/** Is it one of the old, low houses that are left in places? They stand in groups. */
export const old = (cx, cz, seed) => { const r = G.rnd(seed, 1); return (G.noise(cx, cz, 260, 5) > 0.62 && r < 0.35) || r < 0.045; };

/** Its floors. style: as in build-map.mjs. flats: does the map say that it is no shed, however large? */
export function floors({ cx, cz, area, seed, style, flats }) {
  const r = G.rnd(seed, 2);
  if (style === 1 && PLACE.storeys) return PLACE.storeys(cx, cz, seed, area); // a city of terraces: its old houses are no lower than the rest
  if (style === 1) return 2 + (r > 0.72 ? 1 : 0) - (area < 60 ? 1 : 0);
  if (style === 3) return area > 300 ? 2 : 1;
  if (style === 4) return area > 260 ? 3 : 2;
  if (style === 5) return 3 + (r > 0.6 ? 1 : 0);
  if (area < 32) return 1;
  let n = PLACE.levels ? PLACE.levels(cx, cz) - 0.3 + (r - 0.5) * 2.4 : 3.4 + 2.4 * PLACE.dense(cx, cz) + 1.6 * G.noise(cx, cz, 330, 9) + (r - 0.5) * 2.6;
  if (area > 180) n += 0.7;
  if (area < 70) n -= 1.6;
  if (area > 1800 && !flats) n = Math.min(n, 4);
  return Math.min(Math.max(Math.round(n), 1), 8);
}
/** And its height in metres. */
export const tall = (levels, style) => levels * 3.1 + (levels > 1 || style !== 0 ? 1.0 : 0.3);
